import { Search, X } from "lucide-react";
import type { SearchResult, WorkspaceSnapshot } from "../../lib/domain";
import { searchSnapshot } from "./searchIndex";

interface Props {
  open: boolean;
  query: string;
  snapshot: WorkspaceSnapshot;
  onQuery: (query: string) => void;
  onClose: () => void;
  onOpenPage: (pageId: string) => void;
}

export function SearchDialog({ open, query, snapshot, onQuery, onClose, onOpenPage }: Props) {
  if (!open) return null;
  const results: SearchResult[] = searchSnapshot(snapshot, query);
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="search-dialog" role="dialog" aria-label="Search workspace" onMouseDown={(event) => event.stopPropagation()}>
        <div className="search-input-row">
          <Search size={18} />
          <input autoFocus value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search pages, blocks, and table rows" aria-label="Search" />
          <button className="icon-button" onClick={onClose} aria-label="Close search"><X size={16} /></button>
        </div>
        <div className="search-results">
          {results.map((result) => (
            <button key={`${result.type}-${result.id}`} className="search-result" onClick={() => { onOpenPage(result.pageId); onClose(); }}>
              <span>{result.title}</span>
              <small>{result.context}</small>
            </button>
          ))}
          {query && results.length === 0 ? <p className="empty-state">No results</p> : null}
        </div>
      </section>
    </div>
  );
}
