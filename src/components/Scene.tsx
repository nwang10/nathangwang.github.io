import { useEffect, useRef } from 'react';
import type { World } from '../scene/types';

interface SceneProps {
  onReady: (world: World | null) => void;
  onAbduct: (total: number) => void;
}

/** The farm behind the page. Decorative: everything it says is also in the text. */
export const Scene: React.FC<SceneProps> = ({ onReady, onAbduct }) => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let world: World | undefined;
    let cancelled = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('../scene/world')
      .then(({ createWorld }) => {
        if (cancelled || !canvas.current) return;
        world = createWorld(canvas.current, { reducedMotion, onAbduct });
        onReady(world);
      })
      // Without WebGL the painted sky and the plain heading stay up.
      .catch((error) => console.warn('3D scene unavailable:', error));

    return () => {
      cancelled = true;
      world?.dispose();
      onReady(null);
    };
  }, [onReady, onAbduct]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
};
