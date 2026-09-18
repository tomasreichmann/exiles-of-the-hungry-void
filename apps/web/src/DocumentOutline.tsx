import type { OutlineHeading } from "./outline.js";

interface DocumentOutlineProps {
  headings: OutlineHeading[];
  activeId: string;
  onNavigate: (heading: OutlineHeading) => void;
  expanded: boolean;
  onExpandedChange: () => void;
}

export const DocumentOutline = ({ headings, activeId, onNavigate, expanded, onExpandedChange }: DocumentOutlineProps): JSX.Element => (
  <nav className="document-outline" aria-label="On this page">
    <button className="outline-toggle" type="button" aria-expanded={expanded} aria-controls="outline-links" onClick={onExpandedChange}>On this page</button>
    <div id="outline-links" className="outline-list" hidden={!expanded}>
      {headings.map((heading) => (
        <a
          key={heading.id}
          className={`outline-link outline-link--h${heading.level}${activeId === heading.id ? " active" : ""}`}
          aria-current={activeId === heading.id ? "location" : undefined}
          href={`#${encodeURIComponent(heading.id)}`}
          onClick={(event) => { event.preventDefault(); onNavigate(heading); }}
        >
          {heading.label}
        </a>
      ))}
    </div>
  </nav>
);
