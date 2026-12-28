namespace AvjnTutorials.Api.Data
{
    // A row of content.Module: what only a module has. A module is also a row of content.Node, under the same NodeId.
    public class ModuleDetail
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        /*
        The paths of the module's JSON files, empty until written. The API doesn't open them: the content is in the
        tables. They are sent in the curriculum, and they tell each call whether it has anything to answer with.
        */
        public string? ContentFile { get; set; }

        public string? QuizFile { get; set; }

        public string? InterviewFile { get; set; }

        // Gives this module's topics their own quizzes and interview questions.
        public bool TopicPractice { get; set; }

        // The module holds titles only so far; the app marks it "soon".
        public bool OutlineOnly { get; set; }

        // The day the module's code examples were last compiled and run.
        public DateOnly? CheckedOn { get; set; }
    }
}
