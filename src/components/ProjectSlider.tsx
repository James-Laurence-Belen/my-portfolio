// Project slider (accessible carousel pattern, WAI-ARIA APG).
// - Rotates every 8 seconds; pauses while the mouse is over it.
// - Keyboard focus entering the slider stops rotation until the visitor presses Play.
// - No auto-rotation when the device is set to reduce motion (visitors can still press Play).
// - All slides are stacked in one grid cell and cross-fade, so the layout never jumps.
// - The image is a button: hover or keyboard focus shows the project description over it;
//   a click or tap keeps it open (and stops rotation) until clicked again or the slide changes.
// - "Try it" opens the project's demo in a window over the page; rotation waits while it is open.
import { useEffect, useState } from 'react';
import type { Project } from '../data/projects';
import DemoWindow from './DemoWindow';

/** A project whose screenshot was resized and compressed at build time (see Projects.astro). */
export type SliderProject = Omit<Project, 'image'> & {
  image?: { src: string; srcSet: string; width: number; height: number };
};

interface Props {
  projects: SliderProject[];
}

const ROTATION_MS = 8000;

// Stacked slide: visible when active, faded out and hidden (from screen readers and Tab too) when not.
const layer = (active: boolean) =>
  `col-start-1 row-start-1 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
    active ? 'visible opacity-100' : 'invisible opacity-0'
  }`;

const buttonClass =
  'flex size-11 items-center justify-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-sage focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink';

const linkClass =
  'text-xl uppercase underline underline-offset-4 lg:text-[clamp(20px,1.667vw,24px)]';

export default function ProjectSlider({ projects }: Props) {
  const count = projects.length;
  const [index, setIndex] = useState(0);
  // Stopped by the Pause button, by keyboard focus, or by reduced motion.
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  // Rotation only starts after the component is running in the browser.
  const [ready, setReady] = useState(false);
  // Read by screen readers when the visitor changes the slide (not during auto-rotation).
  const [announcement, setAnnouncement] = useState('');
  // Description kept open by a click or tap (hover and keyboard focus show it without this).
  const [descOpen, setDescOpen] = useState(false);
  // The project whose demo window is open.
  const [trying, setTrying] = useState<SliderProject | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
    setReady(true);
  }, []);

  // Any slide change closes the description.
  useEffect(() => setDescOpen(false), [index]);

  const rotating = ready && !stopped && !hovered && !trying && count > 1;

  // Restarts the 8-second timer whenever the slide changes, so a manual change gets a full 8 seconds.
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, index, count]);

  if (count === 0) return null;

  const goTo = (next: number) => {
    const i = (next + count) % count;
    setIndex(i);
    setAnnouncement(`Project ${i + 1} of ${count}: ${projects[i].name}`);
  };

  return (
    <>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        className="mt-10 flex flex-col lg:mt-[min(57px,3.958vw)] lg:flex-row lg:gap-[min(56px,3.889vw)]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setStopped(true)}
      >
        {/* Images: 604×518 in Figma. Gray placeholder until a real screenshot is added.
            Each image is a button that reveals the description (overlay shown via CSS on
            hover or keyboard focus, or by descOpen after a click/tap). */}
        <div className="grid w-full lg:w-[min(604px,41.944vw)] lg:shrink-0">
          {projects.map((project, i) => {
            const open = descOpen && i === index;
            const descId = `${project.id}-description`;
            return (
              <div key={project.id} className={`aspect-[604/518] ${layer(i === index)}`}>
                <button
                  type="button"
                  aria-label={`About ${project.name}`}
                  aria-describedby={descId}
                  aria-expanded={open}
                  onClick={() => setDescOpen((o) => !o)}
                  className="group relative block h-full w-full cursor-pointer overflow-hidden focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  {project.image ? (
                    <img
                      src={project.image.src}
                      srcSet={project.image.srcSet}
                      sizes="(min-width: 1440px) 604px, (min-width: 1024px) 42vw, calc(100vw - 48px)"
                      loading="lazy"
                      decoding="async"
                      width={project.image.width}
                      height={project.image.height}
                      alt={project.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div role="img" aria-label={project.imageAlt} className="h-full w-full bg-placeholder" />
                  )}

                  {/* Hint: an "i" icon in the corner, hidden while the description shows. */}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-4 left-4 flex size-10 items-center justify-center rounded-full bg-ink text-white transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none ${
                      open ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 11v6M12 7.5v.01" strokeLinecap="round" />
                    </svg>
                  </span>

                  {/* Description overlay. 16px text below 375px wide, so about 40 words fit over the image. */}
                  <span
                    className={`absolute inset-0 flex items-center justify-center bg-ink p-6 text-center text-xl text-white max-[374px]:p-4 max-[374px]:text-base transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none lg:p-[min(48px,3.333vw)] lg:text-[clamp(20px,1.667vw,24px)] ${
                      open ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span id={descId}>{project.description}</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Text and controls: centered horizontally beside the image on desktop, aligned to the image's
            bottom edge. At 1440px this puts the title where Figma has it and lines the controls up with
            the bottom of the image; the link and controls stay put when the slide changes. */}
        <div className="mt-8 flex flex-col lg:mt-0 lg:flex-1 lg:items-center lg:justify-end lg:text-center">
          <div className="grid">
            {projects.map((project, i) => (
              <div
                key={project.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                className={`flex flex-col lg:items-center lg:justify-end ${layer(i === index)}`}
              >
                {/* Name on its own line, then the tagline (as in Figma). */}
                <h3 className="font-title text-[36px] leading-[1.2] uppercase lg:text-[min(64px,4.444vw)]">
                  <span className="block">{project.name}:</span> {project.tagline}
                </h3>
                <p className="mt-3 text-xl italic lg:-mt-[min(13px,0.903vw)] lg:text-[clamp(20px,1.667vw,24px)]">
                  {project.techStack.join(', ')}
                </p>
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 lg:mt-[min(24px,1.667vw)]">
                  {project.demo && (
                    <button
                      type="button"
                      aria-label={`Try it: ${project.name} demo`}
                      onClick={() => setTrying(project)}
                      className={`cursor-pointer ${linkClass}`}
                    >
                      Try it
                    </button>
                  )}
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    View on GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {count > 1 && (
            <div className="mt-8 flex items-center gap-3 lg:mt-[min(32px,2.222vw)]">
              <button type="button" className={buttonClass} aria-label="Previous project" onClick={() => goTo(index - 1)}>
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className={buttonClass}
                aria-label={stopped ? 'Start automatic rotation' : 'Pause automatic rotation'}
                onClick={() => setStopped((s) => !s)}
              >
                {stopped ? (
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                    <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                  </svg>
                )}
              </button>
              <button type="button" className={buttonClass} aria-label="Next project" onClick={() => goTo(index + 1)}>
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* Visual counter; screen readers get the slide labels and announcements instead. */}
              <span className="ml-2 text-xl lg:text-[clamp(20px,1.667vw,24px)]" aria-hidden="true">
                {index + 1} / {count}
              </span>
            </div>
          )}

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </div>
      </div>

      {trying?.demo && <DemoWindow name={trying.name} demo={trying.demo} onClose={() => setTrying(null)} />}
    </>
  );
}
