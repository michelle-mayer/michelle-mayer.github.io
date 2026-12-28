# Repository conventions

- Name image files in lowercase kebab-case, including the extension. Match the filename's exact case in references; Windows can hide case mismatches that fail on Linux.
- Name new blog covers `<post-slug>-thumbnail.<ext>` and use the camelCase frontmatter fields `coverImage` and `coverImageAlt`. See [Blog categories and cover images](../README.md#blog-categories-and-cover-images).
- Keep public post URLs stable when moving or renaming Markdown files: preserve the existing public ID in `slug` and update relative asset references.

## Task tracking

- For planning, status, or tracked work, read [TODO.md](../TODO.md). Use the requested ID or the single **Now** item. A status request is read-only: give one next action and any blocker, not the whole backlog.
- Work on one item at a time. Re-read the tracker before updating it; preserve other edits. On a handoff, leave the smallest next step or `Waiting: <decision>`. Move verified completions to Done with ID, date and evidence, then point Now at the next ready item. Never mark an owner's decision or a live check done based on a local test.
- Keep tracked files public-safe. Unpublished posts, their images, draft names, research, review notes and private results belong in the private sibling repo `../scratching-post-drafts`, whose `TODO.md` is the editorial tracker. Only use it when explicitly asked to work on drafts or the private queue; never copy its details into public tasks, logs or commits. If it is absent, don't reconstruct it from history. Move a draft into this repo only with `npm run publish-draft` after the owner approves publishing it.
- A task is not permission to publish, commit, push, purchase, change account settings or remove comments. Get explicit approval first.
