using System.Collections.Concurrent;
using System.Security.Cryptography;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Quiz.Api;

public class Player(string name)
{
    public string Token { get; } = Guid.NewGuid().ToString("N");
    public string Name { get; } = name;
    public string? ConnectionId { get; set; }
    public int Score { get; set; }
    public int? Answer { get; set; }
    public int Earned { get; set; }
}
public class Game(QuizDefinition quiz)
{
    public QuizDefinition Quiz { get; } = quiz;
    public string HostToken { get; } = Guid.NewGuid().ToString("N");
    public string? HostConnection { get; set; }
    public string Phase { get; set; } = "lobby";
    public int Index { get; set; } = -1;
    public DateTimeOffset? Deadline { get; set; }
    public DateTimeOffset Updated { get; set; } = DateTimeOffset.UtcNow;
    public Dictionary<string, Player> Players { get; } = new();
    public SemaphoreSlim Gate { get; } = new(1);
    public bool Persisted { get; set; }
}
public class GameStore(IHubContext<QuizHub> hub, IServiceScopeFactory scopes)
{
    public ConcurrentDictionary<string, Game> Games { get; } = new();
    public (string Pin, Game Game) Create(QuizDefinition quiz)
    {
        var game = new Game(quiz);
        string pin;
        do { pin = RandomNumberGenerator.GetInt32(100000, 1000000).ToString(); } while (!Games.TryAdd(pin, game));
        return (pin, game);
    }
    public Game Get(string pin) => Games.TryGetValue(pin, out var game) ? game : throw new HubException("Δεν βρέθηκε το PIN. Ίσως το παιχνίδι έχει λήξει.");
    public object State(string pin, Game g, Player? me = null)
    {
        var q = g.Index >= 0 ? g.Quiz.Questions[g.Index] : null;
        var reveal = g.Phase is "results" or "finished";
        return new
        {
            pin,
            title = g.Quiz.Title,
            phase = g.Phase,
            questionIndex = g.Index,
            questionCount = g.Quiz.Questions.Length,
            question = q?.Text,
            options = q?.Options,
            timeLimit = q?.TimeLimit,
            deadline = g.Deadline?.ToUnixTimeMilliseconds(),
            serverTime = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            correctOption = reveal ? q?.CorrectOption : null,
            answers = g.Players.Values.Count(p => p.Answer.HasValue),
            playerCount = g.Players.Count,
            connectedCount = g.Players.Values.Count(p => p.ConnectionId is not null),
            players = g.Players.Values.Select(p => new { p.Name, connected = p.ConnectionId is not null }),
            leaderboard = g.Phase == "question" ? null : g.Players.Values.OrderByDescending(p => p.Score).ThenBy(p => p.Name).Select(p => new { p.Name, p.Score }).ToArray(),
            distribution = reveal && q is not null ? Enumerable.Range(0, 4).Select(i => g.Players.Values.Count(p => p.Answer == i)).ToArray() : null,
            me = me is null ? null : new { me.Name, score = g.Phase == "question" ? me.Score - me.Earned : me.Score, answered = me.Answer.HasValue, selected = me.Answer, earned = reveal ? (int?)me.Earned : null }
        };
    }
    // Call while holding the game's gate; all clients receive the same ordered phase changes.
    public async Task Broadcast(string pin, Game g)
    {
        g.Updated = DateTimeOffset.UtcNow;
        if (g.HostConnection is not null) await hub.Clients.Client(g.HostConnection).SendAsync("State", State(pin, g));
        foreach (var p in g.Players.Values.Where(p => p.ConnectionId is not null))
            await hub.Clients.Client(p.ConnectionId!).SendAsync("State", State(pin, g, p));
    }
    public void OpenQuestion(Game g)
    {
        g.Index++;
        g.Phase = "question";
        foreach (var p in g.Players.Values) { p.Answer = null; p.Earned = 0; }
        g.Deadline = DateTimeOffset.UtcNow.AddSeconds(g.Quiz.Questions[g.Index].TimeLimit);
    }
    public void Reveal(Game g) { g.Phase = "results"; g.Deadline = null; }
    public async Task Finish(string pin, Game g)
    {
        if (!g.Persisted)
        {
            using var scope = scopes.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<QuizDb>();
            db.Results.AddRange(g.Players.Values.Select(p => new GameResult { Pin = pin, Nickname = p.Name, Score = p.Score }));
            await db.SaveChangesAsync();
            g.Persisted = true;
        }
        g.Phase = "finished";
        g.Deadline = null;
    }
}
public class GameClock(GameStore store, ILogger<GameClock> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(250));
        try
        {
            while (await timer.WaitForNextTickAsync(stoppingToken))
                foreach (var (pin, g) in store.Games)
                {
                    await g.Gate.WaitAsync(stoppingToken);
                    try
                    {
                        if (g.Phase == "question" && g.Deadline <= DateTimeOffset.UtcNow) { store.Reveal(g); await store.Broadcast(pin, g); }
                        if (DateTimeOffset.UtcNow - g.Updated > TimeSpan.FromHours(6)) store.Games.TryRemove(pin, out _);
                    }
                    catch (Exception ex) { logger.LogError(ex, "Could not update game {Pin}", pin); }
                    finally { g.Gate.Release(); }
                }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { }
    }
}
