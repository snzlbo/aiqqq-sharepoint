#!/bin/bash

# Define variables
TALK_APP_DIR="."
TALK_MOCK_DIR="../talk-mock"
BACKEND_BRANCH="feature/backend/talk-integrate"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
NEW_BRANCH="feature/backend/merge-$TIMESTAMP"

# Navigate to the talk-app directory
cd "$TALK_APP_DIR" || exit

# Checkout the latest backend branch
git checkout $BACKEND_BRANCH
git pull origin $BACKEND_BRANCH

# Remove all files in talk-app except those in .mergeignore
git ls-files | grep -v -f .mergeignore | xargs git rm

# Copy all files from talk-mock to talk-app
cp -r "$TALK_MOCK_DIR"/* "$TALK_APP_DIR"/

# Add changes to git
git add .

# Commit the changes
git commit -m "Replace content with latest from talk-mock on $TIMESTAMP"

# Create a new branch for the changes
git checkout -b $NEW_BRANCH

# Push the new branch to the remote repository
git push origin $NEW_BRANCH

echo "Branch $NEW_BRANCH created and pushed with updated content from talk-mock."