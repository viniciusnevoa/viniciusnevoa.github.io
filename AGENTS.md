# Agent instructions

This repository is the owner's personal website, a Jekyll site on GitHub Pages. Its plan is in Atlas under two topics: PUB (research and publications) and WEB (writing and gallery).

## Branches and pull requests

- A question answered in the chat needs no branch.
- Before changing the site, check open pull requests and branches. Continue an existing branch if it covers the change.
- Otherwise branch from `main` as `claude/<slug>` or `codex/<slug>`, where the slug says what changes, e.g. `claude/rewrite-about-introduction`. Never push under a session-generated placeholder name (an adjective, a surname and a random suffix). Rename the branch before the first push.
- Open a pull request at the first push, as a draft while the work is unfinished, and title it by its result. The branch then appears in Atlas under **Branches to place**, where the owner assigns it to a topic.
- Tooling and configuration changes use `<agent>/maint-<slug>`.
- No direct pushes to `main`. The owner reviews and merges every pull request.
- After the merge, delete the branch.
