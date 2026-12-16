/**
 * Client-side AES-GCM encryption/decryption for `website_settings` values
 * stored in Cloud Firestore.
 *
 * Encrypted values are prefixed with `enc:v1:` so existing plaintext
 * documents remain readable until re-saved from the Admin panel.
 */

const ENC_PREFIX = "enc:v1:";
const SALT = new TextEncoder().encode("electro-flux-website-settings-v1");

function getPassphrase() {
  return (
    import.meta.env.VITE_SETTINGS_ENCRYPTION_KEY ||
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "electro-flux-default-settings-key"
  );
}

let cachedKeyPromise = null;

async function getAesKey() {
  if (cachedKeyPromise) return cachedKeyPromise;

  cachedKeyPromise = (async () => {
    const rawKey = new TextEncoder().encode(getPassphrase());
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      rawKey,
      { name: "PBKDF2" },
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: SALT,
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  })();

  return cachedKeyPromise;
}

function toBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encryptSettingValue(value) {
  const str = value == null ? "" : String(value);
  if (!str) return "";
  if (str.startsWith(ENC_PREFIX)) return str;

  const key = await getAesKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(str);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );
  const cipherBytes = new Uint8Array(cipherBuffer);
  const combined = new Uint8Array(iv.length + cipherBytes.length);
  combined.set(iv, 0);
  combined.set(cipherBytes, iv.length);

  return `${ENC_PREFIX}${toBase64(combined)}`;
}

export async function decryptSettingValue(value) {
  if (typeof value !== "string" || !value.startsWith(ENC_PREFIX)) {
    return value ?? "";
  }

  try {
    const key = await getAesKey();
    const combined = fromBase64(value.slice(ENC_PREFIX.length));
    const iv = combined.slice(0, 12);
    const cipherBytes = combined.slice(12);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      cipherBytes,
    );
    return new TextDecoder().decode(plainBuffer);
  } catch {
    return "";
  }
}
