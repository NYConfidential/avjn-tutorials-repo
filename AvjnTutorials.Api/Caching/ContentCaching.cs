using System.Security.Cryptography;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.Net.Http.Headers;

namespace AvjnTutorials.Api.Caching
{
    /*
    Keeps lessons and curricula in two places, as they change only when the database is synced:
    in the API's memory (output caching), so the database isn't asked again, and in the browser, which asks each
    time whether its copy is still current and gets a short "304 Not Modified" when it is.
    An action takes part with [OutputCache(PolicyName = ContentCaching.Policy)].
    */
    public static class ContentCaching
    {
        // The name an action gives to opt in.
        public const string Policy = "Content";

        /*
        How long an answer stays in memory. Nothing tells the API that a sync has run,
        so restart it after one; otherwise the old answers stay until this time is up.
        */
        private static readonly TimeSpan KeptFor = TimeSpan.FromHours(24);

        // Registers the policy. Program.cs calls it while setting up services.
        public static IServiceCollection AddContentCaching(this IServiceCollection services) =>
            services.AddOutputCache(options => options.AddPolicy(Policy, policy => policy
                .Expire(KeptFor)
                // No query string changes an answer, so adding one can't force another database read.
                .SetVaryByQuery([])));

        /*
        Adds the browser check, then ASP.NET's output cache. The check comes first so that it also sees answers
        served from memory. Call after UseCors, so that its headers are added to every answer, cached or not.
        */
        public static IApplicationBuilder UseContentCaching(this IApplicationBuilder app)
        {
            app.Use(CheckBrowserCopy);
            return app.UseOutputCache();
        }

        /*
        Adds an ETag, a fingerprint of the answer itself, so it changes exactly when the answer does: after a sync,
        and also after a change to the API or the tables. A browser that already has that answer gets a 304.
        The database may still be read to build the answer, but the answer isn't sent again.
        */
        private static async Task CheckBrowserCopy(HttpContext context, RequestDelegate next)
        {
            // Other calls, such as the tutorial list, pass straight through.
            var attribute = context.GetEndpoint()?.Metadata.GetMetadata<OutputCacheAttribute>();

            if (attribute?.PolicyName != Policy)
            {
                await next(context);
                return;
            }

            /*
            The fingerprint goes in a header, and headers leave before the body. So the rest of the pipeline
            writes into memory, and nothing is sent until the fingerprint is known.
            */
            var response = context.Response;
            var network = response.Body;
            using var held = new MemoryStream();
            response.Body = held;

            try
            {
                await next(context);
            }
            finally
            {
                // Put the real stream back even if something failed, so the error can still be sent.
                response.Body = network;
            }

            // Errors and "not found" get no ETag, and output caching doesn't keep them either.
            if (response.StatusCode == StatusCodes.Status200OK)
            {
                var tag = new EntityTagHeaderValue($"\"{Convert.ToHexStringLower(SHA256.HashData(held.ToArray()))}\"");
                var headers = response.GetTypedHeaders();
                headers.ETag = tag;

                // "no-cache" lets the browser keep a copy, but it must ask before using it.
                headers.CacheControl = new CacheControlHeaderValue { NoCache = true };

                // The browser sends back the ETag of its copy in If-None-Match.
                var copies = context.Request.GetTypedHeaders().IfNoneMatch;

                if (copies.Any(copy => copy.Equals(EntityTagHeaderValue.Any) || copy.Compare(tag, useStrongComparison: false)))
                {
                    response.StatusCode = StatusCodes.Status304NotModified;
                    response.ContentLength = null;
                    return;
                }
            }

            // The browser has no copy, or an old one, so send what was held back.
            held.Position = 0;
            await held.CopyToAsync(network, context.RequestAborted);
        }
    }
}
