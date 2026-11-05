import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EncounterEditor } from "./EncounterEditor.js";
import { GmCueDesk } from "./GmCue.js";
import { EditorErrorFallback } from "./EditorErrorFallback.js";
import { DocumentOutline } from "./DocumentOutline.js";
import { CardPicker } from "./CardPicker.js";
import { headingsFromMarkdown, type OutlineHeading } from "./outline.js";
import {
  type CardRecord,
  type DocumentSummary,
  listDocuments,
  loadCards,
  loadDocument,
  saveDocument,
} from "./api.js";
import { replaceBody, splitDocument } from "./document.js";
import { getDocumentMetadata } from "@exiles/spec";
import { Link, useBlocker, useLocation, useNavigate, useNavigationType, useParams } from "react-router-dom";
import { documentPath } from "./routes.js";

type Mode = "run" | "edit" | "source";
type NavigationPanel = "encounters" | "outline";
const scrollPositions = new Map<string, number>();
const matches = (document: DocumentSummary, query: string): boolean =>
  `${document.title} ${document.size ?? ""} ${document.duration ?? ""} ${document.stages?.join(" ") ?? ""}`
    .toLocaleLowerCase()
    .includes(query.toLocaleLowerCase());
export const App = (): JSX.Element => {
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [cards, setCards] = useState<CardRecord[]>([]);
  const [cardContentVersion, setCardContentVersion] = useState("");
  const [cardDiagnostics, setCardDiagnostics] = useState<string[]>([]);
  const { documentId } = useParams();
  const selectedId = documentId ?? null;
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [source, setSource] = useState("");
  const [version, setVersion] = useState("");
  const [savedSource, setSavedSource] = useState("");
  const [mode, setMode] = useState<Mode>("run");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Loading documents...");
  const [loadError, setLoadError] = useState(false);
  const [hasDiskConflict, setHasDiskConflict] = useState(false);
  const [savingNavigation, setSavingNavigation] = useState(false);
  const loadRequest = useRef(0);
  const activeRouteId = useRef(selectedId);
  activeRouteId.current = selectedId;
  const latestSource = useRef(source);
  const latestSavedSource = useRef(savedSource);
  const latestVersion = useRef(version);
  latestSource.current = source;
  latestSavedSource.current = savedSource;
  latestVersion.current = version;
  const [stageFilter, setStageFilter] = useState("");
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const [outlineExpanded, setOutlineExpanded] = useState(true);
  const [navigationPanel, setNavigationPanel] = useState<NavigationPanel>("encounters");
  const [compactNavigation, setCompactNavigation] = useState(() => window.innerWidth < 1280);
  const [phoneNavigationOpen, setPhoneNavigationOpen] = useState(() => window.innerWidth >= 720);
  const toolbar = useRef<HTMLElement>(null);
  const headingObserver = useRef<IntersectionObserver>();
  const headingRecords = useRef<OutlineHeading[]>([]);
  const renderedHeadings = useRef<HTMLElement[]>([]);
  const pendingScroll = useRef<{ key: string; id: string | null; hash: string; position?: number }>();
  const selected =
    documents.find((document) => document.id === selectedId) ?? null;
  const dirty = ownerId === selectedId && source !== savedSource;
  const CueScope = mode === "run" && selected?.kind === "encounter" && /<GmCue\s/.test(source) ? GmCueDesk : Fragment;
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    ownerId !== null && source !== savedSource &&
    currentLocation.pathname !== nextLocation.pathname,
  );
  const loadDocumentById = async (id: string): Promise<boolean> => {
    const request = ++loadRequest.current;
    setStatus("Loading...");
    setLoadError(false);
    try {
      const document = await loadDocument(id);
      if (request !== loadRequest.current) return false;
      setOwnerId(id);
      setSource(document.source);
      setSavedSource(document.source);
      setVersion(document.version);
      setHasDiskConflict(false);
      setStatus("");
      return true;
    } catch {
      if (request === loadRequest.current) {
        setStatus("Could not load this document.");
        setLoadError(true);
      }
      return false;
    }
  };
  useEffect(() => {
    void Promise.all([listDocuments(), loadCards()])
      .then(([nextDocuments, catalog]) => {
        setDocuments(nextDocuments);
        setCards(catalog.cards);
        setCardContentVersion(catalog.contentVersion);
        setCardDiagnostics(catalog.diagnostics);
        if (!nextDocuments.length) setStatus("No Markdown documents found in encounters.");
      })
      .catch(() => setStatus(__READ_ONLY__ ? "The adventure could not be loaded." : "The local editor API is unavailable."));
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const legacyId = params.get("document");
    if (!documents.length) return;
    if (legacyId) params.delete("document");
    if (!selectedId) {
      const target = legacyId || documents[0]?.id;
      if (target) navigate(`${documentPath(target)}${params.size ? `?${params}` : ""}${location.hash}`, { replace: true });
    } else if (legacyId || location.pathname.endsWith("/")) {
      navigate(`${documentPath(selectedId)}${params.size ? `?${params}` : ""}${location.hash}`, { replace: true });
    }
  }, [documents, selectedId, location.pathname, location.search, location.hash, navigate]);
  useEffect(() => {
    ++loadRequest.current;
    pendingScroll.current = { key: location.key, id: selectedId, hash: location.hash, position: navigationType === "POP" ? scrollPositions.get(location.key) : undefined };
    if (!location.hash && navigationType !== "POP") window.scrollTo(0, 0);
    setOwnerId(null);
    setSource("");
    setSavedSource("");
    setVersion("");
    setLoadError(false);
    if (selectedId && documents.length) {
      if (documents.some(item => item.id === selectedId)) void loadDocumentById(selectedId);
      else setStatus("Document not found.");
    }
    return () => { ++loadRequest.current; };
  }, [selectedId, documents.length]);
  useEffect(() => {
    if (ownerId === selectedId) pendingScroll.current = { key: location.key, id: selectedId, hash: location.hash, position: navigationType === "POP" ? scrollPositions.get(location.key) : undefined };
    return () => { scrollPositions.set(location.key, window.scrollY); };
  }, [location.key, location.hash, navigationType, ownerId, selectedId]);
  useEffect(() => {
    const updateNavigationLayout = (): void => {
      const nextCompact = window.innerWidth < 1280;
      setCompactNavigation(nextCompact);
      if (window.innerWidth >= 720) setPhoneNavigationOpen(true);
      if (!nextCompact) setNavigationPanel("encounters");
    };
    updateNavigationLayout();
    window.addEventListener("resize", updateNavigationLayout);
    return () => window.removeEventListener("resize", updateNavigationLayout);
  }, []);
  const save = async (): Promise<boolean> => {
    if (__READ_ONLY__ || !selectedId || !dirty) return false;
    const savingId = selectedId;
    const draft = source;
    const draftVersion = version;
    setStatus("Saving...");
    try {
      const saved = await saveDocument(savingId, draft, draftVersion);
      if (savingId !== activeRouteId.current) return false;
      setSavedSource(saved.source);
      setVersion(saved.version);
      setSource((current) => (current === draft ? saved.source : current));
      setDocuments((all) =>
        all.map((item) =>
          item.id === saved.summary.id ? saved.summary : item,
        ),
      );
      setHasDiskConflict(false);
      const remainsDirty = latestSource.current !== draft;
      setStatus(
        remainsDirty
          ? "Saved an earlier draft; newer changes remain unsaved."
          : "Saved",
      );
      return !remainsDirty;
    } catch (error) {
      if (savingId !== activeRouteId.current) return false;
      const message = error instanceof Error ? error.message : "Save failed.";
      setHasDiskConflict(message === "This document changed on disk.");
      setStatus(message);
      return false;
    }
  };
  useEffect(() => {
    const handler = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });
  useEffect(() => {
    const warnBeforeUnload = (event: BeforeUnloadEvent): void => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [dirty]);
  useEffect(() => {
    const recheckDisk = (): void => {
      if (!selectedId || ownerId !== selectedId) return;
      const request = loadRequest.current;
      void loadDocument(selectedId)
        .then((disk) => {
          if (request !== loadRequest.current || selectedId !== activeRouteId.current) return;
          if (disk.version === latestVersion.current) return;
          if (latestSource.current !== latestSavedSource.current) {
            setStatus("This file changed on disk while your draft is open.");
            setHasDiskConflict(true);
          } else {
            setSource(disk.source);
            setSavedSource(disk.source);
            setVersion(disk.version);
            setStatus("");
          }
        })
        .catch(() => undefined);
    };
    window.addEventListener("focus", recheckDisk);
    return () => window.removeEventListener("focus", recheckDisk);
  }, [selectedId, ownerId, version, dirty]);
  useEffect(() => {
    const followLocalLink = (event: MouseEvent): void => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (
        event.target as Element | null
      )?.closest<HTMLAnchorElement>(".encounter-content a");
      const href = anchor?.getAttribute("href");
      if (!href || !href.startsWith("/documents/") || anchor?.hasAttribute("download") || (anchor?.target && anchor.target !== "_self")) return;
      event.preventDefault();
      navigate(href);
    };
    document.addEventListener("click", followLocalLink);
    return () => document.removeEventListener("click", followLocalLink);
  }, [navigate]);
  const stageOptions = useMemo(
    () =>
      [...new Set(documents.flatMap((document) => document.stages ?? []))].sort(
        (a, b) => a.localeCompare(b, undefined, { numeric: true }),
      ),
    [documents],
  );
  const visibleDocuments = useMemo(
    () =>
      documents
        .filter(
          (document) =>
            matches(document, query) &&
            (document.kind === "reference" ||
              !stageFilter ||
              (stageFilter === "__unassigned"
                ? !document.stages?.length
                : document.stages?.includes(stageFilter))),
        )
        .sort((a, b) => {
          if (!stageFilter) {
            const firstStage = (
              document: DocumentSummary,
            ): string | undefined =>
              [...(document.stages ?? [])].sort((a, b) =>
                a.localeCompare(b, undefined, { numeric: true }),
              )[0];
            const left = firstStage(a);
            const right = firstStage(b);
            const stageOrder =
              left && right
                ? left.localeCompare(right, undefined, { numeric: true })
                : left
                  ? -1
                  : right
                    ? 1
                    : 0;
            if (stageOrder) return stageOrder;
          }
          return a.title.localeCompare(b.title);
        }),
    [documents, query, stageFilter],
  );
  const body = splitDocument(source).body;
  const prompt = useMemo(() => getDocumentMetadata(source, "").prompt, [source]);
  const headings = useMemo(() => headingsFromMarkdown(source), [source]);
  headingRecords.current = headings;
  const updateActiveHeading = useCallback((): void => {
    const observed = renderedHeadings.current;
    if (!observed.length) return;
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 1;
    const current = atBottom
      ? observed.at(-1)
      : observed
          .filter((element) => element.getBoundingClientRect().top <= Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sticky-stack-height")) + 1)
          .at(-1) ?? observed[0];
    if (current) setActiveHeadingId(current.id);
  }, []);
  useEffect(() => {
    window.addEventListener("scroll", updateActiveHeading, { passive: true });
    window.addEventListener("resize", updateActiveHeading);
    return () => {
      window.removeEventListener("scroll", updateActiveHeading);
      window.removeEventListener("resize", updateActiveHeading);
    };
  }, [updateActiveHeading]);
  const captureRenderedHeadings = useCallback((next: HTMLElement[]): void => {
    next.forEach((element, index) => {
      const heading = headingRecords.current[index];
      if (heading && element.id !== heading.id) element.id = heading.id;
    });
    const observed = next.filter((_, index) => headingRecords.current[index]);
    renderedHeadings.current = observed;
    headingObserver.current?.disconnect();
    if (observed.length) {
      headingObserver.current = new IntersectionObserver(updateActiveHeading, {
        rootMargin: "0px 0px -65% 0px",
      });
      observed.forEach((element) => headingObserver.current?.observe(element));
      updateActiveHeading();
    }
    if (mode === "run") {
      for (const anchor of document.querySelectorAll<HTMLAnchorElement>(".encounter-content a")) {
        const href = anchor.getAttribute("href");
        if (!href || /^(?:[a-z]+:|#|\/)/i.test(href)) continue;
        const match = /(?:^|\/)([a-z0-9][a-z0-9-]*)\.md(#[^?]*)?$/i.exec(href);
        const destination = match && documents.find(item => item.id === match[1]?.toLowerCase());
        if (destination) anchor.setAttribute("href", `${documentPath(destination.id)}${match?.[2] ?? ""}`);
      }
    }
    const scroll = pendingScroll.current;
    if (scroll && scroll.id === selectedId && ownerId === selectedId) {
      if (scroll.hash) {
        let id = scroll.hash.slice(1);
        try { id = decodeURIComponent(id); } catch { /* Leave malformed fragments as literal text. */ }
        const target = document.getElementById(id);
        if (target) { target.scrollIntoView({ behavior: "instant", block: "start" }); pendingScroll.current = undefined; }
      } else if (scroll.position !== undefined) {
        window.scrollTo({ top: scroll.position, behavior: "instant" });
        pendingScroll.current = undefined;
      } else pendingScroll.current = undefined;
    }
  }, [updateActiveHeading, documents, mode, ownerId, selectedId]);
  useEffect(() => {
    const element = toolbar.current;
    if (!element) return;
    const update = (): void => document.documentElement.style.setProperty("--sticky-stack-height", `${element.getBoundingClientRect().height}px`);
    const observer = new ResizeObserver(update);
    observer.observe(element); update();
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => headingObserver.current?.disconnect(), []);
  const navigateToHeading = (heading: OutlineHeading): void => {
    if (mode === "source") {
      const textarea = document.querySelector<HTMLTextAreaElement>("textarea[aria-label='Markdown source']");
      if (textarea) {
        const offset = source.slice(0, heading.offset).replace(/\r\n/g, "\n").length;
        textarea.focus(); textarea.setSelectionRange(offset, offset + heading.label.length);
        const lineHeight = Number.parseFloat(getComputedStyle(textarea).lineHeight) || 22;
        textarea.scrollTop = Math.max(0, textarea.value.slice(0, offset).split(/\r?\n/).length * lineHeight - textarea.clientHeight / 3);
      }
      return;
    }
    const target = document.getElementById(heading.id);
    target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    navigate(`${location.pathname}${location.search}#${encodeURIComponent(heading.id)}`, { replace: true });
    setActiveHeadingId(heading.id);
  };
  const insertCard = (card: CardRecord): void => {
    setSource(
      (current) =>
        `${current.replace(/\s*$/, "")}\n\n<GameCard type="${card.type}" slug="${card.slug}" />\n`,
    );
    setStatus("Card added to the draft. Save when ready.");
  };
  const discardNavigation = (): void => blocker.proceed?.();
  const saveNavigation = async (): Promise<void> => {
    if (savingNavigation) return;
    setSavingNavigation(true);
    try { if (await save()) blocker.proceed?.(); }
    finally { setSavingNavigation(false); }
  };
  const copyDraft = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("Draft copied to the clipboard.");
    } catch {
      setStatus("Could not copy the draft. Select it in Source mode instead.");
    }
  };
  const chooseNavigationPanel = (panel: NavigationPanel): void => {
    setNavigationPanel(panel);
    setPhoneNavigationOpen(true);
  };
  const navigateNavigationTabs = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    const panels: NavigationPanel[] = ["encounters", "outline"];
    const current = panels.findIndex((panel) => event.currentTarget.id === `navigation-tab-${panel}`);
    const next = event.key === "Home" ? 0 : event.key === "End" ? panels.length - 1 : event.key === "ArrowLeft" ? (current + panels.length - 1) % panels.length : event.key === "ArrowRight" ? (current + 1) % panels.length : -1;
    if (next < 0) return;
    event.preventDefault();
    chooseNavigationPanel(panels[next]);
    requestAnimationFrame(() => document.getElementById(`navigation-tab-${panels[next]}`)?.focus());
  };
  return (
    <>
      <main className="app-shell">
        <aside
          id="adventure-sidebar"
          className="sidebar"
        >
          <div className="navigation-compact-header">
            <button type="button" className="navigation-disclosure" aria-expanded={phoneNavigationOpen} aria-controls="navigation-content" onClick={() => setPhoneNavigationOpen((open) => !open)}>{phoneNavigationOpen ? "Hide navigation" : "Show navigation"}</button>
            <div className="navigation-tabs" role="tablist" aria-label="Document navigation">
              {(["encounters", "outline"] as const).map((panel) => <button key={panel} id={`navigation-tab-${panel}`} type="button" role="tab" aria-selected={navigationPanel === panel} aria-controls={`navigation-panel-${panel}`} tabIndex={navigationPanel === panel ? 0 : -1} onClick={() => chooseNavigationPanel(panel)} onKeyDown={navigateNavigationTabs}>{panel === "encounters" ? "Encounters" : "On this page"}</button>)}
            </div>
          </div>
          <div id="navigation-content" className="navigation-content" hidden={window.innerWidth < 720 && !phoneNavigationOpen}>
          <section id="navigation-panel-encounters" className="encounters-panel" role="tabpanel" aria-labelledby="navigation-tab-encounters" hidden={compactNavigation && navigationPanel !== "encounters"}>
          <p className="eyebrow">Local storyteller desk</p>
          <h1>Exiles of the Hungry Void</h1>
          <label className="search">
            <span className="visually-hidden">Find an encounter</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search encounters"
            />
          </label>
          <div className="stage-controls">
            <label>
              <span className="visually-hidden">Filter by stage</span>
              <select
                value={stageFilter}
                onChange={(event) => setStageFilter(event.target.value)}
              >
                <option value="">All stages</option>
                {stageOptions.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
                {documents.some(
                  (document) =>
                    document.kind === "encounter" && !document.stages?.length,
                ) ? (
                  <option value="__unassigned">Unassigned</option>
                ) : null}
              </select>
            </label>
          </div>
          {!visibleDocuments.some(
            (document) => document.kind === "encounter",
          ) ? (
            <p className="sidebar-empty" role="status">
              No encounters match these filters.
            </p>
          ) : null}
          <nav aria-label="Adventure documents">
            {(["encounter", "reference"] as const).map((kind) => {
              const group = visibleDocuments.filter(
                (document) => document.kind === kind,
              );
              return group.length ? (
                <section key={kind}>
                  <h2>{kind === "encounter" ? "Encounters" : "Reference"}</h2>
                  {[...group.reduce((groups, document) => {
                    const stage = kind === "reference" ? "" : stageFilter && stageFilter !== "__unassigned"
                      ? stageFilter
                      : [...(document.stages ?? [])].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))[0] ?? "Unassigned";
                    groups.set(stage, [...(groups.get(stage) ?? []), document]);
                    return groups;
                  }, new Map<string, DocumentSummary[]>())].map(([stage, entries]) => (
                    <div className="document-stage-group" key={stage}>
                      {stage ? <h3 className="stage-heading">{stage}</h3> : null}
                      {entries.map((document) => (
                        <Link
                          key={document.id}
                          to={documentPath(document.id)}
                          className={document.id === selectedId ? "document-link selected" : "document-link"}
                          aria-current={document.id === selectedId ? "page" : undefined}
                          title={document.duration ? `${document.title} (${document.duration})` : document.title}
                          onClick={(event) => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; if (document.id === selectedId) event.preventDefault(); else if (window.innerWidth < 720) setPhoneNavigationOpen(false); }}
                        >
                          <strong>{document.title}</strong>
                          {document.size ? <span className="document-size">{document.size}</span> : null}
                        </Link>
                      ))}
                    </div>
                  ))}
                </section>
              ) : null;
            })}
          </nav>
          </section>
          <section id="navigation-panel-outline" className="outline-panel" role="tabpanel" aria-labelledby="navigation-tab-outline" hidden={compactNavigation && navigationPanel !== "outline"}>
            <DocumentOutline headings={headings} activeId={activeHeadingId} onNavigate={navigateToHeading} expanded={compactNavigation ? true : outlineExpanded} onExpandedChange={() => setOutlineExpanded((expanded) => !expanded)} />
          </section>
          </div>
        </aside>
        <section className="workspace">
          <header className="workspace-header" ref={toolbar}>
            <div>
              <h2>{selected?.title ?? "Adventure files"}</h2>
              {selected?.diagnostics.length ? (
                <p className="warning">Metadata needs source repair.</p>
              ) : null}
              {cardDiagnostics.length ? <p className="warning">{cardDiagnostics.join(" ")}</p> : null}
            </div>
            <div className="controls">
              <Link to="/player-table">Player table</Link>
              {cardContentVersion ? <span className="catalog-version">Mighty Decks {cardContentVersion}</span> : null}
              {mode === "edit" ? (
                <CardPicker cards={cards} onAdd={insertCard} />
              ) : null}
              {__READ_ONLY__ ? <span>Read-only adventure viewer</span> : (
                <>
                  <div role="group" aria-label="Document mode">
                    {(["run", "edit", "source"] as const).map((candidate) => (
                      <button
                        key={candidate}
                        className={mode === candidate ? "active" : ""}
                        onClick={() => setMode(candidate)}
                      >
                        {candidate[0].toUpperCase() + candidate.slice(1)}
                      </button>
                    ))}
                  </div>
                  <button
                    className="save"
                    disabled={!dirty || ownerId !== selectedId}
                    onClick={() => void save()}
                  >
                    Save
                  </button>
                </>
              )}
            </div>
          </header>
          <p className={status === "Saved" ? "status saved" : "status"}>
            {status || (dirty ? "Unsaved changes" : "")}
            {loadError && selectedId ? <button className="reload" onClick={() => void loadDocumentById(selectedId)}>Retry</button> : null}
            {hasDiskConflict && selectedId && ownerId === selectedId ? (
              <>
                <button className="reload" onClick={() => void copyDraft()}>
                  Copy draft
                </button>
                <button
                  className="reload"
                  onClick={() => void loadDocumentById(selectedId)}
                >
                  Reload disk copy
                </button>
              </>
            ) : null}
          </p>
          {selected && ownerId === selectedId ? (
            <div className="document-frame" data-document={selectedId}>
              {mode === "source" ? (
                <textarea
                  aria-label="Markdown source"
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                  spellCheck={false}
                />
              ) : (
                <EditorErrorFallback source={source}>
                  <CueScope>
                    <EncounterEditor
                      key={`${selectedId}:${mode}`}
                      markdown={body}
                      prompt={prompt}
                      cards={cards}
                      editable={mode === "edit"}
                      onChange={(nextBody) =>
                        setSource(replaceBody(source, nextBody))
                      }
                      onHeadingsRendered={captureRenderedHeadings}
                    />
                  </CueScope>
                </EditorErrorFallback>
              )}
            </div>
          ) : (
            <div className="empty">{status}</div>
          )}
        </section>
      </main>
      {blocker.state === "blocked" ? (
        <div
          className="navigation-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Unsaved changes"
        >
          <h3>Save changes before opening another document?</h3>
          <p>Your current draft has not been saved.</p>
          <div>
            <button disabled={savingNavigation} onClick={() => void saveNavigation()}>Save changes</button>
            <button disabled={savingNavigation} onClick={discardNavigation}>Discard changes</button>
            <button disabled={savingNavigation} onClick={() => blocker.reset?.()}>Cancel</button>
          </div>
        </div>
      ) : null}
    </>
  );
};
