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
 * Extracts the Cloudinary public_id from a delivery URL belonging to the configured cloud.
 * Returns null if the URL is not a Cloudinary upload URL for this cloud.
 */
export function extractCloudinaryPublicId(imageUrl: string): string | null {
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.hostname !== "res.cloudinary.com") return null;

  const { cloudName } = getCloudinaryConfig();
  const segments = parsed.pathname.split("/").filter(Boolean);
  // Expected shape: /<cloudName>/image/upload/[transformations/][v<version>/]<publicId>.<ext>
  if (segments.length < 4) return null;
  if (cloudName && segments[0] !== cloudName) return null;
  if (segments[1] !== "image" || segments[2] !== "upload") return null;

  let rest = segments.slice(3);
  const versionIndex = rest.findIndex((seg) => /^v\d+$/.test(seg));
  if (versionIndex >= 0) {
    rest = rest.slice(versionIndex + 1);
  } else {
    // Strip leading transformation segments (e.g., "w_800,q_auto") if no version segment exists
    while (rest.length > 1 && (rest[0].includes(",") || /^[a-z]{1,2}_[^/]+$/.test(rest[0]))) {
      rest = rest.slice(1);
    }
  }

  if (rest.length === 0) return null;

  const joined = rest.map((seg) => decodeURIComponent(seg)).join("/");
  const lastDot = joined.lastIndexOf(".");
  const lastSlash = joined.lastIndexOf("/");
  if (lastDot > lastSlash) {
    return joined.slice(0, lastDot);
  }
  return joined;
}

/**
 * Deletes an image from Cloudinary by its public_id using signed REST API v1_1.
 */
export async function deleteImageFromCloudinary(
  publicId: string,
): Promise<boolean> {
  const trimmedId = publicId.trim();
  if (!trimmedId) return false;

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret || apiSecret === apiKey) {
    return false;
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinaryParams(
    { public_id: trimmedId, timestamp },
    apiSecret,
  );

  const form = new FormData();
  form.append("public_id", trimmedId);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
    {
      method: "POST",
      body: form,
    },
  );

  const data = (await res.json()) as {
    result?: string;
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(
      data.error?.message || `Cloudinary delete failed (${res.status})`,
    );
  }

  return data.result === "ok" || data.result === "not found";
}


