// Site-wide content: who you are, how to reach you, and page defaults.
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
    /** Resume PDF in public/. Keep the phone number and home address out of it. */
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
  bio: "I'm a Computer Engineering student at Bulacan State University who builds web and mobile apps, from database to interface. I work mostly with Next.js, TypeScript, PostgreSQL, Flutter and Firebase.",
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Projects', href: '#projects' },
    { label: 'Achievements', href: '#achievements' }
  ],
  contact: {
    email: 'jameslaurencebelen@gmail.com',
    githubUrl: 'https://github.com/James-Laurence-Belen',
    resumeUrl: '/James-Laurence-Belen-Resume.pdf'
  },
  seo: {
    title: 'James Laurence Belen | Software Developer',
    description: 'Computer Engineering student and full-stack developer building web and mobile apps with Next.js, TypeScript, PostgreSQL, Flutter and Firebase.'
  }
};
