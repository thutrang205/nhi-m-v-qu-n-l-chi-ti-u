import { useEffect, useState } from "react";

const cutoutCache = new Map<string, string>();

/**
 * Converts a studio-backdrop JPEG (like Dad portrait or Treasure Chest) into a clean
 * transparent cutout data URL via perimeter BFS flood-fill + soft edge feathering,
 * allowing characters and props to stand directly inside 3D scenes without a white card box.
 */
export function useTransparentCutout(src: string, tolerance = 54): string {
  const [cutoutUrl, setCutoutUrl] = useState<string>(() => cutoutCache.get(src) || src);

  useEffect(() => {
    const cached = cutoutCache.get(src);
    if (cached) {
      setCutoutUrl(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      if (cancelled) return;
      try {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Sample average backdrop color from top corners
        const idxTL = 0;
        const idxTR = (w - 1) * 4;
        const bgR = Math.round((data[idxTL] + data[idxTR]) / 2);
        const bgG = Math.round((data[idxTL + 1] + data[idxTR + 1]) / 2);
        const bgB = Math.round((data[idxTL + 2] + data[idxTR + 2]) / 2);

        const visited = new Uint8Array(w * h);
        const isBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const colorDist = (p: number) => {
          const i = p * 4;
          const dr = data[i] - bgR;
          const dg = data[i + 1] - bgG;
          const db = data[i + 2] - bgB;
          return Math.sqrt(dr * dr + dg * dg + db * db);
        };

        // Seed BFS along top, left, and right perimeter edges (bottom often touches subject)
        const trySeed = (x: number, y: number) => {
          const p = y * w + x;
          if (!visited[p] && colorDist(p) <= tolerance) {
            visited[p] = 1;
            isBg[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < w; x++) {
          trySeed(x, 0);
          trySeed(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          trySeed(0, y);
          trySeed(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const x = p % w;
          const y = (p - x) / w;

          if (x > 0) trySeed(x - 1, y);
          if (x < w - 1) trySeed(x + 1, y);
          if (y > 0) trySeed(x, y - 1);
          if (y < h - 1) trySeed(x, y + 1);
        }

        // Apply transparency and 1px soft feathering at boundary
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = y * w + x;
            const i = p * 4;
            if (isBg[p]) {
              data[i + 3] = 0;
            } else {
              // Feather immediate boundary pixel if adjacent to removed background
              const nearBg =
                (x > 0 && isBg[p - 1]) ||
                (x < w - 1 && isBg[p + 1]) ||
                (y > 0 && isBg[p - w]) ||
                (y < h - 1 && isBg[p + w]);
              if (nearBg) {
                const d = colorDist(p);
                if (d < tolerance + 28) {
                  data[i + 3] = Math.min(255, Math.max(85, Math.round(((d - tolerance) / 28) * 180 + 75)));
                }
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const result = canvas.toDataURL("image/png");
        cutoutCache.set(src, result);
        if (!cancelled) {
          setCutoutUrl(result);
        }
      } catch {
        // Fallback gracefully to original image
      }
    };

    return () => {
      cancelled = true;
    };
  }, [src, tolerance]);

  return cutoutUrl;
}
