// Site-wide content: who you are, how to reach you, and page defaults.
// Search the project for "[PLACEHOLDER]" to find everything still to replace (M9).
//
// Text is stored in normal case. Sections that show it in capitals (as in Figma)
// do that with CSS, so the same text also reads naturally in tab titles and search results.

export interface NavItem {
  label: string;
  /** Section anchor on the home page. */
  href: `#${string}`;
}

export interface SiteInfo {
  name: string;
  /** Short logo text in the header. */
  logo: string;
  roles: string[];
  /** 2–3 sentences shown in the hero, below the roles line. */
  bio: string;
  nav: NavItem[];
  contact: {
    /** Copied to the clipboard by the EMAIL button. */
    email: string;
    githubUrl: string;
    /** Google Drive link to the resume PDF, shared as "Anyone with the link: Viewer". */
    resumeUrl: string;
  };
  /** Defaults for the page <title> and search-result description. */
  seo: {
    title: string;
    description: string;
  };
}

export const site: SiteInfo = {
  name: 'James Laurence Belen',
  logo: 'JLB',
  roles: ['Computer Engineer', 'Software Developer', 'Full Stack Developer'],
  bio: '[PLACEHOLDER] A short bio of 2–3 sentences about who you are and what you build.',
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Projects', href: '#projects' },
    { label: 'Achievements', href: '#achievements' }
  ],
  contact: {
    email: '[PLACEHOLDER] email address',
    githubUrl: '[PLACEHOLDER] GitHub profile URL',
    resumeUrl: '[PLACEHOLDER] Google Drive resume link'
  },
  seo: {
    title: 'James Laurence Belen | Software Developer',
    description: '[PLACEHOLDER] One-sentence description of you for search results.'
  }
};
