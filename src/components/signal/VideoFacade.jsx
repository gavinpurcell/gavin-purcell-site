import { useEffect, useRef, useState } from 'react';
import { atkinson, sampleLuma, shape } from './dither';

const CELL = 5;

// The latest episode sits on the page as a 1-bit print of its thumbnail.
// Hover resolves it to color; click swaps in the real player. YouTube's
// iframe (and its half-megabyte of script) only loads when someone asks.
export default function VideoFacade({ videoId, title, label = 'Play the latest episode', frameTitle }) {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const thumbRef = useRef(null);
  const playerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const thumb = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

  useEffect(() => {
    if (playing) {
      playerRef.current?.focus();
      return undefined;
    }
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const img = thumbRef.current;
    if (!box || !canvas || !img) return undefined;

    // Reuse the browser's lazy image. A second new Image() here would
    // download the episode thumbnail while the visitor is still at the top.
    let visible = false;
    const draw = () => {
      if (!visible || !img.complete || !img.naturalWidth || !img.crossOrigin) return;
      try {
        const cols = Math.max(80, Math.round(box.clientWidth / CELL));
        const rows = Math.round((cols * 9) / 16);
        const luma = sampleLuma(img, cols, rows);
        const bits = atkinson(shape(luma, cols, rows, { contrast: 1.25, gamma: 1.1 }), cols, rows);
        canvas.width = cols;
        canvas.height = rows;
        const ctx = canvas.getContext('2d');
        const image = ctx.createImageData(cols, rows);
        const u32 = new Uint32Array(image.data.buffer);
        for (let i = 0; i < bits.length; i += 1) u32[i] = bits[i] ? 0xffffffff : 0xffe0331a;
        ctx.putImageData(image, 0, 0);
        box.dataset.ready = 'true';
      } catch {
        // thumbnail blocked: the plain color image underneath still shows
      }
      observer.disconnect();
      img.removeEventListener('load', draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      draw();
    });
    observer.observe(box);
    img.addEventListener('load', draw);
    return () => {
      observer.disconnect();
      img.removeEventListener('load', draw);
      delete box.dataset.ready;
    };
  }, [thumb, playing]);

  if (playing) {
    return (
      <div className="aifh-video">
        <iframe
          ref={playerRef}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={frameTitle || (title ? `AI For Humans: ${title}` : 'Latest AI For Humans episode')}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <a
      ref={boxRef}
      className="aifh-video video-facade"
      href={`https://www.youtube.com/watch?v=${videoId}`}
      aria-label={title ? `${label}: ${title}` : label}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        setPlaying(true);
      }}
    >
      <img
        key={thumb}
        ref={thumbRef}
        crossOrigin="anonymous"
        src={thumb}
        alt=""
        loading="lazy"
        onError={({ currentTarget }) => {
          if (!currentTarget.crossOrigin) return;
          // A host that blocks canvas access can still serve a normal image.
          currentTarget.removeAttribute('crossorigin');
          currentTarget.src = thumb;
        }}
      />
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="facade-play">
        <span className="facade-icon" aria-hidden="true" />
        <span>{label}</span>
      </span>
    </a>
  );
}
