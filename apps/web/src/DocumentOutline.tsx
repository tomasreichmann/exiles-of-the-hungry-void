import { useEffect, useRef } from "react";
import type { OutlineHeading } from "./outline.js";

interface DocumentOutlineProps {
  headings: OutlineHeading[];
  activeId: string;
  onNavigate: (heading: OutlineHeading) => void;
  expanded: boolean;
  onExpandedChange: () => void;
}

export const DocumentOutline = ({ headings, activeId, onNavigate, expanded, onExpandedChange }: DocumentOutlineProps): JSX.Element => {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !expanded) return;
    const navigation = list.closest<HTMLElement>(".navigation-content");
    const revealActiveLink = (): void => {
      const active = list.querySelector<HTMLElement>('[aria-current="location"]');
      if (!active || !list.getClientRects().length) return;
      // The compact phone layout scrolls the enclosing navigation instead.
      const pane = list.scrollHeight > list.clientHeight ? list : navigation;
      if (!pane || !pane.clientHeight) return;
      const bounds = pane.getBoundingClientRect();
      const link = active.getBoundingClientRect();
      const top = bounds.top + pane.clientTop;
      const bottom = top + pane.clientHeight;
      // Scroll only this pane so following a heading never moves the document.
      if (link.top < top) pane.scrollTop += link.top - top;
      else if (link.bottom > bottom) pane.scrollTop += Math.min(link.bottom - bottom, link.top - top);
    };
    revealActiveLink();
    const observer = new ResizeObserver(revealActiveLink);
    observer.observe(list);
    if (navigation) observer.observe(navigation);
    return () => observer.disconnect();
  }, [activeId, expanded, headings]);

  return (
  <nav className="document-outline" aria-label="On this page">
    <button className="outline-toggle" type="button" aria-expanded={expanded} aria-controls="outline-links" onClick={onExpandedChange}>On this page</button>
    <div id="outline-links" className="outline-list" ref={listRef} hidden={!expanded}>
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
};
