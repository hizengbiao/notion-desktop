import { FilePlus, Star, Trash2 } from "lucide-react";
import type { Page } from "../../lib/domain";

interface Props {
  pages: Page[];
  selectedPageId: string;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (parentId?: string | null) => void;
  onArchivePage: (pageId: string) => void;
}

export function Sidebar({ pages, selectedPageId, onSelectPage, onCreatePage, onArchivePage }: Props) {
  const activePages = pages.filter((page) => !page.isArchived);
  const favorites = activePages.filter((page) => page.isFavorite);
  const roots = activePages.filter((page) => !page.parentId);

  const renderPage = (page: Page, depth = 0) => {
    const children = activePages.filter((child) => child.parentId === page.id);
    return (
      <div key={page.id}>
        <div className={`page-row ${selectedPageId === page.id ? "selected" : ""}`} style={{ paddingLeft: 12 + depth * 14 }}>
          <button onClick={() => onSelectPage(page.id)} title={page.title}><span>{page.icon}</span>{page.title}</button>
          <button className="row-icon" onClick={() => onCreatePage(page.id)} aria-label={`New child page under ${page.title}`}><FilePlus size={14} /></button>
          <button className="row-icon" onClick={() => onArchivePage(page.id)} aria-label={`Archive ${page.title}`}><Trash2 size={14} /></button>
        </div>
        {children.map((child) => renderPage(child, depth + 1))}
      </div>
    );
  };

  return (
    <aside className="sidebar">
      <div className="workspace-title">
        <div className="workspace-mark">NL</div>
        <div><strong>Notion Local</strong><small>Personal workspace</small></div>
      </div>
      <button className="new-page-button" onClick={() => onCreatePage(null)}><FilePlus size={16} /> New page</button>
      <section className="sidebar-section">
        <h2><Star size={13} /> Favorites</h2>
        {favorites.map((page) => (
          <button key={page.id} className={`favorite-row ${selectedPageId === page.id ? "selected" : ""}`} onClick={() => onSelectPage(page.id)}>
            <span>{page.icon}</span>{page.title}
          </button>
        ))}
      </section>
      <section className="sidebar-section">
        <h2>Pages</h2>
        {roots.map((page) => renderPage(page))}
      </section>
    </aside>
  );
}
