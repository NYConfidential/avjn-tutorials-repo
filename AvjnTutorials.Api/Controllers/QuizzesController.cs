using System.Text.Json.Serialization;
using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    // The answer has the same shape as the site's quizzes/module-NN.json, so the React app can use either.

    public record QuizQuestion(
        string Id,
        string Kind,
        string Prompt,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Code,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Language,
        List<string> Options,
        List<int> Correct,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Explanation,
        List<string> RelatedIds);

    public record Quiz(
        string Id,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? TopicId,
        string Title,
        string Description,
        List<QuizQuestion> Questions);

    public record ModuleQuizzes(string ModuleId, List<Quiz> Quizzes, List<CitedSource> Sources);

    [ApiController]
    [Route("api/tutorials/{tutorialKey}/quizzes/{moduleId}")]
    public class QuizzesController(ContentDbContext database) : ControllerBase
    {
        /// <summary>One module's quizzes, such as /api/tutorials/csharp/quizzes/1.</summary>
        [HttpGet]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<ModuleQuizzes>> Get(
            string tutorialKey, string moduleId, CancellationToken cancellation)
        {
            var hasQuizzes = await database.Modules.AnyAsync(
                m => m.TutorialKey == tutorialKey && m.NodeId == moduleId && m.QuizFile != null,
                cancellation);

            if (!hasQuizzes)
            {
                return NotFound();
            }

            // Each table is read once, then the quizzes are put together here.
            var quizzes = await database.Quizzes.AsNoTracking()
                .Where(q => q.TutorialKey == tutorialKey && q.ModuleNodeId == moduleId)
                .OrderBy(q => q.Position)
                .ToListAsync(cancellation);
            var questionsInModule = database.QuizQuestions.AsNoTracking()
                .Where(q => q.TutorialKey == tutorialKey && database.Quizzes.Any(z => z.TutorialKey == tutorialKey
                    && z.QuizId == q.QuizId
                    && z.ModuleNodeId == moduleId));
            var questions = await questionsInModule
                .OrderBy(q => q.Position)
                .ToListAsync(cancellation);
            var options = await database.QuizOptions.AsNoTracking()
                .Where(o => o.TutorialKey == tutorialKey
                    && questionsInModule.Any(q => q.QuestionId == o.QuestionId))
                .OrderBy(o => o.Position)
                .ToListAsync(cancellation);
            var links = await database.QuizQuestionLinks.AsNoTracking()
                .Where(l => l.TutorialKey == tutorialKey
                    && questionsInModule.Any(q => q.QuestionId == l.QuestionId))
                .OrderBy(l => l.Position)
                .ToListAsync(cancellation);
            var sources = await database.CitedByAsync(tutorialKey, moduleId, "quizzes", cancellation);

            var questionsOf = questions.ToLookup(q => q.QuizId!);
            var optionsOf = options.ToLookup(o => o.QuestionId);
            var linksOf = links.ToLookup(l => l.QuestionId, l => l.NodeId);

            QuizQuestion Question(QuizQuestionRow question)
            {
                var choices = optionsOf[question.QuestionId].ToList();

                return new QuizQuestion(
                    question.QuestionId,
                    question.Kind,
                    question.Prompt,
                    question.Code,
                    question.Language,
                    choices.Select(o => o.Text).ToList(),
                    // The files count the options from 0; the table counts them from 1.
                    choices.Where(o => o.IsCorrect).Select(o => o.Position - 1).ToList(),
                    question.Explanation,
                    linksOf[question.QuestionId].ToList());
            }

            return new ModuleQuizzes(
                moduleId,
                quizzes.Select(quiz => new Quiz(
                    quiz.QuizId,
                    quiz.TopicNodeId,
                    quiz.Title,
                    quiz.Description,
                    questionsOf[quiz.QuizId].Select(Question).ToList())).ToList(),
                sources);
        }
    }
}
