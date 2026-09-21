import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EncounterEditor } from "./EncounterEditor.js";
import { EditorErrorFallback } from "./EditorErrorFallback.js";
import { DocumentOutline } from "./DocumentOutline.js";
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

type Mode = "run" | "edit" | "source";
type NavigationPanel = "encounters" | "outline";
const matches = (document: DocumentSummary, query: string): boolean =>
  `${document.title} ${document.size ?? ""} ${document.duration ?? ""} ${document.stages?.join(" ") ?? ""}`
    .toLocaleLowerCase()
    .includes(query.toLocaleLowerCase());
export const App = (): JSX.Element => {
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [cards, setCards] = useState<CardRecord[]>([]);
  const [cardContentVersion, setCardContentVersion] = useState("");
  const [cardDiagnostics, setCardDiagnostics] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [source, setSource] = useState("");
  const [version, setVersion] = useState("");
  const [savedSource, setSavedSource] = useState("");
  const [mode, setMode] = useState<Mode>("run");
  const [query, setQuery] = useState("");
  const [insertCardKey, setInsertCardKey] = useState("");
  const [status, setStatus] = useState("Loading documents...");
  const [hasDiskConflict, setHasDiskConflict] = useState(false);
  const [pendingDocumentId, setPendingDocumentId] = useState<string | null>(
    null,
  );
  const loadRequest = useRef(0);
  const latestSource = useRef(source);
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
  const selected =
    documents.find((document) => document.id === selectedId) ?? null;
  const dirty = source !== savedSource;
  useEffect(() => {
    latestSource.current = source;
  }, [source]);
  const loadDocumentById = async (id: string): Promise<boolean> => {
    const request = ++loadRequest.current;
    setStatus("Loading...");
    try {
      const document = await loadDocument(id);
      if (request !== loadRequest.current) return false;
      setSelectedId(id);
      setSource(document.source);
      setSavedSource(document.source);
      setVersion(document.version);
      setHasDiskConflict(false);
      window.history.replaceState(
        null,
        "",
        `?document=${encodeURIComponent(id)}`,
      );
      setStatus("");
      return true;
    } catch {
      if (request === loadRequest.current)
        setStatus("Could not load this document.");
      return false;
    }
  };
  const selectDocument = async (id: string): Promise<boolean> => {
    if (dirty && selectedId && id !== selectedId) {
      setPendingDocumentId(id);
      return false;
    }
    return loadDocumentById(id);
  };
  useEffect(() => {
    void Promise.all([listDocuments(), loadCards()])
      .then(([nextDocuments, catalog]) => {
        setDocuments(nextDocuments);
        setCards(catalog.cards);
        setCardContentVersion(catalog.contentVersion);
        setCardDiagnostics(catalog.diagnostics);
        const requested = new URLSearchParams(window.location.search).get(
          "document",
        );
        const initial =
          nextDocuments.find((document) => document.id === requested) ??
          nextDocuments[0];
        if (initial) void selectDocument(initial.id);
        else setStatus("No Markdown documents found in encounters.");
      })
      .catch(() => setStatus(__READ_ONLY__ ? "The adventure could not be loaded." : "The local editor API is unavailable."));
  }, []);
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
    const draft = source;
    const draftVersion = version;
    setStatus("Saving...");
    try {
      const saved = await saveDocument(selectedId, draft, draftVersion);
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
      if (!selectedId) return;
      void loadDocument(selectedId)
        .then((disk) => {
          if (disk.version === version) return;
          if (dirty) {
            setStatus("This file changed on disk while your draft is open.");
            setHasDiskConflict(true);
          } else void loadDocumentById(selectedId);
        })
        .catch(() => undefined);
    };
    window.addEventListener("focus", recheckDisk);
    return () => window.removeEventListener("focus", recheckDisk);
  }, [selectedId, version, dirty]);
  useEffect(() => {
    const followLocalLink = (event: MouseEvent): void => {
      const anchor = (
        event.target as Element | null
      )?.closest<HTMLAnchorElement>(".encounter-content a");
      const href = anchor?.getAttribute("href");
      if (!href || /^(?:[a-z]+:|#|\/)/i.test(href)) return;
      const match = /(?:^|\/)([a-z0-9][a-z0-9-]*)\.md(?:#.*)?$/i.exec(href);
      const destination =
        match &&
        documents.find((document) => document.id === match[1]?.toLowerCase());
      if (!destination) return;
      event.preventDefault();
      void selectDocument(destination.id);
    };
    document.addEventListener("click", followLocalLink);
    return () => document.removeEventListener("click", followLocalLink);
  }, [documents, dirty, selectedId, source, version]);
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
    if (!observed.length) return;
    renderedHeadings.current = observed;
    headingObserver.current?.disconnect();
    headingObserver.current = new IntersectionObserver(updateActiveHeading, {
      rootMargin: "0px 0px -65% 0px",
    });
    observed.forEach((element) => headingObserver.current?.observe(element));
    updateActiveHeading();
  }, [updateActiveHeading]);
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
    window.history.replaceState(null, "", `${window.location.search}#${encodeURIComponent(heading.id)}`);
    setActiveHeadingId(heading.id);
  };
  const insertCard = (): void => {
    const card = cards.find((entry) => entry.id === insertCardKey);
    if (!card) return;
    setSource(
      (current) =>
        `${current.replace(/\s*$/, "")}\n\n<GameCard type="${card.type}" slug="${card.slug}" />\n`,
    );
    setStatus("Card added to the draft. Save when ready.");
  };
  const discardNavigation = (): void => {
    const destination = pendingDocumentId;
    setPendingDocumentId(null);
    if (destination) void loadDocumentById(destination);
  };
  const saveNavigation = async (): Promise<void> => {
    const destination = pendingDocumentId;
    if (!destination || !(await save())) return;
    setPendingDocumentId(null);
    await loadDocumentById(destination);
  };
  const copyDraft = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("Draft copied to the clipboard.");
    } catch {
      setStatus("Could not copy the draft. Select it in Source mode instead.");
    }
  };
  const selectDocumentFromNavigation = async (id: string): Promise<void> => {
    const changed = await selectDocument(id);
    if (changed && window.innerWidth < 720) setPhoneNavigationOpen(false);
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
                        <button
                          key={document.id}
                          className={document.id === selectedId ? "document-link selected" : "document-link"}
                          aria-current={document.id === selectedId ? "page" : undefined}
                          title={document.duration ? `${document.title} (${document.duration})` : document.title}
                          onClick={() => void selectDocumentFromNavigation(document.id)}
                        >
                          <strong>{document.title}</strong>
                          {document.size ? <span className="document-size">{document.size}</span> : null}
                        </button>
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
              {cardContentVersion ? <span className="catalog-version">Mighty Decks {cardContentVersion}</span> : null}
              {mode === "edit" ? (
                <>
                  <select
                    aria-label="Insert card"
                    value={insertCardKey}
                    onChange={(event) => setInsertCardKey(event.target.value)}
                  >
                    <option value="">Insert a card...</option>
                    {cards.map((card) => (
                      <option
                        key={card.id}
                        value={card.id}
                      >
                        {card.type.replace("Card", "")} / {card.title} · {card.family}
                      </option>
                    ))}
                  </select>
                  <button onClick={insertCard} disabled={!insertCardKey}>
                    Add card
                  </button>
                </>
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
                    disabled={!dirty || !selectedId}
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
            {hasDiskConflict && selectedId ? (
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
          {selected ? (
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
                </EditorErrorFallback>
              )}
            </div>
          ) : (
            <div className="empty">{status}</div>
          )}
        </section>
      </main>
      {pendingDocumentId ? (
        <div
          className="navigation-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Unsaved changes"
        >
          <h3>Save changes before opening another document?</h3>
          <p>Your current draft has not been saved.</p>
          <div>
            <button onClick={() => void saveNavigation()}>Save changes</button>
            <button onClick={discardNavigation}>Discard changes</button>
            <button onClick={() => setPendingDocumentId(null)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </>
  );
};
