import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";

export function BlockToolbar({ onMoveUp, onMoveDown, onDuplicate, onDelete }: { onMoveUp: () => void; onMoveDown: () => void; onDuplicate: () => void; onDelete: () => void }) {
  return (
    <div className="block-toolbar">
      <button aria-label="Move block up" onClick={onMoveUp}><ArrowUp size={14} /></button>
      <button aria-label="Move block down" onClick={onMoveDown}><ArrowDown size={14} /></button>
      <button aria-label="Duplicate block" onClick={onDuplicate}><Copy size={14} /></button>
      <button aria-label="Delete block" onClick={onDelete}><Trash2 size={14} /></button>
    </div>
  );
}
