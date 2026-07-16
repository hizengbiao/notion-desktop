export type Id = string;

export type BlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "todo"
  | "quote"
  | "callout"
  | "divider"
  | "image"
  | "file"
  | "table"
  | "subpage"
  | "database";

export type PropertyType = "title" | "text" | "number" | "status" | "select" | "multiSelect" | "date" | "checkbox" | "url";
export type ViewLayout = "table" | "list" | "board";
export type SyncStatus = "local-only" | "syncing" | "synced" | "paused" | "error";

export interface Page {
  id: Id;
  parentId: Id | null;
  title: string;
  icon: string;
  cover: string;
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string;
}

export interface Block {
  id: Id;
  pageId: Id;
  parentBlockId?: Id | null;
  type: BlockType;
  content: Record<string, unknown>;
  position: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SelectOption {
  id: Id;
  name: string;
  color: string;
}

export interface DatabaseProperty {
  id: Id;
  databaseId: Id;
  name: string;
  type: PropertyType;
  config: {
    options?: SelectOption[];
  };
  position: number;
}

export interface DatabaseView {
  id: Id;
  databaseId: Id;
  name: string;
  layout: ViewLayout;
  config: {
    visiblePropertyIds: Id[];
    filters: DatabaseFilter[];
    sorts: DatabaseSort[];
    boardGroupPropertyId?: Id;
  };
  position: number;
}

export interface Database {
  id: Id;
  sourcePageId: Id;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseRow {
  id: Id;
  databaseId: Id;
  pageId: Id;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseValue {
  rowId: Id;
  propertyId: Id;
  value: unknown;
}

export interface Attachment {
  id: Id;
  localPath: string;
  mimeType: string;
  originalName: string;
  createdAt: string;
}

export interface SyncSettings {
  enabled: boolean;
  convexUrl: string;
  status: SyncStatus;
  lastSyncedAt?: string;
  error?: string;
  dirtyCount: number;
}

export interface DatabaseFilter {
  id: Id;
  propertyId: Id;
  operator: "contains" | "equals" | "checked" | "unchecked" | "before" | "after" | "empty" | "notEmpty";
  value?: unknown;
}

export interface DatabaseSort {
  id: Id;
  propertyId: Id;
  direction: "asc" | "desc";
}

export interface WorkspaceSnapshot {
  pages: Page[];
  blocks: Block[];
  databases: Database[];
  properties: DatabaseProperty[];
  views: DatabaseView[];
  rows: DatabaseRow[];
  values: DatabaseValue[];
  attachments: Attachment[];
  sync: SyncSettings;
}

export interface SearchResult {
  id: Id;
  type: "page" | "block" | "row";
  pageId: Id;
  title: string;
  context: string;
  score: number;
}

export function nowIso() {
  return new Date().toISOString();
}
