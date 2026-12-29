using System.Text.Json;
using AvjnTutorials.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api.Controllers
{
    // One group's swatches, first to last.
    public record GroupOrderDto(string? Group, List<string>? Items);

    /*
    The order the owner put the swatches of a color or theme group in. GET /api/themes reads it
    (see ThemesController.cs); this saves it, a group at a time.
    */
    [ApiController]
    [Route("api/color-groups")]
    public class ColorGroupsController(ReaderDbContext database, IConfiguration configuration) : ControllerBase
    {
        /*
        PUT /api/color-groups/order, with {"group":"Blues","items":["#1d5fd6","#0e8fc4"]}.
        An empty list forgets the group's order, which puts it back to the app's own.
        */
        [HttpPut("order")]
        [OwnerOnly]
        [RequestSizeLimit(64_000)]
        public async Task<IActionResult> Order(GroupOrderDto body, CancellationToken cancellation)
        {
            // 80 is the column's length.
            if (body.Group is not { Length: >= 1 and <= 80 } group || string.IsNullOrWhiteSpace(group))
            {
                return BadRequest("group must have 1 to 80 characters.");
            }

            if (body.Items is not { Count: <= 200 } items || !items.All(item => item is { Length: >= 1 and <= 200 }))
            {
                return BadRequest("items must be a list of at most 200 names of 1 to 200 characters.");
            }

            var reader = await Owner.FindOrAdd(database, configuration, cancellation);
            var order = await database.GroupOrders
                .SingleOrDefaultAsync(o => o.ReaderId == reader.ReaderId && o.GroupKey == group, cancellation);

            if (items.Count == 0)
            {
                if (order is not null)
                {
                    database.GroupOrders.Remove(order);
                }
            }
            else
            {
                if (order is null)
                {
                    order = new GroupOrderRow { ReaderId = reader.ReaderId, GroupKey = group };
                    database.GroupOrders.Add(order);
                }

                order.Items = JsonSerializer.Serialize(items);
                order.UpdatedAt = DateTime.UtcNow;
            }

            await database.SaveChangesAsync(cancellation);
            return NoContent();
        }
    }
}
