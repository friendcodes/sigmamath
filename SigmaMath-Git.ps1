# SigmaMath Git Helper
# Save this file as SigmaMath-Git.ps1.
# It can live in the repository root or elsewhere; set $RepoPath below if needed.

$RepoPath = "C:\Users\naban\Downloads\sigmamath"
$ExpectedRemote = "https://github.com/friendcodes/sigmamath.git"
$DefaultBranch = "main"

$ErrorActionPreference = "Stop"

function Pause-Menu {
    Write-Host ""
    Read-Host "Press Enter to return to the menu" | Out-Null
}

function Invoke-Git {
    param([string[]]$GitArgs)

    & git -C $RepoPath @GitArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Git command failed: git $($GitArgs -join ' ')"
    }
}

function Test-Repository {
    if (-not (Test-Path -LiteralPath $RepoPath)) {
        throw "Repository folder not found: $RepoPath`nEdit `$RepoPath near the top of this script."
    }

    & git -C $RepoPath rev-parse --is-inside-work-tree *> $null
    if ($LASTEXITCODE -ne 0) {
        throw "That folder is not a Git repository. Do not run git init automatically; check the folder path."
    }

    $branch = (& git -C $RepoPath branch --show-current).Trim()
    if ($LASTEXITCODE -ne 0) { throw "Could not read the current Git branch." }
    if ($branch -ne $DefaultBranch) {
        throw "You are on branch '$branch', not '$DefaultBranch'. This helper will not switch branches automatically."
    }

    $remote = (& git -C $RepoPath remote get-url origin 2>$null)
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($remote -join ""))) {
        throw "The 'origin' remote is missing. Check your Git remote configuration."
    }

    Write-Host "Repository: $RepoPath" -ForegroundColor DarkGray
    Write-Host "Branch:     $branch" -ForegroundColor DarkGray
    Write-Host "Remote:     $($remote.Trim())" -ForegroundColor DarkGray
    if ($remote.Trim() -ne $ExpectedRemote) {
        Write-Host "WARNING: origin is not the expected SigmaMath GitHub URL." -ForegroundColor Yellow
    }
}

function Show-Status {
    Write-Host "`n--- Git status ---" -ForegroundColor Cyan
    Invoke-Git @("status", "--short", "--branch")
    Write-Host "`n--- Recent commits ---" -ForegroundColor Cyan
    Invoke-Git @("log", "-5", "--oneline", "--decorate")
}

function Pull-Latest {
    Write-Host "`nThis will update your local main branch from GitHub." -ForegroundColor Cyan
    Write-Host "It will NOT overwrite uncommitted local changes; Git's --ff-only mode stops if a merge is needed."
    $answer = Read-Host "Continue? (Y/N)"
    if ($answer -notmatch '^(y|yes)$') { Write-Host "Cancelled."; return }

    Invoke-Git @("pull", "--ff-only", "origin", $DefaultBranch)
    Write-Host "`nPull complete." -ForegroundColor Green
}

function Commit-And-Push {
    Write-Host "`n--- Check changes ---" -ForegroundColor Cyan
    Invoke-Git @("status", "--short")

    $porcelain = & git -C $RepoPath status --porcelain
    if ($LASTEXITCODE -ne 0) { throw "Could not inspect working tree." }
    if (-not $porcelain) {
        Write-Host "There are no changes to commit." -ForegroundColor Green
        return
    }

    Write-Host "`nChecking for whitespace errors..." -ForegroundColor Cyan
    & git -C $RepoPath diff --check
    if ($LASTEXITCODE -ne 0) {
        throw "The diff check found a problem. Fix it before committing."
    }

    Write-Host "`nChange summary:" -ForegroundColor Cyan
    Invoke-Git @("diff", "--stat")
    Write-Host "`nNote: this summary shows tracked-file changes. New files will also be staged by git add -A."

    $message = Read-Host "`nCommit message (press Enter for 'Update SigmaMath')"
    if ([string]::IsNullOrWhiteSpace($message)) { $message = "Update SigmaMath" }

    Write-Host "`nThe following will happen:"
    Write-Host "  1. Stage all changes in this repository (including new and deleted files)."
    Write-Host "  2. Create a commit with message: $message"
    Write-Host "  3. Push main to origin."
    Write-Host "Make sure you have copied only the intended FreeBuff files into the project."
    $answer = Read-Host "Proceed? (Y/N)"
    if ($answer -notmatch '^(y|yes)$') { Write-Host "Cancelled. No files were staged or committed."; return }

    Invoke-Git @("add", "-A")

    & git -C $RepoPath diff --cached --check
    if ($LASTEXITCODE -ne 0) {
        throw "The staged diff check found a problem. Nothing has been committed; inspect with git status."
    }

    & git -C $RepoPath commit -m $message
    if ($LASTEXITCODE -ne 0) {
        throw "Commit failed. Your changes have not been pushed. Check git status."
    }

    Invoke-Git @("push", "-u", "origin", $DefaultBranch)
    Write-Host "`nSUCCESS! Your changes have been pushed to GitHub." -ForegroundColor Green
}

function Show-Diff {
    Write-Host "`n--- Tracked changes ---" -ForegroundColor Cyan
    Invoke-Git @("diff", "--")
    Write-Host "`n--- Untracked files ---" -ForegroundColor Cyan
    Invoke-Git @("ls-files", "--others", "--exclude-standard")
}

function Show-Help {
    Write-Host @"

SIMPLE WORKFLOW
1. Choose PULL before copying FreeBuff updates. This gets the latest GitHub version.
2. Download/extract FreeBuff files somewhere separate.
3. Copy only the changed files/folders into:
   $RepoPath
   Do NOT delete the .git folder.
4. Choose COMMIT + PUSH. Enter your own description when asked.

IMPORTANT
- This script never force-pushes, resets, deletes files, or runs git init.
- If pull or push fails, stop and read the error. Do not try random reset/force commands.
- Keep ZIP extraction outside the repository, then copy the intended project files in.
"@
}

while ($true) {
    Clear-Host
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host "       SIGMAMATH GIT HELPER" -ForegroundColor Cyan
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host "1. Pull latest version from GitHub"
    Write-Host "2. Commit changes and push to GitHub"
    Write-Host "3. Check status and recent commits"
    Write-Host "4. View file changes"
    Write-Host "5. Show simple instructions"
    Write-Host "6. Exit"
    Write-Host ""

    $choice = Read-Host "Choose an option (1-6)"

    try {
        Test-Repository
        switch ($choice) {
            "1" { Pull-Latest; Pause-Menu }
            "2" { Commit-And-Push; Pause-Menu }
            "3" { Show-Status; Pause-Menu }
            "4" { Show-Diff; Pause-Menu }
            "5" { Show-Help; Pause-Menu }
            "6" { Write-Host "Goodbye."; break }
            default { Write-Host "Please enter a number from 1 to 6." -ForegroundColor Yellow; Pause-Menu }
        }
    }
    catch {
        Write-Host "`nERROR: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "No automatic reset, merge, or force-push was attempted." -ForegroundColor Yellow
        Pause-Menu
    }

    if ($choice -eq "6") { break }
}
