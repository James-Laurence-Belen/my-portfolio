// Project slider (accessible carousel pattern, WAI-ARIA APG).
// - Rotates every 8 seconds; pauses while the mouse is over it.
// - Keyboard focus entering the slider stops rotation until the visitor presses Play.
// - No auto-rotation when the device is set to reduce motion (visitors can still press Play).
// - All slides are stacked in one grid cell and cross-fade, so the layout never jumps.
// The description overlay on the image is added in the next step.
import { useEffect, useState } from 'react';
import type { Project } from '../data/projects';

interface Props {
  projects: Project[];
}

const ROTATION_MS = 8000;

// Stacked slide: visible when active, faded out and hidden (from screen readers and Tab too) when not.
const layer = (active: boolean) =>
  `col-start-1 row-start-1 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
    active ? 'visible opacity-100' : 'invisible opacity-0'
  }`;

const buttonClass =
  'flex size-11 items-center justify-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-sage focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink';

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

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
    setReady(true);
  }, []);

  const rotating = ready && !stopped && !hovered && count > 1;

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
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      className="mt-10 flex flex-col lg:mt-[min(57px,3.958vw)] lg:flex-row lg:gap-[min(56px,3.889vw)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setStopped(true)}
    >
      {/* Images: 604×518 in Figma. Gray placeholder until a real screenshot is added. */}
      <div className="grid w-full lg:w-[min(604px,41.944vw)] lg:shrink-0">
        {projects.map((project, i) => (
          <div key={project.id} className={`aspect-[604/518] ${layer(i === index)}`}>
            {project.image ? (
              <img
                src={project.image.src}
                width={project.image.width}
                height={project.image.height}
                alt={project.imageAlt}
                className="h-full w-full object-cover"
              />
            ) : (
              <div role="img" aria-label={project.imageAlt} className="h-full w-full bg-placeholder" />
            )}
          </div>
        ))}
      </div>

      {/* Text and controls: centered beside the image on desktop. */}
      <div className="mt-8 flex flex-col lg:mt-0 lg:flex-1 lg:items-center lg:justify-center lg:text-center">
        <div className="grid">
          {projects.map((project, i) => (
            <div
              key={project.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className={`flex flex-col lg:items-center ${layer(i === index)}`}
            >
              {/* Name on its own line, then the tagline (as in Figma). */}
              <h3 className="font-title text-[36px] leading-[1.2] uppercase lg:text-[min(64px,4.444vw)]">
                <span className="block">{project.name}:</span> {project.tagline}
              </h3>
              <p className="mt-3 text-xl italic lg:-mt-[min(13px,0.903vw)] lg:text-[clamp(20px,1.667vw,24px)]">
                {project.techStack.join(', ')}
              </p>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 text-xl uppercase underline underline-offset-4 lg:mt-[min(24px,1.667vw)] lg:text-[clamp(20px,1.667vw,24px)]"
              >
                View on GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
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
  );
}
