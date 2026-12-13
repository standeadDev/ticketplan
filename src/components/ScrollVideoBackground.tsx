import { useEffect, useRef } from 'react';

const FRAME_COUNT = 155;

interface ScrollVideoBackgroundProps {
  activeSection: number;
  totalSections: number;
}

function getFramePath(index: number): string {
  const num = String(index + 1).padStart(4, '0');
  return `/frames/frame_${num}.webp`;
}

export function ScrollVideoBackground({
  activeSection,
  totalSections,
}: ScrollVideoBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>(new Array(FRAME_COUNT));
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);

  useEffect(() => {
    const maxSection = Math.max(1, totalSections - 1);
    const progress = Math.min(1, Math.max(0, activeSection / maxSection));
    targetFrameRef.current = progress * (FRAME_COUNT - 1);
  }, [activeSection, totalSections]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const drawFrame = (index: number) => {
      const img = framesRef.current[index];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      if (index === lastDrawnFrameRef.current) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);
      lastDrawnFrameRef.current = index;
    };

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      lastDrawnFrameRef.current = -1;
      drawFrame(Math.round(currentFrameRef.current));
    };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFramePath(i);
      img.onload = () => {
        if (i === 0 && lastDrawnFrameRef.current === -1) {
          drawFrame(0);
        }
      };
      framesRef.current[i] = img;
    }

    let rafId = 0;
    const tick = () => {
      currentFrameRef.current += (targetFrameRef.current - currentFrameRef.current) * 0.14;
      if (Math.abs(targetFrameRef.current - currentFrameRef.current) < 0.01) {
        currentFrameRef.current = targetFrameRef.current;
      }
      drawFrame(Math.round(currentFrameRef.current));
      rafId = requestAnimationFrame(tick);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-0"
    />
  );
}
