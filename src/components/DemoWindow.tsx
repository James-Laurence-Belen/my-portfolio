// A window over the page with a project's browser demo inside (native modal <dialog>:
// keeps keyboard focus inside, closes with Esc, returns focus to the button that opened it).
// The demo is only downloaded while the window is open. It uses sample data and no server.
import { useEffect, useRef } from 'react';
import type { ProjectDemo } from '../data/projects';

interface Props {
  name: string;
  demo: ProjectDemo;
  onClose: () => void;
}

export default function DemoWindow({ name, demo, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  // Key presses inside the demo don't reach this page, so listen there too: Esc always gets out.
  const onLoad = () =>
    frame.current?.contentWindow?.addEventListener('keydown', (e) => e.key === 'Escape' && close(), true);

  const size =
    demo.layout === 'phone'
      ? 'sm:h-[min(900px,100dvh-48px)] sm:w-[430px]'
      : 'sm:h-[calc(100dvh-48px)] sm:w-[min(1280px,100vw-48px)]';

  return (
    <dialog
      ref={dialog}
      aria-labelledby="demo-title"
      onClose={onClose}
      // A click on the dimmed page around the window closes it.
      onClick={(e) => e.target === e.currentTarget && close()}
      className={`m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden bg-ink text-left text-white backdrop:bg-black/70 ${size}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center gap-4 py-2 pr-2 pl-4">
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
        <div className="relative flex-1 bg-white">
          <p className="absolute inset-0 flex items-center justify-center text-ink">Loading the demo…</p>
          <iframe ref={frame} src={demo.path} title={`${name} demo`} onLoad={onLoad} className="absolute inset-0 h-full w-full border-0" />
        </div>
      </div>
    </dialog>
  );
}
