# AVJN Tutorials database

The files that create the database. Each table is one `.sql` file; `AvjnTutorials.sqlproj` builds them together.

- `Security/Schemas.sql`: the two schemas, `content` and `reader`
- `content/`: what you write (the tutorials, quizzes and interview questions)
- `reader/`: what readers save
- `migrations/`: changes a publish can't make, such as filling a new column; `migrate/Migrate.cs` runs them
- `sync/Sync.cs`: writes what changed in the JSON files to the content tables, and tests the files
- `export/Export.cs`: writes the JSON files back from the database and compares them

## Step 1: create the database on your PC

1. Install [SQL Server 2025](https://www.microsoft.com/sql-server/sql-server-downloads), Standard Developer or Express edition. Both are free.
2. Install [SQL Server Management Studio](https://learn.microsoft.com/ssms/install/install) (SSMS).
3. In SSMS, connect to your server (`localhost\SQLEXPRESS` for Express) with Windows Authentication. Tick "Trust server certificate".
4. Right-click **Databases**, choose **New Database**, type `AvjnTutorials` in **Database name**, with no space before or after it, and select OK.

## Step 2: create the tables

Run these in the repository's root folder. They need the .NET SDK.

1. Install SqlPackage, once: `dotnet tool install -g microsoft.sqlpackage`
2. Build the project: `dotnet build database`
3. If the database already has tables, run the migrations: `dotnet run database/migrate/Migrate.cs`
4. Publish it:

```
sqlpackage /Action:Publish /SourceFile:database/bin/Debug/AvjnTutorials.dacpac /TargetServerName:localhost\SQLEXPRESS /TargetDatabaseName:AvjnTutorials /TargetTrustServerCertificate:True
```

Publishing again after a change updates the tables to match the files.

## Step 3: bring the tables up to date with the JSON files

Run this in the repository's root folder. It needs the .NET 10 SDK or newer.

```
dotnet run database/sync/Sync.cs
```

It lists the modules that would change, then waits. Type `yes` to write them; anything else writes nothing.

It connects to `localhost\SQLEXPRESS` with your Windows sign-in. For another server, add `-- "servername"` at the end.

- Only modules whose content differs are written, all or nothing. An empty database gets everything.
- A written module gets the next `ContentVersion` and a new `ChangedAt` (UTC), and so does its tutorial.
- Each tutorial gets a `ContentHash` of its JSON files, so that the site can warn when the database is behind, and the hash of each file in `content.TutorialFile`, so that it can say which part is. A file that changed without changing the data, such as one that was only re-spaced, lists just the hash.
- The JSON files win: an edit made only in the database is put back.
- The reader tables are never touched, and the JSON files are only read.

To test the files against the table design, without a database:

```
dotnet run database/sync/Sync.cs -- --check
```

It fails on a field with no column, a column no field fills, text too long for its column, a broken link and similar.

## Step 4: write the JSON files back and compare

Run this in the repository's root folder:

```
dotnet run database/export/Export.cs
```

It writes to `database/export/output`, which git ignores, then compares each file with the one the site uses. The files under `avjn-tutorials` are only read. The comparison is of the data: spacing and the order of names inside `{ }` don't count.

To see it catch a change, edit a title in the database and run it again. Running the sync afterwards puts the title back.

## Azure SQL

Sign in once with the Azure CLI. Get the tenant ID from the Azure portal, under **Microsoft Entra ID**, **Overview**.

```
az login --tenant YOUR-TENANT-ID
```

A personal account publishes with an access token from that sign-in; SqlPackage's `/UniversalAuthentication` refuses it.

Run the migrations, then publish the tables, in PowerShell:

```
dotnet run database/migrate/Migrate.cs -- "avjn-tutorials-sql.database.windows.net"
$token = az account get-access-token --resource https://database.windows.net --query accessToken -o tsv
sqlpackage /Action:Publish /SourceFile:database/bin/Debug/AvjnTutorials.dacpac /TargetServerName:avjn-tutorials-sql.database.windows.net /TargetDatabaseName:AvjnTutorials /AccessToken:$token /p:AllowIncompatiblePlatform=True
```

`AllowIncompatiblePlatform` is needed because the project targets SQL Server, so that it also publishes to your PC.

To sync or export there, add the server's name. The scripts use the same `az login`.

```
dotnet run database/sync/Sync.cs -- "avjn-tutorials-sql.database.windows.net"
dotnet run database/export/Export.cs -- "avjn-tutorials-sql.database.windows.net"
```

After a sync writes to Azure, it restarts the API (`avjn-tutorials-api`), which otherwise keeps what it has read for up to 24 hours. A sync that writes nothing, or writes to another server, restarts nothing. The account needs **Website Contributor** or higher on the web app. If the restart fails, the sync still succeeds and prints the command to run by hand:

```
az webapp restart --resource-group avjn-tutorials_group --name avjn-tutorials-api
```

## The API's rights

The API's user, `avjn-tutorials-api`, reads the `content` tables. `migrations/005-api-theme-rights.sql` lets it read and save in the theme tables of `reader`.

## History

Every content table is a **temporal table**. When a row is changed or removed, SQL Server copies the old version to its history table, named with `_HIST` at the end, such as `content.Node_HIST`. Queries on `content.Node` see only today's rows.

Each row has `CreatedAt`, `UpdatedAt` and `ValidTo`, all in UTC. The last two are hidden from `SELECT *`, so name them to see them. In the history, `ValidTo` is when the version was replaced or removed. Rows that existed before history was added have that day as `CreatedAt`.

To see a table as it was at a moment:

```sql
SELECT * FROM content.Node FOR SYSTEM_TIME AS OF '2027-01-15T12:00:00';
```

To see every version of one row:

```sql
SELECT Title, CreatedAt, UpdatedAt, ValidTo
FROM content.Node FOR SYSTEM_TIME ALL
WHERE TutorialKey = 'csharp' AND NodeId = '1'
ORDER BY UpdatedAt;
```

## Renaming a table

A publish can't tell a rename from a new table, so list it in `AvjnTutorials.refactorlog`: the table, its constraints, its history table and the history table's index. The publish then renames them in place and keeps every row. Visual Studio's **Refactor, Rename** adds entries to this file; the history table and its index need their own.

## GitHub Actions

`.github/workflows/database.yml` publishes the tables to Azure SQL when `database/` changes on `dev`. It changes tables only. SqlPackage stops a publish that could lose data.

`.github/workflows/sync.yml` writes the content, only when started: from the site's "Sync now" button (see
`api/README.md`) or "Run workflow" on the Actions tab. A push writes nothing.

It signs in without a password, as a managed identity that trusts this repository's `dev` branch. It needs:

1. A managed identity, `avjn-tutorials-github`, in `avjn-tutorials_group`.
2. A federated credential on it with issuer `https://token.actions.githubusercontent.com` and subject `repo:NYConfidential@44213339/avjn-tutorials-repo@1504620465:ref:refs/heads/dev`.
3. The **SQL Server Contributor** role on the SQL server, to add and remove the runner's firewall rule.
4. A user for it in the database, in the `db_owner` role. Run this in `AvjnTutorials`, not `master`:

   ```sql
   CREATE USER [avjn-tutorials-github] FROM EXTERNAL PROVIDER;
   ALTER ROLE db_owner ADD MEMBER [avjn-tutorials-github];
   ```
5. The repository variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` and `AZURE_SUBSCRIPTION_ID`. Until the first is set, the workflow is skipped. `AZURE_CLIENT_ID` is the identity's **Client ID**, not its object (principal) ID.

To run it by hand, open the **Actions** tab, choose **Publish the database to Azure SQL**, and select **Run workflow**.
