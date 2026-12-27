using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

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

            // ContentFiles is stored as JSON text, so it is turned back into an object here, after the query.
            return [.. tutorials.Select(t => new TutorialSummary(
                t.TutorialKey,
                t.Title,
                t.Description,
                t.ContentHash,
                t.ContentFiles is null ? null : JsonSerializer.Deserialize<Dictionary<string, string>>(t.ContentFiles)))];
        }
    }
}
