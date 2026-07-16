import { nanoid } from "nanoid";
import type { Attachment, Block, BlockType, Page, WorkspaceSnapshot } from "../../lib/domain";
import { createBlockAfter, duplicateBlock, moveBlock, removeEmptyBlock, transformBlock } from "../blocks/blockTransforms";
import { BlockEditor, newBlock } from "../blocks/BlockEditor";

interface Props {
  page: Page;
  snapshot: WorkspaceSnapshot;
  onSnapshot: (snapshot: WorkspaceSnapshot) => void;
  onUpdatePage: (page: Page) => void;
  onAddRow: (databaseId: string) => void;
  onAddProperty: (databaseId: string) => void;
  onValue: (rowId: string, propertyId: string, value: unknown) => void;
  onOpenPage: (pageId: string) => void;
  onAddAttachment: (attachment: Attachment) => void;
}

export function PageEditor({ page, snapshot, onSnapshot, onUpdatePage, onAddRow, onAddProperty, onValue, onOpenPage, onAddAttachment }: Props) {
  const pageBlocks = snapshot.blocks.filter((block) => block.pageId === page.id).sort((a, b) => a.position - b.position);
  const setBlocks = (blocks: Block[]) => onSnapshot({ ...snapshot, blocks: [...snapshot.blocks.filter((block) => block.pageId !== page.id), ...blocks] });
  const ensureBlock = () => {
    if (pageBlocks.length === 0) setBlocks([newBlock(page.id)]);
  };

  return (
    <article className="page-editor" onFocus={ensureBlock}>
      <div className="cover-band" style={{ background: page.cover }} />
      <div className="page-title-row">
        <input className="page-icon" value={page.icon} onChange={(event) => onUpdatePage({ ...page, icon: event.target.value.slice(0, 2) })} aria-label="Page icon" />
        <input className="page-title-input" value={page.title} onChange={(event) => onUpdatePage({ ...page, title: event.target.value })} aria-label="Page title" />
      </div>
      <div className="blocks">
        {pageBlocks.map((block) => (
          <BlockEditor
            key={block.id}
            block={block}
            snapshot={snapshot}
            onChange={(updated) => setBlocks(pageBlocks.map((item) => (item.id === updated.id ? updated : item)))}
            onEnter={(blockId) => setBlocks(createBlockAfter(pageBlocks, blockId, `block-${nanoid(8)}`))}
            onBackspaceEmpty={(blockId) => setBlocks(removeEmptyBlock(pageBlocks, blockId).blocks)}
            onTransform={(blockId, type: BlockType) => setBlocks(transformBlock(pageBlocks, blockId, type))}
            onMove={(blockId, direction) => setBlocks(moveBlock(pageBlocks, blockId, direction))}
            onDuplicate={(blockId) => setBlocks(duplicateBlock(pageBlocks, blockId, `block-${nanoid(8)}`))}
            onDelete={(blockId) => setBlocks(pageBlocks.filter((item) => item.id !== blockId).map((item, index) => ({ ...item, position: index })))}
            onAddRow={onAddRow}
            onAddProperty={onAddProperty}
            onValue={onValue}
            onOpenRow={onOpenPage}
            onAddAttachment={onAddAttachment}
          />
        ))}
        <button className="add-block-button" onClick={() => setBlocks([...pageBlocks, newBlock(page.id, "paragraph", pageBlocks.length)])}>+ Add block</button>
      </div>
    </article>
  );
}
