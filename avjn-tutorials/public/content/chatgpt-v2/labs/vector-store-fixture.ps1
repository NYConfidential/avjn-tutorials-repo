param([switch] $RunLive)

if (!$RunLive) {
    Write-Output 'Dry run. Supply -RunLive only with an authorized development API key.'
    return
}

$ErrorActionPreference = 'Stop'
if (!$env:OPENAI_API_KEY) { throw 'Set an authorized development OPENAI_API_KEY.' }
$api = 'https://api.openai.com/v1'
$headers = @{ Authorization = "Bearer $env:OPENAI_API_KEY" }
$vectorStore = $null
$file = $null
$fixture = Join-Path ([IO.Path]::GetTempPath()) ("runbook-fixture-" + [guid]::NewGuid() + '.txt')

function Send-Json($method, $path, $value) {
    Invoke-RestMethod "$api$path" -Method $method -Headers $headers -ContentType 'application/json' -Body ($value | ConvertTo-Json -Depth 10) -TimeoutSec 20
}

try {
    Set-Content -LiteralPath $fixture -Encoding utf8 -Value 'Synthetic reader runbook r7: open Bookmark, then Open.'
    $vectorStore = Send-Json Post '/vector_stores' @{
        name = 'Synthetic P09R runbook fixture'
        expires_after = @{ anchor = 'last_active_at'; days = 1 }
    }
    if ($vectorStore.id -notmatch '^vs_[a-zA-Z0-9_]+$') { throw 'Unexpected vector store ID' }
    $file = Invoke-RestMethod "$api/files" -Method Post -Headers $headers -Form @{
        purpose = 'assistants'; file = (Get-Item -LiteralPath $fixture)
    } -TimeoutSec 20
    if ($file.id -notmatch '^file-[a-zA-Z0-9_-]+$') { throw 'Unexpected file ID' }
    $attachPath = "/vector_stores/$($vectorStore.id)/files"
    $indexed = Send-Json Post $attachPath @{
        file_id = $file.id
        attributes = @{ tenant = 'fixture-a'; revision = 'r7'; active = $true }
    }
    $deadline = [DateTimeOffset]::UtcNow.AddSeconds(60)
    while ($indexed.status -eq 'in_progress' -and [DateTimeOffset]::UtcNow -lt $deadline) {
        Start-Sleep -Seconds 2
        $indexed = Invoke-RestMethod "$api$attachPath/$($file.id)" -Headers $headers -TimeoutSec 10
    }
    if ($indexed.status -ne 'completed') { throw "Index not ready: $($indexed.status)" }

    $searchPath = "/vector_stores/$($vectorStore.id)/search"
    function Search-Fixture($tenant) {
        Send-Json Post $searchPath @{
            query = 'How do I open the saved reader bookmark?'
            max_num_results = 3
            filters = @{ type = 'and'; filters = @(
                @{ type = 'eq'; key = 'tenant'; value = $tenant }
                @{ type = 'eq'; key = 'active'; value = $true }
            ) }
        }
    }
    $allowed = Search-Fixture 'fixture-a'
    $denied = Search-Fixture 'fixture-b'
    if ($file.id -notin @($allowed.data.file_id) -or @($denied.data).Count -ne 0) {
        throw 'Unexpected tenant scope in vector store search.'
    }
    Write-Output 'PASS: indexed fixture found in tenant A; tenant B returns no results.'
} finally {
    # Only the resources created by this run are eligible for deletion.
    if ($vectorStore.id -match '^vs_[a-zA-Z0-9_]+$') {
        try { Invoke-RestMethod "$api/vector_stores/$($vectorStore.id)" -Method Delete -Headers $headers -TimeoutSec 20 | Out-Null }
        catch { Write-Warning "Check cleanup for created vector store $($vectorStore.id)." }
    }
    if ($file.id -match '^file-[a-zA-Z0-9_-]+$') {
        try { Invoke-RestMethod "$api/files/$($file.id)" -Method Delete -Headers $headers -TimeoutSec 20 | Out-Null }
        catch { Write-Warning "Check cleanup for created fixture file $($file.id)." }
    }
    if (Test-Path -LiteralPath $fixture) { Remove-Item -LiteralPath $fixture }
}
