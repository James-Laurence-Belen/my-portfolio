// Projects shown in the slider, in display order.
// To add a project, add one more entry to the list.
import type { ImageMetadata } from 'astro';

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
    description: '[PLACEHOLDER] What GANAP PH does, who it is for, and your role in building it (about 40 words).',
    repoUrl: '[PLACEHOLDER] GANAP PH GitHub repo URL',
    imageAlt: '[PLACEHOLDER] Short description of the GANAP PH screenshot'
  },
  {
    id: 'quire',
    name: 'QUIRE',
    tagline: 'Encrypted Notes App',
    techStack: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'Riverpod'],
    description: '[PLACEHOLDER] What QUIRE does, who it is for, and your role in building it (about 40 words).',
    repoUrl: '[PLACEHOLDER] QUIRE GitHub repo URL',
    imageAlt: '[PLACEHOLDER] Short description of the QUIRE screenshot'
  }
];
