// A window over the page with a project's browser demo inside (native modal <dialog>:
// keeps keyboard focus inside, closes with Esc, returns focus to the button that opened it).
// Opening has three phases; closing plays them in reverse:
//   1. the project's picture flies from the slider to the center;
//   2. it stretches in one direction only (sideways or up and down) to the size of the window;
//   3. the black header slides up from behind it.
// The picture dims while the demo loads, then fades into it. With reduced motion, it just opens and closes.
// The browser's Back button (or gesture) closes the window instead of leaving the site.
// The demo is only downloaded once the window is open. It uses sample data and no server.
import { useEffect, useRef, useState } from 'react';
import type { ProjectDemo } from '../data/projects';

/** A demo whose screen captures were compressed at build time (see Projects.astro). */
export type WindowDemo = Omit<ProjectDemo, 'screens'> & { screens: { width: number; time?: 'day' | 'night'; src: string }[] };

/** The capture closest to the window's width on this screen, and right for the time of day. */
export const pickScreen = ({ screens, layout }: WindowDemo) => {
  const width = innerWidth < 640 ? innerWidth : layout === 'phone' ? 430 : Math.min(1280, innerWidth - 48);
  const hour = new Date().getHours();
  const time = hour >= 18 || hour < 6 ? 'night' : 'day';
  return screens
    .filter((s) => !s.time || s.time === time)
   .sort((a, b) => Math.abs(a.width - width) - Math.abs(b.width - width))[0];
};

interface Props {
  name: string;
  demo: WindowDemo;
  image?: { src: string; srcSet: string; width: number };
  /** The picture in the slider that the window grows out of. */
  origin: HTMLElement;
  onClose: () => void;
}

const GLIDE = 'cubic-bezier(0.65, 0, 0.15, 1)';

/**
 * Removes the history entry a window added, so Back works as usual afterwards. Never more than one step: Safari
 * reports steps late, so going back in a loop can leave the site. Pages opened inside a demo may leave entries
 * behind; those only cost the visitor an extra press of Back.
 */
const leaveHistory = (id: number) => {
  if (history.state?.demo === id) history.back();
};

