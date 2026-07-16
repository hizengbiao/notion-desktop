import { describe, expect, it } from "vitest";
import type { Block } from "../../lib/domain";
import { createBlockAfter, moveBlock, removeEmptyBlock } from "./blockTransforms";

const base: Block[] = [
  { id: "a", pageId: "p1", type: "paragraph", content: { text: "One" }, position: 0 },
  { id: "b", pageId: "p1", type: "paragraph", content: { text: "" }, position: 1 },
];

describe("block transforms", () => {
  it("creates a paragraph after the current block", () => {
    const result = createBlockAfter(base, "a", "c");
    expect(result.map((block) => block.id)).toEqual(["a", "c", "b"]);
    expect(result[1]).toMatchObject({ type: "paragraph", position: 1 });
  });

  it("removes an empty block and reports the previous focus target", () => {
    const result = removeEmptyBlock(base, "b");
    expect(result.blocks.map((block) => block.id)).toEqual(["a"]);
    expect(result.focusBlockId).toBe("a");
  });

  it("moves blocks without changing ids", () => {
    expect(moveBlock(base, "b", "up").map((block) => block.id)).toEqual(["b", "a"]);
  });
});
