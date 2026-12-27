using AvjnTutorials.Api.Caching;
using AvjnTutorials.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace AvjnTutorials.Api
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.

            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();

            // The database. A failed connection is tried again, as a paused Azure database takes a while to wake.
            builder.Services.AddDbContext<ContentDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("Content"),
                    sql => sql.EnableRetryOnFailure()));

            // Browsers let a page on another address read the API only if that address is listed here (CORS).
            builder.Services.AddCors(options =>
                options.AddDefaultPolicy(policy => policy
                    .WithOrigins(builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [])
                    .WithMethods("GET")));

            // No more than so many calls from one visitor: see VisitorLimit.cs.
            VisitorLimit.Add(builder);

            // Lessons and curricula are kept in memory and in the browser. See Caching/ContentCaching.cs.
            builder.Services.AddContentCaching();

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            // First, so that everything after it sees the visitor's address and not Azure's front end.
            VisitorLimit.UseVisitorAddress(app);

            // On a PC only, not on the public site: the API's description, and a page at /swagger to try each call.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "AVJN Tutorials API"));
            }

            app.UseHttpsRedirection();

            app.UseCors();

            // After CORS, so the site can read a refusal too, and before anything that asks the database.
            app.UseRateLimiter();

            app.UseContentCaching();

            app.UseAuthorization();


            app.MapControllers();

            app.Run();
        }
    }
}
