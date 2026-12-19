// Projects shown in the slider, in display order.
// To add a project, add one more entry to the list.
import type { ImageMetadata } from 'astro';
import ganapPhImage from '../assets/projects/ganap-ph.png';
import quireImage from '../assets/projects/quire.png';

/** A version of the app that runs in the browser with sample data ("TRY IT"). */
export interface ProjectDemo {
  /** Folder in public/, starting and ending with a slash. */
  path: `/demos/${string}/`;
  /** Window shape: 'wide' for websites, 'phone' for mobile apps. */
  layout: 'wide' | 'phone';
}

export interface Project {
  /** Unique, URL-safe id (used for keys and element ids). */
  id: string;
  name: string;
  /** Short line describing what the project is. */
  tagline: string;
  techStack: string[];
  /** 2–3 sentences (about 40 words), shown over the image on hover, focus or tap. */
  description: string;
  /** Public GitHub repository ("VIEW ON GITHUB"). */
  repoUrl: string;
  demo?: ProjectDemo;
  /**
   * Screenshot: 1208×1036px, PNG or JPG, saved in src/assets/projects/ and imported
   * at the top of this file. Until then, the slider shows a gray placeholder.
   */
  image?: ImageMetadata;
  /** Describes the image for screen readers. */
  imageAlt: string;
}

export const projects: Project[] = [
  {
    id: 'ganap-ph',
    name: 'GANAP PH',
    tagline: 'Event Discovery Platform',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Google Maps API'],
    description: 'GANAP PH helps people find local events near them, by distance, category or calendar. As backend developer on a team of five, I worked on the PostgreSQL database, the REST API and the location features.',
    repoUrl: 'https://github.com/James-Laurence-Belen/Elective-Project',
    demo: { path: '/demos/ganap-ph/', layout: 'wide' },
    image: ganapPhImage,
    imageAlt: 'GANAP PH home page: the headline "Discover Local Magic", event totals and a grid of event categories'
  },
  {
    id: 'quire',
    name: 'QUIRE',
    tagline: 'Encrypted Notes App',
    techStack: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'Riverpod'],
    description: 'QUIRE is an Android notes app that looks and feels like a paper notebook. I built it in Flutter with offline sync. Every note is encrypted on the phone before it reaches the cloud, so only its owner can read it.',
    repoUrl: 'https://github.com/James-Laurence-Belen/quire',
    demo: { path: '/demos/quire/', layout: 'phone' },
    image: quireImage,
    imageAlt: 'QUIRE home screen in its day and night themes: a pinned note above notebooks standing on a wooden shelf'
  }
];
