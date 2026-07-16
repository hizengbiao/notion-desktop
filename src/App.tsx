import { useEffect, useMemo, useState } from "react";
import type { Attachment, DatabaseValue, Page, SyncSettings, WorkspaceSnapshot } from "./lib/domain";
import { applyTheme, readTheme, type ThemeMode } from "./lib/theme/theme";
import { createTauriAwareRepository } from "./lib/storage/tauriRepository";
import { AppShell } from "./features/shell/AppShell";
import { PageEditor } from "./features/pages/PageEditor";
import { SearchDialog } from "./features/search/SearchDialog";
import "./styles.css";

export default function App() {
  const [repository] = useState(() => createTauriAwareRepository());
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot | null>(null);
  const [selectedPageId, setSelectedPageId] = useState("home");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<ThemeMode>(() => readTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    repository.load().then((loaded) => {
      setSnapshot(loaded);
      setSelectedPageId(loaded.pages.find((page) => page.id === "home")?.id ?? loaded.pages[0]?.id);
    });
  }, []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const selectedPage = useMemo(() => snapshot?.pages.find((page) => page.id === selectedPageId && !page.isArchived) ?? snapshot?.pages.find((page) => !page.isArchived), [snapshot, selectedPageId]);

  async function commit(next: WorkspaceSnapshot) {
    setSnapshot(next);
    await repository.save(next);
  }

  async function createPage(parentId: string | null = null) {
    const page = await repository.createPage(parentId);
    const next = await repository.load();
    setSnapshot(next);
    setSelectedPageId(page.id);
  }

  async function updatePage(page: Page) {
    const next = { ...snapshot!, pages: snapshot!.pages.map((item) => (item.id === page.id ? page : item)) };
    await commit(next);
  }

  async function archivePage(pageId: string) {
    await repository.archivePage(pageId);
    const next = await repository.load();
    setSnapshot(next);
    if (selectedPageId === pageId) setSelectedPageId(next.pages.find((page) => !page.isArchived)?.id ?? "");
  }

  async function addRow(databaseId: string) {
    const next = await repository.addDatabaseRow(databaseId);
    setSnapshot(next);
  }

  async function addProperty(databaseId: string) {
    const next = await repository.addProperty(databaseId);
    setSnapshot(next);
  }

  async function upsertValue(value: DatabaseValue) {
    await repository.upsertDatabaseValue(value);
    setSnapshot(await repository.load());
  }

  async function updateSync(sync: SyncSettings) {
    await repository.updateSync(sync);
    setSnapshot(await repository.load());
  }

  async function addAttachment(attachment: Attachment) {
    if (!snapshot) return;
    if (!snapshot.attachments.some((item) => item.id === attachment.id)) {
      await commit({ ...snapshot, attachments: [...snapshot.attachments, attachment] });
    }
  }

  if (!snapshot || !selectedPage) {
    return <main className="loading-shell" role="status">Loading workspace...</main>;
  }

  return (
    <>
      <AppShell
        pages={snapshot.pages}
        selectedPageId={selectedPage.id}
        selectedTitle={selectedPage.title}
        sync={snapshot.sync}
        theme={theme}
        settingsOpen={settingsOpen}
        onSelectPage={setSelectedPageId}
        onCreatePage={createPage}
        onArchivePage={archivePage}
        onSearch={() => setSearchOpen(true)}
        onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
        onToggleSettings={() => setSettingsOpen((open) => !open)}
        onUpdateSync={updateSync}
      >
        <PageEditor page={selectedPage} snapshot={snapshot} onSnapshot={commit} onUpdatePage={updatePage} onAddRow={addRow} onAddProperty={addProperty} onValue={(rowId, propertyId, value) => upsertValue({ rowId, propertyId, value })} onOpenPage={setSelectedPageId} onAddAttachment={addAttachment} />
      </AppShell>
      <SearchDialog open={searchOpen} query={searchQuery} snapshot={snapshot} onQuery={setSearchQuery} onClose={() => setSearchOpen(false)} onOpenPage={setSelectedPageId} />
    </>
  );
}
