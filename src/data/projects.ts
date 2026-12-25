// Projects shown in the slider, in display order.
// To add a project, add one more entry to the list.
import type { ImageMetadata } from 'astro';
import ganapPhImage from '../assets/projects/ganap-ph.png';
import ganapPhDemo360 from '../assets/projects/ganap-ph-demo/360.png';
import ganapPhDemo375 from '../assets/projects/ganap-ph-demo/375.png';
import ganapPhDemo390 from '../assets/projects/ganap-ph-demo/390.png';
import ganapPhDemo412 from '../assets/projects/ganap-ph-demo/412.png';
import ganapPhDemo768 from '../assets/projects/ganap-ph-demo/768.png';
import ganapPhDemo1024 from '../assets/projects/ganap-ph-demo/1024.png';
import ganapPhDemo1280 from '../assets/projects/ganap-ph-demo/1280.png';
import quireDemo360Day from '../assets/projects/quire-demo/360-day.png';
import quireDemo360Night from '../assets/projects/quire-demo/360-night.png';
import quireDemo390Day from '../assets/projects/quire-demo/390-day.png';
import quireDemo390Night from '../assets/projects/quire-demo/390-night.png';
import quireDemo430Day from '../assets/projects/quire-demo/430-day.png';
import quireDemo430Night from '../assets/projects/quire-demo/430-night.png';
import quireImage from '../assets/projects/quire.png';

/** A version of the app that runs in the browser with sample data ("TRY IT"). */
export interface ProjectDemo {
  /** Folder in public/, starting and ending with a slash. */
  path: `/demos/${string}/`;
  /** Window shape: 'wide' for websites, 'phone' for mobile apps. */
  layout: 'wide' | 'phone';
  /**
   * The demo's first screen captured at several window widths, narrowest first. The opening
   * animation stretches into the one closest to the window, so nothing jumps when the real demo appears.
   * Retake them if the demo's first screen changes. `time`: for apps that open dark from 6 PM to 6 AM.
   */
  screens: { width: number; image: ImageMetadata; time?: 'day' | 'night' }[];
  /** Mobile apps: where the opening screen sits in the project's picture (px in the 1208×1036 image). */
  frame?: { x: number; y: number; width: number };
  /** Download size in MB, shown while loading. Only for demos big enough to matter on mobile data. */
  megabytes?: number;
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
    demo: {
      path: '/demos/ganap-ph/',
      layout: 'wide',
      screens: [
        { width: 360, image: ganapPhDemo360 },
        { width: 375, image: ganapPhDemo375 },
        { width: 390, image: ganapPhDemo390 },
        { width: 412, image: ganapPhDemo412 },
        { width: 768, image: ganapPhDemo768 },
        { width: 1024, image: ganapPhDemo1024 },
        { width: 1280, image: ganapPhDemo1280 }
      ]
    },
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
    demo: {
      path: '/demos/quire/',
      layout: 'phone',
      frame: { x: 69, y: 64, width: 500 },
      megabytes: 5,
      screens: [
        { width: 360, time: 'day', image: quireDemo360Day },
        { width: 360, time: 'night', image: quireDemo360Night },
        { width: 390, time: 'day', image: quireDemo390Day },
        { width: 390, time: 'night', image: quireDemo390Night },
        { width: 430, time: 'day', image: quireDemo430Day },
        { width: 430, time: 'night', image: quireDemo430Night }
      ]
    },
    image: quireImage,
    imageAlt: 'Two QUIRE home screens in the light theme: a pinned note above notebooks standing on a wooden shelf'
  }
];
