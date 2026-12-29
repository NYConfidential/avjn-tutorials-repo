using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Data
{
    /*
    The row in reader.Reader that the saved themes belong to: the site's owner, known by the GitHub name they sign in
    with. The name is the setting Themes:Owner in appsettings.json.
    */
    public static class Owner
    {
        private const string Provider = "github";

        // The owner's row, or null before the first thing is saved.
        public static async Task<ReaderRow?> Find(
            ReaderDbContext database, IConfiguration configuration, CancellationToken cancellation)
        {
            var name = Name(configuration);

            return await database.Readers
                .AsNoTracking()
                .SingleOrDefaultAsync(r => r.Provider == Provider && r.ProviderUserId == name, cancellation);
        }

        // The owner's row, added first where there is none. Only a write calls this.
        public static async Task<ReaderRow> FindOrAdd(
            ReaderDbContext database, IConfiguration configuration, CancellationToken cancellation)
        {
            if (await Find(database, configuration, cancellation) is { } found)
            {
                return found;
            }

            var reader = new ReaderRow { Provider = Provider, ProviderUserId = Name(configuration) };
            database.Readers.Add(reader);
            await database.SaveChangesAsync(cancellation);
            return reader;
        }

        private static string Name(IConfiguration configuration) =>
            configuration["Themes:Owner"] ?? "NYConfidential";
    }
}
