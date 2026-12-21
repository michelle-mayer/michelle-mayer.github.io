import type { ImageMetadata } from 'astro';
import atomicHabitsCover from '../images/bookshelf/covers/atomic-habits.jpg';
import behaveCover from '../images/bookshelf/covers/behave.jpg';
import permissionToFeelCover from '../images/bookshelf/covers/permission-to-feel.jpg';
import cultureMapCover from '../images/bookshelf/covers/the-culture-map.jpg';

/** An optional P.S. at the bottom of a note, with optional links, e.g. to related episodes. */
export interface PostScript {
  text: string;
  links?: { label: string; url: string }[];
}

export interface Book {
  title: string;
  author: string;
  /** ISBN-10 or ISBN-13. Finds a fallback cover on Open Library and builds the Goodreads search link. */
  isbn?: string;
  /** Optional cover, ideally imported from `src/images/bookshelf/covers/`, or an image URL. */
  cover?: string | ImageMetadata;
  /** Optional direct link. Defaults to a Goodreads search by ISBN. */
  url?: string;
  /** A line or two on why you recommend it. Shown in the note when someone picks the book. */
  review: string;
  /** One of my top picks: its cover gets a round "Top pick!" sticker. */
  topPick?: boolean;
  ps?: PostScript;
}

export interface Episode {
  title: string;
  /** Link to the episode on Spotify or Apple Podcasts. Spotify is used if both are set. */
  spotifyUrl?: string;
  appleUrl?: string;
}

export interface Podcast {
  /** The show's name. */
  title: string;
  /** Who makes it: the host, the network, or both. */
  by?: string;
  /** Optional links to the whole show, shown as buttons in the note. */
  spotifyUrl?: string;
  appleUrl?: string;
  /**
   * Optional artwork: an image URL, or an image imported from `src/images/`. Otherwise it's found
   * from the show's link, or else its first episode's: Spotify first, then Apple Podcasts.
   */
  artwork?: string | ImageMetadata;
  /** A line or two on why you recommend it. Shown in the note when someone picks the record. */
  review: string;
  /** Favorite episodes, in listening order. One shows as "Start with"; more as "My favorite episodes". */
  episodes?: Episode[];
  /** One of my top picks: its cover gets a round "Top pick!" sticker. */
  topPick?: boolean;
  ps?: PostScript;
}

/**
 * Books on the `/bookshelf/` page, in shelf order. When the shelf can't fit them all (it shows less on
 * small screens), the last ones stand in a crate at its end.
 */
export const books: Book[] = [
  {
    title: 'Permission to Feel',
    author: 'Marc Brackett',
    isbn: '9781250212849',
    cover: permissionToFeelCover,
    url: 'https://www.goodreads.com/book/show/43782400-permission-to-feel',
    review: 'A practical guide to recognizing, naming, and working with emotions instead of pushing them aside.',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '9780735211292',
    cover: atomicHabitsCover,
    url: 'https://www.goodreads.com/book/show/40121378-atomic-habits',
    review: 'How to make good habits easier to start and stick with by changing the cues and routines around them.',
  },
  {
    title: 'BEHAVE',
    author: 'Robert M. Sapolsky',
    isbn: '9781594205071',
    cover: behaveCover,
    url: 'https://www.goodreads.com/book/show/31170723-behave',
    review: 'What makes us act the way we do, from what happens in the brain a second before a decision to what evolution set in motion long ago.',
  },
  {
    title: 'The Culture Map',
    author: 'Erin Meyer',
    isbn: '9781610392501',
    cover: cultureMapCover,
    url: 'https://www.goodreads.com/book/show/22085568-the-culture-map',
    review: 'A guide to how people across cultures give feedback, build trust, and make decisions at work.',
  },
];

/**
 * Podcasts on the `/bookshelf/` page, in shelf order. When the shelf can't fit them all (it shows less
 * on small screens), the last ones stand in a crate at its end.
 */
export const podcasts: Podcast[] = [
  {
    title: 'Tiny Revolutions',
    by: 'Karen Gribbin',
    review: '[One line on why you recommend it.]',
    episodes: [
      {
        title: 'The Birth of Emoji',
        appleUrl:
          'https://podcasts.apple.com/us/podcast/the-birth-of-emoji-faces-that-speak-without-words/id1851226473?i=1000736833483',
      },
    ],
  },
  {
    title: 'CNN 5 Good Things',
    by: 'CNN Podcasts',
    review: 'Sweet and uplifting news stories that are a refreshing change of pace.',
    topPick: true,
    episodes: [
      {
        title: 'Forget Bingo: These Retirees are Playing GTA',
        spotifyUrl: 'https://open.spotify.com/episode/17Ls2bTnDinv0eY8ONZGzk',
      },
    ],
  },
  {
    title: 'Unsung Science',
    by: 'David Pogue · CBS News',
    review: 'There are so many episodes I recommend. It’s awesome.',
    topPick: true,
    episodes: [
      { title: 'Where Emoji Come From', spotifyUrl: 'https://open.spotify.com/episode/1pIscdGQGC8AavV0VRF5ca' },
      { title: 'How Cool Tech is Saving the Whales', spotifyUrl: 'https://open.spotify.com/episode/5XgdRCHJeQIamrmlKIJATi' },
      { title: 'Subtitles for the Blind', spotifyUrl: 'https://open.spotify.com/episode/73W8EXH1bka2UHhww6lRLB' },
      { title: 'How Does Google Maps Do It?', spotifyUrl: 'https://open.spotify.com/episode/3mxLlYgMSCJWbD0SoFXUry' },
      { title: 'CeCe Moore Cracks Cold Cases with Genealogy', spotifyUrl: 'https://open.spotify.com/episode/12jnIAkbqnK6EAOczckh5T' },
      { title: 'Screaming Babies, Noise Canceling, and You', spotifyUrl: 'https://open.spotify.com/episode/5agiQccxT3LwRRRCeurH9O' },
      { title: 'The Pulse-Pounding Origin Story of USB-C', spotifyUrl: 'https://open.spotify.com/episode/4u9eIvAlqW2f6Ogfe2Hbvb' },
    ],
    ps: {
      text: 'Their two-part “Back to Titanic” came out in late 2022, months before OceanGate’s Titan sub imploded. David Pogue had joined the expedition, so it’s a rare inside look from before the tragedy.',
      links: [
        { label: 'Part 1', url: 'https://www.unsungscience.com/index.php/2022/11/27/back-to-titanic-part-1/' },
        { label: 'Part 2', url: 'https://www.unsungscience.com/index.php/2022/12/19/back-to-titanic-part-2/' },
      ],
    },
  },
];
