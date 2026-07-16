import type { Block, DatabaseProperty, DatabaseValue, Id, Page, SearchResult, SyncSettings, WorkspaceSnapshot } from "../domain";

export interface WorkspaceRepository {
  load(): Promise<WorkspaceSnapshot>;
  save(snapshot: WorkspaceSnapshot): Promise<void>;
  createPage(parentId?: Id | null): Promise<Page>;
  updatePage(page: Page): Promise<Page>;
  archivePage(pageId: Id): Promise<void>;
  upsertBlock(block: Block): Promise<Block>;
  deleteBlock(blockId: Id): Promise<void>;
  addDatabaseRow(databaseId: Id): Promise<WorkspaceSnapshot>;
  upsertDatabaseValue(value: DatabaseValue): Promise<void>;
  addProperty(databaseId: Id, type?: DatabaseProperty["type"]): Promise<WorkspaceSnapshot>;
  updateSync(sync: SyncSettings): Promise<void>;
  search(query: string): Promise<SearchResult[]>;
}
