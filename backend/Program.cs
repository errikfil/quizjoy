using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Quiz.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR(options => options.MaximumReceiveMessageSize = 16 * 1024);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddSingleton<GameStore>();
builder.Services.AddHostedService<GameClock>();
var connectionString = builder.Configuration.GetConnectionString("Quiz");
if (string.IsNullOrWhiteSpace(connectionString))
    throw new InvalidOperationException("Set ConnectionStrings__Quiz before starting the API. See README.md.");
builder.Services.AddDbContext<QuizDb>(o => o.UseMySql(connectionString, new MySqlServerVersion(new Version(8, 4, 0))));
var app = builder.Build();
app.UseCors();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<QuizDb>();
    await db.Database.EnsureCreatedAsync();
    // Additive bootstrap for the original demo's database: preserve all existing Results.
    await db.Database.ExecuteSqlRawAsync("""
        CREATE TABLE IF NOT EXISTS `Quizzes` (
            `Id` varchar(36) NOT NULL,
            `Content` longtext NOT NULL,
            `OwnerToken` varchar(64) NOT NULL,
            `CreatedAt` datetime(6) NOT NULL,
            PRIMARY KEY (`Id`)
        ) CHARACTER SET utf8mb4;
        """);
}
app.MapGet("/api/health", async (QuizDb db) => Results.Ok(new { database = await db.Database.CanConnectAsync() }));
app.MapGet("/api/quizzes", async (QuizDb db) =>
{
    var saved = await db.Quizzes.AsNoTracking().OrderByDescending(q => q.CreatedAt).Take(200).ToListAsync();
    return Results.Ok(QuizCatalog.Featured.Concat(saved.Select(q => JsonSerializer.Deserialize<QuizDefinition>(q.Content, QuizCatalog.Json)!)).Select(QuizCatalog.Summary));
});
app.MapGet("/api/quizzes/{id}", async (string id, QuizDb db) =>
    await QuizCatalog.Find(db, id) is { } quiz ? Results.Ok(quiz) : Results.NotFound(new { message = "Το quiz δεν βρέθηκε." }));
app.MapPost("/api/quizzes", async (QuizInput input, QuizDb db) =>
{
    if (QuizCatalog.Validate(input) is { } error) return Results.BadRequest(new { message = error });
    var id = Guid.NewGuid().ToString();
    var ownerToken = Guid.NewGuid().ToString("N");
    var quiz = QuizCatalog.From(id, input);
    db.Quizzes.Add(new QuizDocument { Id = id, Content = JsonSerializer.Serialize(quiz, QuizCatalog.Json), OwnerToken = ownerToken });
    await db.SaveChangesAsync();
    return Results.Created($"/api/quizzes/{id}", new { quiz, ownerToken });
});
app.MapPut("/api/quizzes/{id}", async (string id, QuizInput input, HttpRequest request, QuizDb db) =>
{
    if (QuizCatalog.Validate(input) is { } error) return Results.BadRequest(new { message = error });
    var document = await db.Quizzes.FindAsync(id);
    if (document is null) return Results.NotFound();
    if (request.Headers["X-Quiz-Token"].ToString() != document.OwnerToken) return Results.Json(new { message = "Δεν έχεις δικαίωμα επεξεργασίας." }, statusCode: 403);
    var quiz = QuizCatalog.From(id, input);
    document.Content = JsonSerializer.Serialize(quiz, QuizCatalog.Json);
    await db.SaveChangesAsync();
    return Results.Ok(quiz);
});
app.MapDelete("/api/quizzes/{id}", async (string id, HttpRequest request, QuizDb db) =>
{
    var document = await db.Quizzes.FindAsync(id);
    if (document is null) return Results.NotFound();
    if (request.Headers["X-Quiz-Token"].ToString() != document.OwnerToken) return Results.Json(new { message = "Δεν έχεις δικαίωμα διαγραφής." }, statusCode: 403);
    db.Quizzes.Remove(document);
    await db.SaveChangesAsync();
    return Results.NoContent();
});
app.MapPost("/api/sessions", async (SessionInput input, QuizDb db, GameStore store) =>
{
    var quiz = await QuizCatalog.Find(db, input.QuizId);
    if (quiz is null) return Results.NotFound(new { message = "Το quiz δεν βρέθηκε." });
    var (pin, game) = store.Create(quiz);
    return Results.Ok(new { pin, hostToken = game.HostToken });
});
app.MapGet("/api/sessions/{pin}", (string pin, GameStore store) => store.Games.TryGetValue(pin, out var g)
    ? Results.Ok(new { title = g.Quiz.Title, phase = g.Phase, playerCount = g.Players.Count })
    : Results.NotFound(new { message = "Δεν βρέθηκε παιχνίδι με αυτό το PIN." }));
app.MapHub<QuizHub>("/hubs/quiz");
app.Run();
