using System.Text.Json.Serialization;
using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    /*
    The answer has the same shape as the site's curriculum.json, so the React app can use either.
    These records are that shape, from the smallest part up.
    */
    public record TopicOutline(string Id, int Order, string Title);

    public record LessonOutline(string Id, int Order, string Title, List<TopicOutline> Topics);

    // The JsonIgnore attributes leave a value out when it is empty or false, as the JSON files do.
    public record ModuleOutline(
        string Id,
        int Order,
        string Title,
        string? ContentFile,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? QuizFile,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? InterviewFile,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool TopicPractice,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool OutlineOnly,
        [property: JsonPropertyName("checked"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] DateOnly? CheckedOn,
        List<LessonOutline> Lessons);

    public record Curriculum(int Version, string Title, List<ModuleOutline> Modules);

    // A tutorial's contents menu, without the teaching itself (that is LessonsController).
    [ApiController]
    [Route("api/tutorials/{tutorialKey}/curriculum")]
    public class CurriculumController(ContentDbContext database) : ControllerBase
    {
        /*
        A tutorial's modules, with their lessons and topics.
        The CancellationToken stops the queries if the caller gives up and closes the connection.
        */
        [HttpGet]
        [OutputCache(PolicyName = ContentCaching.Policy)]
        public async Task<ActionResult<Curriculum>> Get(string tutorialKey, CancellationToken cancellation)
        {
            var tutorial = await database.Tutorials
                .AsNoTracking()
                .SingleOrDefaultAsync(t => t.TutorialKey == tutorialKey, cancellation);

            if (tutorial is null)
            {
                return NotFound();
            }

            /*
            The whole menu is in one table, Node, where each row points to its parent. Levels 1 to 3 are all the outline
            needs. The nodes and the module details are each read in one query, and the tree is put together here,
            which avoids a query for every module and lesson.
            */
            var nodes = await database.Nodes
                .AsNoTracking()
                .Where(n => n.TutorialKey == tutorialKey && n.Level <= 3)
                .OrderBy(n => n.SortOrder)
                .ToListAsync(cancellation);
            var details = await database.Modules
                .AsNoTracking()
                .Where(m => m.TutorialKey == tutorialKey)
                .ToDictionaryAsync(m => m.NodeId, cancellation);

            /*
            A lookup groups the rows by parent and keeps their sort order. Modules have no parent, so they are under null.
            A node with no children gets an empty list, not an error.
            */
            var children = nodes.ToLookup(n => n.ParentNodeId);
            var modules = children[null].Select(module =>
            {
                var detail = details[module.NodeId];
                var lessons = children[module.NodeId].Select(lesson => new LessonOutline(
                    lesson.NodeId,
                    lesson.SortOrder,
                    lesson.Title,
                    children[lesson.NodeId]
                        .Select(topic => new TopicOutline(topic.NodeId, topic.SortOrder, topic.Title))
                        .ToList()));

                return new ModuleOutline(
                    module.NodeId,
                    module.SortOrder,
                    module.Title,
                    detail.ContentFile,
                    detail.QuizFile,
                    detail.InterviewFile,
                    detail.TopicPractice,
                    detail.OutlineOnly,
                    detail.CheckedOn,
                    lessons.ToList());
            });

            return new Curriculum(tutorial.CurriculumVersion, tutorial.CurriculumTitle, modules.ToList());
        }
    }
}
