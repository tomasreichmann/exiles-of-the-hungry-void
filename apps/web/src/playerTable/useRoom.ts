import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomAction, RoomView } from "@exiles/spec";
import { commandRoom, getRoom, RoomApiError } from "./roomApi.js";

export function useRoom(id: string) {
  const [room, setRoom] = useState<RoomView>();
  const [status, setStatus] = useState<"Loading" | "Saving" | "Saved" | "Reconnecting" | "Failed">("Loading");
  const [message, setMessage] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [pending, setPending] = useState(false);
  const latest = useRef<RoomView>();
  const busy = useRef(false);
  const ready = useRef(false);
  const lifecycle = useRef<AbortController>();
  const readSequence = useRef(0);
  const readController = useRef<AbortController>();
  const accept = useCallback((snapshot: RoomView) => {
    if (snapshot.id === id && (!latest.current || snapshot.revision >= latest.current.revision)) {
      latest.current = snapshot; setRoom(snapshot);
    }
  }, [id]);
  const refresh = useCallback(async (): Promise<boolean> => {
    const controller = lifecycle.current;
    if (!controller || controller.signal.aborted || readController.current) return false;
    const reading = new AbortController(); readController.current = reading;
    const sequence = ++readSequence.current;
    try {
      const snapshot = await getRoom(id, AbortSignal.any([controller.signal, reading.signal]));
      if (controller.signal.aborted || reading.signal.aborted || sequence !== readSequence.current) return false;
      accept(snapshot); ready.current = true;
      if (!busy.current) setStatus("Saved");
      return true;
    } catch (error) {
      if (controller.signal.aborted || sequence !== readSequence.current) return false;
      ready.current = false;
      if (error instanceof RoomApiError && error.status === 404) setDeleted(true);
      else { setStatus("Reconnecting"); setMessage("Connection interrupted. Checking the saved room before allowing more changes."); }
      return false;
    } finally { if (readController.current === reading) readController.current = undefined; }
  }, [id, accept]);
  useEffect(() => {
    const controller = new AbortController(); lifecycle.current = controller;
    const poll = () => { if (!busy.current && document.visibilityState === "visible") void refresh(); };
    void refresh(); const timer = window.setInterval(poll, 3000);
    window.addEventListener("focus", poll); document.addEventListener("visibilitychange", poll);
    return () => { controller.abort(); readController.current?.abort(); readController.current = undefined; ++readSequence.current; window.clearInterval(timer); window.removeEventListener("focus", poll); document.removeEventListener("visibilitychange", poll); };
  }, [refresh]);
  const send = useCallback(async (action: RoomAction, expectedRevision?: number): Promise<boolean> => {
    const controller = lifecycle.current;
    if (busy.current || !ready.current || !latest.current || !controller || controller.signal.aborted) return false;
    busy.current = true; setPending(true); setStatus("Saving"); setMessage(""); ++readSequence.current;
    readController.current?.abort(); readController.current = undefined;
    try {
      const snapshot = await commandRoom(id, expectedRevision ?? latest.current.revision, action, controller.signal);
      if (controller.signal.aborted) return false;
      accept(snapshot); setStatus("Saved"); return true;
    } catch (error) {
      if (controller.signal.aborted) return false;
      ready.current = false;
      if (error instanceof RoomApiError && error.status === 404) { setDeleted(true); return false; }
      const explanation = error instanceof RoomApiError && error.status === 409
        ? "Someone changed this room. Your action was not applied. Review the refreshed cards and act again."
        : error instanceof RoomApiError && error.status === 400 ? error.message
        : "Save could not be confirmed. Your action may have reached the server; review the saved cards before acting again.";
      setStatus("Reconnecting");
      const recovered = await refresh();
      if (!controller.signal.aborted) { setMessage(explanation); setStatus(recovered ? "Failed" : "Reconnecting"); }
      return false;
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }, [id, accept, refresh]);
  return { room, status, message, deleted, pending, disabled: pending || !ready.current || deleted, send, refresh };
}
