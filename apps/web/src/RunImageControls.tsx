import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { isMissingImage } from "./MissingImagePlaceholders.js";

type ImageTarget = { host: HTMLElement; src: string; alt: string };

const ImageIcon = ({ kind }: { kind: "expand" | "external" | "close" }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "expand" ? <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /> : kind === "external" ? <><path d="M14 3h7v7m0-7L10 14" /><path d="M10 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6" /></> : <path d="m6 6 12 12M6 18 18 6" />}
  </svg>
);

const ImageViewer = ({ image, onClose }: { image: ImageTarget; onClose: () => void }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(<dialog ref={dialog} className="image-viewer" aria-label="Image viewer" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <img src={image.src} alt={image.alt} />
    <div className="image-viewer__controls">
      <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label="Open image in new tab" title="Open image in new tab"><ImageIcon kind="external" /></a>
      <button type="button" onClick={onClose} aria-label="Close image viewer" title="Close (Escape)"><ImageIcon kind="close" /></button>
    </div>
  </dialog>, document.body);
};

export const RunImageControls = ({ container }: { container: RefObject<HTMLDivElement> }) => {
  const [images, setImages] = useState<ImageTarget[]>([]);
  const [expanded, setExpanded] = useState<ImageTarget | null>(null);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const discover = () => {
      const next = Array.from(root.querySelectorAll<HTMLElement>('[data-editor-block-type="image"]')).flatMap((host) => {
        const image = host.querySelector<HTMLImageElement>("img");
        return image && !isMissingImage(image) ? [{ host, src: image.src, alt: image.alt }] : [];
      });
      setImages((current) => current.length === next.length && current.every((image, index) => image.host === next[index].host && image.src === next[index].src && image.alt === next[index].alt) ? current : next);
    };
    discover();
    const observer = new MutationObserver(discover);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "alt"] });
    root.addEventListener("load", discover, true);
    root.addEventListener("error", discover, true);
    return () => { observer.disconnect(); root.removeEventListener("load", discover, true); root.removeEventListener("error", discover, true); };
  }, [container]);
  return <>{images.map((image, index) => createPortal(<div className="run-image-controls" contentEditable={false} onClick={(event) => event.stopPropagation()}>
    <button type="button" onClick={() => setExpanded(image)} aria-label="View image full screen" title="View image full screen"><ImageIcon kind="expand" /></button>
    <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label="Open image in new tab" title="Open image in new tab"><ImageIcon kind="external" /></a>
  </div>, image.host, String(index)))}{expanded ? <ImageViewer image={expanded} onClose={() => setExpanded(null)} /> : null}</>;
};
