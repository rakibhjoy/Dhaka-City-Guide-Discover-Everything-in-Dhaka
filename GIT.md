# Git & GitHub Workflow Guide — Dhaka City Guide

This guide covers initializing Git, pushing the project to GitHub, and daily Git commands for `Dhaka City Guide`.

> A `.gitignore` file is already configured to exclude `backend/venv/`, `frontend/node_modules/`, `frontend/dist/`, `backend/db.sqlite3`, and `.env` files so secrets and build artifacts are never committed.

---

## 1. First-Time Setup & Push to GitHub

Run these commands from the project root (`D:\Explore_Dhaka`) in **Git Bash**:

```bash
# Initialize Git repository
git init

# Rename default branch to main
git branch -M main

# Stage all project files
git add .

# Create initial commit
git commit -m "Initial commit: Dhaka City Guide (React + Django REST API)"

# Connect your GitHub repository (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/dhaka-city-guide.git

# Push to GitHub
git push -u origin main
```

---

## 2. Daily Git Workflow

### Check modified files
```bash
git status
```

### Save and push changes
```bash
git add .
git commit -m "Describe your change clearly"
git push
```

### Pull latest changes from GitHub
```bash
git pull origin main
```

---

## 3. Working with Feature Branches (Recommended)

```bash
# Create and switch to a new branch
git checkout -b feature/new-area-filter

# Commit your work on the branch
git add .
git commit -m "Add new area filter"

# Push branch to GitHub
git push -u origin feature/new-area-filter

# Switch back to main and merge when ready
git checkout main
git merge feature/new-area-filter
git push
```

---

## 4. Useful Troubleshooting Commands

### Check connected remote URL
```bash
git remote -v
```

### Change remote URL
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/dhaka-city-guide.git
```

### Undo unstaged changes in a file
```bash
git checkout -- path/to/file
```

### View commit history
```bash
git log --oneline -n 10
```

