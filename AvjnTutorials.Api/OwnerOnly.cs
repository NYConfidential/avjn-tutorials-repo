using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace AvjnTutorials.Api
{
    /*
    Lets only the site's own server side change anything. The API has no sign-in of its own: the site's
    api/ folder checks that the caller is the owner, signed in with GitHub, and passes the call on with a secret
    that both know. The secret is the setting Themes:WriteSecret (on Azure, the app setting Themes__WriteSecret)
    and is never in the repository. Put [OwnerOnly] on every action that writes.
    */
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public sealed class OwnerOnlyAttribute : Attribute, IAuthorizationFilter
    {
        // The header the secret arrives in.
        public const string Header = "X-AVJN-Write-Key";

        // Runs before the body is read, so a refused call never gets as far as the database.
        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var configuration = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
            var secret = configuration["Themes:WriteSecret"];

            // Without a secret nothing can be written, rather than anything by anyone.
            if (string.IsNullOrWhiteSpace(secret))
            {
                context.Result = new StatusCodeResult(StatusCodes.Status503ServiceUnavailable);
                return;
            }

            var given = context.HttpContext.Request.Headers[Header].ToString();

            // Compares fingerprints in a fixed time, so the time taken tells nothing about the secret.
            if (!CryptographicOperations.FixedTimeEquals(
                SHA256.HashData(Encoding.UTF8.GetBytes(given)),
                SHA256.HashData(Encoding.UTF8.GetBytes(secret))))
            {
                context.Result = new StatusCodeResult(StatusCodes.Status403Forbidden);
            }
        }
    }
}
