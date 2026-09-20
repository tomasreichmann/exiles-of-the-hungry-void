import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { createRootEditorSubscription$, ImageNode, realmPlugin } from "@mdxeditor/editor";
import { $nodesOfType } from "lexical";
import { CopyButton } from "./CopyButton.js";

// Preserve the authored path even when the image cache replaces src with an error SVG.
export const imagePathsPlugin = realmPlugin({
  init(realm) {
    realm.pub(createRootEditorSubscription$, (editor) => editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        for (const node of $nodesOfType(ImageNode)) {
          const element = editor.getElementByKey(node.getKey());
          if (element && element.dataset.imagePath !== node.getSrc()) element.dataset.imagePath = node.getSrc();
        }
      });
    }));
  },
});

// MDXEditor substitutes its cached error SVG instead of rendering a broken img.
export const isMissingImage = (image: HTMLImageElement): boolean =>
  (image.complete && image.naturalWidth === 0) ||
  (image.src.startsWith("data:image/svg+xml") && image.src.includes("imgLoadError"));

type MissingImage = { host: HTMLElement; alt: string; path: string };

const PromptPlaceholder = ({ alt, path }: { alt: string; path: string }) => <div className="missing-image-placeholder" contentEditable={false} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
  <strong>Image placeholder</strong>
  <p className="missing-image-prompt">{alt || "No image prompt provided. Add alt text in image settings or Source."}{" "}<CopyButton key={alt} text={alt} label="Copy image prompt" /></p>
  <p className="missing-image-path"><code>{path}</code>{" "}<CopyButton key={path} text={path} label="Copy image path" /></p>
</div>;

export const MissingImagePlaceholders = ({ container }: { container: RefObject<HTMLDivElement> }) => {
  const [images, setImages] = useState<MissingImage[]>([]);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const discover = (): void => {
      const next = Array.from(root.querySelectorAll<HTMLElement>('[data-editor-block-type="image"]')).flatMap((host) => {
        const image = host.querySelector("img");
        return image && isMissingImage(image) ? [{ host, alt: image.alt, path: host.closest<HTMLElement>("[data-image-path]")?.dataset.imagePath ?? "" }] : [];
      });
      setImages((current) => current.length === next.length && current.every((image, index) => image.host === next[index].host && image.alt === next[index].alt && image.path === next[index].path) ? current : next);
    };
    discover();
    const observer = new MutationObserver(discover);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "alt", "data-image-path"] });
    root.addEventListener("load", discover, true);
    root.addEventListener("error", discover, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("load", discover, true);
      root.removeEventListener("error", discover, true);
    };
  }, [container]);
  return <>{images.map(({ host, alt, path }, index) => createPortal(<PromptPlaceholder alt={alt} path={path} />, host, String(index)))}</>;
};
