using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    // The answers have the same shape as the site's types.json and descriptions.json: each type's name with its text.

    [ApiController]
    [Route("api/tutorials/{tutorialKey}")]
    public class TypesController(ContentDbContext database) : ControllerBase
    {
        /// <summary>The declaration of each type a tutorial's lessons list, such as /api/tutorials/csharp/types.</summary>
        [HttpGet("types")]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<Dictionary<string, string>>> GetTypes(
            string tutorialKey, CancellationToken cancellation)
        {
            if (!await TutorialExistsAsync(tutorialKey, cancellation))
            {
                return NotFound();
            }

            return await database.TypeDefinitions.AsNoTracking()
                .Where(t => t.TutorialKey == tutorialKey && t.Code != null)
                .ToDictionaryAsync(t => t.TypeKey, t => t.Code!, cancellation);
        }

        /// <summary>What each of those types is for. A tutorial with no descriptions answers with an empty list.</summary>
        [HttpGet("descriptions")]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<Dictionary<string, string>>> GetDescriptions(
            string tutorialKey, CancellationToken cancellation)
        {
            if (!await TutorialExistsAsync(tutorialKey, cancellation))
            {
                return NotFound();
            }

            return await database.TypeDefinitions.AsNoTracking()
                .Where(t => t.TutorialKey == tutorialKey && t.Description != null)
                .ToDictionaryAsync(t => t.TypeKey, t => t.Description!, cancellation);
        }

        private Task<bool> TutorialExistsAsync(string tutorialKey, CancellationToken cancellation) =>
            database.Tutorials.AnyAsync(t => t.TutorialKey == tutorialKey, cancellation);
    }
}
