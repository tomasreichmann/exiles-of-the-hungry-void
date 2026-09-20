import { useEffect, useState } from "react";

export const CopyButton = ({ text, label }: { text: string; label: string }) => {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "error">("idle");
  useEffect(() => setStatus("idle"), [text]);
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);
  const copy = async () => {
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  };
  return <><button type="button" className="copy-button" aria-label={label} title={status === "copied" ? "Copied" : label} disabled={!text || status === "copying"} onClick={() => void copy()}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-copy-state={status}>
      {status === "copied" ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>}
    </svg>
  </button><span className={status === "error" ? "copy-button-error" : "copy-button-status"} role="status">{status === "copied" ? "Copied" : status === "error" ? "Could not copy. Select the text and copy it manually." : ""}</span></>;
};
