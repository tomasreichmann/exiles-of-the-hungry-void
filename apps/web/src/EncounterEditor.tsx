import { useEffect, useMemo, useRef } from "react";
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CodeToggle,
  CreateLink,
  DiffSourceToggleWrapper,
  InsertCodeBlock,
  InsertImage,
  InsertTable,
  ListsToggle,
  MDXEditor,
  type MDXEditorMethods,
  Separator,
  UndoRedo,
  codeBlockPlugin,
  codeMirrorPlugin,
  diffSourcePlugin,
  headingsPlugin,
  imagePlugin,
  jsxPlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  markdownShortcutPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
} from "@mdxeditor/editor";
import type { CardRecord } from "./api.js";
import { createGameCardEditor } from "./cards.js";
import { gmCueDescriptor } from "./GmCue.js";
import { CardRowEditor } from "./cardRows.js";
import { RunImageControls } from "./RunImageControls.js";
import { imageSizesPlugin } from "./imageSizes.js";
import { MissingImagePlaceholders, imagePathsPlugin } from "./MissingImagePlaceholders.js";
import { authoringNotesPlugin, PanelEditor, PromptContext, PromptEditor } from "./authoringNotes.js";

interface EncounterEditorProps {
  markdown: string;
  prompt?: string;
  cards: CardRecord[];
  editable: boolean;
  onChange: (markdown: string) => void;
  onHeadingsRendered?: (headings: HTMLElement[]) => void;
}

export const EncounterEditor = ({ markdown, prompt, cards, editable, onChange, onHeadingsRendered }: EncounterEditorProps): JSX.Element => {
  const editor = useRef<MDXEditorMethods>(null);
  const container = useRef<HTMLDivElement>(null);
  const plugins = useMemo(() => [
    headingsPlugin(), listsPlugin(), quotePlugin(), thematicBreakPlugin(), linkPlugin(), linkDialogPlugin(), imagePlugin({ disableImageResize: !editable, imagePreviewHandler: async (source) => {
      const localAsset = /^(?:\.\.\/)+assets\/(.+)$/.exec(source);
      if (__READ_ONLY__ && localAsset) return `/assets/${localAsset[1].split("/").map(encodeURIComponent).join("/")}`;
      return localAsset ? `/api/assets?path=${encodeURIComponent(`assets/${localAsset[1]}`)}` : source;
    } }),
    imageSizesPlugin(), imagePathsPlugin(), tablePlugin(), codeBlockPlugin({ defaultCodeBlockLanguage: "" }), codeMirrorPlugin({ codeBlockLanguages: { "": "Plain text", ts: "TypeScript" } }),
    jsxPlugin({ jsxComponentDescriptors: [gmCueDescriptor(editable), {
      name: "GameCard", kind: "text", hasChildren: false,
      props: [{ name: "type", type: "string", required: true }, { name: "slug", type: "string", required: true }, { name: "title", type: "string" }, { name: "size", type: "string" }, { name: "modifierSlug", type: "string" }, { name: "roleSlug", type: "string" }, { name: "specialSlug", type: "string" }],
      Editor: createGameCardEditor(cards, editable),
    }, { name: "CardRow", kind: "flow", hasChildren: true, props: [], Editor: CardRowEditor },
    { name: "EncounterNote", kind: "flow", hasChildren: true, props: [{ name: "variant", type: "string" }], Editor: PanelEditor },
    { name: "EncounterPrompt", kind: "text", hasChildren: false, props: [{ name: "format", type: "string" }], Editor: PromptEditor }] }),
    authoringNotesPlugin(),
    markdownShortcutPlugin(), diffSourcePlugin({ viewMode: "rich-text" }),
    ...(editable ? [toolbarPlugin({ toolbarContents: () => <DiffSourceToggleWrapper options={["rich-text", "source"]}><UndoRedo /><Separator /><BoldItalicUnderlineToggles /><CodeToggle /><Separator /><BlockTypeSelect /><ListsToggle /><CreateLink /><InsertImage /><InsertTable /><InsertCodeBlock /></DiffSourceToggleWrapper> })] : []),
  ], [cards, editable]);
  useEffect(() => {
    // The draft preserves CRLF from disk; MDXEditor serializes with LF.
    // Re-importing an equivalent local edit replaces nodes and loses focus/scroll.
    const normalized = markdown.replace(/\r\n/g, "\n").trim();
    if (editor.current?.getMarkdown().replace(/\r\n/g, "\n").trim() !== normalized) {
      editor.current?.setMarkdown(markdown);
    }
  }, [markdown]);
  useEffect(() => {
    const publish = (): void => onHeadingsRendered?.(Array.from(container.current?.querySelectorAll<HTMLElement>(".encounter-content h1, .encounter-content h2, .encounter-content h3") ?? []));
    const observer = new MutationObserver(publish);
    if (container.current) observer.observe(container.current, { childList: true, subtree: true, characterData: true });
    const timer = window.setTimeout(publish, 0);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [markdown, editable, onHeadingsRendered]);
  return <PromptContext.Provider value={prompt}><div ref={container} className={editable ? "editor-edit-mode" : "editor-run-mode"}><MDXEditor ref={editor} markdown={markdown} plugins={plugins} readOnly={!editable} onChange={(nextMarkdown, initialNormalize) => {
    if (editable && !initialNormalize) onChange(nextMarkdown);
  }} contentEditableClassName="encounter-content" /><MissingImagePlaceholders container={container} />{!editable ? <RunImageControls container={container} /> : null}</div></PromptContext.Provider>;
};
