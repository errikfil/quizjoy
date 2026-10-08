using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace Quiz.Api;

public static class QuizCatalog
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    public static readonly QuizDefinition[] Featured = [
        new("web-starter", "Web development essentials", "Από τον browser στον server. Πόσο καλά γνωρίζεις το web;", "Τεχνολογία", "purple", [
            new("Ποια τεχνολογία προσφέρει real-time επικοινωνία στο .NET;", ["Entity Framework", "SignalR", "Tailwind CSS", "MySQL"], 1),
            new("Τι σημαίνει το HTML;", ["HyperText Markup Language", "High Tech Modern Layout", "Hyper Transfer Machine Link", "Home Tool Markup Language"], 0),
            new("Ποιος HTTP κωδικός σημαίνει ότι ένας πόρος δεν βρέθηκε;", ["200", "301", "404", "500"], 2),
            new("Ποια React λειτουργία κρατάει την κατάσταση ενός component;", ["useState", "SELECT", "addEventListener", "className"], 0),
            new("Ποιο εργαλείο χρησιμοποιούμε για version control;", ["Figma", "MySQL", "Postman", "Git"], 3)
        ], true),
        new("world-explorer", "Around the world", "Ένα ταξίδι γνώσεων: πόλεις, χώρες και απίθανα μέρη.", "Γεωγραφία", "blue", [
            new("Ποια είναι η πρωτεύουσα της Ιαπωνίας;", ["Σεούλ", "Τόκιο", "Πεκίνο", "Μπανγκόκ"], 1),
            new("Ποιος είναι ο μεγαλύτερος ωκεανός;", ["Ατλαντικός", "Ινδικός", "Ειρηνικός", "Αρκτικός"], 2),
            new("Σε ποια ήπειρο βρίσκεται η Αίγυπτος;", ["Ευρώπη", "Ασία", "Νότια Αμερική", "Αφρική"], 3),
            new("Ποια χώρα έχει σχήμα μπότας στον χάρτη;", ["Ιταλία", "Ισπανία", "Ελλάδα", "Γαλλία"], 0)
        ], true),
        new("science-lab", "Small questions. Big discoveries.", "Επιστήμη στην καθημερινότητα, με μια δόση περιέργειας.", "Επιστήμη", "green", [
            new("Ποιο είναι το χημικό σύμβολο του οξυγόνου;", ["Ox", "O", "Og", "Om"], 1),
            new("Πόσοι πλανήτες υπάρχουν στο ηλιακό μας σύστημα;", ["7", "9", "8", "10"], 2),
            new("Ποιο όργανο αντλεί το αίμα στο σώμα;", ["Πνεύμονες", "Εγκέφαλος", "Ήπαρ", "Καρδιά"], 3),
            new("Ποια δύναμη μας κρατάει στη Γη;", ["Βαρύτητα", "Μαγνητισμός", "Τριβή", "Άνωση"], 0)
        ], true)
    ];
    public static string? Validate(QuizInput input)
    {
        if (string.IsNullOrWhiteSpace(input.Title) || input.Title.Trim().Length > 100) return "Ο τίτλος πρέπει να έχει 1–100 χαρακτήρες.";
        if (input.Description is null || input.Description.Length > 500) return "Η περιγραφή πρέπει να έχει έως 500 χαρακτήρες.";
        if (input.Category is null || input.Category.Length > 40) return "Μη έγκυρη κατηγορία.";
        if (input.Theme is not ("purple" or "blue" or "green" or "orange")) return "Μη έγκυρο θέμα.";
        if (input.Questions is null || input.Questions.Length is < 1 or > 30) return "Πρόσθεσε 1–30 ερωτήσεις.";
        foreach (var q in input.Questions)
            if (q is null || string.IsNullOrWhiteSpace(q.Text) || q.Text.Length > 250 || q.Options is null || q.Options.Length != 4 || q.Options.Any(o => string.IsNullOrWhiteSpace(o) || o.Length > 120) || q.CorrectOption is < 0 or > 3 || q.TimeLimit is < 5 or > 120)
                return "Κάθε ερώτηση χρειάζεται κείμενο, 4 απαντήσεις, σωστή επιλογή και χρόνο 5–120 δευτερολέπτων.";
        return null;
    }
    public static QuizDefinition From(string id, QuizInput input) => new(id, input.Title.Trim(), input.Description.Trim(), input.Category.Trim(), input.Theme, input.Questions.Select(q => q with { Text = q.Text.Trim(), Options = q.Options.Select(o => o.Trim()).ToArray() }).ToArray());
    public static object Summary(QuizDefinition q) => new { q.Id, q.Title, q.Description, q.Category, q.Theme, questionCount = q.Questions.Length, q.Featured };
    public static async Task<QuizDefinition?> Find(QuizDb db, string id)
    {
        var featured = Featured.FirstOrDefault(q => q.Id == id);
        if (featured is not null) return featured;
        var document = await db.Quizzes.AsNoTracking().FirstOrDefaultAsync(q => q.Id == id);
        return document is null ? null : JsonSerializer.Deserialize<QuizDefinition>(document.Content, Json);
    }
}
