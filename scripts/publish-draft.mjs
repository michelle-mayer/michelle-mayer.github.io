#!/usr/bin/env node
/**
 * Copies one post from the private drafts repo into this site, with the images it references.
 * Nothing is committed or deleted: review the result with `git status`, then remove the private
 * copy once the published version is live.
 *
 *   npm run publish-draft -- reviews/myPost.md [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PRIVATE_DRAFTS_ROOT } from '../src/utils/privateDrafts.mjs';

const BLOG_DIR = path.join('src', 'content', 'blog');
const IMAGES_DIR = path.join('src', 'images');
const RELATIVE_PATH = /(?:\.\.?\/)+[^\s"'()<>[\]]+/g;

const isInside = (dir, file) => {
  const relative = path.relative(dir, file);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
};
const sameBytes = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b));
const stripMarkdownExt = (name) => name.toLowerCase().replace(/\.mdx?$/, '');

function findDraft(blogDir, name) {
  const direct = path.resolve(blogDir, name);
  if (isInside(blogDir, direct) && fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;

  const wanted = stripMarkdownExt(path.basename(name));
  const matches = fs
    .readdirSync(blogDir, { recursive: true })
    .map((file) => path.join(blogDir, String(file)))
    .filter((file) => /\.mdx?$/i.test(file) && stripMarkdownExt(path.basename(file)) === wanted);
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) {
    const list = matches.map((match) => `  ${path.relative(blogDir, match)}`).join('\n');
    throw new Error(`"${name}" matches more than one draft; pass its path instead:\n${list}`);
  }
  throw new Error(`No draft named "${name}" in ${blogDir}.`);
}

/** Flags things that usually shouldn't go live. HTML comments are published in `llms-full.txt`. */
export function reviewDraft(markdown) {
  const notes = [];
  const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  if (/^title:.*\[draft\]/im.test(frontmatter)) notes.push('The title still says [Draft].');
  if (/^description:\s*["']?todo["']?\s*$/im.test(frontmatter)) notes.push('The description is still "todo".');
  const comments = markdown.match(/<!--[\s\S]*?-->/g)?.length ?? 0;
  if (comments) notes.push(`${comments} HTML comment(s) would be published in the page source and llms-full.txt.`);
  return notes;
}

/**
 * Copies a draft and the `src/images/` files it references to the same paths in the site, so its
 * relative links keep working. Images already identical in the site are skipped. With `dryRun`,
 * only reports what it would copy.
 */
export function publishDraft({ draft, draftsRoot = PRIVATE_DRAFTS_ROOT, siteRoot = process.cwd(), dryRun = false }) {
  const draftsBlog = path.join(draftsRoot, BLOG_DIR);
  const draftsImages = path.join(draftsRoot, IMAGES_DIR);
  if (!fs.existsSync(draftsBlog)) throw new Error(`Private drafts not found at ${draftsBlog}.`);

  const source = findDraft(draftsBlog, draft);
  const markdown = fs.readFileSync(source, 'utf8');
  const target = path.join(siteRoot, path.relative(draftsRoot, source));
  if (fs.existsSync(target)) {
    throw new Error(`${path.relative(siteRoot, target)} already exists in the site. Edit the published copy instead.`);
  }

  const copies = [{ from: source, to: target }];
  const skipped = [];
  const missing = [];
  const conflicts = [];
  for (const reference of new Set(markdown.match(RELATIVE_PATH) ?? [])) {
    let file;
    try {
      file = path.resolve(path.dirname(source), decodeURI(reference));
    } catch {
      continue;
    }
    if (!isInside(draftsImages, file)) continue;
    const to = path.join(siteRoot, path.relative(draftsRoot, file));
    if (!fs.existsSync(file)) {
      if (!fs.existsSync(to)) missing.push(reference);
    } else if (!fs.existsSync(to)) {
      copies.push({ from: file, to });
    } else if (sameBytes(file, to)) {
      skipped.push(path.relative(siteRoot, to));
    } else {
      conflicts.push(path.relative(siteRoot, to));
    }
  }
  if (conflicts.length) {
    const list = conflicts.map((conflict) => `  ${conflict}`).join('\n');
    throw new Error(`These site images differ from the drafts repo copies. Rename one or reconcile them first:\n${list}`);
  }

  if (!dryRun) {
    for (const { from, to } of copies) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
    }
  }
  return {
    copied: copies.map(({ to }) => path.relative(siteRoot, to)),
    skipped,
    missing,
    notes: reviewDraft(markdown),
  };
}

function main(args) {
  const dryRun = args.includes('--dry-run');
  const names = args.filter((arg) => arg !== '--dry-run');
  if (names.length !== 1) {
    console.error('Usage: npm run publish-draft -- <draft file or path> [--dry-run]');
    process.exitCode = 1;
    return;
  }
  try {
    const result = publishDraft({ draft: names[0], dryRun });
    const list = (items) => items.map((item) => `  ${item.split(path.sep).join('/')}`).join('\n');
    console.log(`${dryRun ? 'Would copy' : 'Copied'}:\n${list(result.copied)}`);
    if (result.skipped.length) console.log(`Already in the site:\n${list(result.skipped)}`);
    if (result.missing.length) console.warn(`Referenced but not found:\n${list(result.missing)}`);
    if (result.notes.length) console.warn(`Before publishing:\n${result.notes.map((note) => `  - ${note}`).join('\n')}`);
    if (!dryRun) {
      console.log('\nNext: finish the frontmatter (title, pubDate, description), run the checks and review `git status`.');
      console.log('Nothing was committed or deleted. Remove the private copy after the post is live.');
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2));
}
