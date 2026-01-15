# PowerShell script to setup GitHub repository
# Run this after installing Git

Write-Host "=== Passport Automation System - GitHub Setup ===" -ForegroundColor Cyan

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✓ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git is not installed!" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Navigate to project directory
Set-Location "f:\passport Automation Project"

# Check if already initialized
if (Test-Path ".git") {
    Write-Host "✓ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Git initialized" -ForegroundColor Green
}

# Configure Git user
Write-Host "`nConfiguring Git user..." -ForegroundColor Yellow
$email = "rdinesh1611@gmail.com"
git config user.email $email

$name = Read-Host "Enter your name for Git commits"
if ($name) {
    git config user.name $name
}

Write-Host "✓ Git user configured" -ForegroundColor Green

# Add all files
Write-Host "`nAdding files to Git..." -ForegroundColor Yellow
git add .
Write-Host "✓ Files added" -ForegroundColor Green

# Show status
Write-Host "`n=== Git Status ===" -ForegroundColor Cyan
git status --short

# Create initial commit
$commitMessage = Read-Host "`nEnter commit message (or press Enter for default)"
if (-not $commitMessage) {
    $commitMessage = "Initial commit: Passport Automation System with premium UI"
}

git commit -m $commitMessage
Write-Host "✓ Initial commit created" -ForegroundColor Green

# Instructions for GitHub
Write-Host "`n=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Go to: https://github.com/new" -ForegroundColor White
Write-Host "2. Repository name: passport-automation-system" -ForegroundColor White
Write-Host "3. Make it Public or Private" -ForegroundColor White
Write-Host "4. DO NOT initialize with README" -ForegroundColor Yellow
Write-Host "5. Click 'Create repository'" -ForegroundColor White

Write-Host "`nAfter creating the repository, run these commands:" -ForegroundColor Cyan
Write-Host "git remote add origin https://github.com/YOUR_USERNAME/passport-automation-system.git" -ForegroundColor Yellow
Write-Host "git branch -M main" -ForegroundColor Yellow
Write-Host "git push -u origin main" -ForegroundColor Yellow

Write-Host "`n✓ Setup complete! Ready to push to GitHub." -ForegroundColor Green
