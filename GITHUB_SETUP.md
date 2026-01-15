# 🚀 GitHub Repository Setup Guide

## Step 1: Install Git (if not installed)

1. Download Git from: https://git-scm.com/download/win
2. Run the installer with default settings
3. Restart VS Code

## Step 2: Initialize Git Repository

Open a new terminal in VS Code and run:

```bash
cd "f:\passport Automation Project"
git init
```

## Step 3: Configure Git (First Time Only)

```bash
git config --global user.email "rdinesh1611@gmail.com"
git config --global user.name "Your Name"
```

## Step 4: Add Files to Git

```bash
git add .
git status
```

## Step 5: Create Initial Commit

```bash
git commit -m "Initial commit: Passport Automation System with premium UI"
```

## Step 6: Create GitHub Repository

1. Go to: https://github.com/new
2. Sign in with your account (rdinesh1611@gmail.com)
3. Repository name: `passport-automation-system`
4. Description: "Full-stack passport automation system with React & FastAPI"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README (we already have one)
7. Click **Create repository**

## Step 7: Connect to GitHub

After creating the repository, GitHub will show you commands. Run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/passport-automation-system.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Step 8: Verify

Visit your repository at:
`https://github.com/YOUR_USERNAME/passport-automation-system`

## 🎉 Done!

Your project is now on GitHub!

## 📝 Future Commits

When you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

## ⚠️ Important Notes

- `.gitignore` is configured to exclude:
  - `node_modules/`
  - `__pycache__/`
  - `.venv/`
  - `uploads/` (user uploaded files)
  - `.env` files (sensitive data)

- Never commit:
  - Database credentials
  - API keys
  - User uploaded files
  - Environment variables
