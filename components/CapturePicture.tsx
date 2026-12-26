'use client';

import { useEffect, useRef, useState } from 'react';
import { CARD, drawCapture, type Capture } from '@/lib/captures';
import type { Pictures } from '@/lib/pictures';
import { usePictures } from '@/lib/usePictures';

/** One of the made-up captures: a card, unless `ratio` asks for another shape. */
export function CapturePicture({
  capture,
  width = 300,
  ratio = CARD,
}: {
  capture: Capture;
  /** In pixels of the canvas. */
  width?: number;
  ratio?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pictures, setPictures] = useState<Pictures>();
  usePictures(setPictures);

  useEffect(() => {
    if (pictures) drawCapture(canvas.current!, capture, pictures, width, ratio);
  }, [pictures, capture, width, ratio]);

  return <canvas ref={canvas} />;
}
