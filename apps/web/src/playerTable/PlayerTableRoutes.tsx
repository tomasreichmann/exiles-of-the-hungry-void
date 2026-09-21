import { lazy, Suspense, useEffect, useState, type AnchorHTMLAttributes } from "react";
import { roomIdSchema } from "@exiles/spec";
import { RoomLobby } from "./RoomLobby.js";
import { RoomTable } from "./RoomTable.js";
import "./playerTable.css";

const Adventure = lazy(() => import("../App.js").then(module => ({ default: module.App })));
export function navigate(path: string) { window.history.pushState(null, "", path); window.dispatchEvent(new PopStateEvent("popstate")); window.scrollTo(0, 0); }
export function TableLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(props.href); } }} />;
}
export function PlayerTableRoutes() {
  const [path, setPath] = useState(window.location.pathname);
  const tablePath = path.replace(/^\/ui(?=\/player-table(?:\/|$))/, "");
  useEffect(() => { const changed = () => setPath(window.location.pathname); window.addEventListener("popstate", changed); return () => window.removeEventListener("popstate", changed); }, []);
  useEffect(() => { if (path !== tablePath) { window.history.replaceState(null, "", `${tablePath}${window.location.search}${window.location.hash}`); setPath(tablePath); } }, [path, tablePath]);
  if (!tablePath.startsWith("/player-table")) return <Suspense fallback={<p>Loading adventure…</p>}><Adventure /></Suspense>;
  const match = /^\/player-table\/rooms\/([^/]+)\/?$/.exec(tablePath);
  return <div className="player-table-app">
    <header className="table-masthead"><div><strong>EXILES OF THE HUNGRY VOID</strong><span>Mighty Decks / Player table</span></div><a href="/ui/">Back to adventure</a></header>
    <main className="table-main">{["/player-table", "/player-table/"].includes(tablePath) ? <RoomLobby /> : match && roomIdSchema.safeParse(match[1]).success ? <RoomTable key={match[1]} id={match[1]} /> : <><h1>Table not found</h1><TableLink href="/player-table">Back to lobby</TableLink></>}</main>
  </div>;
}
