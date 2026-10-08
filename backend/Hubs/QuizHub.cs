using Microsoft.AspNetCore.SignalR;

namespace Quiz.Api;

public class QuizHub(GameStore store) : Hub
{
    private static void Authorize(Game g, string token)
    {
        if (token != g.HostToken) throw new HubException("Δεν έχεις δικαίωμα ελέγχου αυτού του παιχνιδιού.");
    }
    private void EnsureUnattached()
    {
        if (Context.Items.ContainsKey("game")) throw new HubException("Είσαι ήδη συνδεδεμένος σε παιχνίδι.");
    }
    public async Task<string> Join(string pin, string name)
    {
        EnsureUnattached();
        var g = store.Get(pin);
        name = name.Trim();
        if (name.Length is < 1 or > 24) throw new HubException("Το όνομα πρέπει να έχει 1–24 χαρακτήρες.");
        await g.Gate.WaitAsync();
        try
        {
            if (g.Phase != "lobby") throw new HubException("Το παιχνίδι έχει ξεκινήσει. Μπες στο επόμενο!");
            if (g.Players.Count >= 100) throw new HubException("Το παιχνίδι είναι πλήρες (100 παίκτες).");
            if (g.Players.Values.Any(p => string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase))) throw new HubException("Αυτό το όνομα χρησιμοποιείται ήδη.");
            var p = new Player(name) { ConnectionId = Context.ConnectionId };
            g.Players.Add(p.Token, p);
            Context.Items["game"] = pin;
            Context.Items["player"] = p.Token;
            await store.Broadcast(pin, g);
            return p.Token;
        }
        finally { g.Gate.Release(); }
    }
    public async Task Resume(string pin, string playerToken)
    {
        EnsureUnattached();
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            if (!g.Players.TryGetValue(playerToken, out var p)) throw new HubException("Η συμμετοχή δεν βρέθηκε.");
            p.ConnectionId = Context.ConnectionId;
            Context.Items["game"] = pin;
            Context.Items["player"] = p.Token;
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public async Task Watch(string pin, string token)
    {
        EnsureUnattached();
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            Authorize(g, token);
            g.HostConnection = Context.ConnectionId;
            Context.Items["game"] = pin;
            await Clients.Caller.SendAsync("State", store.State(pin, g));
        }
        finally { g.Gate.Release(); }
    }
    public async Task Start(string pin, string token)
    {
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            Authorize(g, token);
            if (g.Phase != "lobby" || !g.Players.Values.Any(p => p.ConnectionId is not null)) throw new HubException("Χρειάζεται τουλάχιστον ένας συνδεδεμένος παίκτης.");
            store.OpenQuestion(g);
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public async Task Answer(string pin, int option, int questionIndex)
    {
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            if (g.Phase != "question" || g.Index != questionIndex || g.Deadline <= DateTimeOffset.UtcNow || option is < 0 or > 3 || !Context.Items.TryGetValue("player", out var token) || !g.Players.TryGetValue((string)token!, out var p) || p.ConnectionId != Context.ConnectionId || p.Answer.HasValue)
                throw new HubException("Η απάντηση δεν έγινε δεκτή. Ίσως έληξε ο χρόνος ή έχεις ήδη απαντήσει.");
            p.Answer = option;
            var q = g.Quiz.Questions[g.Index];
            var remaining = Math.Clamp((g.Deadline!.Value - DateTimeOffset.UtcNow).TotalSeconds / q.TimeLimit, 0, 1);
            p.Earned = option == q.CorrectOption ? 500 + (int)Math.Round(500 * remaining) : 0;
            p.Score += p.Earned;
            if (g.Players.Values.Where(p => p.ConnectionId is not null).All(p => p.Answer.HasValue)) store.Reveal(g);
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public async Task Reveal(string pin, string token)
    {
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            Authorize(g, token);
            if (g.Phase != "question") throw new HubException("Δεν υπάρχει ενεργή ερώτηση.");
            store.Reveal(g);
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public async Task Next(string pin, string token)
    {
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            Authorize(g, token);
            if (g.Phase != "results") throw new HubException("Περίμενε τα αποτελέσματα της ερώτησης.");
            if (g.Index + 1 == g.Quiz.Questions.Length) await store.Finish(pin, g);
            else store.OpenQuestion(g);
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public async Task Finish(string pin, string token)
    {
        var g = store.Get(pin);
        await g.Gate.WaitAsync();
        try
        {
            Authorize(g, token);
            if (g.Phase is "lobby" or "finished") throw new HubException("Το παιχνίδι δεν μπορεί να ολοκληρωθεί τώρα.");
            await store.Finish(pin, g);
            await store.Broadcast(pin, g);
        }
        finally { g.Gate.Release(); }
    }
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (Context.Items.TryGetValue("game", out var value) && store.Games.TryGetValue((string)value!, out var g))
        {
            await g.Gate.WaitAsync();
            try
            {
                if (g.HostConnection == Context.ConnectionId) g.HostConnection = null;
                var p = g.Players.Values.FirstOrDefault(p => p.ConnectionId == Context.ConnectionId);
                if (p is not null) p.ConnectionId = null;
                await store.Broadcast((string)value!, g);
            }
            finally { g.Gate.Release(); }
        }
        await base.OnDisconnectedAsync(exception);
    }
}
