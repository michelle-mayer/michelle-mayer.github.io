# The Scratching Post | TODO

**Now: M2.2** | 15 minutes: check that Home follows the system theme and remembers a manual switch after reload.

**Must** = before sharing publicly. **Next** = worth doing soon. **Later** = when needed.
`M2.3` means milestone 2, task 3, not priority. Rate each milestone and task separately. Only **Must** tasks block launch.

<details>
<summary><strong>Milestone 1 | Draft privacy</strong> | Must | Done</summary>

Unpublished posts and their images live in the private `scratching-post-drafts` repo. See [Private drafts](./README.md#private-drafts). All tasks are in [Done](#done).

</details>

<details>
<summary><strong>Milestone 2 | Automated release checks</strong> | Must</summary>

**Reader experience**

- [ ] **M2.2** Must | Automate light and dark modes: system default, toggle, reload, contrast and readable links, quotes and code.
- [ ] **M2.3** Next | Visual regression: add automated screenshot comparisons for representative phone and desktop sizes in both themes. Freeze motion, verify a deliberate change fails and review baseline updates.
- [ ] **M2.4** Must | Check built links, fragments, images and filename case. Fail on broken internal targets; report external timeouts separately.

**Writing and risk**

- [ ] **M2.5** Next | Local spelling and grammar suggestions with a project dictionary. Skip code and URLs. No uploads or automatic rewrites.
- [ ] **M2.6** Next | Build a local review helper: security (private data), legal (permissions and unsupported claims), brand (tone and attribution). Test with invented examples. Keep findings local; human review, not legal clearance.

**Deployment**

- [ ] **M2.7** Must | Review dependency alerts, pinned Actions and minimal deploy permissions. Switch **Settings > Pages > Source** to GitHub Actions; the legacy branch build fails on every push. Owner: confirm 2FA, recovery and repository protections.
- [ ] **M2.8** Next | Run fast public-safe checks in CI with `npm test`, `npm run check` and `npm run build`. Prove a broken fixture stops upload.

</details>

<details>
<summary><strong>Milestone 3 | Domain</strong> | Next</summary>

- [ ] **M3.1** Must | Owner: choose the launch host early. Keeping the current Pages URL is fine.
- [ ] **M3.2** Next | If approved, register `scratchingpost.dev`, verify ownership, configure Pages and DNS, enforce HTTPS and update [site config](./src/site.config.ts). Test the old URL.

</details>

<details>
<summary><strong>Milestone 4 | Analytics</strong> | Next</summary>

- [ ] **M4.1** Next | Owner: add the M3.1 host to Cloudflare Web Analytics and get the public beacon token. Follow the [approved plan](./docs/plans/analytics-plan.md).
- [ ] **M4.2** Next | Add the toggle in `theme.config.ts` and beacon in `Head.astro`. Respect GPC/DNT and update the privacy page.
- [ ] **M4.3** Next | Verify a live visit reaches the dashboard; exclude localhost, previews and opt-outs. Check personal desktop and phone blockers for `static.cloudflareinsights.com`.
- [ ] **M4.4** Later | Set a monthly reminder: views, visits, top five paths, referrers and one reader outcome (question or correction). Views are not unique readers.
- [ ] **M4.5** Later | Only if monetizing: add applicable affiliate disclosures; revisit consent and GA4 if adding display ads.

</details>

<details>
<summary><strong>Milestone 5 | About</strong> | Next</summary>

- [ ] **M5.1** Next | Owner: choose from three labeled, rendered [About](./src/content/pages/about.md) options. Lead with a personal introduction and a guiding question.
- [ ] **M5.2** Next | Agree on a plain-language note about authorship, AI assistance, generated illustrations and who approves publication.
- [ ] **M5.3** Next | Implement the chosen [About view](./src/components/pages/AboutView.astro). On a phone, find a starting article and contact path without hunting.

</details>

<details>
<summary><strong>Milestone 6 | Post selection and ordering</strong> | Must</summary>

- [ ] **M6.1** Must | Owner: choose launch posts and review dates. Set `pubDate` on first publication, `updatedDate` for later revisions. Never change dates just to promote a post.
- [ ] **M6.2** Must | Use existing [homepage ranks](./README.md#featured-homepage-posts) for the approved picks. Preview Home and Blog with drafts excluded.
- [ ] **M6.3** Next | Try a curated Blog lead and two supporting cards above "Latest". Fall back to newest; test no duplicates or gaps across pages, categories, tied dates and small collections.
- [ ] **M6.4** Next | Keep archives, tags, RSS and previous/next chronological. Verify featuring an older post doesn't reorder these or change its URL.

</details>

<details>
<summary><strong>Milestone 7 | Public launch</strong> | Must</summary>

- [ ] **M7.1** Must | Set Giscus rules and notifications. Rehearse reporting, hiding, deleting spam and locking a test thread. `comments: false` hides the widget, not the Discussion.
- [ ] **M7.2** Must | Link `/privacy/` in the footer. Cover enabled services, including Giscus sign-in and browser token storage.
- [ ] **M7.3** Must | Owner: review security, rights and tone before approving publication. After an approved deploy, check public output, redirects, canonical URLs, RSS and the LinkedIn card.

</details>

<details>
<summary><strong>Milestone 8 | Reusable reading features</strong> | Next</summary>

Already available: [quotes and highlights](./README.md#highlights-and-pull-quotes), [inline citations](./README.md#citations-and-references) and the [ghost 404](./src/pages/404.astro).

- [ ] **M8.1** Next | Extend Shiki with line highlights and numbered explanations. Copy only code. Test one Markdown example on a phone and in both themes.
- [ ] **M8.2** Later | Spoilers: reveal and re-hide a sentence or section by click, tap or keyboard. Announce state to screen readers. Check excerpts, feeds and share cards for spoilers. Not a privacy feature.
- [ ] **M8.3** Later | Try an optional reading-depth label on a few posts and cards. Leave unrelated posts unlabeled.
- [ ] **M8.4** Later | Only for a measurable wait: test a small, nonblocking loading cue with a reduced-motion alternative. No forced delay.

</details>

<details>
<summary><strong>Milestone 9 | Bookshelf</strong> | Later</summary>

- [ ] **M9.1** Later | Replace short summaries in `src/data/bookshelf.ts` with personal recommendation notes.
- [ ] **M9.2** Later | Add a Spotify link for "The Birth of Emoji" if available.

</details>

## Handoff

Keep one **Now** task and expand only its milestone. If blocked, append `Waiting: <decision>` and pick another ready ID. Owner actions need approval.
Move verified completions to [Done](#done) with `[x]`, ID, date and evidence. Never renumber for priority.
Keep ideas, editorial details and review results in the private drafts repo's `TODO.md`, never here.

<!-- Earlier task IDs, in order, for existing handoffs:
P1-P4 = M1.1-M1.4; Q1-Q4 = M2.1, M2.4, M2.8, M2.7.
L1-L6 = M3.1/M3.2, M5.1, M5.3, M7.1, M7.2, M6.1/M7.3; A1-A4 = M4.1-M4.4.
W1-W8 = M2.6, M2.5, M8.1, M8.2, M2.3, M9.1, M9.2, M4.5. -->

## Done

<details>
<summary>Completed work</summary>

- [x] **M2.1** Playwright checks navigation at normal and doubled root font sizes, focus, overflow, shop framing, bins, note placement, article scaling and photo proportions (2026-12-28). Evidence: `npm run test:layout` passed 49 checks at seven sizes from compact phone to 4K; verified 49 screenshots in the [local gallery](./README.md#validate-a-production-build). A temporary 80px overflow failed as expected.
- [x] **M1.1** Owner decided which work stays public: one draft stays; the rest moved to the private drafts repo (2026-12-27). Evidence: verified backup bundle and byte-for-byte copies in the private repo.
- [x] **M1.3** `npm run dev` previews private drafts with a card label, a page notice and no comments; `npm run publish-draft` copies a draft with its images and never commits (2026-12-27). Evidence: 16 unit tests; in dev, every draft listed with its label, and private covers, images and inline SVGs loaded.
- [x] **M1.4** Production build excludes private drafts (2026-12-27). Evidence: with the drafts repo present, `npm run build` produced only the public post; no private titles, slugs or image names in any of 91 output files, including feeds, sitemap, cards and `llms*`.
- [x] **M1.2** Moved private posts, their exclusive images and draft-only pages to the private repo and removed them here (2026-12-27). Evidence: byte-for-byte copy check before removal; private repo pushed.
- [x] **M1.5** Replaced the public history with one clean commit, `Launch The Scratching Post` (2026-12-27). Evidence: old history backed up to a private archive branch first; deploy succeeded; live pages, feeds, sitemap and `llms*` have no private content; old draft URLs return 404; old Actions runs deleted.
- [x] Approved the analytics plan.
- [x] Set up Giscus comments (Discussions enabled, app installed, IDs configured). Only Giscus and maintainers start `Announcements` threads. `linkedinUrl` adds a "Discuss on LinkedIn" link.
- [x] Renamed the site to The Scratching Post, with the curly-cat logo and favicon (2026-12-13).
- [x] Bookshelf crates: the page measures how much of each shelf shows and stands as many picks as fit on it; only the overflow goes in a flippable crate at the shelf's end, and a shelf that fits everything has no crate (no sideways scrolling on phones). Shelf names hang from the board above on tiny chained signs like the shop sign, and top picks wear a round "Top pick!" sticker on the cover (2026-12-14).
- [x] Replace the starter books with the four selected bookshelf picks and link them to Goodreads (2026-12-17).

</details>
