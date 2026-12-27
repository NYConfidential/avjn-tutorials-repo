using System.Security.Cryptography;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.Net.Http.Headers;

namespace AvjnTutorials.Api.Caching
{
    /// <summary>
    /// Keeps lessons and curricula in two places, as they change only when the database is synced:
    /// in the API's memory (output caching), so the database isn't asked again, and in the browser, which asks each
    /// time whether its copy is still current and gets a short "304 Not Modified" when it is.
    /// An action takes part with [OutputCache(PolicyName = ContentCaching.Policy)].
    /// </summary>
    public static class ContentCaching
    {
        public const string Policy = "Content";

        /// <summary>How long an answer stays in memory. A restart of the API clears it sooner.</summary>
        private static readonly TimeSpan KeptFor = TimeSpan.FromHours(24);

        public static IServiceCollection AddContentCaching(this IServiceCollection services) =>
            services.AddOutputCache(options => options.AddPolicy(Policy, policy => policy
                .Expire(KeptFor)
                // No query string changes an answer, so adding one can't force another database read.
                .SetVaryByQuery([])));

        /// <summary>Call after UseCors, so that its headers are added to every answer, cached or not.</summary>
        public static IApplicationBuilder UseContentCaching(this IApplicationBuilder app)
        {
            app.Use(CheckBrowserCopy);
            return app.UseOutputCache();
        }

        /// <summary>
        /// Adds an ETag, a fingerprint of the answer itself, so it changes exactly when the answer does: after a sync,
        /// and also after a change to the API or the tables. A browser that already has that answer gets a 304.
        /// </summary>
        private static async Task CheckBrowserCopy(HttpContext context, RequestDelegate next)
        {
            var attribute = context.GetEndpoint()?.Metadata.GetMetadata<OutputCacheAttribute>();

            if (attribute?.PolicyName != Policy)
            {
                await next(context);
                return;
            }

            // The answer is held back until its fingerprint is known.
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

                var copies = context.Request.GetTypedHeaders().IfNoneMatch;

                if (copies.Any(copy => copy.Equals(EntityTagHeaderValue.Any) || copy.Compare(tag, useStrongComparison: false)))
                {
                    response.StatusCode = StatusCodes.Status304NotModified;
                    response.ContentLength = null;
                    return;
                }
            }

            held.Position = 0;
            await held.CopyToAsync(network, context.RequestAborted);
        }
    }
}
