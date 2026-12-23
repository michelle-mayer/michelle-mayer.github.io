# Repository conventions

- Name image files in lowercase kebab-case, including the extension. Match the filename's exact case in references; Windows can hide case mismatches that fail on Linux.
- Name new blog covers `<post-slug>-thumbnail.<ext>` and use the camelCase frontmatter fields `coverImage` and `coverImageAlt`. See [Blog categories and cover images](../README.md#blog-categories-and-cover-images).
- Keep public post URLs stable when moving or renaming Markdown files: preserve the existing public ID in `slug` and update relative asset references.
