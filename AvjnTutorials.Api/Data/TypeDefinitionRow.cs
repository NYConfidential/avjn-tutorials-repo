namespace AvjnTutorials.Api.Data
{
    // A row of content.TypeDefinition: a type's declaration and what it is for, stored once for each tutorial.
    public class TypeDefinitionRow
    {
        public required string TutorialKey { get; set; }

        // "Namespace.Type", or just the type's name.
        public required string TypeKey { get; set; }

        public required string TypeName { get; set; }

        public string? Namespace { get; set; }

        public required string Language { get; set; }

        // Null for a type the compiler generates; content.SubsectionType then holds the code.
        public string? Code { get; set; }

        public string? Description { get; set; }
    }
}
