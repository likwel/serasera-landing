/**
 * Export d’une publication en image (PNG) : la carte-affiche telle qu’affichée, rendue à 1080 px
 * de large (format des réseaux sociaux), ou l’image téléversée par l’auteur.
 * Les éléments marqués `data-export-exclude` (boutons de réponse, menus) sont retirés de l’image.
 */

const EXPORT_WIDTH = 1080;

export function imageFileName(title: string) {
  const slug = title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return `serasera-${slug || "publication"}.png`;
}

/** Rend un nœud du DOM en PNG. Les animations d’entrée sont neutralisées le temps de la capture. */
export async function nodeToPng(node: HTMLElement, width = EXPORT_WIDTH): Promise<Blob> {
  // Bibliothèque de capture chargée à la demande (hors du paquet principal).
  const [{ domToBlob }] = await Promise.all([import("modern-screenshot"), document.fonts?.ready]);
  const card = node.closest<HTMLElement>(".poster-card") ?? (node.classList.contains("poster-card") ? node : null);
  const phase = card?.dataset.phase;
  if (card && phase === "armed") card.dataset.phase = "static";
  try {
    const box = node.getBoundingClientRect();
    const blob = await domToBlob(node, {
      scale: Math.max(1, width / Math.max(1, box.width)),
      type: "image/png",
      backgroundColor: getComputedStyle(node).backgroundColor || "#ffffff",
      filter: element => !(element instanceof HTMLElement && element.dataset.exportExclude !== undefined),
    });
    if (!blob) throw new Error("Image vide");
    return blob;
  } finally {
    if (card && phase === "armed") card.dataset.phase = phase;
  }
}

/** Récupère une image publiée (même origine ou CORS autorisé) ; convertie en PNG si besoin. */
export async function urlToImageBlob(url: string): Promise<Blob> {
  const response = await fetch(url, { mode: "cors", credentials: "same-origin" });
  if (!response.ok) throw new Error(`Image indisponible (${response.status})`);
  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) throw new Error("Ce fichier n’est pas une image");
  return blob;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export type ImageShareResult = "shared" | "cancelled" | "copied" | "downloaded";

/**
 * Partage l’image via le partage natif de l’appareil (mobile, Safari, Edge…). Sans partage de
 * fichiers, l’image est copiée dans le presse-papiers, sinon téléchargée.
 */
export async function shareImageBlob(blob: Blob, { fileName, title, text }: { fileName: string; title: string; text: string }): Promise<ImageShareResult> {
  const extension = blob.type === "image/jpeg" ? ".jpg" : blob.type === "image/webp" ? ".webp" : ".png";
  const file = new File([blob], fileName.replace(/\.png$/, extension), { type: blob.type || "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // Activation expirée ou refus : on bascule sur la copie / le téléchargement.
    }
  }
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      const png = blob.type === "image/png" ? blob : await toPng(blob);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      return "copied";
    } catch { /* presse-papiers indisponible : téléchargement */ }
  }
  downloadBlob(blob, file.name);
  return "downloaded";
}

/** Convertit une image (JPEG, WebP) en PNG : seul format d’image accepté par le presse-papiers. */
async function toPng(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error("Conversion impossible")), "image/png"));
}
