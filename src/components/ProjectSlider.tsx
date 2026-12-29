// Project slider (accessible carousel pattern, WAI-ARIA APG).
// - Rotates every 8 seconds; pauses while the mouse is over it and while it is off screen.
// - Focus entering the slider (a click or Tab) or changing the slide stops rotation until the visitor presses Play.
// - Touch: a sideways swipe changes the slide, and a tap or swipe stops rotation. Scrolling past doesn't.
// - No auto-rotation when the device is set to reduce motion (visitors can still press Play).
// - All slides are stacked in one grid cell, so the layout never jumps. On a change, the next picture is
//   uncovered from the side (right for Next, left for Previous) and its text rises in, line by line
//   (animations in global.css). With reduced motion, both change instantly.
// - On the picture, bottom left: the "Try it" icon (the picture opens into a demo window; rotation waits while it is
//   open) above the "i" button. Pointing at the "i" shows the description, also while the mouse moves over the
//   text; a click or tap keeps it open and stops rotation. Closes on a second click, Esc or a slide change.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { Project } from '../data/projects';
import DemoWindow, { pickScreen, type WindowDemo } from './DemoWindow';

/** A project whose screenshot was resized and compressed at build time (see Projects.astro). */
export type SliderProject = Omit<Project, 'image' | 'demo'> & {
  demo?: WindowDemo;
  image?: { src: string; srcSet: string; width: number; height: number };
};

interface Props {
  projects: SliderProject[];
}

const ROTATION_MS = 8000;
// Time to move the mouse from the "i" onto the description before it closes.
const PEEK_GRACE_MS = 300;
// How far a finger has to move sideways to change the slide.
const SWIPE_PX = 40;
const IMAGE_SIZES = '(min-width: 1440px) 604px, (min-width: 1024px) 42vw, calc(100vw - 48px)';

// Stacked slide: visible when active, hidden (from screen readers and Tab too) when not.
const layer = (active: boolean) => `col-start-1 row-start-1 ${active ? 'visible opacity-100' : 'invisible opacity-0'}`;

// The old text fades out quickly; the new text is animated line by line (slide-text-in).
const textLayer = (active: boolean) =>
  `${layer(active)} ${active ? '' : 'transition-[opacity,visibility] duration-200 motion-reduce:transition-none'}`;

const buttonClass =
  'flex size-11 items-center justify-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-sage focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink';

// Focus ring that shows on any picture: white with a dark edge.
const overlayFocus =
  'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-6 focus-visible:ring-ink';

const linkClass =
  'py-2 text-xl uppercase underline underline-offset-4 lg:py-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current lg:text-[clamp(20px,calc(24*var(--fit)),24px)]';

