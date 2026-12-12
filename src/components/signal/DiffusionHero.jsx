import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { atkinson, hash, loadImage, sampleLuma, shape } from './dither';

// Pre-cut with macOS Vision and pre-graded with a wide unsharp mask (local
// contrast), which is what makes the eyes survive 1-bit at ~190 cells wide.
const PORTRAIT = '/gavin-portrait-dither.webp';
const PORTRAIT_RATIO = 490 / 443; // h / w of the cropped cutout
const STEPS = 48;
const SAMPLE_MS = 2600;
const WHITE = 0xffffffff;
// Must match the hero's small-screen media query in signal.css: on a phone
// held upright the portrait stacks above the type; anywhere wider (or a phone
// on its side) it sits on the right.
const STACKED_QUERY = '(max-width: 899px) and (orientation: portrait)';

// The hero is a tiny diffusion sampler. It opens on pure static and walks
// 48 steps, coarse to fine, down to a 1-bit portrait. The cursor paints
// entropy back in; scrolling away dissolves the whole thing back to noise.
export default function DiffusionHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const spillRef = useRef(null);
  const contentRef = useRef(null);
  const statementRef = useRef(null);
  const captionRef = useRef(null);
  const rangeRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const content = contentRef.current;
    const statement = statementRef.current;
    const caption = captionRef.current;
    const range = rangeRef.current;
    const hint = hintRef.current;
    let manualStep = null; // set once someone grabs the scrubber
    if (!section || !canvas || !content || !statement) return undefined;

    const ctx = canvas.getContext('2d');
    const spill = spillRef.current?.getContext('2d');
    if (!ctx) return undefined;
    const nav = document.querySelector('.nav-container');
    const sampler = range?.closest('.sampler');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

    let grid = null;
    let visible = false;
    let needsBuild = true;
    let portrait = null;
    let start = 0;
    let raf = 0;
    let scrollNoise = 0;
    let lastPoint = null;
    let frame = 0;

    const setCaption = (text) => {
      if (caption && caption.textContent !== text) caption.textContent = text;
    };

    function build() {
      const W = section.clientWidth;
      const H = section.clientHeight;
      // Restrict every frame, including the opening static and pointer
      // trails, to the room left by the actual nav and text after wrapping.
      const stacked = window.matchMedia(STACKED_QUERY).matches;
      const top = (nav?.offsetHeight || 68) + 6;
      const bottom = stacked ? content.offsetTop + statement.offsetTop - 8 : H;
      const text = Array.from(content.children, (el) => ({
        right: content.offsetLeft + el.offsetLeft + Math.max(el.offsetWidth, el.scrollWidth),
        top: content.offsetTop + el.offsetTop,
        bottom: content.offsetTop + el.offsetTop + el.offsetHeight,
      }));
      const left = stacked ? 0 : 16 + Math.max(...text.map((box) => box.right));
      const width = Math.max(1, W - left);
      const height = Math.max(1, bottom - top);
      const cell = Math.max(3, Math.round(W / 330));
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      // The portrait consists of small square cells. Let CSS scale the grid
      // directly instead of copying it into a full-screen Retina buffer.
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.left = `${left}px`;
      canvas.style.top = `${top}px`;
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;

      // A separate strip keeps the portrait's grid and random sequence intact.
      const extra = stacked ? 0 : Math.min(24, Math.floor(left / cell));
      if (spill) {
        const strip = spill.canvas;
        strip.width = extra;
        // On short landscape screens the slider can extend into the strip.
        strip.height = sampler && sampler.offsetLeft < left + 12
          ? Math.max(0, Math.floor((sampler.offsetTop - top - 12) / cell))
          : rows;
        strip.style.left = `${left - extra * cell}px`;
        strip.style.top = canvas.style.top;
        strip.style.width = `${extra * cell}px`;
        strip.style.height = `${strip.height * cell}px`;
        spill.fillStyle = '#fff';
      }

      const image = ctx.createImageData(cols, rows);
      const target = new Uint8Array(cols * rows);

      if (portrait) {
        const inset = stacked ? 0 : W * 0.03;
        const maxHeight = stacked ? height : Math.min(height, H * 0.9);
        const maxWidth = stacked ? W * 1.05 : Math.max(1, width - inset);
        const bw = Math.min(maxWidth, maxHeight / PORTRAIT_RATIO);
        const bh = bw * PORTRAIT_RATIO;
        const bx = stacked ? (width - bw) / 2 : width - bw - inset;
        const by = height - bh;
        const pc = Math.max(1, Math.round(bw / cell));
        const pr = Math.max(1, Math.round(bh / cell));
        const ox = Math.round(bx / cell);
        const oy = Math.round(by / cell);
        const luma = sampleLuma(portrait, pc, pr, { focusY: 0.3, floor: 0.1 });
        const toned = shape(luma, pc, pr, { contrast: 1.0, gamma: 1.2, lift: 0, fadeBottom: 0.16 });
        const bits = atkinson(toned, pc, pr);
        for (let y = 0; y < pr; y += 1) {
          const ty = oy + y;
          if (ty < 0 || ty >= rows) continue;
          for (let x = 0; x < pc; x += 1) {
            const tx = ox + x;
            if (tx < 0 || tx >= cols) continue;
            target[ty * cols + tx] = bits[y * pc + x];
          }
        }
      }

      grid = {
        text,
        left,
        top,
        cols,
        rows,
        cell,
        target,
        local: new Float32Array(cols * rows),
        localActive: false,
        image,
        u32: new Uint32Array(image.data.buffer),
      };
    }

    function drawSpill(block, noise, seed) {
      if (!spill || !spill.canvas.width) return;
      const { width, height } = spill.canvas;
      const { text, left, top, cell } = grid;
      spill.clearRect(0, 0, width, height);

      // Use the same whole squares as the current step. Bias them toward
      // the edge, and skip any that would get close to a letter or button.
      const bands = Math.floor(height / block);
      const count = Math.min(12, Math.ceil(bands * Math.min(0.2, noise)));
      for (let n = 0; n < count; n += 1) {
        const y = Math.floor((n + hash(n, seed + 23)) * bands / count) * block;
        const back = 1 + Math.floor(hash(y, seed + 571) ** 2 * Math.floor(width / block));
        const px = left - back * block * cell;
        const py = top + y * cell;
        if (text.some((box) =>
          px < box.right + 12 && py < box.bottom + 12 && py + block * cell > box.top - 12
        )) continue;
        spill.fillRect(width - back * block, y, block, block);
      }
    }

    function render(globalNoise, seed) {
      // A sampler step spans several refreshes, especially on 120 Hz screens.
      const changed = grid.seed !== seed || grid.noise !== globalNoise;
      if (!grid.localActive && !changed) return;
      grid.seed = seed;
      grid.noise = globalNoise;
      const { cols, rows, target, local, u32 } = grid;
      const block = globalNoise > 0 ? Math.max(1, Math.round(1 + globalNoise ** 1.5 * 9)) : 1;
      if (changed) drawSpill(block, globalNoise, seed);
      let anyLocal = false;
      for (let y = 0; y < rows; y += 1) {
        const by = y - (y % block);
        for (let x = 0; x < cols; x += 1) {
          const i = y * cols + x;
          const bi = by * cols + (x - (x % block));
          let bit;
          if (globalNoise > 0 && hash(bi, seed) < globalNoise) {
            bit = hash(bi, seed + 7919) < 0.5;
          } else {
            bit = target[bi] === 1;
          }
          const l = local[i];
          if (l > 0.02) {
            anyLocal = true;
            // chunky 2x2 grains, reshuffled every few frames, healing slowly
            const gi = (y - (y % 2)) * cols + (x - (x % 2));
            const tick = frame >> 2;
            if (hash(gi, tick * 31 + 3) < l) bit = hash(gi, tick * 17 + 11) < 0.5;
            local[i] = l * 0.955;
          } else if (l !== 0) {
            local[i] = 0;
          }
          u32[i] = bit ? WHITE : 0;
        }
      }
      grid.localActive = anyLocal;
      ctx.putImageData(grid.image, 0, 0);
    }

    function tick(now) {
      raf = 0;
      if (!visible) return;
      if (needsBuild) {
        build();
        needsBuild = false;
      }
      frame += 1;
      const elapsed = now - start;
      const progress = still ? 1 : Math.min(1, Math.max(0, (elapsed - 200) / SAMPLE_MS));
      const autoStep = Math.floor(STEPS * progress ** 0.85);
      const autoSampling = manualStep === null && autoStep < STEPS;
      const step = manualStep ?? autoStep;
      const sampling = step < STEPS;
      const sampleNoise = sampling ? (1 - step / STEPS) ** 1.3 : 0;
      const noise = Math.max(sampleNoise, scrollNoise);
      const seed = sampling && sampleNoise >= scrollNoise ? step + 1 : 1000 + Math.round(scrollNoise * 40);
      render(noise, seed);
      setCaption(`Step ${step} of ${STEPS}`);
      if (range && manualStep === null) range.value = String(step);
      if (autoSampling || grid.localActive) raf = requestAnimationFrame(tick);
    }

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    function stir(clientX, clientY, strength = 0.95) {
      if (!grid || !visible || still) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      if (px < 0 || px > rect.width || py < 0 || py > rect.height) {
        lastPoint = null;
        return;
      }
      const radius = Math.max(56, rect.width * 0.06);
      const from = lastPoint || { x: px, y: py };
      const dist = Math.hypot(px - from.x, py - from.y);
      const stepsAlong = Math.max(1, Math.ceil(dist / (radius / 2)));
      const { cols, rows, cell, local } = grid;
      const rc = radius / cell;
      for (let s = 1; s <= stepsAlong; s += 1) {
        const cx = (from.x + ((px - from.x) * s) / stepsAlong) / cell;
        const cy = (from.y + ((py - from.y) * s) / stepsAlong) / cell;
        const x0 = Math.max(0, Math.floor(cx - rc));
        const x1 = Math.min(cols - 1, Math.ceil(cx + rc));
        const y0 = Math.max(0, Math.floor(cy - rc));
        const y1 = Math.min(rows - 1, Math.ceil(cy + rc));
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            const d = Math.hypot(x - cx, y - cy) / rc;
            if (d >= 1) continue;
            const f = (1 - d * d) * strength;
            const i = y * cols + x;
            if (local[i] < f) local[i] = f;
          }
        }
      }
      lastPoint = { x: px, y: py };
      grid.localActive = true;
      kick();
    }

    const onMove = (e) => stir(e.clientX, e.clientY);
    const onLeave = () => {
      lastPoint = null;
    };
    const onDown = (e) => {
      lastPoint = null;
      stir(e.clientX, e.clientY, 1);
    };

    const onScrub = () => {
      manualStep = Number(range.value);
      kick();
    };

    const onScroll = () => {
      if (!visible) return;
      const h = section.clientHeight || 1;
      const t = Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
      const next = still ? 0 : Math.round(t ** 1.4 * 40) / 40;
      if (next !== scrollNoise) {
        scrollNoise = next;
        kick();
      }
    };

    const rebuild = () => {
      needsBuild = true;
      kick();
    };
    const ro = new ResizeObserver(rebuild);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        onScroll();
        kick();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
        lastPoint = null;
      }
    });

    let cancelled = false;
    start = performance.now();
    loadImage(PORTRAIT)
      .then((img) => {
        if (cancelled) return;
        portrait = img;
        rebuild();
      })
      .catch(() => {});

    io.observe(section);
    ro.observe(section);
    if (nav) ro.observe(nav);
    if (sampler) ro.observe(sampler);
    // Font loading can change the text width without resizing the hero.
    for (const child of content.children) ro.observe(child);
    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
    section.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    range?.addEventListener('input', onScrub);
    if (hint) {
      hint.textContent = still
        ? 'Drag back to see the static it started as.'
        : `Drag back to see the static. ${coarsePointer ? 'Drag across' : 'Move your cursor through'} the portrait to add noise.`;
    }

    return () => {
      range?.removeEventListener('input', onScrub);
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section className="hero" ref={sectionRef}>
      <canvas
        ref={canvasRef}
        className="hero-canvas"
        role="img"
        aria-label="Portrait of Gavin Purcell, drawn in dithered pixels that resolve out of static"
      />
      <canvas ref={spillRef} className="hero-canvas" aria-hidden="true" />
      <div className="hero-content" ref={contentRef}>
        <h1 className="hero-name">
          <span>Gavin</span> <span>Purcell</span>
        </h1>
        <p className="hero-statement" ref={statementRef}>
          I’m an Emmy-winning showrunner and creative technologist. I make shows with AI
          and help other media teams make theirs.
        </p>
        <div className="hero-actions">
          <a href="#consulting" className="btn btn-invert">Work with me</a>
          <Link to="/work" className="btn btn-ghost">See the work</Link>
        </div>
      </div>
      <div data-md-skip="" className="sampler">
        <label htmlFor="sampler-step" className="sampler-label">
          <span>Denoising</span>
          <span ref={captionRef}>Step 0 of {STEPS}</span>
        </label>
        <input
          ref={rangeRef}
          id="sampler-step"
          className="sampler-range"
          type="range"
          min="0"
          max={STEPS}
          step="1"
          defaultValue="0"
        />
        <p className="sampler-hint" ref={hintRef}>Drag back to see the static it started as.</p>
      </div>
    </section>
  );
}
