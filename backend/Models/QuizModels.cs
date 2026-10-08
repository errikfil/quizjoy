using Microsoft.EntityFrameworkCore;

namespace Quiz.Api;

public record Question(string Text, string[] Options, int CorrectOption, int TimeLimit = 20);
public record QuizInput(string Title, string Description, string Category, string Theme, Question[] Questions);
public record QuizDefinition(string Id, string Title, string Description, string Category, string Theme, Question[] Questions, bool Featured = false);
public record SessionInput(string QuizId);
public class QuizDocument
{
    public string Id { get; set; } = "";
    public string Content { get; set; } = "";
    public string OwnerToken { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
public class GameResult
{
    public int Id { get; set; }
    public string Pin { get; set; } = "";
    public string Nickname { get; set; } = "";
    public int Score { get; set; }
}
public class QuizDb(DbContextOptions<QuizDb> options) : DbContext(options)
{
    public DbSet<GameResult> Results => Set<GameResult>();
    public DbSet<QuizDocument> Quizzes => Set<QuizDocument>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<QuizDocument>().Property(q => q.Id).HasMaxLength(36);
        builder.Entity<QuizDocument>().Property(q => q.OwnerToken).HasMaxLength(64);
    }
}
