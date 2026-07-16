import type { Block, BlockType, Id } from "../../lib/domain";
import { nowIso } from "../../lib/domain";

function normalize(blocks: Block[]) {
  return blocks.map((block, index) => ({ ...block, position: index }));
}

export function createBlockAfter(blocks: Block[], currentId: Id, newId: Id, type: BlockType = "paragraph") {
  const index = blocks.findIndex((block) => block.id === currentId);
  const current = blocks[index] ?? blocks[blocks.length - 1];
  const next: Block = {
    id: newId,
    pageId: current?.pageId ?? "",
    parentBlockId: current?.parentBlockId ?? null,
    type,
    content: defaultContent(type),
    position: index + 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const copy = [...blocks];
  copy.splice(index + 1, 0, next);
  return normalize(copy);
}

export function removeEmptyBlock(blocks: Block[], blockId: Id) {
  const index = blocks.findIndex((block) => block.id === blockId);
  if (index < 0) return { blocks, focusBlockId: null };
  const block = blocks[index];
  const text = String(block.content.text ?? "");
  if (text.trim() !== "" || blocks.length === 1) return { blocks, focusBlockId: blockId };
  const next = normalize(blocks.filter((item) => item.id !== blockId));
  return { blocks: next, focusBlockId: next[Math.max(0, index - 1)]?.id ?? null };
}

export function moveBlock(blocks: Block[], blockId: Id, direction: "up" | "down") {
  const index = blocks.findIndex((block) => block.id === blockId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= blocks.length) return blocks;
  const copy = [...blocks];
  const [block] = copy.splice(index, 1);
  copy.splice(target, 0, block);
  return normalize(copy);
}

export function duplicateBlock(blocks: Block[], blockId: Id, newId: Id) {
  const index = blocks.findIndex((block) => block.id === blockId);
  if (index < 0) return blocks;
  const copy = [...blocks];
  copy.splice(index + 1, 0, { ...blocks[index], id: newId, createdAt: nowIso(), updatedAt: nowIso() });
  return normalize(copy);
}

export function updateBlockContent(blocks: Block[], blockId: Id, content: Record<string, unknown>) {
  return blocks.map((block) => (block.id === blockId ? { ...block, content: { ...block.content, ...content }, updatedAt: nowIso() } : block));
}

export function transformBlock(blocks: Block[], blockId: Id, type: BlockType) {
  return blocks.map((block) => (block.id === blockId ? { ...block, type, content: defaultContent(type), updatedAt: nowIso() } : block));
}

export function defaultContent(type: BlockType): Record<string, unknown> {
  if (type === "todo") return { text: "", checked: false };
  if (type === "divider") return {};
  if (type === "database") return { databaseId: "db-projects" };
  if (type === "table") return { rows: Array.from({ length: 3 }, (_, rowIndex) => ({ id: `row-${rowIndex}`, cells: ["", "", ""] })) };
  if (type === "image" || type === "file") return { name: "", src: "", mimeType: "", attachmentId: "" };
  return { text: "" };
}
