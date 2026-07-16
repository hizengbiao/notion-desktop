import type { ReactNode } from "react";
import type { Page, SyncSettings } from "../../lib/domain";
import type { ThemeMode } from "../../lib/theme/theme";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { SettingsPanel } from "./SettingsPanel";

interface Props {
  pages: Page[];
  selectedPageId: string;
  selectedTitle: string;
  sync: SyncSettings;
  theme: ThemeMode;
  settingsOpen: boolean;
  children: ReactNode;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (parentId?: string | null) => void;
  onArchivePage: (pageId: string) => void;
  onSearch: () => void;
  onToggleTheme: () => void;
  onToggleSettings: () => void;
  onUpdateSync: (sync: SyncSettings) => void;
}

export function AppShell(props: Props) {
  return (
    <main className="app-shell" role="application" aria-label="Notion Local">
      <Sidebar pages={props.pages} selectedPageId={props.selectedPageId} onSelectPage={props.onSelectPage} onCreatePage={props.onCreatePage} onArchivePage={props.onArchivePage} />
      <section className="main-pane">
        <TopBar title={props.selectedTitle} theme={props.theme} sync={props.sync} onToggleTheme={props.onToggleTheme} onSearch={props.onSearch} onSettings={props.onToggleSettings} />
        {props.children}
      </section>
      <SettingsPanel open={props.settingsOpen} sync={props.sync} onUpdateSync={props.onUpdateSync} onClose={props.onToggleSettings} />
    </main>
  );
}
