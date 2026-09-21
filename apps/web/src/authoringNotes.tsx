import { createContext, useContext } from "react";
import {
  addExportVisitor$, addImportVisitor$, addToMarkdownExtension$, NestedLexicalEditor, realmPlugin,
  type JsxEditorProps, type LexicalVisitor,
} from "@mdxeditor/editor";
import type { LexicalNode } from "lexical";
import type {} from "mdast-util-mdx-expression";
import type { Blockquote, PhrasingContent } from "mdast";
import { defaultHandlers, type Options } from "mdast-util-to-markdown";
import { isPanelVariant, Panel, type PanelVariant } from "./Panel.js";

type MdastParent = Parameters<NonNullable<LexicalVisitor["visitLexicalNode"]>>[0]["mdastParent"];
type MdastNode = MdastParent["children"][number];
type JsxNode = JsxEditorProps["mdastNode"];
type FlowNode = Extract<JsxNode, { type: "mdxJsxFlowElement" }>;
type InternalJsxNode = LexicalNode & { getMdastNode(): JsxNode };
const PANEL = "EncounterNote";
const PROMPT = "EncounterPrompt";

export const PromptContext = createContext<string | undefined>(undefined);
export const PromptEditor = ({ mdastNode }: JsxEditorProps): JSX.Element => {
  const prompt = useContext(PromptContext);
  const format = Number(attribute(mdastNode, "format") ?? 0);
  return <span className={prompt ? "encounter-prompt" : "encounter-prompt encounter-prompt--missing"} contentEditable={false}
    style={{ fontWeight: format & 1 ? "bold" : undefined, fontStyle: format & 2 ? "italic" : undefined }}
    title="From the prompt field in frontmatter; edit it in Source.">{prompt || "{prompt} — missing frontmatter prompt"}</span>;
};

const attribute = (node: JsxNode, name: string): string | undefined => {
  const attr = node.attributes.find((candidate) => candidate.type === "mdxJsxAttribute" && candidate.name === name);
  return attr && "value" in attr && typeof attr.value === "string" ? attr.value : undefined;
};

export const PanelEditor = ({ mdastNode }: JsxEditorProps): JSX.Element => {
  const variant = attribute(mdastNode, "variant");
  return <div contentEditable={false}>
    <Panel variant={isPanelVariant(variant) ? variant : "info"}>
      <NestedLexicalEditor<FlowNode> block getContent={(node) => node.children}
        getUpdatedMdastNode={(node, children) => ({ ...node, children: children as FlowNode["children"] })}
        contentEditableProps={{ className: "encounter-panel__editable", "aria-label": "Note contents" }} />
    </Panel>
  </div>;
};

export const panelFromQuote = (node: MdastNode): { variant: PanelVariant; children: FlowNode["children"] } | undefined => {
  if (node.type !== "blockquote") return;
  const first = node.children[0];
  // CommonMark treats a single-word note as a link definition. Recognize only
  // our four markers here; all other blockquotes/definitions stay untouched.
  if (first?.type === "definition" && isPanelVariant(first.identifier)) {
    return { variant: first.identifier, children: [
      { type: "paragraph", children: [{ type: "text", value: first.url + (first.title ? ` "${first.title}"` : "") }] },
      ...node.children.slice(1),
    ] };
  }
  if (first?.type !== "paragraph" || first.children[0]?.type !== "text") return;
  const match = /^\[(info|warning|error|success)\]:\s*/.exec(first.children[0].value);
  if (!match || !isPanelVariant(match[1])) return;
  return { variant: match[1], children: [
    { ...first, children: [{ ...first.children[0], value: first.children[0].value.slice(match[0].length) }, ...first.children.slice(1)] },
    ...node.children.slice(1),
  ] };
};

export const authoringNotesPlugin = realmPlugin({
  init(realm) {
    realm.pub(addToMarkdownExtension$, { handlers: {
      blockquote(node, parent, state, info) {
        const markdown = defaultHandlers.blockquote(node, parent, state, info);
        // CommonMark escaping is appropriate for ordinary quotes; our marker
        // is intentional authoring syntax and must remain readable on disk.
        return panelFromQuote(node) ? markdown.replace(/^(>\s*)\\\[(info|warning|error|success)\]:/, "$1[$2]:") : markdown;
      },
    } } satisfies Options);
    realm.pub(addImportVisitor$, {
      priority: 100,
      testNode: (node) => panelFromQuote(node as MdastNode) !== undefined ||
        ((node.type === "mdxTextExpression" || node.type === "mdxFlowExpression") && node.value.trim() === "prompt"),
      visitNode({ mdastNode, actions }) {
        const panel = panelFromQuote(mdastNode as MdastNode);
        const replacement: JsxNode = panel ? {
          type: "mdxJsxFlowElement", name: PANEL,
          attributes: [{ type: "mdxJsxAttribute", name: "variant", value: panel.variant }], children: panel.children,
        } : {
          type: mdastNode.type === "mdxFlowExpression" ? "mdxJsxFlowElement" : "mdxJsxTextElement", name: PROMPT,
          attributes: [{ type: "mdxJsxAttribute", name: "format", value: String(actions.getParentFormatting()) }], children: [],
        };
        // Let the installed JSX visitor construct and manage the editor node.
        Object.assign(mdastNode, replacement);
        actions.nextVisitor();
      },
    });
    realm.pub(addExportVisitor$, {
      priority: 100,
      testLexicalNode: (node): node is InternalJsxNode => node.getType() === "jsx" && "getMdastNode" in node &&
        [PANEL, PROMPT].includes((node as InternalJsxNode).getMdastNode().name ?? ""),
      visitLexicalNode({ lexicalNode, mdastParent, actions }) {
        const node = (lexicalNode as InternalJsxNode).getMdastNode();
        if (node.name === PROMPT) {
          if (node.type === "mdxJsxFlowElement") {
            actions.appendToParent(mdastParent, { type: "mdxFlowExpression", value: "prompt" });
          } else {
            let expression: PhrasingContent = { type: "mdxTextExpression", value: "prompt" };
            const format = Number(attribute(node, "format") ?? 0);
            if (format & 1) expression = { type: "strong", children: [expression] };
            if (format & 2) expression = { type: "emphasis", children: [expression] };
            actions.appendToParent(mdastParent, expression);
          }
          return;
        }
        const variant = attribute(node, "variant");
        const children = structuredClone(node.children) as Blockquote["children"];
        const prefix = { type: "text" as const, value: `[${isPanelVariant(variant) ? variant : "info"}]: ` };
        if (children[0]?.type === "paragraph") children[0].children.unshift(prefix);
        else children.unshift({ type: "paragraph", children: [prefix] });
        actions.appendToParent(mdastParent, { type: "blockquote", children: children as Blockquote["children"] });
      },
    });
  },
});
