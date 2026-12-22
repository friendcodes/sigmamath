# SIGMAMATH GIT HELPER V5

$RepoPath = "C:\Users\naban\Downloads\sigmamath"
$ExpectedRemote = "https://github.com/friendcodes/sigmamath.git"
$Branch = "main"

$WhitespaceExclusions = @(
    ":(exclude)scripts/fonts/OFL-Fraunces.txt",
    ":(exclude)scripts/fonts/OFL-Outfit.txt"
)

function Invoke-SigmaGit {
    param([string[]]$GitArgs)

    & git -C $RepoPath @GitArgs
    $code = $LASTEXITCODE
    return ($code -eq 0)
}

function Get-SigmaGitOutput {
    param([string[]]$GitArgs)

    $output = & git -C $RepoPath @GitArgs 2>&1
    $code = $LASTEXITCODE

    if ($code -ne 0) {
        return $null
    }

    return $output
}

function Wait-ForEnter {
    Read-Host "Press Enter to return to menu" | Out-Null
}

function Ask-YesNo {
    param([string]$Prompt)

    $answer = Read-Host "$Prompt (y/n)"
    return ($answer -match '^(?i:y|yes)$')
}

function Test-SigmaRepository {

    if (-not (Test-Path -LiteralPath $RepoPath)) {
        Write-Host "Project folder not found!" -ForegroundColor Red
        return $false
    }

    & git -C $RepoPath rev-parse --is-inside-work-tree *> $null

    if ($LASTEXITCODE -ne 0) {
        Write-Host "This is not a Git repository!" -ForegroundColor Red
        return $false
    }

    $branch = Get-SigmaGitOutput -GitArgs @("branch", "--show-current")

    if (($branch | Select-Object -First 1) -ne $Branch) {
        Write-Host "You are not on the main branch!" -ForegroundColor Red
        return $false
    }

    $remote = Get-SigmaGitOutput -GitArgs @("remote", "get-url", "origin")
    $remoteText = ($remote | Select-Object -First 1)

    if ($remoteText -and $remoteText.TrimEnd('/') -ne $ExpectedRemote.TrimEnd('/')) {
        Write-Host "Wrong GitHub remote!" -ForegroundColor Red
        Write-Host $remoteText
        return $false
    }

    return $true
}

function Show-SigmaStatus {

    Write-Host "`n===== GIT STATUS =====" -ForegroundColor Cyan
    Invoke-SigmaGit -GitArgs @("status", "--short", "--branch") | Out-Null

    Write-Host "`n===== RECENT COMMITS =====" -ForegroundColor Cyan
    Invoke-SigmaGit -GitArgs @("log", "-5", "--oneline") | Out-Null
}

function Show-FileReview {

    Write-Host "`n===== CHANGED FILES =====" -ForegroundColor Cyan
    Invoke-SigmaGit -GitArgs @("status", "--short") | Out-Null

    Write-Host "`n===== CHANGE SUMMARY =====" -ForegroundColor Cyan
    Invoke-SigmaGit -GitArgs @("diff", "--stat") | Out-Null
    Invoke-SigmaGit -GitArgs @("diff", "--cached", "--stat") | Out-Null
}

function Pull-SigmaLatest {

    $status = Get-SigmaGitOutput -GitArgs @("status", "--porcelain")

    if ($status) {
        Write-Host "Pull stopped: you have local changes." -ForegroundColor Yellow
        Write-Host "Commit and push your changes first."
        Show-FileReview
        return
    }

    Write-Host "Pulling latest changes..."

    if (Invoke-SigmaGit -GitArgs @("pull", "--ff-only", "origin", $Branch)) {
        Write-Host "Pull successful!" -ForegroundColor Green
    }
    else {
        Write-Host "Pull failed. Check the Git message." -ForegroundColor Red
    }
}