export default function ProjectSlider({ projects }: Props) {
  const count = projects.length;
  const [index, setIndex] = useState(0);
  // The change being animated: the slide leaving, and the side the next one comes from (1 = right, -1 = left).
  const [move, setMove] = useState<{ from: number; side: 1 | -1 } | null>(null);
  const region = useRef<HTMLDivElement>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);
  // Stopped by the Pause button, by focus or a manual slide change, or by reduced motion.
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  // Desktop layout (Tailwind's lg). The built page assumes it; phones correct it as soon as the code runs.
  const [wide, setWide] = useState(true);
  // Rotation only starts after the component is running in the browser.
  const [ready, setReady] = useState(false);
  // Read by screen readers when the visitor changes the slide (not during auto-rotation).
  const [announcement, setAnnouncement] = useState('');
  // Description: kept open by a click or tap on the "i", or shown while the mouse is over it.
  const [pinned, setPinned] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const peekTimer = useRef(0);
  // Where a finger touched the slider.
  const touch = useRef<{ x: number; y: number } | null>(null);
  // The project whose demo window is open, and the picture the window grows out of.
  const [trying, setTrying] = useState<{ project: SliderProject; origin: HTMLElement } | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
    // The code loads when the section scrolls into view, so a visitor using Tab can already be on a button in here.
    if (region.current?.contains(document.activeElement)) setStopped(true);
    setReady(true);
    // Fetch the pictures the demo windows open into, so they are there when "Try it" is clicked.
    for (const { demo } of projects) {
      const screen = demo && pickScreen(demo);
      if (screen) new Image().src = screen.src;
    }
  }, []);

  useLayoutEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!region.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.2), {
      threshold: 0.2
    });
    observer.observe(region.current);
    return () => observer.disconnect();
  }, []);

  const peek = () => {
    window.clearTimeout(peekTimer.current);
    setPeeking(true);
  };
  const endPeek = () => {
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => setPeeking(false), PEEK_GRACE_MS);
  };
  const closeInfo = () => {
    window.clearTimeout(peekTimer.current);
    setPinned(false);
    setPeeking(false);
  };
  // Any slide change closes the description.
  useEffect(closeInfo, [index]);

  // Esc closes it from anywhere on the page, so it also works when it was opened with the mouse.
  const infoOpen = pinned || peeking;
  useEffect(() => {
    if (!infoOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeInfo();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [infoOpen]);

  const rotating = ready && onScreen && !stopped && !hovered && !trying && count > 1;

  const show = (next: number, side: 1 | -1) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMove(still || next === index ? null : { from: index, side });
    setIndex(next);
  };

  // Restarts the 8-second timer whenever the slide changes, so a manual change gets a full 8 seconds.
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => show((index + 1) % count, 1), ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, index, count]);

  if (count === 0) return null;

  const goTo = (next: number, side: 1 | -1) => {
    const i = (next + count) % count;
    show(i, side);
    setStopped(true);
    setAnnouncement(`Project ${i + 1} of ${count}: ${projects[i].name}`);
  };

  // Text and slider buttons. Phones have the buttons first, right under the picture; desktop has them last.
  // (The order classes do the same until the code runs.) The page order changes with the layout, so Tab always follows what is on screen.
  const texts = (
    <div key="texts" data-texts className="grid">
      {projects.map((project, i) => (
        <div
          key={project.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`}
          className={`flex flex-col lg:items-center lg:justify-end ${textLayer(i === index)} ${
            move && i === index ? 'slide-text-in' : ''
          }`}
        >
          {/* Name on its own line, then the tagline (as in Figma). The negative margins let the tagline be a
              little wider than the column, so it stays on one line. */}
          <h3 className="lg:-mx-[calc(16*var(--fit))] font-title text-[min(calc((100vw-48px)*0.092),36px)] leading-[1.2] uppercase lg:text-[length:calc(64*var(--fit))]">
            <span className="block">{project.name}:</span> {project.tagline}
          </h3>
          <p className="mt-2 text-xl italic lg:-mt-[calc(13*var(--fit))] lg:text-[clamp(20px,calc(24*var(--fit)),24px)]">
            {project.techStack.join(', ')}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-8 gap-y-3 lg:mt-[calc(24*var(--fit))]">
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              View on GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
  const controls = count > 1 && (
    <div key="controls" data-controls className="order-first mb-3 flex items-center gap-3 lg:order-last lg:mb-0 lg:mt-[calc(32*var(--fit))]">
      <button type="button" className={buttonClass} aria-label="Previous project" onClick={() => goTo(index - 1, -1)}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        ref={pauseButton}
        type="button"
        className={`relative ${buttonClass} ${rotating ? 'border-ink/30' : ''}`}
        aria-label={stopped ? 'Start automatic rotation' : 'Pause automatic rotation'}
        onClick={() => setStopped((s) => !s)}
      >
        {/* The border fills up while the slider waits; when it's full, the next project comes. It starts over
            together with the timer above. */}
        {rotating && (
          <svg key={index} data-ring viewBox="0 0 44 44" className="absolute -inset-0.5 -rotate-90" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="22" cy="22" r="21" pathLength="1" strokeDasharray="1" style={{ animation: `ring-fill ${ROTATION_MS}ms linear both` }} />
          </svg>
        )}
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
      <button type="button" className={buttonClass} aria-label="Next project" onClick={() => goTo(index + 1, 1)}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      {/* Visual counter; screen readers get the slide labels and announcements instead. */}
      <span className="ml-2 text-xl lg:text-[clamp(20px,calc(24*var(--fit)),24px)]" aria-hidden="true">
        {index + 1} / {count}
      </span>
    </div>
  );

  return (
    <>
      <div
        ref={region}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        // touch-pan-y: the browser keeps up-and-down scrolling (and cancels the touch); sideways moves come here.
        className="mt-[clamp(16px,calc(100svh-648px),28px)] flex touch-pan-y touch-pinch-zoom flex-col short:min-[560px]:flex-row short:min-[560px]:items-center short:min-[560px]:gap-6 lg:mt-[calc(57*var(--fit))] lg:flex-row lg:gap-[calc(56*var(--fit))]"
        // Not for touch: a tap would count as a hover that never ends.
        onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={(e) => {
          touch.current = e.pointerType === 'touch' && e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
        onPointerUp={(e) => {
          if (!touch.current || !e.isPrimary) return;
          const x = e.clientX - touch.current.x;
          const y = e.clientY - touch.current.y;
          touch.current = null;
          if (count > 1 && Math.abs(x) > SWIPE_PX && Math.abs(x) > 2 * Math.abs(y)) goTo(index + (x < 0 ? 1 : -1), x < 0 ? 1 : -1);
          // The Pause button's own tap decides for itself.
          else if (!pauseButton.current?.contains(e.target as Node)) setStopped(true);
        }}
        onFocus={(e) => {
          // A click on the Pause button also focuses it. Stopping here as well would make that click press Play.
          const target: Element = e.target;
          if (target === pauseButton.current && !target.matches(':focus-visible')) return;
          setStopped(true);
        }}
      >
        {/* Images: 604×518 in Figma. Tablets and phones held sideways: as wide as leaves room for the rest
            (sideways, the text goes beside it). Gray placeholder until a real screenshot is added. */}
        <div data-pictures className="grid w-full sm:max-w-[max(440px,58svh)] short:max-w-[max(272px,calc((100svh-108px)*1.166))] short:min-[560px]:shrink-0 lg:w-[calc(604*var(--fit))] lg:max-w-none lg:shrink-0">
          {projects.map((project, i) => {
            const open = infoOpen && i === index;
            const descId = `${project.id}-description`;
            const entering = move !== null && i === index;
            const leaving = move?.from === i;
            return (
              <div
                key={project.id}
                inert={i !== index}
                className={`aspect-[604/518] ${layer(i === index || leaving)} ${entering ? 'slide-in' : leaving ? 'slide-out' : ''}`}
                style={
                  move
                    ? ({
                        '--from-x': move.side,
                        '--reveal-from': move.side === 1 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
                      } as CSSProperties)
                    : undefined
                }
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) setMove(null);
                }}
              >
                <div data-picture className="relative h-full w-full overflow-hidden">
                  {project.image ? (
                    <img
                      src={project.image.src}
                      srcSet={project.image.srcSet}
                      sizes={IMAGE_SIZES}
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

                  {/* Description: grows out of the "i" button as a circle (.info-panel in global.css).
                      Smaller text on phones, so about 40 words fit above the button. */}
                  <div
                    data-open={open}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && peek()}
                    onPointerLeave={endPeek}
                    className="info-panel absolute inset-0 flex items-center justify-center bg-ink px-6 pt-4 pb-17 text-base text-white max-[374px]:px-4 max-[374px]:pt-3 max-[374px]:pb-15 max-[374px]:text-sm sm:text-xl short:px-4 short:pt-3 short:pb-15 short:text-sm lg:px-[calc(48*var(--fit))] lg:text-[clamp(16px,calc(26*var(--fit)),24px)]"
                  >
                    <p id={descId} className="justified [text-align-last:center]">
                      {project.description}
                    </p>
                  </div>

                  <div className="absolute bottom-4 left-4 flex flex-col items-start gap-3 max-[374px]:bottom-2">
                    {project.demo && (
                      <button
                        type="button"
                        aria-label={`Try it: ${project.name} demo`}
                        title="Try it"
                        onClick={(e) => setTrying({ project, origin: e.currentTarget.closest<HTMLElement>('[data-picture]')! })}
                        className={`flex size-11 cursor-pointer items-center justify-center rounded-full bg-ink text-white transition-[opacity,visibility,translate,background-color,color] duration-300 hover:bg-sage hover:text-ink motion-reduce:transition-none ${overlayFocus} ${
                          open ? 'invisible translate-y-3 opacity-0' : ''
                        }`}
                      >
                        {/* A pointer clicking */}
                        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M14 4.1L12 6M5.1 8l-2.9-.8M6 12l-1.9 2M7.2 2.2L8 5.1M9 9l12 5-5.2 1.8L14 21z" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`About ${project.name}`}
                      aria-describedby={descId}
                      aria-expanded={open}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && peek()}
                      onPointerLeave={endPeek}
                      onClick={() => {
                        if (pinned) return closeInfo();
                        setPinned(true);
                        setStopped(true);
                      }}
                      className={`flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 motion-reduce:transition-none ${overlayFocus} ${
                        open ? 'bg-white text-ink' : 'bg-ink text-white'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        {pinned && open ? (
                          <path d="M6 6l12 12M18 6L6 18" />
                        ) : (
                          <>
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 11v6M12 7.5v.01" />
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Text and controls: centered horizontally beside the image on desktop, aligned to the image's
            bottom edge. At 1440px this puts the title where Figma has it and lines the controls up with
            the bottom of the image; the link and controls stay put when the slide changes.
            Phones: the controls come right under the picture, so they are in view without scrolling. */}
        <div className="mt-3 flex flex-col short:min-[560px]:mt-0 lg:mt-0 lg:flex-1 lg:items-center lg:justify-end lg:text-center">
          {wide ? [texts, controls] : [controls, texts]}

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </div>
      </div>

      {trying?.project.demo && (
        <DemoWindow
          name={trying.project.name}
          demo={trying.project.demo}
          image={trying.project.image}
          origin={trying.origin}
          onClose={() => setTrying(null)}
        />
      )}
    </>
  );
}
