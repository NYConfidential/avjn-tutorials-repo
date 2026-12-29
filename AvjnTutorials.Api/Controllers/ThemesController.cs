using System.Text.Json;
using System.Text.RegularExpressions;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    // A saved theme as it is sent and received. The id is only sent; the one in the address counts.
    public record ThemeDto(
        int? Id,
        string? Name,
        string? Scheme,
        string? Part,
        string? Kind,
        int Angle,
        string? RadialStart,
        int RadialSize,
        int Strength,
        int Fade,
        int Saturation,
        List<string>? Colors);

    // Everything the app needs to show the owner's themes, in one answer.
    public record ThemesAnswer(
        List<ThemeDto> Themes,
        JsonElement? Current,
        Dictionary<string, JsonElement> GroupOrders);

    // The new order of the saved themes, first to last.
    public record ThemeOrderDto(List<int>? Ids);

    /*
    The saved themes, the applied look and the order of the themes. Anyone can read them, so every visitor sees
    the owner's themes; only the owner can change them (see OwnerOnly.cs). The rows belong to one reader, the owner.
    Nothing here is cached, as a change has to show at once.
    */
    [ApiController]
    [Route("api/themes")]
    public partial class ThemesController(ReaderDbContext database, IConfiguration configuration) : ControllerBase
    {
        // The most a request body may hold.
        private const int BodyLimit = 64_000;

        // The most characters of JSON kept for the applied look.
        private const int LookLimit = 4_000;

        // GET /api/themes
        [HttpGet]
        [ResponseCache(NoStore = true)]
        public async Task<ThemesAnswer> Get(CancellationToken cancellation)
        {
            var reader = await Owner.Find(database, configuration, cancellation);

            // Nothing has been saved yet.
            if (reader is null)
            {
                return new ThemesAnswer([], null, []);
            }

            var themes = await database.Themes
                .AsNoTracking()
                .Include(t => t.Colors)
                .Where(t => t.ReaderId == reader.ReaderId)
                .OrderBy(t => t.SortOrder)
                .ThenBy(t => t.ThemeId)
                .ToListAsync(cancellation);

            var look = await database.CurrentLooks
                .AsNoTracking()
                .SingleOrDefaultAsync(l => l.ReaderId == reader.ReaderId, cancellation);

            var orders = await database.GroupOrders
                .AsNoTracking()
                .Where(o => o.ReaderId == reader.ReaderId)
                .ToListAsync(cancellation);

            // The stored JSON goes out as JSON, not as a string holding JSON.
            return new ThemesAnswer(
                [.. themes.Select(ToDto)],
                look is null ? null : JsonSerializer.Deserialize<JsonElement>(look.Look),
                orders.ToDictionary(o => o.GroupKey, o => JsonSerializer.Deserialize<JsonElement>(o.Items)));
        }

        // POST /api/themes saves a new theme, at the end of the list.
        [HttpPost]
        [OwnerOnly]
        [RequestSizeLimit(BodyLimit)]
        public async Task<ActionResult<ThemeDto>> Create(ThemeDto body, CancellationToken cancellation)
        {
            if (Problems(body) is { } problem)
            {
                return BadRequest(problem);
            }

            var reader = await Owner.FindOrAdd(database, configuration, cancellation);
            var last = await database.Themes
                .Where(t => t.ReaderId == reader.ReaderId)
                .MaxAsync(t => (int?)t.SortOrder, cancellation);

            var theme = new ThemeRow { ReaderId = reader.ReaderId, SortOrder = (last ?? -1) + 1 };
            Fill(theme, body);
            database.Themes.Add(theme);

            if (!await SaveUnlessNameTaken(cancellation))
            {
                return Conflict("A theme with this name already exists.");
            }

            return StatusCode(StatusCodes.Status201Created, ToDto(theme));
        }

        // PUT /api/themes/{id} replaces a theme's name, colors and style. Its place in the list stays.
        [HttpPut("{id:int}")]
        [OwnerOnly]
        [RequestSizeLimit(BodyLimit)]
        public async Task<ActionResult<ThemeDto>> Replace(int id, ThemeDto body, CancellationToken cancellation)
        {
            if (Problems(body) is { } problem)
            {
                return BadRequest(problem);
            }

            var theme = await FindTheme(id, cancellation);

            if (theme is null)
            {
                return NotFound();
            }

            Fill(theme, body);

            if (!await SaveUnlessNameTaken(cancellation))
            {
                return Conflict("A theme with this name already exists.");
            }

            return ToDto(theme);
        }

        // DELETE /api/themes/{id}. The database deletes its colors with it.
        [HttpDelete("{id:int}")]
        [OwnerOnly]
        public async Task<IActionResult> Delete(int id, CancellationToken cancellation)
        {
            var theme = await FindTheme(id, cancellation);

            if (theme is null)
            {
                return NotFound();
            }

            database.Themes.Remove(theme);
            await database.SaveChangesAsync(cancellation);
            return NoContent();
        }

        /*
        PUT /api/themes/order, with {"ids":[3,1,2]}. The listed themes take that order;
        any left out follow them in the order they had.
        */
        [HttpPut("order")]
        [OwnerOnly]
        [RequestSizeLimit(BodyLimit)]
        public async Task<IActionResult> Order(ThemeOrderDto body, CancellationToken cancellation)
        {
            if (body.Ids is not { } ids || ids.Distinct().Count() != ids.Count)
            {
                return BadRequest("ids must be a list of theme ids, each once.");
            }

            var reader = await Owner.Find(database, configuration, cancellation);
            var themes = reader is null
                ? []
                : await database.Themes
                    .Where(t => t.ReaderId == reader.ReaderId)
                    .OrderBy(t => t.SortOrder)
                    .ThenBy(t => t.ThemeId)
                    .ToListAsync(cancellation);

            if (ids.Except(themes.Select(t => t.ThemeId)).Any())
            {
                return BadRequest("An id is not one of the saved themes.");
            }

            // OrderBy keeps themes with the same key in the order they came.
            var place = 0;

            foreach (var theme in themes.OrderBy(t => ids.IndexOf(t.ThemeId) is var at && at < 0 ? int.MaxValue : at))
            {
                theme.SortOrder = place++;
            }

            await database.SaveChangesAsync(cancellation);
            return NoContent();
        }

        /*
        PUT /api/themes/current keeps the look in use. The body is any JSON object; the app decides what is in it,
        so a new setting needs no change here.
        */
        [HttpPut("current")]
        [OwnerOnly]
        [RequestSizeLimit(BodyLimit)]
        public async Task<IActionResult> Current([FromBody] JsonElement body, CancellationToken cancellation)
        {
            if (body.ValueKind != JsonValueKind.Object || body.GetRawText().Length > LookLimit)
            {
                return BadRequest($"The look must be a JSON object of at most {LookLimit} characters.");
            }

            var reader = await Owner.FindOrAdd(database, configuration, cancellation);
            var look = await database.CurrentLooks
                .SingleOrDefaultAsync(l => l.ReaderId == reader.ReaderId, cancellation);

            if (look is null)
            {
                look = new CurrentLookRow { ReaderId = reader.ReaderId };
                database.CurrentLooks.Add(look);
            }

            look.Look = body.GetRawText();
            look.UpdatedAt = DateTime.UtcNow;

            await database.SaveChangesAsync(cancellation);
            return NoContent();
        }

        // A saved theme of the owner's, with its colors, ready to change.
        private async Task<ThemeRow?> FindTheme(int id, CancellationToken cancellation)
        {
            var reader = await Owner.Find(database, configuration, cancellation);

            return reader is null
                ? null
                : await database.Themes
                    .Include(t => t.Colors)
                    .SingleOrDefaultAsync(t => t.ThemeId == id && t.ReaderId == reader.ReaderId, cancellation);
        }

        /*
        Saves, and returns false where the database refused a second theme of the same name.
        2601 and 2627 are SQL Server's numbers for a duplicate in a unique index or constraint.
        */
        private async Task<bool> SaveUnlessNameTaken(CancellationToken cancellation)
        {
            try
            {
                await database.SaveChangesAsync(cancellation);
                return true;
            }
            catch (DbUpdateException error) when (error.InnerException is SqlException { Number: 2601 or 2627 })
            {
                return false;
            }
        }

        // The same rules as the table's, so a wrong value is answered with what is wrong instead of a 500.
        private static string? Problems(ThemeDto theme)
        {
            if (theme.Name?.Trim() is not { Length: >= 1 and <= 30 })
            {
                return "name must have 1 to 30 characters.";
            }

            if (theme.Scheme is not (null or "light" or "dark"))
            {
                return "scheme must be light, dark or null.";
            }

            if (theme.Part is not ("headers" or "background"))
            {
                return "part must be headers or background.";
            }

            if (theme.Kind is not ("solid" or "linear" or "radial"))
            {
                return "kind must be solid, linear or radial.";
            }

            if (theme.Angle is < 0 or > 360)
            {
                return "angle must be 0 to 360.";
            }

            if (theme.RadialStart is not ("left" or "middle" or "right"))
            {
                return "radialStart must be left, middle or right.";
            }

            if (theme.RadialSize is < 10 or > 90)
            {
                return "radialSize must be 10 to 90.";
            }

            if (theme.Strength is < 0 or > 100 || theme.Fade is < 0 or > 100 || theme.Saturation is < 0 or > 100)
            {
                return "strength, fade and saturation must be 0 to 100.";
            }

            var (fewest, most) = theme.Kind == "solid" ? (1, 1) : (2, 3);

            if (theme.Colors is not { } colors || colors.Count < fewest || colors.Count > most ||
                !colors.All(color => color is not null && HexColor().IsMatch(color)))
            {
                return "colors must be one #rrggbb color when solid, else two or three.";
            }

            return null;
        }

        // Puts a checked body into a row.
        private static void Fill(ThemeRow theme, ThemeDto body)
        {
            theme.Name = body.Name!.Trim();
            theme.Scheme = body.Scheme;
            theme.Part = body.Part!;
            theme.Kind = body.Kind!;
            theme.Angle = (short)body.Angle;
            theme.RadialStart = body.RadialStart!;
            theme.RadialSize = (byte)body.RadialSize;
            theme.Strength = (byte)body.Strength;
            theme.Fade = (byte)body.Fade;
            theme.Saturation = (byte)body.Saturation;
            theme.UpdatedAt = DateTime.UtcNow;

            /*
            A color is keyed by the theme and its place, so the rows already there are changed in place,
            and only the difference in number is added or removed.
            */
            theme.Colors.Sort((a, b) => a.Position.CompareTo(b.Position));

            for (var i = 0; i < body.Colors!.Count; i++)
            {
                var color = body.Colors[i].ToLowerInvariant();

                if (i < theme.Colors.Count)
                {
                    theme.Colors[i].Color = color;
                }
                else
                {
                    theme.Colors.Add(new ThemeColorRow { Position = (byte)(i + 1), Color = color });
                }
            }

            theme.Colors.RemoveAll(c => c.Position > body.Colors.Count);
        }

        private static ThemeDto ToDto(ThemeRow theme) => new(
            theme.ThemeId,
            theme.Name,
            theme.Scheme,
            theme.Part,
            theme.Kind,
            theme.Angle,
            theme.RadialStart,
            theme.RadialSize,
            theme.Strength,
            theme.Fade,
            theme.Saturation,
            [.. theme.Colors.OrderBy(c => c.Position).Select(c => c.Color)]);

        // #rrggbb.
        [GeneratedRegex("^#[0-9a-fA-F]{6}\\z")]
        private static partial Regex HexColor();
    }
}
