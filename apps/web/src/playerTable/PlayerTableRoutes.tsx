import { Link, Outlet } from "react-router-dom";
import { roomIdSchema } from "@exiles/spec";
import { RoomLobby } from "./RoomLobby.js";
import { RoomTable } from "./RoomTable.js";
import "./playerTable.css";

export function PlayerTableRoutes() {
  return <div className="player-table-app">
    <header className="table-masthead"><div><strong>EXILES OF THE HUNGRY VOID</strong><span>Mighty Decks / Player table</span></div><Link to="/">Back to adventure</Link></header>
    <main className="table-main"><Outlet /></main>
  </div>;
}

export function RoomRoute({ id }: { id: string }) {
  return roomIdSchema.safeParse(id).success ? <RoomTable key={id} id={id} /> : <TableNotFound />;
}

export function TableNotFound() {
  return <><h1>Table not found</h1><Link to="/player-table">Back to lobby</Link></>;
}

export { RoomLobby };
