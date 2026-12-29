using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Data
{
    /*
    EF Core's map of the reader tables that hold saved themes, the applied look and swatch order.
    database/reader/ defines them. It is kept apart from ContentDbContext, as these are the only tables the API writes.
    */
    public class ReaderDbContext(DbContextOptions<ReaderDbContext> options) : DbContext(options)
    {
        public DbSet<ReaderRow> Readers => Set<ReaderRow>();

        public DbSet<ThemeRow> Themes => Set<ThemeRow>();

        public DbSet<CurrentLookRow> CurrentLooks => Set<CurrentLookRow>();

        public DbSet<GroupOrderRow> GroupOrders => Set<GroupOrderRow>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            var reader = modelBuilder.Entity<ReaderRow>();
            reader.ToTable("Reader", "reader");
            reader.HasKey(r => r.ReaderId);
            reader.Property(r => r.Provider).IsUnicode(false).HasMaxLength(20);
            reader.Property(r => r.ProviderUserId).HasMaxLength(200);

            var theme = modelBuilder.Entity<ThemeRow>();
            theme.ToTable("Theme", "reader");
            theme.HasKey(t => t.ThemeId);
            theme.Property(t => t.Name).HasMaxLength(30);
            theme.Property(t => t.Scheme).IsUnicode(false).HasMaxLength(5);
            theme.Property(t => t.Part).IsUnicode(false).HasMaxLength(10);
            theme.Property(t => t.Kind).IsUnicode(false).HasMaxLength(6);
            theme.Property(t => t.RadialStart).IsUnicode(false).HasMaxLength(6);
            // A theme's colors are read and saved with it.
            theme.HasMany(t => t.Colors).WithOne().HasForeignKey(c => c.ThemeId);

            var color = modelBuilder.Entity<ThemeColorRow>();
            color.ToTable("ThemeColor", "reader");
            color.HasKey(c => new { c.ThemeId, c.Position });
            color.Property(c => c.Color).IsUnicode(false).IsFixedLength().HasMaxLength(7);

            var look = modelBuilder.Entity<CurrentLookRow>();
            look.ToTable("CurrentLook", "reader");
            look.HasKey(l => l.ReaderId);
            // The key is the reader's number, not one the database hands out.
            look.Property(l => l.ReaderId).ValueGeneratedNever();

            var order = modelBuilder.Entity<GroupOrderRow>();
            order.ToTable("GroupOrder", "reader");
            order.HasKey(o => new { o.ReaderId, o.GroupKey });
            order.Property(o => o.GroupKey).HasMaxLength(80);
        }
    }

    // A signed-in reader. So far the only one is the site's owner.
    public class ReaderRow
    {
        public int ReaderId { get; set; }

        public required string Provider { get; set; }

        public required string ProviderUserId { get; set; }
    }

    // A theme saved under a name. The setters fill it from what the app sends.
    public class ThemeRow
    {
        public int ThemeId { get; set; }

        public int ReaderId { get; set; }

        public string Name { get; set; } = "";

        // "light", "dark", or null for a theme that suits both.
        public string? Scheme { get; set; }

        public string Part { get; set; } = "";

        public string Kind { get; set; } = "";

        public short Angle { get; set; }

        public string RadialStart { get; set; } = "";

        public byte RadialSize { get; set; }

        public byte Strength { get; set; }

        public byte Fade { get; set; }

        public byte Saturation { get; set; }

        public int SortOrder { get; set; }

        public DateTime UpdatedAt { get; set; }

        public List<ThemeColorRow> Colors { get; set; } = [];
    }

    // One of a theme's colors, at its place along the gradient, from 1.
    public class ThemeColorRow
    {
        public int ThemeId { get; set; }

        public byte Position { get; set; }

        public required string Color { get; set; }
    }

    // The look in use, kept as the JSON the app sends.
    public class CurrentLookRow
    {
        public int ReaderId { get; set; }

        public string Look { get; set; } = "{}";

        public DateTime UpdatedAt { get; set; }
    }

    // The order of the swatches in one group, as a JSON list.
    public class GroupOrderRow
    {
        public int ReaderId { get; set; }

        public required string GroupKey { get; set; }

        public string Items { get; set; } = "[]";

        public DateTime UpdatedAt { get; set; }
    }
}
