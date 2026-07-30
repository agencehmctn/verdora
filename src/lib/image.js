// src/lib/image.js
// Validation + compression des images côté client.
// L'utilisateur peut choisir jusqu'à 5 Mo ; on redimensionne et on
// ré-encode (WebP, JPEG en secours) pour viser ~700 Ko avant l'envoi.

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_INPUT_BYTES = 5 * 1024 * 1024; // 5 Mo

const DEFAULTS = {
  maxDimension: 1600,        // côté le plus long, en px
  targetBytes: 700 * 1024,   // objectif après compression
  mimeType: "image/webp",
  minQuality: 0.55,
};

// Retourne un message d'erreur, ou null si le fichier est valide.
export function checkImageFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Format accepté : JPG, PNG ou WebP.";
  }
  if (file.size > MAX_INPUT_BYTES) {
    return `Image trop lourde (${(file.size / 1024 / 1024).toFixed(1)} Mo). Maximum 5 Mo.`;
  }
  return null;
}

// Décode le fichier, en gérant l'orientation EXIF quand c'est possible.
async function loadSource(file) {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        cleanup: () => bmp.close?.(),
      };
    } catch {
      // on retombe sur <img> ci-dessous
    }
  }
  const url = URL.createObjectURL(file);
  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("decode"));
    i.src = url;
  });
  return {
    source: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    cleanup: () => URL.revokeObjectURL(url),
  };
}

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

// Renvoie un nouveau File compressé. En cas d'échec, renvoie le fichier
// d'origine : on ne bloque jamais l'utilisateur à cause de la compression.
export async function compressImage(file, options = {}) {
  const opts = { ...DEFAULTS, ...options };

  let loaded;
  try {
    loaded = await loadSource(file);
  } catch {
    return file;
  }

  const { source, width, height, cleanup } = loaded;
  try {
    const scale = Math.min(1, opts.maxDimension / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, w, h);

    let mime = opts.mimeType;
    let quality = 0.85;
    let blob = await toBlob(canvas, mime, quality);

    // Si le navigateur ne sait pas encoder en WebP, il retourne du PNG.
    if (!blob || blob.type !== mime) {
      mime = "image/jpeg";
      blob = await toBlob(canvas, mime, quality);
    }

    while (blob && blob.size > opts.targetBytes && quality > opts.minQuality) {
      quality = Math.round((quality - 0.1) * 100) / 100;
      blob = await toBlob(canvas, mime, quality);
    }

    // Compression inutile (petite image déjà optimisée).
    if (!blob || blob.size >= file.size) return file;

    const ext = mime === "image/webp" ? "webp" : "jpg";
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${base}.${ext}`, { type: mime, lastModified: Date.now() });
  } catch {
    return file;
  } finally {
    cleanup?.();
  }
}