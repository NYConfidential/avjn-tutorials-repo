using System.Globalization;
using System.Net;
using System.Net.Sockets;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;

namespace AvjnTutorials.Api
{
    /*
    Limits how many calls one visitor can make, so that one visitor's flood can't keep the free database busy.
    It is a token bucket: each visitor has a bucket of tokens, a call takes one, and they trickle back over time.
    The counts are kept in this app's memory, so they start again when the app restarts.
    */
    public static class VisitorLimit
    {
        /*
        The most calls a visitor can make at once. It has to stay well above what one page needs:
        the app's "Expand all" and Search load every module of a tutorial together.
        */
        private const int Burst = 100;

        // How many of those calls a visitor gets back each second.
        private const int RefilledPerSecond = 1;

        // Registers the limiter. Program.cs switches it on with app.UseRateLimiter().
        public static void Add(WebApplicationBuilder builder)
        {
            if (BehindAzure(builder.Configuration))
            {
                TrustAzureForVisitorAddress(builder.Services);
            }

            builder.Services.AddRateLimiter(options =>
            {
                // 429 says "slow down". Without this line ASP.NET would answer 503, as if the API were broken.
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                // Every request is counted, unknown addresses too, with one bucket for each visitor.
                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
                    RateLimitPartition.GetTokenBucketLimiter(
                        VisitorKey(context.Connection.RemoteIpAddress),
                        _ => new TokenBucketRateLimiterOptions
                        {
                            TokenLimit = Burst,
                            TokensPerPeriod = RefilledPerSecond,
                            ReplenishmentPeriod = TimeSpan.FromSeconds(1),
                            // A call over the limit is refused at once instead of waiting in line.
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

        // Puts the visitor's real address on each request, where Azure's front end stands in between.
        public static void UseVisitorAddress(WebApplication app)
        {
            if (BehindAzure(app.Configuration))
            {
                app.UseForwardedHeaders();
            }
        }

        /*
        Whether this app has to read the visitor's address itself. App Service sets WEBSITE_SITE_NAME.
        With ASPNETCORE_FORWARDEDHEADERS_ENABLED, ASP.NET already reads it, and reading it a second time
        would take an address the caller made up.
        */
        private static bool BehindAzure(IConfiguration configuration) =>
            configuration["WEBSITE_SITE_NAME"] is not null &&
            !string.Equals(configuration["FORWARDEDHEADERS_ENABLED"], "true", StringComparison.OrdinalIgnoreCase);

        /*
        On Azure App Service the connection comes from Azure's front end, which adds the visitor's real address
        to the end of the X-Forwarded-For header. Only that last entry is read, as a caller can write anything
        before it. Elsewhere there is no front end, so the header is ignored.
        */
        private static void TrustAzureForVisitorAddress(IServiceCollection services)
        {
            services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
                options.ForwardLimit = 1;

                /*
                ASP.NET normally takes the header only from proxies on these lists.
                The front end's own address isn't fixed, so it can't be listed, and the lists are emptied instead.
                */
                options.KnownIPNetworks.Clear();
                options.KnownProxies.Clear();
            });
        }

        /*
        What a visitor is counted by: the IPv4 address, or for IPv6 the first half of the address,
        as one visitor usually has that whole block to pick addresses from.
        */
        private static string VisitorKey(IPAddress? address)
        {
            if (address is null)
            {
                return "unknown";
            }

            // An IPv4 caller can show up written as IPv6; without this, all of them would share one bucket.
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
