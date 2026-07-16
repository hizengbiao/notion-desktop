import { isTauri } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";
import type { Block, DatabaseProperty, DatabaseValue, Id, Page, SearchResult, SyncSettings, WorkspaceSnapshot } from "../domain";
import { createSeedSnapshot, LocalWorkspaceRepository } from "./localRepository";
import type { WorkspaceRepository } from "./repository";

export class SqliteWorkspaceRepository implements WorkspaceRepository {
  private dbPromise: Promise<Awaited<ReturnType<typeof Database.load>>>;
  private memory: LocalWorkspaceRepository | null = null;

  constructor() {
    if (!isTauri()) throw new Error("SQLite repository can only run inside Tauri");
    this.dbPromise = Database.load("sqlite:notion-local.db");
  }

  private async db() {
    const db = await this.dbPromise;
    await db.execute("CREATE TABLE IF NOT EXISTS workspace_state (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, updated_at TEXT NOT NULL)");
    return db;
  }

  private async delegate() {
    if (this.memory) return this.memory;
    const db = await this.db();
    const rows = await db.select<Array<{ snapshot: string }>>("SELECT snapshot FROM workspace_state WHERE id = $1", ["default"]);
    const snapshot = rows[0]?.snapshot ? (JSON.parse(rows[0].snapshot) as WorkspaceSnapshot) : createSeedSnapshot();
    this.memory = new LocalWorkspaceRepository(snapshot, false);
    if (!rows[0]) await this.save(snapshot);
    return this.memory;
  }

  async load() {
    return (await this.delegate()).load();
  }

  async save(snapshot: WorkspaceSnapshot) {
    if (this.memory) await this.memory.save(snapshot);
    const db = await this.db();
    await db.execute("INSERT INTO workspace_state (id, snapshot, updated_at) VALUES ($1, $2, $3) ON CONFLICT(id) DO UPDATE SET snapshot = excluded.snapshot, updated_at = excluded.updated_at", [
      "default",
      JSON.stringify(snapshot),
      new Date().toISOString(),
    ]);
  }

  async createPage(parentId?: Id | null): Promise<Page> {
    const delegate = await this.delegate();
    const result = await delegate.createPage(parentId);
    await this.save(await delegate.load());
    return result;
  }

  async updatePage(page: Page): Promise<Page> {
    const delegate = await this.delegate();
    const result = await delegate.updatePage(page);
    await this.save(await delegate.load());
    return result;
  }

  async archivePage(pageId: Id): Promise<void> {
    const delegate = await this.delegate();
    await delegate.archivePage(pageId);
    await this.save(await delegate.load());
  }

  async upsertBlock(block: Block): Promise<Block> {
    const delegate = await this.delegate();
    const result = await delegate.upsertBlock(block);
    await this.save(await delegate.load());
    return result;
  }

  async deleteBlock(blockId: Id): Promise<void> {
    const delegate = await this.delegate();
    await delegate.deleteBlock(blockId);
    await this.save(await delegate.load());
  }

  async addDatabaseRow(databaseId: Id): Promise<WorkspaceSnapshot> {
    const delegate = await this.delegate();
    const result = await delegate.addDatabaseRow(databaseId);
    await this.save(result);
    return result;
  }

  async upsertDatabaseValue(value: DatabaseValue): Promise<void> {
    const delegate = await this.delegate();
    await delegate.upsertDatabaseValue(value);
    await this.save(await delegate.load());
  }

  async addProperty(databaseId: Id, type?: DatabaseProperty["type"]): Promise<WorkspaceSnapshot> {
    const delegate = await this.delegate();
    const result = await delegate.addProperty(databaseId, type);
    await this.save(result);
    return result;
  }

  async updateSync(sync: SyncSettings): Promise<void> {
    const delegate = await this.delegate();
    await delegate.updateSync(sync);
    await this.save(await delegate.load());
  }

  async search(query: string): Promise<SearchResult[]> {
    return (await this.delegate()).search(query);
  }
}
