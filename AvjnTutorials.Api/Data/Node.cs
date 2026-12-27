namespace AvjnTutorials.Api.Data
{
    /*
    A row of content.Node: one place in a contents menu. Every level of every tutorial is in this one table,
    and ParentNodeId makes it a tree.
    */
    public class Node
    {
        public required string TutorialKey { get; set; }

        public required string NodeId { get; set; }

        public string? ParentNodeId { get; set; }

        // 1 module, 2 lesson, 3 topic, 4 section, 5 subsection.
        public byte Level { get; set; }

        // The order among the nodes with the same parent.
        public int SortOrder { get; set; }

        public required string Title { get; set; }

        // Only a lesson has one.
        public string? Goal { get; set; }
    }
}
