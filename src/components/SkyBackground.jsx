import { useEffect, useRef } from "react";
import { mountSky } from "../sky/index.ts";

/**
 * The ASCII sky.
 *
 * A painted blue sky rendered as ASCII characters on a canvas. The engine
 * draws a still frame for reduced motion, pauses itself when the page is
 * hidden or the canvas scrolls out of view, and only runs while the Sky
 * theme is active.
 */
export default function SkyBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const mounted = mountSky(canvas, {
      theme: "light",
      assets: "/ascii-sky/",
      interactive: false
    });

    mounted.ready.catch(() => undefined);

    return () => mounted.stop();
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}
