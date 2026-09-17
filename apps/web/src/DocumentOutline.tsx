import type { OutlineHeading } from "./outline.js";

interface DocumentOutlineProps {
  headings: OutlineHeading[];
  activeId: string;
  onNavigate: (heading: OutlineHeading) => void;
}

export const DocumentOutline = ({ headings, activeId, onNavigate }: DocumentOutlineProps): JSX.Element => (
  <nav className="document-outline" aria-label="On this page">
    <h2>On this page</h2>
    <div className="outline-list">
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