function Commit-AndPushSigma {

    Show-FileReview

    $status = Get-SigmaGitOutput -GitArgs @("status", "--porcelain")

    if (-not $status) {
        Write-Host "Nothing to commit." -ForegroundColor Green
        return
    }

    if (-not (Ask-YesNo "Stage all changed, added and deleted files")) {
        Write-Host "Cancelled."
        return
    }

    if (-not (Invoke-SigmaGit -GitArgs @("add", "-A"))) {
        Write-Host "Staging failed." -ForegroundColor Red
        return
    }

    $excludeInput = Read-Host "Optional paths to leave out (separate with semicolons, or Enter for none)"

    if (-not [string]::IsNullOrWhiteSpace($excludeInput)) {

        $excludePaths = @(
            $excludeInput -split ';' |
            ForEach-Object { $_.Trim() } |
            Where-Object { $_ }
        )

        if ($excludePaths.Count -gt 0) {

            $resetArgs = @("reset", "-q", "--") + $excludePaths

            if (-not (Invoke-SigmaGit -GitArgs $resetArgs)) {
                Write-Host "Could not exclude those paths." -ForegroundColor Red
                return
            }
        }
    }

    $staged = Get-SigmaGitOutput -GitArgs @("diff", "--cached", "--name-status")

    if (-not $staged) {
        Write-Host "No staged files." -ForegroundColor Yellow
        return
    }

    Write-Host "`n===== FILES TO COMMIT =====" -ForegroundColor Cyan
    $staged | ForEach-Object { Write-Host $_ }

    Write-Host "`n===== STAGED SUMMARY =====" -ForegroundColor Cyan
    Invoke-SigmaGit -GitArgs @("diff", "--cached", "--stat") | Out-Null

    Write-Host "`nChecking whitespace..."

    $checkArgs = @("diff", "--cached", "--check", "--", ".") + $WhitespaceExclusions

    $checkOutput = & git -C $RepoPath @checkArgs 2>&1
    $checkExitCode = $LASTEXITCODE

    if ($checkOutput) {
        Write-Host "Whitespace problems or warnings found:" -ForegroundColor Yellow
        $checkOutput | ForEach-Object { Write-Host $_ }

        if ($checkExitCode -ne 0) {
            Write-Host "Please review these messages before committing." -ForegroundColor Red
            return
        }
    }

    if ($checkExitCode -ne 0) {
        Write-Host "Whitespace check failed." -ForegroundColor Red
        return
    }

    $message = Read-Host "Commit message (Enter for Update SigmaMath)"

    if ([string]::IsNullOrWhiteSpace($message)) {
        $message = "Update SigmaMath"
    }

    Write-Host "`nFiles are ready to commit."
    Write-Host "Message: $message"

    if (-not (Ask-YesNo "Commit and push these changes to GitHub")) {
        Write-Host "Cancelled. Your changes remain staged."
        return
    }

    if (-not (Invoke-SigmaGit -GitArgs @("commit", "-m", $message))) {
        Write-Host "Commit failed." -ForegroundColor Red
        return
    }

    if (-not (Invoke-SigmaGit -GitArgs @("push", "origin", $Branch))) {
        Write-Host "Push failed. Your commit is saved locally." -ForegroundColor Red
        return
    }

    Write-Host "`nSUCCESS! Changes pushed to GitHub." -ForegroundColor Green
    Show-SigmaStatus
}

function Show-FreeBuffInstructions {

    Write-Host "`n===== FREEBUFF WORKFLOW =====" -ForegroundColor Cyan
    Write-Host "1. Pull latest changes before starting a new FreeBuff session."
    Write-Host "2. Download your FreeBuff ZIP."
    Write-Host "3. Extract it over:"
    Write-Host $RepoPath
    Write-Host "4. Choose Replace/Overwrite."
    Write-Host "5. NEVER delete or replace the hidden .git folder."
    Write-Host "6. Do not delete old files unless they should actually be removed."
    Write-Host "7. Use option 3 to review changes."
    Write-Host "8. Use option 2 to commit and push."
}

# START

if (-not (Test-SigmaRepository)) {
    Read-Host "Press Enter to close" | Out-Null
    exit
}

do {

    Write-Host "`n====================================" -ForegroundColor Cyan
    Write-Host "       SIGMAMATH GIT HELPER V5" -ForegroundColor Cyan
    Write-Host "====================================" -ForegroundColor Cyan

    Write-Host "Project: $RepoPath"
    Write-Host ""
    Write-Host "1. Pull latest from GitHub"
    Write-Host "2. Commit changes and push"
    Write-Host "3. Review status and changed files"
    Write-Host "4. FreeBuff ZIP instructions"
    Write-Host "5. Exit"
    Write-Host ""

    $choice = Read-Host "Choose 1, 2, 3, 4, or 5"

    switch ($choice) {

        "1" {
            Pull-SigmaLatest
            Wait-ForEnter
        }

        "2" {
            Commit-AndPushSigma
            Wait-ForEnter
        }

        "3" {
            Show-SigmaStatus
            Show-FileReview
            Wait-ForEnter
        }

        "4" {
            Show-FreeBuffInstructions
            Wait-ForEnter
        }

        "5" {
            Write-Host "Goodbye!"
        }

        default {
            Write-Host "Invalid choice."
            Wait-ForEnter
        }
    }

} while ($choice -ne "5")