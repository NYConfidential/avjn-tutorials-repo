using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace AvjnTutorials.Api.Controllers
{
    /// <summary>What the API sends for one tutorial.</summary>
    public record TutorialSummary(
        string Id, string Title, string Description, string? ContentHash, Dictionary<string, string>? ContentFiles);

    [ApiController]
    [Route("api/tutorials")]
    public class TutorialsController(ContentDbContext database) : ControllerBase
    {
        [HttpGet]
        public async Task<List<TutorialSummary>> Get(CancellationToken cancellation)
        {
            var tutorials = await database.Tutorials
                .AsNoTracking()
                .OrderBy(t => t.SortOrder)
                .ToListAsync(cancellation);

            return [.. tutorials.Select(t => new TutorialSummary(
                t.TutorialKey,
                t.Title,
                t.Description,
                t.ContentHash,
                t.ContentFiles is null ? null : JsonSerializer.Deserialize<Dictionary<string, string>>(t.ContentFiles)))];
        }
    }
}
