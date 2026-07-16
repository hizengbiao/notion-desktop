import { describe, expect, it } from "vitest";
import { createSeedSnapshot } from "../../lib/storage/localRepository";
import { searchSnapshot } from "./searchIndex";

describe("searchSnapshot", () => {
  it("finds pages, blocks, and database rows", () => {
    const snapshot = createSeedSnapshot();
    expect(searchSnapshot(snapshot, "Home dashboard")[0].type).toBe("page");
    expect(searchSnapshot(snapshot, "structured tables")[0].type).toBe("block");
    expect(searchSnapshot(snapshot, "Launch checklist")[0].title).toBe("Launch checklist");
  });
});
