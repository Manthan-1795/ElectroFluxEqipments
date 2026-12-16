const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "pdf",
  "doc",
  "docx",
]);

/**
 * Uploads an image or document directly from the browser to Cloudinary using
 * a restricted unsigned upload preset. Never put the Cloudinary API secret in Vite.
 */
export async function uploadToCloudinary(file, folder = "electroflux/uploads") {
  if (!file) return null;
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      "Cloudinary uploads are not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in frontend/.env.",
    );
  }
  const extension = file.name?.split(".").pop()?.toLowerCase();
  if (
    !ALLOWED_MIME_TYPES.has(file.type) &&
    !ALLOWED_EXTENSIONS.has(extension)
  ) {
    throw new Error("Allowed files: JPEG, PNG, WebP, PDF, DOC, or DOCX.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("The selected file is larger than 10 MB.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Cloudinary returned an invalid response.");
  }

  if (!response.ok || !data.secure_url) {
    const message = data?.error?.message || "Cloudinary upload failed";
    if (/preset|preset.*not found/i.test(message)) {
      throw new Error(
        `Cloudinary upload preset "${UPLOAD_PRESET}" was not found. Create an unsigned preset with this exact name in Cloudinary.`,
      );
    }
    throw new Error(message);
  }
  return data.secure_url;
}

export function getCloudinaryImageUrl(url, width = 1200) {
  if (!url || typeof url !== "string") return "";
  const marker = "/image/upload/";
  if (!url.includes(marker)) return url;
  return url.replace(marker, `${marker}f_auto,q_auto,w_${width}/`);
}
