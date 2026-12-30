# For agents other than Claude Code

The rules of this repository are in [CLAUDE.md](CLAUDE.md), and they hold for you too: read it now, then your workstream's file. They are not repeated here. The reasons, and which document counts when two disagree, are in
[docs/WORKTREE-PROTOCOL.md](docs/WORKTREE-PROTOCOL.md).

What is different for you: the hooks that CLAUDE.md speaks of run only in Claude Code, so **nothing stops you**. Do by hand what they would do.

| When | Run |
|---|---|
| Before you start | `git fetch origin`, then `echo '{"source":"startup"}' \| node .claude/hooks/session-start.mjs`: where you are, and who else has changed your files |
| Before you take over someone's branch | `npm run governance -- handover <branch>` |
| Before each push | `npm run governance -- check` |
| Before you hand over | `npm run governance -- risk`, and what it lists |

To build a feature, follow [.claude/skills/living-ok-build/SKILL.md](.claude/skills/living-ok-build/SKILL.md) as a document: where it says `$ARGUMENTS`, read what the user asked for.

You act on GitHub under the user's name. Never merge a pull request, push to `main`, or add the label `merge-approved`: that label is the user's approval, and only their own hand gives it, also where GitHub could not tell the difference. (The protocol's exception for an integration owner needs a hook that asks the user, so it is not for you.) The user's yes to the work covers
its pull request, as CLAUDE.md says; take off a `hold` label only on the user's word.
