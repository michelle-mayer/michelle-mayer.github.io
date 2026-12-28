import { pathToFileURL } from 'node:url';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, type Loader } from 'astro/loaders';
import { siteConfig } from './site.config';
import { parseSiteDate } from './utils/dates';
import { BLOG_CATEGORIES } from './utils/blogCategories';
import { PRIVATE_DRAFTS_BLOG_DIR, hasPrivateDrafts, isPrivateDraftPath, scopeDataStore } from './utils/privateDrafts.mjs';

/** Date field pinned to `siteConfig.site.timeZone` when the frontmatter value has no UTC offset. */
const siteDate = () => z.preprocess((value) => parseSiteDate(value), z.date());

const sectionDepthSchema = z.union([
	z.string(),
	z.array(z.union([z.number(), z.string()])),
	z.object({
		min: z.union([z.number(), z.string()]).optional(),
		max: z.union([z.number(), z.string()]).optional(),
		minDepth: z.union([z.number(), z.string()]).optional(),
		maxDepth: z.union([z.number(), z.string()]).optional(),
		from: z.union([z.number(), z.string()]).optional(),
		to: z.union([z.number(), z.string()]).optional(),
		levels: z.array(z.union([z.number(), z.string()])).optional(),
	}),
]);

const sectionNavSchema = z.union([
	z.boolean(),
	sectionDepthSchema,
]);

const customSectionItemSchema = z.object({
	id: z.string(),
	label: z.string(),
});

const BLOG_PATTERN = '**/*.{md,mdx}';

/**
 * Loads published posts from `src/content/blog/`. `astro dev` also loads private drafts from the
 * sibling `scratching-post-drafts` repo when it exists; production builds never read that repo.
 */
function blogLoader(): Loader {
	const publicPosts = glob({ base: './src/content/blog', pattern: BLOG_PATTERN });
	if (!import.meta.env.DEV || !hasPrivateDrafts()) return publicPosts;

	const privateDrafts = glob({ base: pathToFileURL(`${PRIVATE_DRAFTS_BLOG_DIR}/`), pattern: BLOG_PATTERN });
	const isPrivate = (entry?: { filePath?: string }) => isPrivateDraftPath(entry?.filePath);
	return {
		name: 'blog-with-private-drafts',
		load: async (context) => {
			await publicPosts.load({ ...context, store: scopeDataStore(context.store, (entry) => !isPrivate(entry)) });
			// The public copy of a published post wins, so dev matches production.
			const canSetDraft = (entry: { id: string }) => {
				const existing = context.store.get(entry.id);
				if (!existing || isPrivate(existing)) return true;
				context.logger.warn(`Skipped private draft "${entry.id}" because a published post uses that id. Delete the private copy.`);
				return false;
			};
			await privateDrafts.load({ ...context, store: scopeDataStore(context.store, isPrivate, canSetDraft) });
		},
	};
}

const blog = defineCollection({
	loader: blogLoader(),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: siteDate(),
			updatedDate: siteDate().optional(),
			featured: z.boolean().optional(),
			featuredRank: z.number().int().positive().optional(),
			category: z.enum(BLOG_CATEGORIES),
			coverImage: image().optional(),
			coverImageAlt: z.string().optional(),
			author: z.string().optional().default(siteConfig.author.name),
			// Tags are required, at least one tag must be provided
			tags: z.array(z.string()).min(1, "At least one tag is required"),
			// Section navigation pills (optional, e.g. sectionNav: true, "h1 to h2", "h2", [1, 2])
			showSections: z.boolean().optional(),
			sectionNav: sectionNavSchema.optional(),
			sectionDepth: sectionDepthSchema.optional(),
			sections: z.array(customSectionItemSchema).optional(),
			// Number the post's h2 headings 1, 2, 3… in order, for list posts that may be reordered
			numberedHeadings: z.boolean().optional(),
			// Giscus comments are on by default; set `comments: false` to hide them on this post
			comments: z.boolean().optional(),
			// Optional LinkedIn post for this article; shows a "Discuss on LinkedIn" link
			linkedinUrl: z.url().optional(),
			// Optional fine print, like "These views are my own", in small text below the tags.
			// Separate paragraphs with a blank line.
			disclaimer: z.string().trim().min(1).optional(),
			tldr: z.array(z.object({
				label: z.string().trim().min(1),
				href: z.string().regex(/^#[a-zA-Z0-9_-]+$/),
				text: z.string().trim().min(1),
				tone: z.enum(['negative', 'positive']).optional(),
			})).min(1).optional(),
		}),
});

