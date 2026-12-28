using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Data
{
    /*
    EF Core's map of the content tables. The database/ project creates them, so there are no EF migrations here:
    when a table changes there, the matching row class and mapping are changed by hand.
    A column the API doesn't use is simply not mapped.
    */
    public class ContentDbContext(DbContextOptions<ContentDbContext> options) : DbContext(options)
    {
        // One DbSet for each table the controllers query. Source has none: it is reached through SourceUse.
        public DbSet<Tutorial> Tutorials => Set<Tutorial>();

        public DbSet<TutorialFile> TutorialFiles => Set<TutorialFile>();

        public DbSet<Node> Nodes => Set<Node>();

        public DbSet<ModuleDetail> Modules => Set<ModuleDetail>();

        public DbSet<SubsectionRow> Subsections => Set<SubsectionRow>();

        public DbSet<CodeExampleRow> CodeExamples => Set<CodeExampleRow>();

        public DbSet<PitfallRow> Pitfalls => Set<PitfallRow>();

        public DbSet<ExerciseHintRow> ExerciseHints => Set<ExerciseHintRow>();

        public DbSet<SubsectionTypeRow> SubsectionTypes => Set<SubsectionTypeRow>();

        public DbSet<QuizQuestionRow> QuizQuestions => Set<QuizQuestionRow>();

        public DbSet<QuizOptionRow> QuizOptions => Set<QuizOptionRow>();

        public DbSet<SourceUseRow> SourceUses => Set<SourceUseRow>();

        public DbSet<QuizRow> Quizzes => Set<QuizRow>();

        public DbSet<QuizQuestionLinkRow> QuizQuestionLinks => Set<QuizQuestionLinkRow>();

        public DbSet<InterviewQuestionRow> InterviewQuestions => Set<InterviewQuestionRow>();

        public DbSet<KeyPointRow> KeyPoints => Set<KeyPointRow>();

        public DbSet<FollowUpRow> FollowUps => Set<FollowUpRow>();

        public DbSet<InterviewQuestionLinkRow> InterviewQuestionLinks => Set<InterviewQuestionLinkRow>();

        public DbSet<TypeDefinitionRow> TypeDefinitions => Set<TypeDefinitionRow>();

        /*
        The classes are named differently from the tables, so each one is told its table (in the content schema)
        and its key. Most keys start with TutorialKey, as each tutorial numbers its own nodes and questions.
        */
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            var tutorial = modelBuilder.Entity<Tutorial>();
            tutorial.ToTable("Tutorial", "content");
            tutorial.HasKey(t => t.TutorialKey);
            // The column is varchar, not nvarchar.
            tutorial.Property(t => t.TutorialKey).IsUnicode(false).HasMaxLength(20);
            tutorial.Property(t => t.ContentHash).IsUnicode(false).IsFixedLength().HasMaxLength(64);

            var file = modelBuilder.Entity<TutorialFile>();
            file.ToTable("TutorialFile", "content");
            file.HasKey(f => new { f.TutorialKey, f.FilePath });
            file.Property(f => f.TutorialKey).IsUnicode(false).HasMaxLength(20);
            file.Property(f => f.ContentHash).IsUnicode(false).IsFixedLength().HasMaxLength(64);

            var node = modelBuilder.Entity<Node>();
            node.ToTable("Node", "content");
            node.HasKey(n => new { n.TutorialKey, n.NodeId });
            node.Property(n => n.TutorialKey).IsUnicode(false).HasMaxLength(20);
            node.Property(n => n.NodeId).IsUnicode(false).HasMaxLength(30);
            node.Property(n => n.ParentNodeId).IsUnicode(false).HasMaxLength(30);

            var module = modelBuilder.Entity<ModuleDetail>();
            module.ToTable("Module", "content");
            module.HasKey(m => new { m.TutorialKey, m.NodeId });
            module.Property(m => m.TutorialKey).IsUnicode(false).HasMaxLength(20);
            module.Property(m => m.NodeId).IsUnicode(false).HasMaxLength(30);

            modelBuilder.Entity<SubsectionRow>().ToTable("Subsection", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId });
            modelBuilder.Entity<CodeExampleRow>().ToTable("CodeExample", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId, r.Position });
            modelBuilder.Entity<PitfallRow>().ToTable("Pitfall", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId, r.Position });
            modelBuilder.Entity<ExerciseHintRow>().ToTable("ExerciseHint", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId, r.Position });
            modelBuilder.Entity<SubsectionTypeRow>().ToTable("SubsectionType", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId, r.Position });
            modelBuilder.Entity<QuizQuestionRow>().ToTable("QuizQuestion", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId });
            modelBuilder.Entity<QuizOptionRow>().ToTable("QuizOption", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId, r.Position });
            modelBuilder.Entity<SourceRow>().ToTable("Source", "content")
                .HasKey(r => r.SourceId);
            modelBuilder.Entity<SourceUseRow>().ToTable("SourceUse", "content")
                .HasKey(r => new { r.TutorialKey, r.NodeId, r.UsedIn, r.Position });
            modelBuilder.Entity<QuizRow>().ToTable("Quiz", "content")
                .HasKey(r => new { r.TutorialKey, r.QuizId });
            modelBuilder.Entity<QuizQuestionLinkRow>().ToTable("QuizQuestion_Link", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId, r.Position });
            modelBuilder.Entity<InterviewQuestionRow>().ToTable("InterviewQuestion", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId });
            modelBuilder.Entity<KeyPointRow>().ToTable("KeyPoint", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId, r.Position });
            modelBuilder.Entity<FollowUpRow>().ToTable("FollowUp", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId, r.Position });
            modelBuilder.Entity<InterviewQuestionLinkRow>().ToTable("InterviewQuestion_Link", "content")
                .HasKey(r => new { r.TutorialKey, r.QuestionId, r.Position });
            modelBuilder.Entity<TypeDefinitionRow>().ToTable("TypeDefinition", "content")
                .HasKey(r => new { r.TutorialKey, r.TypeKey });

            /*
            The ID columns are all varchar, but EF assumes nvarchar for a string. SQL Server would then convert the column
            to compare them, which stops it using its indexes. Saying they aren't Unicode avoids that.
            */
            string[] idColumns =
                ["TutorialKey", "NodeId", "SubsectionNodeId", "ModuleNodeId", "QuizId", "QuestionId", "UsedIn"];

            foreach (var property in modelBuilder.Model.GetEntityTypes().SelectMany(e => e.GetProperties()))
            {
                if (idColumns.Contains(property.Name))
                {
                    property.SetIsUnicode(false);
                }
            }
        }
    }
}
