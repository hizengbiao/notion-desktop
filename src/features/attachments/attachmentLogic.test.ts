import { describe, expect, it } from "vitest";
import { createAttachmentBlockContent, fileKindFromMime, makeTableContent, updateTableCell } from "./attachmentLogic";

describe("attachmentLogic", () => {
  it("creates image and file block content from imported files", () => {
    expect(fileKindFromMime("image/png")).toBe("image");
    expect(fileKindFromMime("application/pdf")).toBe("file");
    expect(createAttachmentBlockContent({ id: "a1", localPath: "asset://image.png", mimeType: "image/png", originalName: "image.png", createdAt: "" })).toMatchObject({ attachmentId: "a1", src: "asset://image.png" });
  });

  it("creates and edits simple table content", () => {
    const table = makeTableContent(2, 2);
    expect(table.rows).toHaveLength(2);
    expect(updateTableCell(table, 1, 1, "Done").rows[1].cells[1]).toBe("Done");
  });
});
