import { describe, expect, it } from "vitest";
import { LocalWorkspaceRepository, createSeedSnapshot } from "./localRepository";

describe("LocalWorkspaceRepository", () => {
  it("creates pages, rows, values, and search results", async () => {
    const repo = new LocalWorkspaceRepository(createSeedSnapshot(), false);
    const page = await repo.createPage(null);
    expect(page.title).toBe("Untitled");
    await repo.updatePage({ ...page, title: "Research vault" });
    await repo.addDatabaseRow("db-projects");
    const snapshot = await repo.load();
    const row = snapshot.rows.at(-1)!;
    await repo.upsertDatabaseValue({ rowId: row.id, propertyId: "prop-title", value: "New table item" });
    const results = await repo.search("table item");
    expect(results[0].title).toBe("New table item");
  });
});
