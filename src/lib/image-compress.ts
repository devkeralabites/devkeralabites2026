const TWO_MB = 2 * 1024 * 1024;
const MAX_DIMENSION = 1800;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image."));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Compresses an image file client-side only when it is 2 MB or larger.
 * Preserves aspect ratio (capping max dimension at 1800px) and encodes to WebP
 * (falling back to JPEG) until under 2 MB.
 */
export async function compressProductImageIfNeeded(
  file: File,
): Promise<{ file: File; compressed: boolean }> {
  if (
    file.size < TWO_MB ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return { file, compressed: false };
  }

  try {
    const img = await loadImageElement(file);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      return { file, compressed: false };
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, compressed: false };
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputType =
      file.type === "image/png" || file.type === "image/webp"
        ? "image/webp"
        : "image/jpeg";
    const qualities = [0.85, 0.78, 0.7, 0.62, 0.54];
    let bestBlob: Blob | null = null;

    for (const q of qualities) {
      const blob = await canvasToBlob(canvas, outputType, q);
      if (!blob) continue;
      bestBlob = blob;
      if (blob.size < TWO_MB) break;
    }

    if (!bestBlob || bestBlob.size >= file.size) {
      return { file, compressed: false };
    }

    const ext = bestBlob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "product";
    const compressedFile = new File([bestBlob], `${baseName}.${ext}`, {
      type: bestBlob.type,
      lastModified: Date.now(),
    });
    return { file: compressedFile, compressed: true };
  } catch {
    return { file, compressed: false };
  }
}

