using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Collections.Concurrent;
using System.Security.Cryptography;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddSingleton<GameStore>();
builder.Services.AddDbContext<QuizDb>(o => o.UseMySql(builder.Configuration.GetConnectionString("Quiz") ?? "Server=127.0.0.1;Database=thesis;User=root", new MySqlServerVersion(new Version(8,4,0))));
var app = builder.Build();
app.UseCors();
using (var scope = app.Services.CreateScope()) await scope.ServiceProvider.GetRequiredService<QuizDb>().Database.EnsureCreatedAsync();
app.MapGet("/api/health", async (QuizDb db) => Results.Ok(new { database = await db.Database.CanConnectAsync() }));
app.MapPost("/api/sessions", (GameStore store) => { var game = new Game(); string pin; do { pin = RandomNumberGenerator.GetInt32(100000,1000000).ToString(); } while (!store.Games.TryAdd(pin, game)); return Results.Ok(new { pin, hostToken = game.HostToken }); });
app.MapHub<QuizHub>("/hubs/quiz");
app.Run();

public class QuizDb(DbContextOptions<QuizDb> options) : DbContext(options) { public DbSet<GameResult> Results => Set<GameResult>(); }
public class GameResult { public int Id { get; set; } public string Pin { get; set; } = ""; public string Nickname { get; set; } = ""; public int Score { get; set; } }
public class GameStore { public ConcurrentDictionary<string,Game> Games { get; } = new(); }
public class Game { public string HostToken { get; } = Guid.NewGuid().ToString("N"); public string Phase { get; set; } = "lobby"; public Dictionary<string,Player> Players { get; } = new(); public HashSet<string> Answers { get; } = new(); public SemaphoreSlim Gate { get; } = new(1); }
public record Player(string Name, int Score);
public class QuizHub(GameStore store, QuizDb db) : Hub {
 Game Get(string pin) => store.Games.TryGetValue(pin,out var g) ? g : throw new HubException("Δεν βρέθηκε το PIN.");
 object State(Game g) => new { phase=g.Phase, question=g.Phase=="question" ? "Ποια τεχνολογία προσφέρει real-time επικοινωνία στο .NET;" : null, options=g.Phase=="question" ? new[]{"Entity Framework","SignalR","Tailwind CSS","MySQL"} : null, leaderboard=g.Players.Values.OrderByDescending(p=>p.Score).ToArray(), answers=g.Answers.Count };
 public async Task Join(string pin,string name) { var g=Get(pin); name=name.Trim(); if(name.Length is <1 or >24) throw new HubException("Το όνομα πρέπει να έχει 1–24 χαρακτήρες."); await g.Gate.WaitAsync(); try { if(g.Phase!="lobby") throw new HubException("Το παιχνίδι έχει ξεκινήσει."); g.Players[Context.ConnectionId]=new(name,0); await Groups.AddToGroupAsync(Context.ConnectionId,pin); await Clients.Group(pin).SendAsync("State",State(g)); } finally { g.Gate.Release(); } }
 public async Task Watch(string pin,string token) { var g=Get(pin); if(token!=g.HostToken) throw new HubException("Μη έγκυρη πρόσβαση host."); await g.Gate.WaitAsync(); try { await Groups.AddToGroupAsync(Context.ConnectionId,pin); await Clients.Caller.SendAsync("State",State(g)); } finally { g.Gate.Release(); } }
 public async Task Start(string pin,string token) { var g=Get(pin); await g.Gate.WaitAsync(); try { if(token!=g.HostToken || g.Phase!="lobby") throw new HubException("Δεν επιτρέπεται η έναρξη."); g.Phase="question"; await Clients.Group(pin).SendAsync("State",State(g)); } finally { g.Gate.Release(); } }
 public async Task Answer(string pin,int option) { var g=Get(pin); await g.Gate.WaitAsync(); try { if(g.Phase!="question" || option is <0 or >3 || !g.Players.TryGetValue(Context.ConnectionId,out var p) || !g.Answers.Add(Context.ConnectionId)) throw new HubException("Μη έγκυρη ή διπλή απάντηση."); g.Players[Context.ConnectionId]=p with { Score=option==1 ? 1000:0 }; await Clients.Group(pin).SendAsync("State",State(g)); } finally { g.Gate.Release(); } }
 public async Task Finish(string pin,string token) { var g=Get(pin); await g.Gate.WaitAsync(); try { if(token!=g.HostToken || g.Phase!="question") throw new HubException("Δεν επιτρέπεται ο τερματισμός."); db.Results.AddRange(g.Players.Values.Select(p=>new GameResult{Pin=pin,Nickname=p.Name,Score=p.Score})); await db.SaveChangesAsync(); g.Phase="finished"; await Clients.Group(pin).SendAsync("State",State(g)); } finally { g.Gate.Release(); } }
}
