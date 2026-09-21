import { parseDocument } from "yaml";

export interface SplitDocument {
  frontmatter: string;
  body: string;
}

export interface DocumentMetadata {
  title: string;
  prompt?: string;
  size?: "S" | "M" | "L";
  duration?: string;
  stages?: string[];
  diagnostics: string[];
}

const firstLineEnd = (source: string): number => {
  const match = /\r?\n/.exec(source);
  return match ? match.index + match[0].length : source.length;
};

const normalizeNewlines = (value: string, newline: "\n" | "\r\n"): string =>
  value.replace(/\r?\n/g, newline);

export const splitDocument = (source: string): SplitDocument => {
  const bom = source.startsWith("\uFEFF") ? "\uFEFF" : "";
  const rest = source.slice(bom.length);
  const openingEnd = firstLineEnd(rest);

  if (rest.slice(0, openingEnd).trim() !== "---") {
    return { frontmatter: "", body: source };
  }

  const closing = /(?:^|\n)---(?:\r?\n|$)/g;
  closing.lastIndex = openingEnd;
  const match = closing.exec(rest);
  if (!match) {
    return { frontmatter: "", body: source };
  }

  const closingEnd = match.index + match[0].length;
  const separator = rest.slice(closingEnd).match(/^(?:\r?\n)*/)?.[0] ?? "";
  const bodyStart = closingEnd + separator.length;

  return {
    frontmatter: bom + rest.slice(0, bodyStart),
    body: rest.slice(bodyStart),
  };
};

export const replaceDocumentBody = (source: string, body: string): string => {
  const document = splitDocument(source);
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  return document.frontmatter + normalizeNewlines(body, newline);
};

export const getDocumentMetadata = (
  source: string,
  fallbackTitle: string,
): DocumentMetadata => {
  const { frontmatter } = splitDocument(source);
  if (!frontmatter) {
    return { title: fallbackTitle, diagnostics: [] };
  }

  const yamlSource = frontmatter
    .replace(/^\uFEFF?---\r?\n/, "")
    .replace(/---(?:\r?\n|$)[\s\S]*$/, "");
  const parsed = parseDocument(yamlSource, { prettyErrors: true });
  const diagnostics = parsed.errors.map((error) => error.message);
  const data = parsed.toJS() as Record<string, unknown> | null;
  const title = typeof data?.title === "string" && data.title.trim()
    ? data.title.trim()
    : fallbackTitle;
  const size = data?.size;
  const rawStages = data?.stages;
  const stages = Array.isArray(rawStages) && rawStages.every((stage) => typeof stage === "string" && stage.trim())
    ? [...new Set(rawStages.map((stage: string) => stage.trim()))]
    : undefined;
  if (rawStages !== undefined && !stages) {
    diagnostics.push("stages must be a list of non-empty stage names.");
  }

  return {
    title,
    ...(typeof data?.prompt === "string" ? { prompt: data.prompt } : {}),
    ...(size === "S" || size === "M" || size === "L" ? { size } : {}),
    ...(typeof data?.duration === "string" ? { duration: data.duration } : {}),
    ...(stages ? { stages } : {}),
    diagnostics,
  };
};
