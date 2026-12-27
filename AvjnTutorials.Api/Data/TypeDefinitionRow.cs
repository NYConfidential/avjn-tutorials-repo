namespace AvjnTutorials.Api.Data
{
    /// <summary>A row of content.TypeDefinition: a type's declaration and what it is for.</summary>
    public class TypeDefinitionRow
    {
        public required string TutorialKey { get; set; }

        /// <summary>"Namespace.Type", or just the type's name.</summary>
        public required string TypeKey { get; set; }

        public string? Code { get; set; }

        public string? Description { get; set; }
    }
}
