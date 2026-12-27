using AvjnTutorials.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    /*
    The pages a module's quiz file or interview file cites. It is an extension method on the database context,
    so that QuizzesController and InterviewController share one query.
    */
    public static class CitedSources
    {
        /*
        usedIn says which file is meant: "quizzes" or "interview". (Lessons use "lesson" and read the table themselves.)
        Picking u.Source's columns inside Select makes EF join the Source table, so no Include is needed.
        */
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
