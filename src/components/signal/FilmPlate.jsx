import { useRef } from 'react';
import DitherPlate from './DitherPlate';

// The link also works before React loads. Only the small, silent preview
// gets a video source until someone asks for the film.
export default function FilmPlate({ film, active, className }) {
  const dialog = useRef(null);
  const player = useRef(null);

  function play(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!dialog.current?.showModal) return;
    event.preventDefault();
    dialog.current.showModal();
    player.current.src = film.src;
    player.current.play().catch(() => {
      // If autoplay is blocked, the native controls are still available.
    });
  }

  function stop() {
    const video = player.current;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  return (
    <div className={className}>
      <a
        className="film-trigger"
        href={film.src}
        aria-label={film.action + ' in ' + film.title + ' (' + film.duration + ')'}
        aria-haspopup="dialog"
        onClick={play}
      >
        <DitherPlate {...film.preview} active={active} />
        <span className="film-play">
          <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true">
            <path fill="currentColor" d="M0 0v16l14-8z" />
          </svg>
          {film.action}
          <span className="film-duration">{film.duration}</span>
        </span>
      </a>
      <dialog
        className="film-dialog"
        ref={dialog}
        aria-label={film.title}
        onClose={stop}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        data-md-skip=""
      >
        <div className="film-bar">
          <strong>{film.title}</strong>
          <button type="button" onClick={() => dialog.current.close()}>Close</button>
        </div>
        <video ref={player} aria-label={film.title} controls playsInline preload="none">
          <track kind="captions" src={film.captions} srcLang="en" label="English" />
        </video>
      </dialog>
    </div>
  );
}
