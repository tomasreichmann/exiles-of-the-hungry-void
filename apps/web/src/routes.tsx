import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider, useLocation, useParams } from "react-router-dom";
import { PlayerTableRoutes, RoomLobby, RoomRoute, TableNotFound } from "./playerTable/PlayerTableRoutes.js";

const Adventure = lazy(() => import("./App.js").then(module => ({ default: module.App })));

export const documentPath = (id: string) => `/documents/${encodeURIComponent(id)}`;

function AdventureRoute() {
  return <Suspense fallback={<p>Loading adventure…</p>}><Adventure /></Suspense>;
}

function Room() {
  const { id = "" } = useParams();
  return <RoomRoute id={id} />;
}

function Alias({ prefix }: { prefix: string }) {
  const location = useLocation();
  const path = location.pathname.slice(prefix.length) || "/";
  return <Navigate replace to={`${path}${location.search}${location.hash}`} />;
}

function UnknownRoute() {
  return <main><h1>Page not found</h1><a href="/">Back to adventure</a></main>;
}

const router = createBrowserRouter([
  { path: "/", element: <AdventureRoute /> },
  { path: "/documents/:documentId", element: <AdventureRoute /> },
  { path: "/ui/*", element: <Alias prefix="/ui" /> },
  { path: "/player-table", element: <PlayerTableRoutes />, children: [
    { index: true, element: <RoomLobby /> },
    { path: "rooms/:id", element: <Room /> },
    { path: "*", element: <TableNotFound /> },
  ] },
  { path: "*", element: <UnknownRoute /> },
]);

export function AppRouter() { return <RouterProvider router={router} />; }
