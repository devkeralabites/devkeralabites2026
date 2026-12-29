import crypto from "node:crypto";

export type CloudinaryUploadResult = {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
};

function getCloudinaryConfig() {
  const cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  const folder = process.env.CLOUDINARY_FOLDER?.trim() || "kerala-bites";
  return { cloudName, apiKey, apiSecret, folder };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

function signCloudinaryParams(
  params: Record<string, string>,
  apiSecret: string,
): string {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

/**
 * Uploads an image (Buffer or data URI) to Cloudinary using signed REST API v1_1.
 */
export async function uploadImageToCloudinary(input: {
  fileBuffer: Buffer;
  mimeType: string;
  publicId?: string;
  folder?: string;
}): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret, folder: defaultFolder } =
    getCloudinaryConfig();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  if (apiSecret === apiKey) {
    throw new Error(
      "Invalid CLOUDINARY_API_SECRET in .env.local: it matches CLOUDINARY_API_KEY. Paste your actual API Secret from Cloudinary Dashboard → Settings → API Keys and restart the dev server.",
    );
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = input.folder?.trim() || defaultFolder;

  const signParams: Record<string, string> = {
    folder,
    overwrite: "true",
    timestamp,
  };
  if (input.publicId?.trim()) {
    signParams.public_id = input.publicId.trim();
  }

  const signature = signCloudinaryParams(signParams, apiSecret);
  const dataUri = `data:${input.mimeType};base64,${input.fileBuffer.toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("overwrite", "true");
  form.append("signature", signature);
  if (signParams.public_id) {
    form.append("public_id", signParams.public_id);
  }

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );

  const data = (await res.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    format?: string;
    error?: { message?: string };
  };

  if (!res.ok || !data.secure_url || !data.public_id) {
    throw new Error(
      data.error?.message || `Cloudinary upload failed (${res.status})`,
    );
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    width: data.width ?? 0,
    height: data.height ?? 0,
    format: data.format ?? "webp",
  };
}

/**
 * Extracts the Cloudinary public_id from a res.cloudinary.com delivery URL.
 * Returns null for non-Cloudinary or local asset URLs.
 */
export function extractCloudinaryPublicId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.startsWith("http")) return null;
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname.endsWith("cloudinary.com")) return null;
    const marker = "/image/upload/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;

    const rest = parsed.pathname.slice(idx + marker.length);
    const segments = rest.split("/").filter(Boolean);
    if (segments.length === 0) return null;

    // Skip optional transformation segments and optional version segment (v123456...)
    let startIdx = 0;
    for (let i = 0; i < segments.length; i++) {
      if (/^v\d+$/.test(segments[i])) {
        startIdx = i + 1;
        break;
      }
      // Transformation segments typically contain commas or underscores like c_fill,w_400
      if (i === 0 && segments[i].includes(",") && segments.length > 1) {
        startIdx = 1;
      }
    }

    const publicSegments = segments.slice(startIdx);
    if (publicSegments.length === 0) return null;
    const joined = decodeURIComponent(publicSegments.join("/"));
    return joined.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

/**
 * Deletes a single image from Cloudinary by delivery URL or public_id.
 * Silently returns false for local paths or when Cloudinary is unconfigured.
 */
export async function deleteImageFromCloudinary(
  urlOrPublicId: string,
): Promise<boolean> {
  const trimmed = urlOrPublicId.trim();
  if (!trimmed) return false;

  const publicId = trimmed.startsWith("http")
    ? extractCloudinaryPublicId(trimmed)
    : trimmed;
  if (!publicId || !isCloudinaryConfigured()) return false;

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinaryParams({ public_id: publicId, timestamp }, apiSecret);

  const form = new FormData();
  form.append("public_id", publicId);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("signature", signature);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
      {
        method: "POST",
        body: form,
      },
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { result?: string };
    return data.result === "ok" || data.result === "not found";
  } catch {
    return false;
  }
}

/**
 * Deletes multiple image URLs from Cloudinary in parallel, ignoring duplicates and failures.
 */
export async function deleteImagesFromCloudinary(
  urls: Array<string | null | undefined>,
): Promise<void> {
  const unique = Array.from(
    new Set(urls.map((u) => u?.trim()).filter((u): u is string => Boolean(u))),
  );
  if (unique.length === 0) return;
  await Promise.allSettled(unique.map((u) => deleteImageFromCloudinary(u)));
}

