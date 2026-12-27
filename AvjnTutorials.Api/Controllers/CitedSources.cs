using AvjnTutorials.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    /// <summary>The pages a module's quiz file or interview file cites.</summary>
    public static class CitedSources
    {
        public static Task<List<CitedSource>> CitedByAsync(
            this ContentDbContext database,
            string tutorialKey,
            string moduleId,
            string usedIn,
            CancellationToken cancellation) =>
            database.SourceUses.AsNoTracking()
                .Where(u => u.TutorialKey == tutorialKey && u.NodeId == moduleId && u.UsedIn == usedIn)
                .OrderBy(u => u.Position)
                .Select(u => new CitedSource(u.Source.Name, u.Source.Url, u.Source.License))
                .ToListAsync(cancellation);
    }
}
