using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Data
{
    /// <summary>The content tables. The database/ project creates them, so there are no EF migrations here.</summary>
    public class ContentDbContext(DbContextOptions<ContentDbContext> options) : DbContext(options)
    {
        public DbSet<Tutorial> Tutorials => Set<Tutorial>();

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

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            var tutorial = modelBuilder.Entity<Tutorial>();
            tutorial.ToTable("Tutorial", "content");
            tutorial.HasKey(t => t.TutorialKey);
            // The column is varchar, not nvarchar.
            tutorial.Property(t => t.TutorialKey).IsUnicode(false).HasMaxLength(20);
            tutorial.Property(t => t.ContentHash).IsUnicode(false).IsFixedLength().HasMaxLength(64);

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

            // The ID columns are all varchar. Saying so lets the database use its indexes when searching by them.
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
