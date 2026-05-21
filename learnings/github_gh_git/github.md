# Initialize the local repository

git init

# Stage all your current files

git add .

# Create the very first commit

git commit -m "Initial commit on development branch"

# Create and switch to the new 'development' branch

git checkout -b development

# Link your local repository to GitHub (replace with your URL)

git remote add origin https://github.com

# Push the code and create the 'development' branch on GitHub

git push -u origin development

## commands to push code in new branch not in master branch and the another branch name is development and it still not exist on remote or local and master branch doesn't have any commit yet on both local and remoter so we need to push code in development branch first

# Initialize git and stage your existing code

git init
git add .
git commit -m "Add project source code"

# Rename the current branch to development and push it

git branch -M development
git remote add origin https://github.com
git push -u origin development

# Create a completely disconnected, empty branch named main

git checkout --orphan main

# Remove the staged code files from this new branch tracking

git rm -rf .

# Create the README file

echo "# Project Name" > README.md

# Commit and push the README to GitHub

git add README.md
git commit -m "Initial commit with README"
git push -u origin main

# Switch back to your development branch to continue coding

git checkout development

# --orphan main: Creates a special branch with absolutely no history, preventing your existing code from leaking into main.

# git rm -rf .: Clears the working directory index so the branch starts completely blank before you create the README file.
