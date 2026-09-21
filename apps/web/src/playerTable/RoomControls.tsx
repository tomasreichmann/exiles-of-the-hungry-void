import { useEffect, useRef, useState } from "react";

export function CopyLink({ url, children }: { url: string; children: string }) {
  const [copied, setCopied] = useState(false); const [failed, setFailed] = useState(false);
  return <span className="copy-link"><button type="button" onClick={() => { void navigator.clipboard.writeText(url).then(() => { setCopied(true); setFailed(false); }, () => setFailed(true)); }}>{copied ? "Copied" : children}</button>{failed ? <label>Copy this link<input readOnly value={url} onFocus={e => e.target.select()} /></label> : null}</span>;
}
export function NameField({ value, label, maxLength, disabled, onSave }: { value: string; label: string; maxLength: number; disabled: boolean; onSave: (name: string) => Promise<boolean> }) {
  const [draft, setDraft] = useState<string | null>(null);
  const dirty = draft !== null && draft !== value;
  return <form className="name-field" onSubmit={event => { event.preventDefault(); if (draft?.trim()) void onSave(draft.trim()).then(saved => { if (saved) setDraft(null); }); }}>
    <label>{label}<input aria-label={label} value={draft ?? value} maxLength={maxLength} required disabled={disabled} onChange={e => setDraft(e.target.value)} /></label>
    {dirty ? <><button type="submit" disabled={disabled || !draft?.trim()}>Save name</button><small>Unsaved name</small></> : null}
  </form>;
}
export function Confirmation({ title, children, confirm, disabled, onCancel, onConfirm }: { title: string; children: React.ReactNode; confirm: string; disabled?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const element = dialog.current!; const previous = document.activeElement as HTMLElement | null; element.showModal(); return () => { element.close(); previous?.focus(); }; }, []);
  return <dialog ref={dialog} className="table-confirmation" role="alertdialog" aria-label={title} onCancel={e => { e.preventDefault(); if (!disabled) onCancel(); }}>
    <h2>{title}</h2><p>{children}</p><div className="table-actions"><button autoFocus disabled={disabled} onClick={onCancel}>Cancel</button><button className="danger" disabled={disabled} onClick={onConfirm}>{confirm}</button></div>
  </dialog>;
}
