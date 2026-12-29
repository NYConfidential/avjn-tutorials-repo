using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api
{
    /*
    The entry point. Main has two halves: first it registers the services that controllers can ask for,
    then it lines up the middleware that every request passes through, in the order written here.
    The tutorials are read-only: the API serves what database/sync/Sync.cs copied from the site's JSON files into SQL.
    The only thing it writes is the owner's saved themes (see Controllers/ThemesController.cs).
    */
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // The classes in Controllers/ answer the calls.
            builder.Services.AddControllers();

            // A machine-readable description of those calls, which Swagger UI reads (see below).
            builder.Services.AddOpenApi();

            /*
            The database. EnableRetryOnFailure tries a failed call again, as a paused Azure database takes a while to wake.
            The connection string is in appsettings.json for Azure, and appsettings.Development.json overrides it on a PC.
            */
            builder.Services.AddDbContext<ContentDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("Content"),
                    sql => sql.EnableRetryOnFailure()));

            // The same database, seen as the tables that hold the saved themes.
            builder.Services.AddDbContext<ReaderDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("Content"),
                    sql => sql.EnableRetryOnFailure()));

            /*
            Browsers let a page on another address read the API only if that address is listed (CORS).
            The list is AllowedOrigins in appsettings.json: the live site and the React dev server. Only GET is allowed.
            */
            builder.Services.AddCors(options =>
                options.AddDefaultPolicy(policy => policy
                    .WithOrigins(builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [])
                    .WithMethods("GET")));

            // No more than so many calls from one visitor: see VisitorLimit.cs.
            VisitorLimit.Add(builder);

            // Lessons and curricula are kept in memory and in the browser: see Caching/ContentCaching.cs.
            builder.Services.AddContentCaching();

            // From here on the order matters, as each step sees the request after the ones before it.
            var app = builder.Build();

            // First, so that everything after it sees the visitor's address and not Azure's front end.
            VisitorLimit.UseVisitorAddress(app);

            // On a PC only, not on the public site: the API's description, and a page at /swagger to try each call.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "AVJN Tutorials API"));
            }

            app.UseHttpsRedirection();

            // Before the limiter and the cache, so that a refusal and a cached answer get the CORS headers too.
            app.UseCors();

            // Before anything that asks the database, so a refused call costs nothing there.
            app.UseRateLimiter();

            // After the limiter, so an answer served from memory still counts towards the visitor's limit.
            app.UseContentCaching();

            // Reading is open to anyone. A call that writes needs the site's secret: see OwnerOnly.cs.
            app.UseAuthorization();


            app.MapControllers();

            app.Run();
        }
    }
}