export default function DemoWindow({ name, demo, image, origin, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  const panel = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const capture = useRef<HTMLImageElement>(null);
  const [screen] = useState(() => pickScreen(demo));
  const closing = useRef(false);
  // Loading the demo waits for the animation, so the two don't compete and make it stutter.
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const historyId = useRef(0);

  // Runs the three phases; 'reverse' plays them backwards.
  const play = (direction: 'normal' | 'reverse') => {
    const from = origin.getBoundingClientRect();
    const to = body.current!.getBoundingClientRect();
    // At the center, the picture already matches the window in one direction, so phase 2 only needs the other.
    const scale = Math.min(to.width / from.width, to.height / from.height);
    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top + to.height / 2 - (from.top + from.height / 2);
    const centered = `translate(${x}px, ${y}px) scale(${scale})`;
    const box = (width: number, height: number) => ({
      left: `${from.left + (from.width - width) / 2}px`,
      top: `${from.top + (from.height - height) / 2}px`,
      width: `${width}px`,
      height: `${height}px`
    });
    const small = box(from.width, from.height);
    const full = box(to.width / scale, to.height / scale);

    const options = { duration: direction === 'normal' ? 1450 : 1000, direction, fill: 'both' } as const;
    const [centerAt, stretchedAt] = [0.45, 0.77];
    const animations = [
      flyer.current!.animate(
        [
          { ...small, transform: 'none', easing: GLIDE },
          { ...small, transform: centered, offset: centerAt, easing: GLIDE },
          { ...full, transform: centered, offset: stretchedAt },
          { ...full, transform: centered }
        ],
        options
      ),
      // The window waits behind the picture until the picture covers it.
      panel.current!.animate([{ opacity: 0 }, { opacity: 0, offset: stretchedAt }, { opacity: 1, offset: stretchedAt }, { opacity: 1 }], options),
      header.current!.animate(
        [
          { transform: 'translateY(101%)' },
          { transform: 'translateY(101%)', offset: stretchedAt, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          { transform: 'none' }
        ],
        options
      ),
      dialog.current!.animate([{ opacity: 0 }, { opacity: 1, offset: centerAt }, { opacity: 1 }], {
        ...options,
        pseudoElement: '::backdrop'
      }),
      // The strip where a classic scrollbar was, which the dialog can't cover (see global.css).
      document.documentElement.animate(
        [{ backgroundColor: 'var(--color-sage)' }, { backgroundColor: 'var(--page-dimmed)', offset: centerAt }, { backgroundColor: 'var(--page-dimmed)' }],
        { ...options, fill: 'backwards' }
      )
    ];
    if (screen && picture.current && capture.current) {
      // Websites: a capture of the demo at the window's real width rolls down over the picture, both pinned to
      // the top, so the site's own header stays in view. They start at the same text size. (A fade would show
      // two different layouts through each other.)
      // Mobile apps: the picture glides until its left phone fills the window, then turns into the capture.
      const ratio =
        demo.frame || screen.width < 640 ? 1 : (from.width * scale) / image!.width / (to.width / screen.width);
      // Solid behind the fade, so the page never shows through the growing edges.
      // The slider's own copy of the picture lies on it, for the moment the sharper one takes to load.
      const loadedCopy = origin.querySelector('img')?.currentSrc;
      flyer.current!.style.background = `${demo.frame ? '#656933' : '#fff7dc'} url("${loadedCopy}") top / ${from.width}px auto no-repeat`;
      Object.assign(picture.current.style, { width: `${from.width}px`, height: `${from.height}px` });
      capture.current.style.width = `${to.width / scale}px`;
      const at = (size: number, x = 0, y = 0) => `translate(calc(-50% + ${x}px), ${y}px) scale(${size})`;
      const rolled = (height: number) => `inset(0 0 calc(100% - ${height}px) 0)`;
      let end = at(1 / ratio);
      if (demo.frame) {
        const pixel = from.width / image!.width;
        const size = image!.width / demo.frame.width;
        end = at(size, (image!.width / 2 - demo.frame.x) * pixel * size - from.width / 2, -demo.frame.y * pixel * size);
      }
      animations.push(
        picture.current.animate(
          [
            { transform: at(1) },
            { transform: at(1), offset: centerAt, easing: GLIDE },
            { transform: end, offset: stretchedAt },
            { transform: end }
          ],
          options
        ),
        capture.current.animate(
          demo.frame
            ? [{ opacity: 0 }, { opacity: 0, offset: stretchedAt - 0.1, easing: GLIDE }, { opacity: 1, offset: stretchedAt }, { opacity: 1 }].map(
                (step) => ({ ...step, transform: at(1) })
              )
            : [
                { transform: at(ratio), clipPath: rolled(0) },
                { transform: at(ratio), clipPath: rolled(0), offset: centerAt, easing: GLIDE },
                { transform: at(1), clipPath: rolled(to.height / scale), offset: stretchedAt },
                { transform: at(1), clipPath: rolled(to.height / scale) }
              ],
          options
        )
      );
    }
    return Promise.all(animations.map((a) => a.finished));
  };

  const fadePicture = (opacity: 0 | 1, duration: number) =>
    flyer.current!.animate({ opacity }, { duration, fill: 'forwards', easing: 'ease-out' }).finished;

  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    dialog.current?.showModal();
    // The picture itself leaves the slider (it stays in place, unseen, so nothing moves).
    origin.style.opacity = '0';
    if (still()) {
      flyer.current!.style.display = 'none';
      setReady(true);
    }
    else play('normal').then(() => setReady(true), () => {});
    return () => {
      origin.style.opacity = '';
    };
  }, []);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    setLeaving(true);
    if (!still()) {
      flyer.current!.style.display = '';
      // Bring the picture back over the demo first.
      if (loaded) await fadePicture(1, 180);
      await play('reverse').catch(() => {});
    }
    origin.style.opacity = '';
    dialog.current?.close();
    leaveHistory(historyId.current);
  };

  // Back closes the window: opening adds a history entry, and leaving that entry closes it.
  const latestClose = useRef(close);
  latestClose.current = close;
  useEffect(() => {
    historyId.current = Date.now();
    history.pushState({ demo: historyId.current }, '');
    const onPop = () => history.state?.demo !== historyId.current && latestClose.current();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const loading = ready && !loaded && !leaving;

  // Key presses inside the demo don't reach this page, so listen there too: Esc always gets out.
  const onLoad = () => {
    const inside = frame.current!.contentWindow!;
    // The demo's own history entries would outlive the window (QUIRE adds one when it starts).
    inside.history.pushState = inside.history.replaceState;
    let shown = false;
    const reveal = () => {
      if (shown || !frame.current) return;
      shown = true;
      frame.current.style.background = 'white';
      setLoaded(true);
      if (!closing.current && !still()) fadePicture(0, 450);
    };
    // QUIRE (Flutter) starts drawing some time after loading. Keep the picture until its first screen is there
    // (its logo screen is turned off in the demo).
    if (demo.layout === 'phone' && !inside.document.querySelector('flutter-view canvas')) {
      inside.addEventListener('flutter-first-frame', () => setTimeout(reveal, 250));
      setTimeout(reveal, 10000);
    } else reveal();
    frame.current!.contentWindow?.addEventListener('keydown', (e) => e.key === 'Escape' && close(), true);
  };

  const size =
    demo.layout === 'phone'
      ? 'sm:h-[min(900px,100dvh-48px)] sm:w-[430px]'
      : 'sm:h-[calc(100dvh-48px)] sm:w-[min(1280px,100vw-48px)]';

  return (
    <dialog
      ref={dialog}
      aria-labelledby="demo-title"
      onClose={onClose}
      onCancel={(e) => {
        // Esc: play the closing animation first.
        e.preventDefault();
        close();
      }}
      // A click on the dimmed page around the window closes it.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-left text-white backdrop:bg-black/70"
    >
      <div
        ref={panel}
        data-demo-panel
        className={`absolute inset-0 m-auto flex h-full w-full flex-col ${size}`}
      >
        <div ref={header} className="flex shrink-0 items-center gap-4 bg-ink py-2 pr-2 pl-4">
          <div className="min-w-0 flex-1">
            <h2 id="demo-title" className="font-title text-xl leading-[1.2] uppercase">
              {name} <span className="sr-only">demo</span>
            </h2>
            <p className="text-sm">Demo with sample data. Nothing you enter is sent.</p>
          </div>
          <button
            type="button"
            aria-label="Close demo"
            onClick={close}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center hover:text-sage focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white"
          >
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div ref={body} className="relative flex-1 bg-ink">
          <iframe ref={frame} src={ready ? demo.path : undefined} title={`${name} demo`} onLoad={ready ? onLoad : undefined} className="absolute inset-0 h-full w-full border-0" />
        </div>
      </div>

      {/* The flying picture: a copy of the one in the slider. It stays until the demo has loaded. */}
      <div ref={flyer} aria-hidden="true" className="pointer-events-none fixed overflow-hidden">
        {image && (
          <img
            ref={picture}
            src={image.src}
            srcSet={image.srcSet}
            sizes="1208px"
            alt=""
            className={screen ? 'absolute top-0 left-1/2 max-w-none origin-top object-cover' : 'h-full w-full object-cover'}
          />
        )}
        {screen && (
          <img ref={capture} src={screen.src} alt="" className="absolute top-0 left-1/2 h-auto max-w-none origin-top" />
        )}
        {/* Dims the picture while loading, so it doesn't look like the app is there but ignoring taps. */}
        <div
          data-dim
          className={`absolute inset-0 bg-ink transition-opacity duration-300 ${loading ? 'opacity-60 delay-700' : 'opacity-0'}`}
        />
      </div>
      {loading && (
        <p
          role="status"
          className="pointer-events-none fixed inset-0 m-auto flex h-fit w-fit animate-[slide-rise_300ms_700ms_both] items-center gap-3 rounded-full bg-ink px-5 py-3"
        >
          <svg viewBox="0 0 24 24" className="size-6 animate-spin motion-reduce:hidden" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 9 9" />
          </svg>
          Loading the demo{demo.megabytes ? ` (about ${demo.megabytes} MB)` : ''}…
        </p>
      )}
    </dialog>
  );
}
