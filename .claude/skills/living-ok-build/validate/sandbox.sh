#!/bin/sh
# A stand-in for GitHub and a checkout of it, to try the skill where nothing can reach the real repository:
#   sh .claude/skills/living-ok-build/validate/sandbox.sh <new empty folder>
# It holds every branch this checkout has fetched. Its main also gets the rules and hooks, if main has none yet, and the skill as it stands here.
set -e
SRC=$(git rev-parse --show-toplevel); [ -n "$1" ] && [ ! -e "$1" ] || { echo "give a folder that does not exist yet"; exit 1; }
mkdir -p "$1"; T=$(cd "$1" && pwd); HUB=$T/stmorris13-YLW/living-okanagan.git; W=$T/work # the hooks know the repository by the end of its address
git init -q --bare -b main "$HUB"; git -C "$HUB" config receive.shallowUpdate true
git -C "$HUB" fetch -q --update-shallow "file://$SRC" '+refs/remotes/origin/*:refs/heads/*' '^refs/remotes/origin/HEAD'
git clone -q "$HUB" "$W"; cd "$W"; git config user.name Sandbox; git config user.email sandbox@example.com
G=origin/chore/worktree-governance
if [ ! -f docs/WORKTREE-REGISTER.md ]; then git merge -q --no-edit "$G" >/dev/null || { echo "could not add the rules to the sandbox's main"; exit 1; }; fi
rm -rf .claude/skills/living-ok-build; mkdir -p .claude/skills; cp -R "$SRC/.claude/skills/living-ok-build" .claude/skills/
rm -rf .claude/skills/living-ok-build/VALIDATION.md .claude/skills/living-ok-build/validate # what is expected of it is not for the one being tried
cp "$SRC/tests/living-ok-build-skill.test.ts" tests/
git add .claude/skills tests/living-ok-build-skill.test.ts; git diff --cached --quiet || git commit -qm 'The skill under test'
git push -q origin main; git switch -q -c feature/sandbox --no-track origin/main; git fetch -q origin
[ ! -d "$SRC/node_modules" ] || cp -R "$SRC/node_modules" node_modules
echo "$W, on feature/sandbox. Its origin is $HUB"
