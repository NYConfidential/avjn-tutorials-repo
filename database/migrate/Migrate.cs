// Makes the changes to a database that a publish can't, such as moving data from one column to another. It runs every
// script in database/migrations, in name order, so each script must do nothing where its change is already there.
// Run it before publishing the tables. GitHub Actions does that for Azure.
//
// Run from the repository's root folder:
//     dotnet run database/migrate/Migrate.cs
//     dotnet run database/migrate/Migrate.cs -- "localhost"          (another server)

#:package Microsoft.Data.SqlClient@7.1.2
#:package Azure.Identity@1.21.0
#:property PublishAot=false

using Azure.Core;
using Azure.Identity;
using Microsoft.Data.SqlClient;

class Program
{
    static void Main(string[] args)
    {
        var server = new SqlConnectionStringBuilder
        {
            DataSource = args.FirstOrDefault() ?? @"localhost\SQLEXPRESS",
            InitialCatalog = "AvjnTutorials",
        };

        bool azure = server.DataSource.EndsWith(".database.windows.net", StringComparison.OrdinalIgnoreCase);

        if (azure)
        {
            // A paused free database takes a while to wake.
            server.ConnectTimeout = 120;
        }
        else
        {
            server.IntegratedSecurity = true;
            server.TrustServerCertificate = true;
        }

        // A full connection string in AVJN_SQL takes its place, for a server without Windows sign-in.
        using var connection = new SqlConnection(Environment.GetEnvironmentVariable("AVJN_SQL") ?? server.ConnectionString);

        if (azure)
        {
            var options = new AzureCliCredentialOptions { ProcessTimeout = TimeSpan.FromSeconds(60) };
            var scope = new TokenRequestContext(["https://database.windows.net/.default"]);
            connection.AccessToken = new AzureCliCredential(options).GetToken(scope, CancellationToken.None).Token;
        }

        Open(connection);

        foreach (string file in Directory.GetFiles(Path.Combine("database", "migrations"), "*.sql").Order(StringComparer.Ordinal))
        {
            using var command = new SqlCommand(File.ReadAllText(file), connection) { CommandTimeout = 300 };
            command.ExecuteNonQuery();
            Console.WriteLine($"Ran {Path.GetFileName(file)}");
        }
    }

    // A paused free database refuses connections (error 40613) while it wakes, so keep trying for a few minutes.
    static void Open(SqlConnection connection)
    {
        var deadline = DateTime.UtcNow.AddMinutes(5);

        while (true)
        {
            try
            {
                connection.Open();
                return;
            }
            catch (SqlException error) when (error.Number == 40613 && DateTime.UtcNow < deadline)
            {
                Console.WriteLine("The database is waking. Trying again in 15 seconds...");
                Thread.Sleep(TimeSpan.FromSeconds(15));
            }
        }
    }
}
