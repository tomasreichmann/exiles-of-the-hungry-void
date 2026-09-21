import type { ReactNode } from "react";

export const panelVariants = ["info", "warning", "error", "success"] as const;
export type PanelVariant = typeof panelVariants[number];
export const isPanelVariant = (value: unknown): value is PanelVariant =>
  typeof value === "string" && panelVariants.some((variant) => variant === value);

const symbols: Record<PanelVariant, string> = { info: "i", warning: "!", error: "×", success: "✓" };

// Author notes are document content, not live alerts. A text label keeps their
// meaning available without relying on color or announcing the whole page.
export const Panel = ({ variant, children }: { variant: PanelVariant; children: ReactNode }): JSX.Element => (
  <aside className={`encounter-panel encounter-panel--${variant}`} aria-label={`${variant} note`}>
    <div className="encounter-panel__label" contentEditable={false}>
      <span className="encounter-panel__symbol" aria-hidden="true">{symbols[variant]}</span>
      {variant}
    </div>
    <div className="encounter-panel__body">{children}</div>
  </aside>
);
