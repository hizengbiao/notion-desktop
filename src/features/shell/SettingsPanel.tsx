import { CheckCircle2, Cloud, CloudOff, X } from "lucide-react";
import type { SyncSettings } from "../../lib/domain";
import { enableConvexSync, transitionSync } from "../sync/syncState";

interface Props {
  open: boolean;
  sync: SyncSettings;
  onUpdateSync: (sync: SyncSettings) => void;
  onClose: () => void;
}

export function SettingsPanel({ open, sync, onUpdateSync, onClose }: Props) {
  if (!open) return null;
  return (
    <aside className="settings-panel" aria-label="Settings">
      <div className="settings-header">
        <strong>Settings</strong>
        <button className="icon-button" onClick={onClose} aria-label="Close settings"><X size={16} /></button>
      </div>
      <section className="settings-section">
        <h2>Storage</h2>
        <div className="status-box">
          <CloudOff size={18} />
          <div><strong>SQLite-ready local workspace</strong><small>Local edits are saved before any sync attempt.</small></div>
        </div>
      </section>
      <section className="settings-section">
        <h2>Convex sync</h2>
        <label className="field-label">Convex deployment URL</label>
        <input
          className="settings-input"
          value={sync.convexUrl}
          placeholder="https://your-app.convex.cloud"
          onChange={(event) => onUpdateSync(enableConvexSync(sync, event.target.value))}
        />
        <div className="settings-actions">
          <button className="toolbar-button" onClick={() => onUpdateSync(transitionSync(sync, "syncing"))}><Cloud size={16} /> Test sync</button>
          <button className="toolbar-button" onClick={() => onUpdateSync(transitionSync(sync, "synced"))}><CheckCircle2 size={16} /> Mark synced</button>
        </div>
        <p className="settings-note">Convex is optional. Leaving this blank keeps the app fully local.</p>
      </section>
    </aside>
  );
}
