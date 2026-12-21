# TODO

Repo-wide task tracker. Check items off with `[x]`. Move done items to **Done** with the date.

## Analytics (plan: [docs/plans/analytics-plan.md](docs/plans/analytics-plan.md))

- [ ] Create a free Cloudflare account and add the `michelle-mayer.github.io` Web Analytics site. Copy the token.
- [ ] Implement the beacon in `Head.astro`, gated to the production hostname, plus the `theme.config.ts` toggle.
- [ ] Add the `/privacy/` page and footer link.
- [ ] Verify that the beacon fires on production and not on localhost or preview.
- [ ] Block `static.cloudflareinsights.com` on all of my devices so my visits don't skew stats:
  - [ ] Desktop browsers (uBlock Origin: `||static.cloudflareinsights.com^`)
  - [ ] Phone (AdGuard or 1Blocker on iOS, or uBlock Origin in Firefox on Android)
  - [ ] Confirm the block in DevTools → Network
- [ ] Monthly (recurring): record page views, visits, top 5 paths, and top referrers before detailed data ages out.

## Comments (Giscus)

- [ ] Add a Giscus mention to the `/privacy/` page: GitHub sign-in stores a token in the browser.
- Uses the `Announcements` discussion category, so only Giscus and maintainers can start threads.
- Per post: `comments: false` hides comments; `linkedinUrl: "<post url>"` adds a "Discuss on LinkedIn" link.

## Blog drafts

- [ ] Finish "[Draft] Cat products I swear by" (`catProductRecommendations.md`).
- [ ] Finish "[Draft] We Can't Automate Our Way Out of Burnout" (`humanCapitalInTech.md`).
- [ ] Finish "[Draft] Looking back on my time at Microsoft" ([lessonsFromMicrosoft.md](./src/content/blog/microsof/lessonsFromMicrosoft.md)).
- [ ] Finish "[Draft] Funny parts of working at Microsoft" ([funnyPartsOfMicrosoft.md](./src/content/blog/microsof/funnyPartsOfMicrosoft.md)).
- [ ] Finish "[Draft] Hot takes from my time at Microsoft" ([microsoftHotTakes.md](./src/content/blog/microsof/microsoftHotTakes.md)).
- [ ] Finish "[Draft] Words of Wisdom from a Zillennial in Tech" (`wisdomForNewGrads.md`).
- [ ] Finish "[Draft] A Software Engineer's Perspective: AI Gripes and Praises" (`aiGripesAndPraises.md`).
- [ ] Finish "[Draft] Tips for people pleasers in tech" (`peoplePleasersInTech.md`).

## Bookshelf

- [ ] Replace the short book summaries in `src/data/bookshelf.ts` with personal recommendation notes.
- [ ] Add a Spotify link for "The Birth of Emoji" if it's on Spotify.

## Branding

- [ ] Buy `scratchingpost.dev`, set it as the custom domain in the repo's GitHub Pages settings, then update `site.url` and `site.domain` in [site.config.ts](./src/site.config.ts).

## Later / ideas

- [ ] If monetizing: add FTC affiliate disclosures, and add a consent banner plus GA4 only if display ads are added.

## Done

- [x] Approved the analytics plan.
- [x] Set up Giscus comments (Discussions enabled, app installed, IDs configured).
- [x] Renamed the site to The Scratching Post, with the curly-cat logo and favicon (2026-12-13).
- [x] Bookshelf crates: the page measures how much of each shelf shows and stands as many picks as fit on it; only the overflow goes in a flippable crate at the shelf's end, and a shelf that fits everything has no crate (no sideways scrolling on phones). Shelf names hang from the board above on tiny chained signs like the shop sign, and top picks wear a round "Top pick!" sticker on the cover (2026-12-14).
- [x] Replace the starter books with the four selected bookshelf picks and link them to Goodreads (2026-12-17).
