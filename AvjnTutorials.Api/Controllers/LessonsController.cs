using System.Text.Json.Serialization;
using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    /*
    The answer has the same shape as the site's lessons/module-NN.json, so the React app can use either.
    A module, lesson, topic or section is a BranchNode; a subsection is a SubsectionNode, which holds the teaching.
    */
    public record BranchNode(
        string Id,
        string Level,
        string Title,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Goal,
        string? ParentId,
        List<object> Children);

    public record SubsectionNode(
        string Id,
        string Level,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool Basic,
        string Title,
        string? ParentId,
        string Explanation,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] List<Declaration>? Declarations,
        List<CodeExample> CodeExamples,
        List<string> Pitfalls,
        Exercise Exercise,
        List<QuickQuestion> Quiz,
        List<CitedSource> Sources);

    public record Declaration(
        string Type,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Namespace,
        string Language,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Code);

    public record CodeExample(
        string Title,
        string Language,
        string Code,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? ExpectedOutput,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] bool? Runnable);

    public record Exercise(string Prompt, string StarterCode, List<string> Hints);

    public record QuickQuestion(
        string Id,
        string Question,
        List<string> Options,
        int AnswerIndex,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Explanation);

    public record CitedSource(string Name, string Url, string License);

    // Everything on one module's pages, as one tree. It is the biggest answer the API gives.
    [ApiController]
    [Route("api/tutorials/{tutorialKey}/lessons/{moduleId}")]
    public class LessonsController(ContentDbContext database) : ControllerBase
    {
        // The table stores a level as 1 to 5; the JSON names it.
        private static readonly string[] LevelNames = ["module", "lesson", "topic", "section", "subsection"];

        // One module's lessons with everything on their pages, such as /api/tutorials/csharp/lessons/1.
        [HttpGet]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<BranchNode>> Get(
            string tutorialKey, string moduleId, CancellationToken cancellation)
        {
            // A cheap check first: an unknown module, or one with nothing written yet, is a 404.
            var hasContent = await database.Modules.AnyAsync(
                m => m.TutorialKey == tutorialKey && m.NodeId == moduleId && m.ContentFile != null,
                cancellation);

            if (!hasContent)
            {
                return NotFound();
            }

            /*
            An ID shows where a node sits: everything inside module 1 has an ID that starts with "1.".
            The dot keeps module 10 out. So each table can be filtered without walking the tree in SQL.
            */
            var inside = moduleId + ".";

            /*
            Each table is read once, then the tree is put together here. One big join would repeat every explanation
            for each example, pitfall and hint it has. Position keeps a subsection's items in the file's order.
            */
            var nodes = await database.Nodes.AsNoTracking()
                .Where(n => n.TutorialKey == tutorialKey && (n.NodeId == moduleId || n.NodeId.StartsWith(inside)))
                .OrderBy(n => n.SortOrder)
                .ToListAsync(cancellation);
            var subsections = await database.Subsections.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey && r.NodeId.StartsWith(inside))
                .ToDictionaryAsync(r => r.NodeId, cancellation);
            var examples = await database.CodeExamples.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey && r.NodeId.StartsWith(inside))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var pitfalls = await database.Pitfalls.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey && r.NodeId.StartsWith(inside))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var hints = await database.ExerciseHints.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey && r.NodeId.StartsWith(inside))
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            // A type's name is in TypeDefinition, once for the tutorial, so it is joined to each place that lists it.
            var types = await database.SubsectionTypes.AsNoTracking()
                .Where(r => r.TutorialKey == tutorialKey && r.NodeId.StartsWith(inside))
                .Join(database.TypeDefinitions,
                    r => new { r.TutorialKey, r.TypeKey },
                    d => new { d.TutorialKey, d.TypeKey },
                    (r, d) => new { r.NodeId, r.Position, r.Code, d.TypeName, d.Namespace, d.Language })
                .OrderBy(r => r.Position)
                .ToListAsync(cancellation);
            var questions = await database.QuizQuestions.AsNoTracking()
                .Where(q => q.TutorialKey == tutorialKey && q.SubsectionNodeId!.StartsWith(inside))
                .OrderBy(q => q.Position)
                .ToListAsync(cancellation);

            // Options don't say which subsection they are in, so they are picked through their questions.
            var options = await database.QuizOptions.AsNoTracking()
                .Where(o => o.TutorialKey == tutorialKey
                    && database.QuizQuestions.Any(q => q.TutorialKey == tutorialKey
                        && q.QuestionId == o.QuestionId
                        && q.SubsectionNodeId!.StartsWith(inside)))
                .OrderBy(o => o.Position)
                .ToListAsync(cancellation);
            var sources = await database.SourceUses.AsNoTracking()
                .Include(u => u.Source)
                .Where(u => u.TutorialKey == tutorialKey && u.UsedIn == "lesson" && u.NodeId.StartsWith(inside))
                .OrderBy(u => u.Position)
                .ToListAsync(cancellation);

            // Group each table's rows by owner, so building a subsection needs no more queries.
            var children = nodes.Where(n => n.ParentNodeId != null).ToLookup(n => n.ParentNodeId!);
            var examplesOf = examples.ToLookup(r => r.NodeId);
            var pitfallsOf = pitfalls.ToLookup(r => r.NodeId, r => r.Text);
            var hintsOf = hints.ToLookup(r => r.NodeId, r => r.Text);
            var typesOf = types.ToLookup(r => r.NodeId);
            var questionsOf = questions.ToLookup(q => q.SubsectionNodeId!);
            var optionsOf = options.ToLookup(o => o.QuestionId);
            var sourcesOf = sources.ToLookup(u => u.NodeId);

            /*
            Two local functions build the tree. They can use the lookups above without having them passed in.
            This one builds a page of teaching, the bottom of the tree.
            */
            SubsectionNode Subsection(Node node)
            {
                var id = node.NodeId;
                var content = subsections[id];
                var declarations = typesOf[id]
                    .Select(t => new Declaration(t.TypeName, t.Namespace, t.Language, t.Code))
                    .ToList();

                // Declarations is left out altogether when there are none, as in the JSON files.
                return new SubsectionNode(
                    id,
                    "subsection",
                    content.IsBasic,
                    node.Title,
                    node.ParentNodeId,
                    content.Explanation,
                    declarations.Count > 0 ? declarations : null,
                    examplesOf[id]
                        .Select(e => new CodeExample(e.Title, e.Language, e.Code, e.ExpectedOutput, e.IsRunnable))
                        .ToList(),
                    pitfallsOf[id].ToList(),
                    new Exercise(content.ExercisePrompt, content.StarterCode, hintsOf[id].ToList()),
                    questionsOf[id]
                        .Select(q =>
                        {
                            var choices = optionsOf[q.QuestionId].ToList();

                            return new QuickQuestion(
                                q.QuestionId,
                                q.Prompt,
                                choices.Select(o => o.Text).ToList(),
                                // The answer is sent as the correct option's place in the list, counting from 0.
                                choices.FindIndex(o => o.IsCorrect),
                                q.Explanation);
                        })
                        .ToList(),
                    sourcesOf[id]
                        .Select(u => new CitedSource(u.Source.Name, u.Source.Url, u.Source.License))
                        .ToList());
            }

            /*
            This one builds every level above a subsection, calling itself for the children.
            They are typed as object so that the JSON includes the fields of whichever record each child really is.
            */
            BranchNode Branch(Node node) => new(
                node.NodeId,
                LevelNames[node.Level - 1],
                node.Title,
                node.Goal,
                node.ParentNodeId,
                children[node.NodeId]
                    .Select(child => child.Level == 5 ? (object)Subsection(child) : Branch(child))
                    .ToList());

            return Branch(nodes.Single(n => n.NodeId == moduleId));
        }
    }
}
