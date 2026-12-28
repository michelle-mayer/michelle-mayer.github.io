import fs from 'node:fs';
import path from 'node:path';

/**
 * Local clone of the private `scratching-post-drafts` repo, kept next to this one. It mirrors this
 * repo's `src/content/blog/` and `src/images/` layout, so relative image paths keep working when a
 * post is published. Only `astro dev` reads it; production builds and CI never do.
 */
export const PRIVATE_DRAFTS_ROOT = path.resolve('../scratching-post-drafts');
export const PRIVATE_DRAFTS_BLOG_DIR = path.join(PRIVATE_DRAFTS_ROOT, 'src', 'content', 'blog');
export const PRIVATE_DRAFTS_GRAPHICS_DIR = path.join(PRIVATE_DRAFTS_ROOT, 'src', 'images', 'graphics');

export const hasPrivateDrafts = () => fs.existsSync(PRIVATE_DRAFTS_BLOG_DIR);

/**
 * Content entry file paths are relative to this project's root, so only private drafts start with `../`.
 * @param {unknown} filePath
 */
export const isPrivateDraftPath = (filePath) => typeof filePath === 'string' && filePath.startsWith('../');

/**
 * Restricts a content layer store to the entries one loader owns. Each glob loader deletes the
 * entries it did not find, so two loaders sharing a collection would otherwise remove each other's.
 * `set` returns false and skips an entry when `canSet` rejects it.
 * @template {{ keys(): string[]; get(key: string): any; delete(key: string): void; set(entry: any): boolean }} S
 * @param {S} store
 * @param {(entry: any) => boolean} owns
 * @param {(entry: any) => boolean} [canSet]
 * @returns {S}
 */
export function scopeDataStore(store, owns, canSet = () => true) {
  const ownedKeys = () => store.keys().filter((key) => owns(store.get(key)));
  return new Proxy(store, {
    get(target, prop) {
      switch (prop) {
        case 'keys':
          return ownedKeys;
        case 'entries':
          return () => ownedKeys().map((key) => [key, target.get(key)]);
        case 'values':
          return () => ownedKeys().map((key) => target.get(key));
        case 'clear':
          return () => ownedKeys().forEach((key) => target.delete(key));
        case 'set':
          return (entry) => (canSet(entry) ? target.set(entry) : false);
        default: {
          const value = Reflect.get(target, prop, target);
          return typeof value === 'function' ? value.bind(target) : value;
        }
      }
    },
  });
}
