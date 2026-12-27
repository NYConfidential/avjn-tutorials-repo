using System.Globalization;
using System.Net;
using System.Net.Sockets;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;

namespace AvjnTutorials.Api
{
    /// <summary>
    /// Limits how many calls one visitor can make, so that one visitor's flood can't keep the free database busy.
    /// The counts are kept in this app's memory, so they start again when the app restarts.
    /// </summary>
    public static class VisitorLimit
    {
        /// <summary>The most calls a visitor can make at once.</summary>
        private const int Burst = 100;

        /// <summary>How many of those calls a visitor gets back each second.</summary>
        private const int RefilledPerSecond = 1;

        public static void Add(WebApplicationBuilder builder)
        {
            if (BehindAzure(builder.Configuration))
            {
                TrustAzureForVisitorAddress(builder.Services);
            }

            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                // Every request is counted, unknown addresses too, with one count for each visitor.
                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
                    RateLimitPartition.GetTokenBucketLimiter(
                        VisitorKey(context.Connection.RemoteIpAddress),
                        _ => new TokenBucketRateLimiterOptions
                        {
                            TokenLimit = Burst,
                            TokensPerPeriod = RefilledPerSecond,
                            ReplenishmentPeriod = TimeSpan.FromSeconds(1),
                            QueueLimit = 0,
                        }));

                // Tells a refused caller how many seconds to wait.
                options.OnRejected = (rejected, _) =>
                {
                    if (rejected.Lease.TryGetMetadata(MetadataName.RetryAfter, out var wait))
                    {
                        rejected.HttpContext.Response.Headers.RetryAfter =
                            Math.Ceiling(wait.TotalSeconds).ToString(CultureInfo.InvariantCulture);
                    }

                    return ValueTask.CompletedTask;
                };
            });
        }

        /// <summary>Puts the visitor's real address on each request, where Azure's front end stands in between.</summary>
        public static void UseVisitorAddress(WebApplication app)
        {
            if (BehindAzure(app.Configuration))
            {
                app.UseForwardedHeaders();
            }
        }

        /// <summary>
        /// Whether this app has to read the visitor's address itself. App Service sets WEBSITE_SITE_NAME.
        /// With ASPNETCORE_FORWARDEDHEADERS_ENABLED, ASP.NET already reads it, and reading it a second time
        /// would take an address the caller made up.
        /// </summary>
        private static bool BehindAzure(IConfiguration configuration) =>
            configuration["WEBSITE_SITE_NAME"] is not null &&
            !string.Equals(configuration["FORWARDEDHEADERS_ENABLED"], "true", StringComparison.OrdinalIgnoreCase);

        /// <summary>
        /// On Azure App Service the connection comes from Azure's front end, which adds the visitor's real address
        /// to the end of the X-Forwarded-For header. Only that last entry is read, as a caller can write anything
        /// before it. Elsewhere there is no front end, so the header is ignored.
        /// </summary>
        private static void TrustAzureForVisitorAddress(IServiceCollection services)
        {
            services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
                options.ForwardLimit = 1;

                // The front end's own address isn't fixed, so it can't be listed.
                options.KnownIPNetworks.Clear();
                options.KnownProxies.Clear();
            });
        }

        /// <summary>
        /// What a visitor is counted by: the IPv4 address, or for IPv6 the first half of the address,
        /// as one visitor usually has that whole block to pick addresses from.
        /// </summary>
        private static string VisitorKey(IPAddress? address)
        {
            if (address is null)
            {
                return "unknown";
            }

            if (address.IsIPv4MappedToIPv6)
            {
                return address.MapToIPv4().ToString();
            }

            return address.AddressFamily == AddressFamily.InterNetworkV6
                ? Convert.ToHexString(address.GetAddressBytes(), 0, 8)
                : address.ToString();
        }
    }
}
