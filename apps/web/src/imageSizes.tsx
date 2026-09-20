import { useRef, type ComponentType } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getNodeByKey, SKIP_DOM_SELECTION_TAG } from "lexical";
import { $isImageNode, editImageToolbarComponent$, realmPlugin } from "@mdxeditor/editor";

// Standard package card artwork is 629 × 1024; widths match the card CSS tokens.
const sizes = [
  { key: "S", label: "Small", token: "--card-width-small", fallback: 8 },
  { key: "M", label: "Medium", token: "--card-width-medium", fallback: 12.75 },
  { key: "L", label: "Large", token: "--card-width-large", fallback: 18 },
  { key: "A", label: "Auto", token: "", fallback: 0 },
] as const;

const boundFor = (size: typeof sizes[number]): number => {
  const style = getComputedStyle(document.documentElement);
  return Math.round((parseFloat(style.getPropertyValue(size.token)) || size.fallback) * parseFloat(style.fontSize) * 1024 / 629);
};

const ImageSizeControls = ({ nodeKey, width, height }: { nodeKey: string; width?: number | "inherit"; height?: number | "inherit" }) => {
  const [editor] = useLexicalComposerContext();
  const toolbar = useRef<HTMLDivElement>(null);
  const auto = typeof width !== "number" && typeof height !== "number";
  const longest = Math.max(typeof width === "number" ? width : 0, typeof height === "number" ? height : 0);
  const resize = (size: typeof sizes[number]): void => {
    const image = toolbar.current?.closest('[data-editor-block-type="image"]')?.querySelector("img");
    if (!image?.naturalWidth || !image.naturalHeight) return;
    const bound = boundFor(size);
    const scale = bound / Math.max(image.naturalWidth, image.naturalHeight);
    editor.update(() => {
      const node = $getNodeByKey(nodeKey);
      if ($isImageNode(node)) node.setWidthAndHeight(
        size.key === "A" ? "inherit" : Math.max(1, Math.round(image.naturalWidth * scale)),
        size.key === "A" ? "inherit" : Math.max(1, Math.round(image.naturalHeight * scale)),
      );
    }, { tag: ["history-push", SKIP_DOM_SELECTION_TAG] });
  };
  return <div ref={toolbar} className="image-size-controls" role="group" aria-label="Image size" contentEditable={false} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
    {sizes.map((size) => <button key={size.key} type="button" aria-label={`Image size: ${size.label}`} title={size.key === "A" ? "Auto: natural size, within column and viewport" : `${size.label}: fit a square as tall as a ${size.label.toLowerCase()} card`} aria-pressed={size.key === "A" ? auto : !auto && Math.abs(longest - boundFor(size)) <= 1} onClick={() => resize(size)}>{size.key}</button>)}
  </div>;
};

// Extend the supplied toolbar so its settings and delete actions remain intact.
type ToolbarProps = { nodeKey: string; imageSource: string; initialImagePath: string | null; title: string; alt: string; width?: number | "inherit"; height?: number | "inherit" };
const toolbars = new WeakMap<ComponentType<ToolbarProps>, ComponentType<ToolbarProps>>();
export const imageSizesPlugin = realmPlugin({
  update(realm) {
    const DefaultToolbar = realm.getValue(editImageToolbarComponent$);
    let Toolbar = toolbars.get(DefaultToolbar);
    if (!Toolbar) {
      Toolbar = (props) => <><DefaultToolbar {...props} /><ImageSizeControls {...props} /></>;
      toolbars.set(DefaultToolbar, Toolbar);
      toolbars.set(Toolbar, Toolbar);
    }
    realm.pub(editImageToolbarComponent$, Toolbar);
  },
});
