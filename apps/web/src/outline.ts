import { splitDocument } from "./document.js";

export interface OutlineHeading {
  id: string;
  label: string;
  level: 1 | 2 | 3;
  offset: number;
}

const labelFromMarkdown = (value: string): string =>
  value.replace(/!?(?:\[([^\]]*)\]\([^)]*\))/g, "$1").replace(/[\*_`]/g, "").trim();

const slug = (label: string): string =>
  label.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/(^-|-$)/g, "") || "section";

export const headingsFromMarkdown = (source: string): OutlineHeading[] => {
  const { frontmatter, body } = splitDocument(source);
  const headings: OutlineHeading[] = [];
  const used = new Map<string, number>();
  let fenced = false;
  let offset = source.length - body.length;
  for (const line of body.split(/(?<=\n)/)) {
    const content = line.replace(/\r?\n$/, "");
    if (/^\s*(```|~~~)/.test(content)) fenced = !fenced;
    if (!fenced) {
      const match = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(content);
      if (match) {
        const label = labelFromMarkdown(match[2] ?? "");
        const base = slug(label);
        const count = (used.get(base) ?? 0) + 1;
        used.set(base, count);
        headings.push({ id: count === 1 ? base : `${base}-${count}`, label, level: match[1].length as 1 | 2 | 3, offset });
      }
    }
    offset += line.length;
  }
  return headings;
};
