import { Moon, Search, Settings, Sun } from "lucide-react";
import type { SyncSettings } from "../../lib/domain";
import type { ThemeMode } from "../../lib/theme/theme";

interface Props {
  title: string;
  theme: ThemeMode;
  sync: SyncSettings;
  onToggleTheme: () => void;
  onSearch: () => void;
  onSettings: () => void;
}

export function TopBar({ title, theme, sync, onToggleTheme, onSearch, onSettings }: Props) {
  return (
    <header className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-actions">
        <span className={`sync-pill ${sync.status}`}>{sync.status === "local-only" ? "Local only" : sync.status}</span>
        <button className="toolbar-button" onClick={onSearch}><Search size={16} /> Search</button>
        <button className="icon-button" onClick={onToggleTheme} aria-label="Toggle theme">{theme === "light" ? <Moon size={16} /> : <Sun size={16} />}</button>
        <button className="icon-button" onClick={onSettings} aria-label="Open settings"><Settings size={16} /></button>
      </div>
    </header>
  );
}
