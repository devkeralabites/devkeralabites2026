const ONE_MB_BYTES = 1024 * 1024;
const MAX_INITIAL_DIMENSION = 1920;

type LoadedImage = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
};

async function loadImageForCanvas(file: File): Promise<LoadedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image"));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(filename: string, ext: string): string {
  const dot = filename.lastIndexOf(".");
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  return `${base}.${ext}`;
}

/**
 * Compresses an image File in the browser if it exceeds 1 MB (1,048,576 bytes).
 * Returns the original file unchanged if it is already <= 1 MB or not a compressible raster image.
 */
export async function compressImageIfNeeded(
  file: File,
  maxBytes = ONE_MB_BYTES,
): Promise<File> {
  if (file.size <= maxBytes) {
    return file;
  }

  if (
    !file.type.startsWith("image/") ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return file;
  }

  const loaded = await loadImageForCanvas(file);
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return file;
    }

    const largestSide = Math.max(loaded.width, loaded.height);
    let scale =
      largestSide > MAX_INITIAL_DIMENSION
        ? MAX_INITIAL_DIMENSION / largestSide
        : 1;

    let bestBlob: Blob | null = null;
    const qualitySteps = [0.85, 0.72, 0.6, 0.48, 0.35];

    for (let round = 0; round < 4; round++) {
      const targetWidth = Math.max(1, Math.round(loaded.width * scale));
      const targetHeight = Math.max(1, Math.round(loaded.height * scale));
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      loaded.draw(ctx, targetWidth, targetHeight);

      for (const quality of qualitySteps) {
        let blob = await canvasToBlob(canvas, "image/webp", quality);
        if (!blob || blob.type !== "image/webp") {
          blob = await canvasToBlob(canvas, "image/jpeg", quality);
        }
        if (!blob) continue;

        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob;
        }
        if (blob.size <= maxBytes) {
          const ext = blob.type === "image/webp" ? "webp" : "jpg";
          return new File([blob], replaceExtension(file.name, ext), {
            type: blob.type,
            lastModified: file.lastModified,
          });
        }
      }

      scale *= 0.75;
    }

    if (bestBlob && bestBlob.size < file.size) {
      const ext = bestBlob.type === "image/webp" ? "webp" : "jpg";
      return new File([bestBlob], replaceExtension(file.name, ext), {
        type: bestBlob.type,
        lastModified: file.lastModified,
      });
    }

    return file;
  } finally {
    loaded.cleanup();
  }
}
