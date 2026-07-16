import type { Attachment } from "../../lib/domain";

export interface TableContent {
  rows: Array<{ id: string; cells: string[] }>;
}

export function fileKindFromMime(mimeType: string): "image" | "file" {
  return mimeType.startsWith("image/") ? "image" : "file";
}

export function createAttachmentBlockContent(attachment: Attachment) {
  return {
    attachmentId: attachment.id,
    src: attachment.localPath,
    name: attachment.originalName,
    mimeType: attachment.mimeType,
  };
}

export function makeTableContent(rowCount = 3, columnCount = 3): TableContent {
  return {
    rows: Array.from({ length: rowCount }, (_, rowIndex) => ({
      id: `row-${rowIndex}`,
      cells: Array.from({ length: columnCount }, () => ""),
    })),
  };
}

export function updateTableCell(content: TableContent, rowIndex: number, columnIndex: number, value: string): TableContent {
  return {
    rows: content.rows.map((row, currentRow) =>
      currentRow === rowIndex
        ? {
            ...row,
            cells: row.cells.map((cell, currentColumn) => (currentColumn === columnIndex ? value : cell)),
          }
        : row,
    ),
  };
}

export function addTableRow(content: TableContent): TableContent {
  const columnCount = content.rows[0]?.cells.length ?? 3;
  return {
    rows: [...content.rows, { id: `row-${Date.now()}`, cells: Array.from({ length: columnCount }, () => "") }],
  };
}

export function addTableColumn(content: TableContent): TableContent {
  return {
    rows: content.rows.map((row) => ({ ...row, cells: [...row.cells, ""] })),
  };
}
