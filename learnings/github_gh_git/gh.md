for login gh auth login

by ssh key
Enter a passphrase for your new SSH key= means password for ssh key
Title for your SSH key

command to push code to github by gh commands
gh repo create <username>/<repository-name> --public --description "description"
gh repo push <username>/<repository-name> <branch-name> --remote
gh repo clone <username>/<repository-name> --branch <branch-name>

## commands to push code in new branch not in master branch and the another branch name is development and it still not exist on remote or local and master branch doesn't have any commit yet on both local and remoter so we need to push code in development branch first

gh repo create <username>/<repository-name> --public --description "description"
first create branch = gh branch create development
then push code to development branch = gh repo push <username>/<repository-name> development --remote
