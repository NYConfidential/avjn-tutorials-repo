using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    /*
    What the API sends for one tutorial. The two content values let the app check that the database is up to date:
    it compares them with the same fingerprints of its own JSON files.
    */
    public record TutorialSummary(
        string Id, string Title, string Description, string? ContentHash, Dictionary<string, string>? ContentFiles);

    // GET /api/tutorials: the list of tutorials.
    [ApiController]
    [Route("api/tutorials")]
    public class TutorialsController(ContentDbContext database) : ControllerBase
    {
        /*
        Deliberately not cached, unlike the other calls: the app uses it to ask whether the database is behind,
        so it has to answer with what the database holds now.
        */
        [HttpGet]
        public async Task<List<TutorialSummary>> Get(CancellationToken cancellation)
        {
            // AsNoTracking, here and in every query: nothing is saved back, so EF needn't watch the rows for changes.
            var tutorials = await database.Tutorials
                .AsNoTracking()
                .OrderBy(t => t.SortOrder)
                .ToListAsync(cancellation);

            // Every tutorial's files in one query, then looked up by tutorial. A lookup is empty for a key it lacks.
            var files = (await database.TutorialFiles
                .AsNoTracking()
                .ToListAsync(cancellation))
                .ToLookup(f => f.TutorialKey);

            // A tutorial that was never synced has no rows, and is sent as null.
            return [.. tutorials.Select(t => new TutorialSummary(
                t.TutorialKey,
                t.Title,
                t.Description,
                t.ContentHash,
                files[t.TutorialKey].Any()
                    ? files[t.TutorialKey].ToDictionary(f => f.FilePath, f => f.ContentHash)
                    : null))];
        }
    }
}
