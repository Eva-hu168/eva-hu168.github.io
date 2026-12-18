import { toast } from "./ui.js";

export const SITE_URL = "https://eva-hu168.github.io/";

function shareHref(via, text, url) {
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(url);
  switch (via) {
    case "x": return `https://twitter.com/intent/tweet?text=${t}&url=${u}`;
    case "facebook": return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "whatsapp": return `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
    case "email": return `mailto:?subject=${encodeURIComponent("Fiber, but make it sour")}&body=${encodeURIComponent(`${text}\n${url}`)}`;
  }
}

/** Points every share link inside `box` at the box's current `data-share-text`. */
export function refreshShare(box) {
  const text = box.dataset.shareText;
  for (const link of box.querySelectorAll("a[data-share-via]")) {
    link.href = shareHref(link.dataset.shareVia, text, SITE_URL);
  }
}

/** Wires every `[data-share]` box under `root`: link targets, native share sheet, copy link. */
export function wireShare(root = document) {
  for (const box of root.querySelectorAll("[data-share]")) {
    refreshShare(box);
    const native = box.querySelector('[data-share-via="native"]');
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener("click", () => {
        navigator.share({ title: "Herfect Fiber Sour Gummies", text: box.dataset.shareText, url: SITE_URL }).catch(() => {});
      });
    }
    box.querySelector('[data-share-via="copy"]')?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(`${box.dataset.shareText} ${SITE_URL}`);
        toast("Link copied. Go spread the sour 🍋");
      } catch {
        toast(`Copy this link: ${SITE_URL}`);
      }
    });
  }
}
