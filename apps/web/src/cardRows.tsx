import { NestedLexicalEditor, type JsxEditorProps } from "@mdxeditor/editor";

export const CardRowEditor = ({ mdastNode }: JsxEditorProps): JSX.Element => (
  <div className="card-row" contentEditable={false}>
    <NestedLexicalEditor<any>
      block
      getContent={(node) => node.children ?? []}
      getUpdatedMdastNode={(node, children) => ({ ...node, children })}
      contentEditableProps={{ className: "card-row__content" }}
    />
  </div>
);
