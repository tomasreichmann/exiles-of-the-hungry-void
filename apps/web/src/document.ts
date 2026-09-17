export interface SplitDocument { frontmatter: string; body: string; }

const firstLineEnd = (source: string): number => {
  const match = /\r?\n/.exec(source);
  return match ? match.index + match[0].length : source.length;
};

export const splitDocument = (source: string): SplitDocument => {
  const bom = source.startsWith("\uFEFF") ? "\uFEFF" : "";
  const rest = source.slice(bom.length);
  const openingEnd = firstLineEnd(rest);
  if (rest.slice(0, openingEnd).trim() !== "---") return { frontmatter: "", body: source };
  const closing = /(?:^|\n)---(?:\r?\n|$)/g;
  closing.lastIndex = openingEnd;
  const match = closing.exec(rest);
  if (!match) return { frontmatter: "", body: source };
  const closingEnd = match.index + match[0].length;
  const separator = rest.slice(closingEnd).match(/^(?:\r?\n)*/)?.[0] ?? "";
  const bodyStart = closingEnd + separator.length;
  return { frontmatter: bom + rest.slice(0, bodyStart), body: rest.slice(bodyStart) };
};

export const replaceBody = (source: string, body: string): string => {
  const { frontmatter } = splitDocument(source);
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  return frontmatter + body.replace(/\r?\n/g, newline);
};