const log = defineCollection({
	// Load Markdown files in the `src/content/log/` directory.
	loader: glob({ base: './src/content/log', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		date: siteDate(),
		type: z.enum(['note', 'changelog']).optional().default('note'),
		tags: z.array(z.string()).optional().default([]),
	}),
});

const photography = defineCollection({
	// Load Markdown files in the `src/content/photography/` directory.
	loader: glob({ base: './src/content/photography', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		id: z.number(),
		filename: z.string(),
		title: z.string(),
		pubDate: siteDate(),
		dateFormatted: z.string().optional(),
		category: z.string(),
		location: z.string(),
		attribution: z.string().optional(),
		tags: z.array(z.string()).min(1, "At least one tag is required"),
	}),
});

const homeSectionHeaderSchema = z.object({
	heading: z.string(),
	subtitle: z.string(),
	linkLabel: z.string(),
	footerLinkLabel: z.string(),
});

const pages = defineCollection({
	// Load top-level page metadata & personal narrative from `src/content/pages/`.
	loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		pageTitle: z.string(),
		description: z.string(),
		ogTitle: z.string().optional(),
		ogTags: z.array(z.string()).optional(),
		eyebrow: z.string().optional(),
		heading: z.string().optional(),
		subtitle: z.string().optional(),

		// Homepage (`home.md`) structured fields
		intro: z
			.object({
				heading: z.string(),
				// Phrases the homepage typewriter types in turn (it trims anything past 40 characters).
				taglines: z.array(z.string().trim().min(1).max(40)).min(1),
				lead: z.string(),
				ctaLabel: z.string(),
				ctaHref: z.string(),
			})
			.optional(),
		setupGuide: z
			.object({
				enabled: z.boolean().optional().default(true),
				eyebrow: z.string(),
				heading: z.string(),
				subtitle: z.string().optional(),
				steps: z.array(
					z.object({
						step: z.string(),
						badge: z.string().optional(),
						title: z.string(),
						description: z.string(),
						href: z.string(),
						ctaLabel: z.string().optional(),
					}),
				),
			})
			.optional(),
		photosSection: homeSectionHeaderSchema.optional(),
		blogSection: homeSectionHeaderSchema.optional(),
		logSection: homeSectionHeaderSchema.optional(),

		// About page (`about.md`) structured fields
		greeting: z.string().optional(),
		interestsHeading: z.string().optional(),
		interests: z.array(z.string().trim().min(1)).optional(),
		languagesHeading: z.string().optional(),
		languages: z
			.array(
				z.object({
					name: z.string(),
					nativeName: z.string().optional(),
					level: z.string(),
					badgeStyle: z.enum(['fluent', 'native', 'beginner']).default('fluent'),
				}),
			)
			.optional(),
		recommendations: z
			.object({
				eyebrow: z.string(),
				heading: z.string(),
			})
			.optional(),
		faq: z
			.object({
				eyebrow: z.string(),
				heading: z.string(),
				subtitle: z.string(),
				groups: z.array(
					z.object({
						title: z.string(),
						description: z.string(),
						items: z.array(
							z.object({
								question: z.string(),
								answerHtml: z.string(),
							}),
						),
					}),
				),
			})
			.optional(),
		contactSection: z
			.object({
				title: z.string(),
				subtitle: z.string(),
				subject: z.string(),
			})
			.optional(),

		// Now page (`now.md`) & Log page (`log.md`) structured fields
		badge: z.string().optional(),
		lastUpdated: z.string().optional(),
		introHtml: z.string().optional(),
		nowSections: z
			.array(
				z.object({
					icon: z.enum(['location', 'engineering', 'homelab', 'offline', 'reading']),
					title: z.string(),
					paragraphs: z.array(z.string()).optional(),
					subsections: z
						.array(
							z.object({
								title: z.string(),
								paragraphs: z.array(z.string()),
							}),
						)
						.optional(),
				}),
			)
			.optional(),

		// Contact page (`contact.md`) structured fields
		directCardTitle: z.string().optional(),
		locationLabel: z.string().optional(),
		locationSubtext: z.string().optional(),
		responseLabel: z.string().optional(),
		formTitle: z.string().optional(),
		formSubtitle: z.string().optional(),
	}),
});

export const collections = { blog, log, photography, pages };