using System.Text.Json.Serialization;
using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    // The answer has the same shape as the site's interview/module-NN.json, so the React app can use either.
    public record FollowUp(string Question, string Answer);

    public record InterviewItem(
        string Id,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? TopicId,
        string Question,
        string Answer,
        List<string> KeyPoints,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] CodeExample? Code,
        List<FollowUp> FollowUps,
        List<string> RelatedIds);

    public record ModuleInterview(string ModuleId, List<InterviewItem> Questions, List<CitedSource> Sources);

    // A module's interview questions, with their key points, follow-ups and cited pages.
    [ApiController]
    [Route("api/tutorials/{tutorialKey}/interview/{moduleId}")]
    public class InterviewController(ContentDbContext database) : ControllerBase
    {
        // One module's interview questions, such as /api/tutorials/csharp/interview/1.
        [HttpGet]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<ModuleInterview>> Get(
            string tutorialKey, string moduleId, CancellationToken cancellation)
        {
            // A module with no interview file is a 404, as it is on the site.
            var hasInterview = await database.Modules.AnyAsync(
                m => m.TutorialKey == tutorialKey && m.NodeId == moduleId && m.InterviewFile != null,
                cancellation);

            if (!hasInterview)
            {
                return NotFound();
            }

            /*
            Each table is read once, then the questions are put together here. questionsInModule isn't run by itself:
            the three queries after the first reuse it as a subquery, to pick only this module's rows.
            */
            var questionsInModule = database.InterviewQuestions.AsNoTracking()
                .Where(q => q.TutorialKey == tutorialKey && q.ModuleNodeId == moduleId);
            var questions = await questionsInModule
                .OrderBy(q => q.Position)
                .ToListAsync(cancellation);
            var keyPoints = await database.KeyPoints.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey
                    && questionsInModule.Any(q => q.QuestionId == r.QuestionId))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var followUps = await database.FollowUps.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey
                    && questionsInModule.Any(q => q.QuestionId == r.QuestionId))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var links = await database.InterviewQuestionLinks.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey
                    && questionsInModule.Any(q => q.QuestionId == r.QuestionId))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var sources = await database.CitedByAsync(tutorialKey, moduleId, "interview", cancellation);

            var keyPointsOf = keyPoints.ToLookup(r => r.QuestionId, r => r.Text);
            var followUpsOf = followUps.ToLookup(r => r.QuestionId);
            var linksOf = links.ToLookup(r => r.QuestionId, r => r.NodeId);

            // A code example is optional: its columns are all empty when there is none, hence the Code check.
            return new ModuleInterview(
                moduleId,
                questions.Select(q => new InterviewItem(
                    q.QuestionId,
                    q.TopicNodeId,
                    q.Question,
                    q.Answer,
                    keyPointsOf[q.QuestionId].ToList(),
                    q.Code is null
                        ? null
                        : new CodeExample(q.CodeTitle!, q.CodeLanguage!, q.Code, q.ExpectedOutput, q.IsRunnable),
                    followUpsOf[q.QuestionId].Select(f => new FollowUp(f.Question, f.Answer)).ToList(),
                    linksOf[q.QuestionId].ToList())).ToList(),
                sources);
        }
    }
}
