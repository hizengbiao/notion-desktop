import { isTauri } from "@tauri-apps/api/core";
import { createRepository, LocalWorkspaceRepository } from "./localRepository";
import { SqliteWorkspaceRepository } from "./sqliteRepository";
import type { WorkspaceRepository } from "./repository";

export function createTauriAwareRepository() {
  if (typeof localStorage !== "undefined" && localStorage.getItem("notion-local.force-startup-error") === "1") {
    localStorage.removeItem("notion-local.force-startup-error");
    return new ResilientWorkspaceRepository(new FailingRepository(), createRepository());
  }
  if (isTauri()) return new ResilientWorkspaceRepository(new SqliteWorkspaceRepository(), createRepository());
  return createRepository();
}

class ResilientWorkspaceRepository implements WorkspaceRepository {
  private active: WorkspaceRepository;
  private fallback: WorkspaceRepository;

  constructor(primary: WorkspaceRepository, fallback: WorkspaceRepository) {
    this.active = primary;
    this.fallback = fallback;
  }

  private async use<T>(operation: (repo: WorkspaceRepository) => Promise<T>): Promise<T> {
    try {
      return await operation(this.active);
    } catch (error) {
      console.error("Workspace storage failed; falling back to local browser storage.", error);
      this.active = this.fallback;
      return operation(this.active);
    }
  }

  load() { return this.use((repo) => repo.load()); }
  save(snapshot: Parameters<WorkspaceRepository["save"]>[0]) { return this.use((repo) => repo.save(snapshot)); }
  createPage(parentId?: Parameters<WorkspaceRepository["createPage"]>[0]) { return this.use((repo) => repo.createPage(parentId)); }
  updatePage(page: Parameters<WorkspaceRepository["updatePage"]>[0]) { return this.use((repo) => repo.updatePage(page)); }
  archivePage(pageId: string) { return this.use((repo) => repo.archivePage(pageId)); }
  upsertBlock(block: Parameters<WorkspaceRepository["upsertBlock"]>[0]) { return this.use((repo) => repo.upsertBlock(block)); }
  deleteBlock(blockId: string) { return this.use((repo) => repo.deleteBlock(blockId)); }
  addDatabaseRow(databaseId: string) { return this.use((repo) => repo.addDatabaseRow(databaseId)); }
  upsertDatabaseValue(value: Parameters<WorkspaceRepository["upsertDatabaseValue"]>[0]) { return this.use((repo) => repo.upsertDatabaseValue(value)); }
  addProperty(databaseId: string, type?: Parameters<WorkspaceRepository["addProperty"]>[1]) { return this.use((repo) => repo.addProperty(databaseId, type)); }
  updateSync(sync: Parameters<WorkspaceRepository["updateSync"]>[0]) { return this.use((repo) => repo.updateSync(sync)); }
  search(query: string) { return this.use((repo) => repo.search(query)); }
}

class FailingRepository extends LocalWorkspaceRepository {
  override async load(): Promise<never> {
    throw new Error("Forced startup failure");
  }
}
