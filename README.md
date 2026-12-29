# The Scratching Post

An independent personal-site starter for
[michelle-mayer.github.io](https://michelle-mayer.github.io), built with Astro
and Tailwind CSS.

Home, About, Blog, Contact, and Tags are enabled.
Photography and Activity Log are disabled across navigation, homepage sections,
routes, tags, and feeds. Their source content is retained; set
`features.photography` or `features.log` to `true` in
[src/theme.config.ts](./src/theme.config.ts) to restore them.
The Now page was deleted and `features.now` is `false`; its reusable view,
[NowView.astro](./src/components/pages/NowView.astro), is kept. To bring the page
back, restore `src/pages/now.astro` and `src/content/pages/now.md` from Git history
and set `features.now` to `true`.
The initial content and images are placeholders, not a finished personal profile.
Contact forms and analytics are disabled.

## Run locally

Use Node.js 24 or newer. Run these commands from the repository root:

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open <http://localhost:4321>. Stop the server with Ctrl+C.
If PowerShell blocks scripts, run the same commands in Command Prompt.
Chromium is used for the browser tests and to render Mermaid diagrams at build
time, not by site visitors.

## Make it yours

| What to edit | Where |
| --- | --- |
| Site title, description, bio, public email, social links, timezone | [src/site.config.ts](./src/site.config.ts) |
| Logo wordmark, feature switches, integrations, navigation, footer credit | [src/theme.config.ts](./src/theme.config.ts) |
| Page introductions and About text | [src/content/pages/](./src/content/pages/) |
| Homepage name, typewriter phrases, and introduction | [src/content/pages/home.md](./src/content/pages/home.md) |
| Color palette (accent, grays, cream paper) | [src/styles/global.css](./src/styles/global.css) |
| Blog posts | [src/content/blog/](./src/content/blog/) |
| Unpublished drafts (private, local preview only) | `../scratching-post-drafts/`; see [Private drafts](#private-drafts) |
| Short updates | [src/content/log/](./src/content/log/) |
| Photo metadata and stories | [src/content/photography/](./src/content/photography/) |
| Photo files | [src/images/photography/](./src/images/photography/) |
| Profile picture | [src/images/author.jpg](./src/images/author.jpg) |
| Career history and approved recommendations | [src/data/](./src/data/) |
| Tooltip terms (initially just Astro and Markdown) | [src/data/techTerms.ts](./src/data/techTerms.ts) |
| ASCII animations (homepage typing cat and typewriter, 404 ghost, Contact latte) | [src/ascii/](./src/ascii/) |
| Site release notes, also displayed in the activity log | [CHANGELOG.md](./CHANGELOG.md) |

The welcome post, first log note, and photo placeholder demonstrate the required
frontmatter. Duplicate those files to add content, or replace them with your own.
Each photograph needs a unique numeric `id` and a `filename` matching its image.
Empty career history and recommendations are hidden on About.

The header and footer wordmark is `logo.text` in
[src/theme.config.ts](./src/theme.config.ts). The footer links to Contact, each
profile set in `socials`, and RSS. Set `footer.showThemeAttribution` to `false`
to hide the theme credit.

### Colors

The site palette is in [global.css](./src/styles/global.css). The default warm
palette has a terracotta accent (`--color-accent-50` through
`--color-accent-950`), warm grays in place of Tailwind's blue-grays, and a cream
page (`--color-paper`). In light mode it also gives cards a cream white, fills
and borders a slightly deeper cream, and text a brown tint. Components use
Tailwind `accent-*` and `gray-*` utilities, so changing these values retints
links, buttons, chips, text, and highlights. Recheck text contrast in both
themes after changing them.

The original lavender palette is saved in the same file. Set
`palette: 'lavender'` in [theme.config.ts](./src/theme.config.ts) to switch to
it; social preview images and the sitemap page follow that setting too.

A few colors live outside the Tailwind scales. Update them with a new palette:

- Background glows (`--glow-*`) and the card hover border (`--beam-glint`): the
  palette blocks in [global.css](./src/styles/global.css)
- Social preview images: the `terracotta` and `lavender` themes in [generateOgImage.ts](./src/utils/generateOgImage.ts)
- Sitemap styles: [sitemap-style.xsl.ts](./src/pages/sitemap-style.xsl.ts)
- Favicon and feed logo: [favicon.svg](./public/favicon.svg) and [logo.svg](./public/logo.svg)

To try a palette before editing these, run the dev server and open **Palette
preview** in the Astro dev toolbar. It starts on the site's palette and retints
every page, in your browser only: try other accents, warm or cool grays, and in
light mode cream paper and brown text, with contrast checks for links and muted
text. **Compare** flips back to the live colors, and **Copy CSS** gives values
in global.css's shape. The tool lives in
[src/dev/palette-preview/](./src/dev/palette-preview/) and isn't part of
production builds.

### About interests and career timeline

The About image is selected by `author.aboutImage` in
[src/site.config.ts](./src/site.config.ts), with `aboutImageAlt` for its description.
The cat illustration uses a transparent PNG with smooth edges in both themes, without a glow.

Edit the interest chips in the frontmatter of [about.md](./src/content/pages/about.md):

```yaml
interestsHeading: "Currently curious about"
interests:
  - "AI red teaming"
  - "Deepfake prevention"
  - "Ethical AI"
  - "C2PA"
  - "Mental health in tech"
```

These are interests, not claims about professional experience or links to tag
archives. Omit `interests` or use `interests: []` to hide the card.
Keep the Markdown body to a short introduction, hobbies, and a contact link;
the photo, chips, and timeline provide the rest of the profile. The optional
FAQ section appears only when `faq.groups` contains questions.

The About layout already renders the career timeline below the Markdown.
There is no need to import a TypeScript or Astro component into `about.md`.
Edit the `experiences` array in [experiences.ts](./src/data/experiences.ts), keeping
the newest milestone first. Use a separate entry for each role or promotion.
Roles, promotions, education, internships, and research all appear on the same
timeline.
`year` is the compact timeline label, and `period` holds the fuller dates.
`location`, `duration`, and `progression` are optional; leave `highlights` and
`skills` as empty arrays for a minimal snapshot. Set `isCurrent: true` only for
the current role. An empty `experiences` array hides the timeline.

### Bookshelf

The [/bookshelf/](./src/pages/bookshelf.astro) page is a little bookshop: the
painted bookcase, with Chester and Milo napping on the shelves, fills a shop
window under a striped awning, and the page title hangs from the awning on a
sign. Visitors click or tap a book or record to pin its note, a chalkboard, to
the shopfront beside the window (below it on phones). The window slides over to
make room, so the note never covers the shelves; it isn't modal, and Escape or
its close button returns to the cover. Add picks, in shelf order, to
[bookshelf.ts](./src/data/bookshelf.ts):

```ts
import cultureMapCover from '../images/bookshelf/covers/the-culture-map.jpg';

// in `books`
{
  title: 'The Culture Map',
  author: 'Erin Meyer',
  isbn: '9781610392501', // fallback cover lookup and Goodreads search link
  cover: cultureMapCover, // local cover: fast in dev and no build-time download
  url: 'https://www.goodreads.com/book/show/22085568-the-culture-map', // optional direct link
  review: 'One line on why you recommend it.',
},

// in `podcasts`: a show, with one or more favorite episodes
{
  title: 'Podcast name',
  by: 'Host · Network', // optional
  review: 'One line on why you recommend it.',
  episodes: [
    { title: 'Episode title', spotifyUrl: 'https://open.spotify.com/episode/…' }, // or appleUrl
  ],
},
```

A show's note lists one episode under "Start with", and more under "My favorite
episodes". To add buttons for the whole show, set the show's own `spotifyUrl` or
`appleUrl`. Any pick can end with a P.S.: `ps: { text: '…', links: [{ label:
'Part 1', url: '…' }] }`. Set `topPick: true` on your favorites: each gets a
round "Top pick!" sticker on its cover, like the ones on records in a shop, and
its note says "Michelle's top pick".

Save each book cover in
[src/images/bookshelf/covers/](./src/images/bookshelf/covers/) (about 480px wide
is plenty), import it in `bookshelf.ts`, and set the book's `cover`. Local covers
show up right away in `npm run dev`; remote covers are re-fetched and resized
there on every request. A book without `cover` falls back to
[Open Library](https://openlibrary.org/) by ISBN, which is slow and sometimes
returns a scanned title page instead of the cover.
Podcast artwork comes from the show's link, or else its first episode's: Spotify
first, then Apple Podcasts, and is downloaded and optimized when the site builds.
If artwork is missing or wrong, set the podcast's `artwork` to an image URL or an
image imported from `src/images/`. If a lookup fails, the build
still succeeds and draws a plain stand-in cover. Set a book's `url` to link
directly to its Goodreads page or another site instead of searching by ISBN.

Covers shrink a little as a shelf fills up. When the window can't fit all of a
shelf's picks, even at their smallest, a wooden crate stands at the end of the
shelf: as many picks as fit stand beside it, and the rest go in it. Visitors flip
through a crate by dragging the front pick down or sideways, clicking one peeking
out behind, or using the crate's arrows. A shelf that fits all its picks has no
crate. The page works this out in the browser from how much of each shelf shows,
and again whenever the window changes size. Each shelf's name hangs from the board
above it on a tiny gold-trimmed walnut sign like the shop sign; if it would hang
behind the shop sign, its chains let out until it hangs below.

Starting at 2048px wide, the closed shop keeps at least 7% burgundy on each
side. A wider aspect ratio can leave more. Opening a note uses that space
instead of leaving a gap for the right lamp. The note's text and artwork grow
together when there is enough height. Closing it restores the lamp. Phones
and portrait touch tablets have 12px trim, a larger subtitle and a note below
the window. On the narrowest crates the count moves above the arrows to keep
both buttons at least 24px wide.

The day and night paintings in [src/images/bookshelf/](./src/images/bookshelf/)
switch with the site theme, and so does the OPEN sign in the window: at night it
reads CLOSED, and clicking it switches between day and night. On phones nothing
scrolls sideways: the window keeps the painting's full height, but the top shelf
shows the slice that ends just past Chester and the bottom shelf the slice that
starts at Milo, so both cats show. A window wide enough for more starts both
slices further left. If you replace the paintings, update the shelf, sign, cat,
window, and phone-slice positions at the top of
[BookshelfView.astro](./src/components/pages/BookshelfView.astro), which are in
pixels of the 1536×1024 artwork. The shop's colors are custom properties at the
top of the `.storefront` styles there.

Edit the sign's `heading` and `subtitle` in
[bookshelf.md](./src/content/pages/bookshelf.md); the sign sets the heading's
first word in italic. Set `enabled: false` on the Bookshelf item in
[src/theme.config.ts](./src/theme.config.ts) to remove it from the menu.

### Homepage introduction and animations

The homepage card reads its text from `intro` in
[home.md](./src/content/pages/home.md):

```yaml
intro:
  heading: "Hi, I'm Michelle"
  taglines:
    - "Software engineer"
    - "Creative soul"
    - "Cat lady"
  lead: "A \"mishmash\" of tech, AI safety, cats & life beyond the keyboard."
  ctaLabel: "About me"
  ctaHref: "/about/"
```

The typewriter types each phrase in `taglines`, erases it, and moves to the next.
Keep each phrase to 40 characters or fewer. Screen readers get the full list
instead of the animation.

The cat typing "hello world" beside the introduction is a custom
[ascii.rest](https://ascii.rest/) piece. Its drawing and timing live in
[src/ascii/typingCat.ts](./src/ascii/typingCat.ts); every frame must stay exactly
`meta.cols` by `meta.rows` characters. [src/ascii/tagline.ts](./src/ascii/tagline.ts)
wraps the library's typewriter so the phrases line up with the name; change its
`SPEED` to make the typing faster or slower.

[TypingCat.astro](./src/components/TypingCat.astro) and
[AsciiTagline.astro](./src/components/AsciiTagline.astro) render a still frame
into the HTML. [AsciiToggle.astro](./src/components/AsciiToggle.astro) plays both
with `mount()` and adds one button that pauses or plays them together.

The animations loop only while they are on screen and the tab is visible.
Visitors who prefer reduced motion see the still frames until they press play.
Without JavaScript, the still frames stay and the button is hidden.

### 404 page ghost

The 404 page shows ascii.rest's `not-found` piece: a block-letter 404 with a small
ghost drifting beneath it. [src/ascii/notFound.ts](./src/ascii/notFound.ts) leaves
out the piece's own caption, because the page has its own heading, and crops it to
the drawing. [NotFoundGhost.astro](./src/components/NotFoundGhost.astro) renders it,
and the same pause/play button plays it.

The art is drawn with block and box-drawing characters. Systems whose monospace
font lacks them, such as Android, use the 3 KB fallback font in
[public/fonts/](./public/fonts/), a cut of JetBrains Mono from ascii.rest under the
SIL Open Font License (`ascii-rest-mono-OFL.txt`). Other systems never download it.

### Contact page latte

The Contact page shows a steaming latte beside the contact details, and below them
on phones. [src/ascii/latte.ts](./src/ascii/latte.ts) adapts ascii.rest's `coffee`
piece, whose MIT notice it keeps: the same shaded cup and curling steam, without
the saucer, seen from higher up so the foam shows a poured milk heart. Two wisps
rise from the foam in front of the far rim. [LatteArt.astro](./src/components/LatteArt.astro)
renders it with the same pause/play button.

Its shading flips with the theme: dark characters on a light page, light ones on a
dark page. [AsciiToggle.astro](./src/components/AsciiToggle.astro) passes every piece
the theme from the `dark` class on `<html>`, because `mount()` can't read Tailwind's
oklch text colors, and redraws a paused piece when the theme changes. The HTML
carries a still frame for each theme, so the cup is shaded correctly before
JavaScript runs.

### Private drafts

This repository is public, so unfinished posts live in the private
`scratching-post-drafts` repository instead. Clone it next to this one:

```text
C:\source\website\
  michelle-mayer.github.io\    public site
  scratching-post-drafts\      private drafts, same src\content\blog and src\images layout
```

`npm run dev` also loads the drafts repository's posts and images. Their
cards show a **Private draft** label, and their pages have a notice and no
comments, so a preview never opens a public Discussion. `npm run build`, CI and
the live site never read the drafts repository. If a post exists in both
repositories, the public copy wins.

To publish a draft, preview the copy first, then publish:

```powershell
npm run publish-draft -- myPost --dry-run
npm run publish-draft -- myPost
```

The helper copies the post and the images it references from `src/images/` into
the same paths here. It refuses to overwrite a post or a different image with the
same name. It warns about a `[Draft]` title, a `todo` description and HTML
comments, which would still be public in the page source and `llms-full.txt`. It
never commits, pushes or deletes. Review the copy and build it, then commit it
here. Delete the private copy only after the published version is live.

### Blog categories and cover images

Every blog post needs one `category`: `tech`, `research`, or `personal`. Keep
`tags` for more specific topics; a Tech post might have `aiSafety` and `teamCulture`
tags. Category filters live on `/blog/`, with shareable category pages such as
`/blog/category/tech/`. The homepage mixes all categories, with featured posts
first and remaining posts ordered by publication date.

Blog source files can live in subfolders for internal organization, such as
`src/content/blog/reviews/`. When moving an existing post, preserve
its public URL with `slug: "existing-post-id"` in its frontmatter, and update
relative image paths for the new location.

Cover images are optional. Save new covers under `src/images/` with lowercase
kebab-case filenames such as `example-post-thumbnail.png` (the post slug plus
`-thumbnail`). Use lowercase kebab-case for other image filenames too. Add the
cover's path relative to the post, plus descriptive alt text, to the Markdown
frontmatter:

```yaml
category: "tech"
coverImage: "../../images/example-post-thumbnail.jpg"
coverImageAlt: "Describe what the cover image shows."
```

Replace `example-post-thumbnail.jpg` with the actual image path. Cards use
a 16:9 crop with a category badge in the top-right corner. The original file
also serves as the social preview, but the post body does not repeat the cover.
Homepage and blog archive cards use the cover image first, an embedded video's
thumbnail next, or a category-colored cover when neither exists. Tag-result cards
use an image or category color; videos keep their existing Watch link instead of
a player.
No cover image is required to publish a post.

### Featured homepage posts

To prioritize a post in the homepage's "From the blog" carousel, add:

```yaml
featured: true
featuredRank: 1
```

`featuredRank` is optional and must be a positive whole number. Ranked featured
posts come first, with lower numbers first (1, 2, 3), followed by unranked featured
posts, then non-featured posts. Equal ranks and unranked posts use newest
`pubDate` first, not `updatedDate`. A rank is ignored unless `featured: true`.
Omit `featured` or set it to `false` to stop featuring a post.

The carousel still takes at most seven posts, controlled by
`pagination.homepageCarouselCount` in [theme.config.ts](./src/theme.config.ts).
With no featured posts, it shows the newest posts as before. Featuring only
changes the homepage; blog archives, category pages, tags, and feeds keep their
existing ordering.

### TL;DR summaries

Add optional `tldr` rows to a post's frontmatter to show a compact summary above
the article body:

```yaml
tldr:
  - label: "Gripes"
    href: "#gripes"
    tone: "negative"
    text: "The main frustrations, in a sentence or two."
  - label: "Praises"
    href: "#praises"
    tone: "positive"
    text: "The main benefits, in a sentence or two."
```

Each `href` must be a fragment linking to an existing heading in the post.
Omit `tone` for an accent-colored label, or use `negative` / `positive` for rose / green.
[BlogTldr.astro](./src/components/BlogTldr.astro) uses the existing typewriter
piece and pause/play control, including still text for reduced motion or no JavaScript.
Posts without `tldr` are unchanged.

For a short summary anywhere in the post body, use a Markdown callout instead:

```markdown
> [!TLDR]
> The short version goes here.
```

This uses a terminal-style `> TLDR` header in the site's accent color, with the
same typewriter and pause/play control. Regular `[!NOTE]` callouts are unchanged.
If a local preview still shows the raw marker after restarting, stop the dev
server and run `npm run dev -- --force` once to rebuild Astro's content cache.

For product recommendations, use `[!GREAT-FOR]` for a green tip and
`[!SKIP-IT-IF]` for an amber warning with a triangle icon:

```markdown
> [!GREAT-FOR]
> Who would get the most out of it.

> [!SKIP-IT-IF]
> When it isn't a good fit.
```

### Numbered list posts

For a list post, write each item as a `##` heading followed by its description,
and add to the frontmatter:

```yaml
numberedHeadings: true # numbers each ## heading 1, 2, 3… in order
sectionNav: "h2"       # lists the items in the floating section menu
```

The numbers come from the headings' order, so reorder the list by moving whole
items (a heading and everything under it); there is nothing to renumber, and
links to an item keep working. Every `##` heading gets a number, so end the post
with plain paragraphs rather than another `##` section, and use `###` for
subheadings inside an item.

### Citations and references

Use Markdown footnotes for sources in blog posts:

```md
A claim supported by a source.[^study]

Another mention of the same source.[^study]

[^study]: Publisher, 2026. [Source title](https://example.com). Optional note explaining what it supports.
```

Readers see small superscript `[1]` links, numbered automatically in order of
first use. Use descriptive labels such as `[^study]`; reusing a label reuses its
number. Put definitions at the end of the Markdown file. Do not add a separate
`## References` heading: the renderer creates the section automatically, after
the post's tags and disclaimers and before the discussion. It stays unnumbered
in numbered-list posts.

Hover over a citation or focus it with the keyboard to preview its reference;
press Escape to dismiss the preview. Clicking the citation (or tapping on a
phone) jumps to the reference, where return arrows link back to each mention.
Source links live in the References section; previews are read-only. Add a
publisher/author, year, descriptive linked title, and optional short note to
each definition. The full reference is also shown in its preview.

References, source links, numbering, and return links work without JavaScript;
only the previews require it.

### Images in posts

Save an image (GIFs work too) in [src/images/](./src/images/) and add it to a
post on its own line. The alt text describes the image for screen readers, and
optional quoted text after the path becomes a caption under the image:

```md
![Describe what the image shows.](../../images/my-image.gif "Optional caption")
```

The build optimizes images when it publishes the site; GIFs stay animated.

For a caption with a clickable link, use a `<figure>` and `<figcaption>` instead
of a quoted caption. Keep blank lines around the Markdown image so Astro still
optimizes it. Add `paper-blend` to the figure only when the photo needs it.

```md
<figure class="image-figure">

![Describe what the product looks like.](../../images/product.webp)

<figcaption><a href="https://example.com/product">Shop the product</a> &middot; $25</figcaption>
</figure>
```

Inline photos automatically use the shared responsive sizing in
[global.css](./src/styles/global.css): centered, uncropped, and capped at
200-300px before large-screen scaling (or smaller when their container requires it).
This applies with or without a caption; no post-specific wrapper is needed.
Starting at a 2048px viewport, `--reading-scale` in [global.css](./src/styles/global.css)
scales the main navigation and article (including photos and captions) together
in steps up to 137.5%. The reading column stays 42em wide so lines don't get
longer. At 3840px, navigation links are 19.25px and article text is 22px
with the default browser font size.

For the same behavior in an Astro template, add `class="responsive-photo"` to
an existing `Image`, `Picture`, or `img`. Galleries, hero images, covers, avatars,
and content inside `not-prose` keep their own responsive layouts.

For a white-background product photo, opt into light-mode paper blending:

```md
<div class="paper-blend">

![Describe the product.](../../images/product.webp "Optional caption")

</div>
```

The same wrapper works around `Image` or `Picture` in Astro templates. It uses
`--color-paper` (or the standard white when no paper color is configured), with
the palette preview publishing the same token. Blending slightly warms product
colors without editing the source image; dark mode uses a padded, rounded white
frame with the original colors.
Use this selectively, not for ordinary photographs or already-transparent art.

### Graphics in posts

Save an SVG graphic in `src/images/graphics/` and add it
to a post as an image on its own line. The alt text describes the graphic for
screen readers, and the optional quoted title becomes a caption:

```md
![Describe what the graphic shows.](../../images/graphics/my-graphic.svg "Optional caption")
```

The build pastes the SVG into the page instead of linking to it, so the
graphic's own `<style>` can switch colors with the site's dark mode, e.g.
`:where(.dark) .my-graphic { … }`. Restart `npm run dev` after editing a graphic
to see the change. Draft graphics can stay in the drafts repository's
`src/images/graphics/` until their post is published.

For hand-lettered text, copy the `Caveat ASCII` `@font-face` block from an
existing graphic that uses it into your graphic and use
`font-family: "Caveat ASCII", cursive; font-weight: 700`. It's
Caveat Bold cut down to plain English characters and stored inside the file, so
the text looks the same in the post, in VS Code's preview, and on GitHub.

### Highlights and pull quotes

To make a key phrase stand out, wrap it in double equals signs. It gets an
accent-colored highlighter stroke that draws in as readers scroll to it:

```md
However, ==simply demanding ROI doesn't mean AI tools enable it.==
```

For the one line you most want readers to remember, use a pull quote. It's set
large and centered between paragraphs:

```md
> [!QUOTE]
> Rest isn't a reward for finishing the work. It's part of doing the work well.
```

Use them sparingly: a highlight or two per section, and a pull quote or two per
post. A normal `>` blockquote still renders as a regular quote.

For fine print such as an employer disclaimer, add `disclaimer` to the post's
frontmatter. It appears in small, muted text below the tags at the end of the
post. Separate paragraphs with a blank line:

```yaml
disclaimer: |
  These views are my own and don't represent my employer.

  A second paragraph, if you need one.
```

Before publishing v1:

- Replace `Your location`, `hello@example.com`, and the author tagline
  `A personal site in progress` in [src/site.config.ts](./src/site.config.ts)
  with intentional public information.
- Replace the placeholder portrait and sample writing; replace the gallery image
  if you re-enable Photography.
- Choose your timezone; the starter uses UTC without guessing your location.
- Review navigation, mobile layout, light/dark themes, contact links, and metadata.
- Keep the theme credit in the site description.

## Validate a production build

```powershell
npm test
npm run check
npm run test:layout
npm run preview
```

`npm run test:layout` builds the public site, starts its own preview on
`127.0.0.1:4322` and stops it after the tests. **The layout gallery opens
automatically in your default browser** when a local Playwright run saves
screenshots, including filtered runs. You can also Ctrl+click the **Layout review**
HTTP link in the VS Code terminal. Opening the HTML file in the editor shows
its source instead.

The gallery runs on this computer only, leaves your terminal free, and stops
after 30 minutes without a request. **Run `npm run review:layout` to reopen
the last gallery** without rebuilding or rerunning tests. `npm test` runs only
unit tests. CI saves the gallery without starting the viewer or a browser.

To print the link without opening a tab, set `$env:LAYOUT_OPEN = '0'` in
PowerShell; `Remove-Item Env:LAYOUT_OPEN` restores automatic opening.

Switch between pages, scroll inside a screenshot, use **Actual size (1:1)**
to inspect text and image sizes without shrinking a big monitor to a thumbnail,
or click a view for the original PNG. The gallery stays local, outside `dist/`,
and is replaced by the next run. It is a visual review, not a pixel-diff test.

Playwright uses Chromium with reduced motion at seven viewport sizes in CSS pixels:

| Touch screens | Monitors |
| --- | --- |
| `compact` 320 x 568 | `desktop` 1440 x 900 |
| `phone` 360 x 800 | `ultrawide` 3440 x 1440 |
| `large-phone` 430 x 932 | `4k` 3840 x 2160 |
| `tablet` 820 x 1180 | |

Home, About, Blog and the featured article get navigation, keyboard focus and
horizontal overflow checks. Tests also double the root font size to check
header navigation and verify the shop trim, sign clearance and crate buttons.
**Bookshelf** shows the shelf and bin counts;
**Note** shows the last record open and its panel width. Tests open every pick,
flip through bins, resize the phone window and check that the note sits beside
the frame without a gap for the lamp. **Photo** shows the first inline image in the cat
products post relative to its text column. All inline photos in that post must
load, fit and keep their proportions; the preferred size is a design decision.

Against an existing build, run `npx playwright test --project=phone` or
`npx playwright test --project=ultrawide --project=4k` for a smaller gallery.
For a build without browser tests, use `npm run build`.

Open <http://localhost:4321> to review the generated site. Static output is written
to `dist/`; do not commit `dist/`, dependencies, or caches.

## Publish v1 to GitHub Pages

This folder has fresh Git history and only one remote, `origin`, pointing to
[your GitHub repository](https://github.com/michelle-mayer/michelle-mayer.github.io).
There is no template upstream, no inherited Git history, and no need to synchronize
with the original project.

1. Finish replacing placeholders and validate locally.
2. On GitHub, open the repository's **Settings > Pages** and select
   **GitHub Actions** as the publishing source.
3. Review and commit this starter, then push when ready:

   ```powershell
   git status
   git remote -v
   git add .
   git commit -m "Launch personal site v1" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
   git push -u origin main
   ```

4. Watch **Actions > Deploy to GitHub Pages**. After it succeeds, check
   <https://michelle-mayer.github.io>.

The [deployment workflow](./.github/workflows/deploy.yml) checks and builds the
site, then publishes it on pushes to `main`. It can also be started manually.
This setup needs no AWS credentials, Terraform, or separate hosting account.
Since the repository is named `michelle-mayer.github.io`, the site is hosted at
the domain root and does not need Astro's repository-subpath `base` setting.

## Template credit

Based on **The Navigator**, an Astro and Tailwind CSS theme by **Ed Stuurman**:
[original project](https://github.com/edstuurman/the-navigator).

This project started from a one-time source snapshot and is developed independently.
The theme's layouts, components, and utilities are retained; demo content and
AWS/GitLab deployment configuration are replaced for this personal site.
Credit is also included in the site's global description and footer.

The homepage animation is played by [ascii.rest](https://github.com/bas3line/ascii)
(MIT license); the typing-cat drawing itself is original to this site.
