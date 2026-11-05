import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { JsxComponentDescriptor, JsxEditorProps } from "@mdxeditor/editor";

// Deliberately absolute: the USB adapter and speakers belong to the browser's PC.
const player = "http://127.0.0.1:47831";
const preference = "exiles.gmCues";
const validId = /^[a-z0-9][a-z0-9_-]{0,63}$/;
type Connection = { ids: Set<string>; port: string | null };
type Desk = {
  probing: boolean; connection: Connection | null; busy: boolean;
  refresh: () => void; play: (id: string) => Promise<string>;
};
const DeskContext = createContext<Desk | null>(null);

async function request(path: string, method = "GET") {
  const response = await fetch(player + path, {
    method, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(response.status === 404 ? "Cue missing from player." : detail.error || "Player refused request.");
  }
  return response.json();
}

/** Mounted only for an encounter in Run, never in a player table or editor. */
export function GmCueDesk({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    try { return sessionStorage.getItem(preference) === "on"; } catch { return false; }
  });
  const [connection, setConnection] = useState<Connection | null>(null);
  const [probing, setProbing] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++generation.current;
    setProbing(true);
    try {
      // State already includes the saved cue catalog, as well as the actual port.
      const state = await request("/api/state");
      const ids = new Set<string>(state.cues.map((cue: { id: string }) => cue.id));
      if (current === generation.current) setConnection({ ids, port: state.port });
    } catch {
      if (current === generation.current) setConnection(null);
    } finally {
      if (current === generation.current) setProbing(false);
    }
  }, []);
  useEffect(() => {
    if (enabled) void refresh();
    return () => { generation.current++; };
  }, [enabled, refresh]);
  const play = async (id: string) => {
    if (sending.current || !enabled || !connection?.ids.has(id) || !validId.test(id)) return "";
    sending.current = true;
    setBusy(true);
    try {
      await request("/api/play/" + encodeURIComponent(id), "POST");
      return "Played.";
    } catch (error) {
      void refresh(); // Read status only. Never replay a possibly delivered POST.
      return error instanceof Error && !(error instanceof TypeError) && error.name !== "TimeoutError"
        ? error.message : "Playback unconfirmed. Check player before trying again.";
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };
  return <DeskContext.Provider value={enabled ? { connection, probing, busy, play, refresh } : null}>
    <div className="gm-cue-desk">
      <label><input type="checkbox" checked={enabled} onChange={event => {
        const on = event.target.checked;
        setConnection(null);
        setEnabled(on);
        try { sessionStorage.setItem(preference, on ? "on" : "off"); } catch { /* Session only. */ }
      }} /> GM cues</label>
      {enabled && <><span role="status">{probing ? "Checking player…" : connection
        ? "Player online · " + (connection.port ? "DMX on " + connection.port : "DMX disconnected")
        : "Player unreachable. Start Cue Forge on this PC or allow local network access."}</span>
        <button type="button" disabled={probing} onClick={refresh}>Check player</button></>}
    </div>{children}
  </DeskContext.Provider>;
}

function CueMarker({ mdastNode, editable }: JsxEditorProps & { editable: boolean }) {
  const desk = useContext(DeskContext);
  const [message, setMessage] = useState("");
  const attribute = (name: string) => {
    const attr = mdastNode.attributes.find(a => a.type === "mdxJsxAttribute" && a.name === name);
    return typeof attr?.value === "string" ? attr.value : "";
  };
  const id = attribute("id"), label = attribute("label") || "Play cue";
  if (editable) return <span className="gm-cue-note" contentEditable={false}>GM cue: {label}</span>;
  if (!desk) return null;
  const problem = !validId.test(id) ? "Invalid cue ID." : desk.probing ? "Checking…" :
    !desk.connection ? "Player unreachable." : !desk.connection.ids.has(id) ? "Cue missing from player." : "";
  return <span className="gm-cue" contentEditable={false}>
    <button type="button" disabled={!!problem || desk.busy} onClick={async () => {
      setMessage(""); setMessage(await desk.play(id));
    }}>{label}</button>
    <small role="status">{problem || message}</small>
    {problem && !desk.probing && <button type="button" onClick={() => { setMessage(""); desk.refresh(); }}>Retry connection</button>}
  </span>;
}

export const gmCueDescriptor = (editable: boolean): JsxComponentDescriptor => ({
  name: "GmCue", kind: "text", hasChildren: false,
  props: [{ name: "id", type: "string", required: true }, { name: "label", type: "string", required: true }],
  Editor: props => <CueMarker {...props} editable={editable} />,
});
