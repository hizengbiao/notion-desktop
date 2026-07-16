import { nanoid } from "nanoid";
import type { Block, DatabaseProperty, DatabaseRow, DatabaseValue, Id, Page, SearchResult, SyncSettings, WorkspaceSnapshot } from "../domain";
import { nowIso } from "../domain";
import { createLocalSyncState, markDirty } from "../../features/sync/syncState";
import { searchSnapshot } from "../../features/search/searchIndex";
import type { WorkspaceRepository } from "./repository";

const STORAGE_KEY = "notion-local.workspace.v1";

function page(id: string, title: string, icon: string, parentId: Id | null = null, isFavorite = false): Page {
  const now = nowIso();
  return { id, title, icon, parentId, cover: "#f3f0ea", isFavorite, isArchived: false, createdAt: now, updatedAt: now, lastOpenedAt: now };
}

function block(id: string, pageId: string, type: Block["type"], content: Block["content"], position: number): Block {
  const now = nowIso();
  return { id, pageId, type, content, position, parentBlockId: null, createdAt: now, updatedAt: now };
}

export function createSeedSnapshot(): WorkspaceSnapshot {
  const now = nowIso();
  const pages = [
    page("home", "Home dashboard", "⌂", null, true),
    page("projects", "Projects", "▦", null, true),
    page("notes", "Meeting notes", "✎"),
    page("inbox", "Inbox", "◇"),
    page("row-roadmap", "Desktop app roadmap", "□", "projects"),
    page("row-research", "Notion research", "□", "projects"),
    page("row-launch", "Launch checklist", "□", "projects"),
  ];
  const blocks: Block[] = [
    block("b-home-h1", "home", "heading1", { text: "Personal workspace" }, 0),
    block("b-home-p", "home", "paragraph", { text: "Capture notes, plan projects, and shape structured tables locally." }, 1),
    block("b-home-callout", "home", "callout", { text: "Local-first: everything here works without Convex configured.", tone: "info" }, 2),
    block("b-home-db", "home", "database", { databaseId: "db-projects" }, 3),
    block("b-notes-h1", "notes", "heading1", { text: "Meeting notes" }, 0),
    block("b-notes-todo", "notes", "todo", { text: "Convert action items into database rows", checked: false }, 1),
    block("b-inbox", "inbox", "paragraph", { text: "" }, 0),
    block("b-row-roadmap", "row-roadmap", "paragraph", { text: "Scope the editor, database views, storage, and Windows packaging." }, 0),
  ];
  const properties: DatabaseProperty[] = [
    { id: "prop-title", databaseId: "db-projects", name: "Name", type: "title", config: {}, position: 0 },
    {
      id: "prop-status",
      databaseId: "db-projects",
      name: "Status",
      type: "status",
      config: { options: [{ id: "todo", name: "Todo", color: "gray" }, { id: "doing", name: "Doing", color: "blue" }, { id: "done", name: "Done", color: "green" }] },
      position: 1,
    },
    { id: "prop-due", databaseId: "db-projects", name: "Due", type: "date", config: {}, position: 2 },
    { id: "prop-priority", databaseId: "db-projects", name: "Priority", type: "select", config: { options: [{ id: "high", name: "High", color: "red" }, { id: "normal", name: "Normal", color: "blue" }] }, position: 3 },
    { id: "prop-done", databaseId: "db-projects", name: "Ready", type: "checkbox", config: {}, position: 4 },
  ];
  const rows: DatabaseRow[] = [
    { id: "row-1", databaseId: "db-projects", pageId: "row-roadmap", position: 0, createdAt: now, updatedAt: now },
    { id: "row-2", databaseId: "db-projects", pageId: "row-research", position: 1, createdAt: now, updatedAt: now },
    { id: "row-3", databaseId: "db-projects", pageId: "row-launch", position: 2, createdAt: now, updatedAt: now },
  ];
  const values: DatabaseValue[] = [
    { rowId: "row-1", propertyId: "prop-title", value: "Desktop app roadmap" },
    { rowId: "row-1", propertyId: "prop-status", value: "Doing" },
    { rowId: "row-1", propertyId: "prop-due", value: "2026-07-12" },
    { rowId: "row-1", propertyId: "prop-priority", value: "High" },
    { rowId: "row-1", propertyId: "prop-done", value: false },
    { rowId: "row-2", propertyId: "prop-title", value: "Notion research" },
    { rowId: "row-2", propertyId: "prop-status", value: "Done" },
    { rowId: "row-2", propertyId: "prop-due", value: "2026-07-05" },
    { rowId: "row-2", propertyId: "prop-priority", value: "Normal" },
    { rowId: "row-2", propertyId: "prop-done", value: true },
    { rowId: "row-3", propertyId: "prop-title", value: "Launch checklist" },
    { rowId: "row-3", propertyId: "prop-status", value: "Todo" },
    { rowId: "row-3", propertyId: "prop-due", value: "2026-07-20" },
    { rowId: "row-3", propertyId: "prop-priority", value: "High" },
    { rowId: "row-3", propertyId: "prop-done", value: false },
  ];
  return {
    pages,
    blocks,
    databases: [{ id: "db-projects", sourcePageId: "home", name: "Projects", createdAt: now, updatedAt: now }],
    properties,
    views: [
      { id: "view-table", databaseId: "db-projects", name: "Table", layout: "table", position: 0, config: { visiblePropertyIds: properties.map((property) => property.id), filters: [], sorts: [], boardGroupPropertyId: "prop-status" } },
      { id: "view-list", databaseId: "db-projects", name: "List", layout: "list", position: 1, config: { visiblePropertyIds: ["prop-status", "prop-due", "prop-priority"], filters: [], sorts: [], boardGroupPropertyId: "prop-status" } },
      { id: "view-board", databaseId: "db-projects", name: "Board", layout: "board", position: 2, config: { visiblePropertyIds: ["prop-due", "prop-priority"], filters: [], sorts: [], boardGroupPropertyId: "prop-status" } },
    ],
    rows,
    values,
    attachments: [],
    sync: createLocalSyncState(),
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export class LocalWorkspaceRepository implements WorkspaceRepository {
  private snapshot: WorkspaceSnapshot;
  private persist: boolean;

  constructor(seed?: WorkspaceSnapshot, persist = true) {
    this.persist = persist;
    const stored = persist && typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    this.snapshot = stored ? JSON.parse(stored) : clone(seed ?? createSeedSnapshot());
  }

  async load() {
    return clone(this.snapshot);
  }

  async save(snapshot: WorkspaceSnapshot) {
    this.snapshot = clone(snapshot);
    if (this.persist && typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot));
  }

  private async commit(mutator: (snapshot: WorkspaceSnapshot) => void) {
    const next = clone(this.snapshot);
    mutator(next);
    next.sync = markDirty(next.sync);
    await this.save(next);
  }

  async createPage(parentId: Id | null = null) {
    const newPage = page(`page-${nanoid(8)}`, "Untitled", "□", parentId);
    await this.commit((snapshot) => snapshot.pages.push(newPage));
    return clone(newPage);
  }

  async updatePage(updated: Page) {
    await this.commit((snapshot) => {
      snapshot.pages = snapshot.pages.map((item) => (item.id === updated.id ? { ...updated, updatedAt: nowIso() } : item));
    });
    return clone(updated);
  }

  async archivePage(pageId: Id) {
    await this.commit((snapshot) => {
      snapshot.pages = snapshot.pages.map((item) => (item.id === pageId ? { ...item, isArchived: true, updatedAt: nowIso() } : item));
    });
  }

  async upsertBlock(block: Block) {
    await this.commit((snapshot) => {
      const index = snapshot.blocks.findIndex((item) => item.id === block.id);
      if (index >= 0) snapshot.blocks[index] = { ...block, updatedAt: nowIso() };
      else snapshot.blocks.push({ ...block, createdAt: nowIso(), updatedAt: nowIso() });
    });
    return clone(block);
  }

  async deleteBlock(blockId: Id) {
    await this.commit((snapshot) => {
      snapshot.blocks = snapshot.blocks.filter((block) => block.id !== blockId);
    });
  }

  async addDatabaseRow(databaseId: Id) {
    await this.commit((snapshot) => {
      const database = snapshot.databases.find((item) => item.id === databaseId);
      const titleProperty = snapshot.properties.find((item) => item.databaseId === databaseId && item.type === "title");
      const rowId = `row-${nanoid(8)}`;
      const rowPage = page(`page-${nanoid(8)}`, "New row", "□", database?.sourcePageId ?? null);
      snapshot.pages.push(rowPage);
      snapshot.rows.push({ id: rowId, databaseId, pageId: rowPage.id, position: snapshot.rows.filter((row) => row.databaseId === databaseId).length, createdAt: nowIso(), updatedAt: nowIso() });
      if (titleProperty) snapshot.values.push({ rowId, propertyId: titleProperty.id, value: "New row" });
    });
    return this.load();
  }

  async upsertDatabaseValue(value: DatabaseValue) {
    await this.commit((snapshot) => {
      const index = snapshot.values.findIndex((item) => item.rowId === value.rowId && item.propertyId === value.propertyId);
      if (index >= 0) snapshot.values[index] = value;
      else snapshot.values.push(value);
      const titleProperty = snapshot.properties.find((item) => item.id === value.propertyId && item.type === "title");
      const row = snapshot.rows.find((item) => item.id === value.rowId);
      if (titleProperty && row) {
        snapshot.pages = snapshot.pages.map((pageItem) => (pageItem.id === row.pageId ? { ...pageItem, title: String(value.value || "Untitled"), updatedAt: nowIso() } : pageItem));
      }
    });
  }

  async addProperty(databaseId: Id, type: DatabaseProperty["type"] = "text") {
    await this.commit((snapshot) => {
      const property: DatabaseProperty = { id: `prop-${nanoid(8)}`, databaseId, name: "New property", type, config: {}, position: snapshot.properties.filter((item) => item.databaseId === databaseId).length };
      snapshot.properties.push(property);
      snapshot.views = snapshot.views.map((view) => (view.databaseId === databaseId ? { ...view, config: { ...view.config, visiblePropertyIds: [...view.config.visiblePropertyIds, property.id] } } : view));
    });
    return this.load();
  }

  async updateSync(sync: SyncSettings) {
    await this.save({ ...this.snapshot, sync });
  }

  async search(query: string): Promise<SearchResult[]> {
    return searchSnapshot(this.snapshot, query);
  }
}

export function createRepository() {
  return new LocalWorkspaceRepository();
}
