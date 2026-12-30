using System.Net;
using System.Text.Json;

sealed record Summary(string Status, string? Evidence);

sealed class FixtureHandler(HttpStatusCode status, string response) : HttpMessageHandler
{
    public int Calls { get; private set; }
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        Calls++;
        using var body = JsonDocument.Parse(await request.Content!.ReadAsStringAsync(token));
        if (body.RootElement.GetProperty("input").GetString() != "approved reader excerpt")
            throw new InvalidOperationException("Unapproved input crossed the adapter boundary.");
        return new(status) { Content = new StringContent(response) };
    }
}

sealed class SummaryService(HttpClient client)
{
    public async Task<Summary> GetAsync(bool authorized, CancellationToken token)
    {
        if (!authorized) return new("denied", null);
        using var payload = new StringContent(
            "{\"model\":\"fixture\",\"input\":\"approved reader excerpt\"}",
            System.Text.Encoding.UTF8, "application/json");
        using var response = await client.PostAsync("https://fixture.invalid/v1/responses", payload, token);
        if (response.StatusCode == HttpStatusCode.TooManyRequests) return new("unavailable", null);
        if (!response.IsSuccessStatusCode) return new("failed", null);
        try
        {
            using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync(token));
            var result = json.RootElement;
            if (!result.TryGetProperty("status", out var state) || state.GetString() != "completed")
                return new("incomplete", null);
            if (!result.TryGetProperty("output", out var output) || output.ValueKind != JsonValueKind.Array)
                return new("failed", null);
            foreach (var item in output.EnumerateArray())
            {
                if (!item.TryGetProperty("type", out var type) || type.GetString() != "message") continue;
                if (!item.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Array) continue;
                foreach (var part in content.EnumerateArray())
                {
                    if (!part.TryGetProperty("type", out var kind)) continue;
                    if (kind.GetString() == "refusal") return new("refused", null);
                    if (kind.GetString() == "output_text"
                        && part.TryGetProperty("text", out var text) && text.GetString() == "E-r7")
                        return new("grounded", "E-r7");
                }
            }
            return new("abstain", null);
        }
        catch (JsonException) { return new("failed", null); }
        catch (InvalidOperationException) { return new("failed", null); }
    }
}

static class Program
{
    private static string[] ValidateQuantity(int quantity) =>
        quantity <= 0 ? ["Quantity must be positive."] : [];

    private static void Require(bool expected, string message)
    {
        if (!expected) throw new InvalidOperationException(message);
        Console.WriteLine("PASS " + message);
    }

    public static async Task Main()
    {
        // Baseline duplicates a rule at two boundaries; the service remains authoritative.
        Require(ValidateQuantity(0).Concat(ValidateQuantity(0)).Count() == 2, "M13 baseline duplicates validation");
        Require(ValidateQuantity(0) is ["Quantity must be positive."] && ValidateQuantity(1).Length == 0,
            "M13 service rejects invalid requests once and accepts the positive control");

        using var completed = new FixtureHandler(HttpStatusCode.OK, """
            {"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"E-r7"}]}]}
            """);
        using var client = new HttpClient(completed);
        var service = new SummaryService(client);
        Require((await service.GetAsync(false, default)).Status == "denied" && completed.Calls == 0,
            "M14 denied lookup reaches no downstream adapter");
        Require(await service.GetAsync(true, default) == new Summary("grounded", "E-r7"),
            "M17 authorized source passes lifecycle and evidence checks");
        using var limited = new HttpClient(new FixtureHandler(HttpStatusCode.TooManyRequests, "{}"));
        Require((await new SummaryService(limited).GetAsync(true, default)).Status == "unavailable",
            "M17 HTTP 429 maps to unavailable without an implicit retry");
        using var malformed = new HttpClient(new FixtureHandler(HttpStatusCode.OK, "{"));
        Require((await new SummaryService(malformed).GetAsync(true, default)).Status == "failed",
            "M17 malformed provider JSON does not create a decision");
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        try
        {
            await service.GetAsync(true, cancellation.Token);
            throw new InvalidOperationException("Cancellation was swallowed.");
        }
        catch (OperationCanceledException)
        {
            Require(completed.Calls == 1, "M17 cancellation prevents an additional provider call");
        }
    }
}

