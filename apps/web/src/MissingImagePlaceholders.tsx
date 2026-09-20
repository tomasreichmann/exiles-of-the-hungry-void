import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

// MDXEditor substitutes its cached error SVG instead of rendering a broken img.
export const isMissingImage = (image: HTMLImageElement): boolean =>
  (image.complete && image.naturalWidth === 0) ||
  (image.src.startsWith("data:image/svg+xml") && image.src.includes("imgLoadError"));

type MissingImage = { host: HTMLElement; alt: string };

const PromptPlaceholder = ({ alt }: { alt: string }) => {
  const [status, setStatus] = useState("");
  useEffect(() => setStatus(""), [alt]);
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(alt);
      setStatus("Copied");
    } catch {
      setStatus("Could not copy. Select the prompt text and copy it manually.");
    }
  };
  return <div className="missing-image-placeholder" contentEditable={false} onClick={(event) => event.stopPropagation()}>
    <div className="missing-image-heading"><strong>Image placeholder</strong><button type="button" onClick={() => void copy()} disabled={!alt} aria-label="Copy image prompt">Copy prompt</button></div>
    <p className="missing-image-prompt">{alt || "No image prompt provided. Add alt text in image settings or Source."}</p>
    <span className="missing-image-copy-status" role="status">{status}</span>
  </div>;
};

export const MissingImagePlaceholders = ({ container }: { container: RefObject<HTMLDivElement> }) => {
  const [images, setImages] = useState<MissingImage[]>([]);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const discover = (): void => {
      const next = Array.from(root.querySelectorAll<HTMLElement>('[data-editor-block-type="image"]')).flatMap((host) => {
        const image = host.querySelector("img");
        return image && isMissingImage(image) ? [{ host, alt: image.alt }] : [];
      });
      setImages((current) => current.length === next.length && current.every((image, index) => image.host === next[index].host && image.alt === next[index].alt) ? current : next);
    };
    discover();
    const observer = new MutationObserver(discover);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "alt"] });
    root.addEventListener("load", discover, true);
    root.addEventListener("error", discover, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("load", discover, true);
      root.removeEventListener("error", discover, true);
    };
  }, [container]);
  return <>{images.map(({ host, alt }, index) => createPortal(<PromptPlaceholder alt={alt} />, host, String(index)))}</>;
};
