import type { BlockType } from "../../lib/domain";

const commands: Array<{ type: BlockType; label: string; hint: string }> = [
  { type: "paragraph", label: "Text", hint: "Plain paragraph" },
  { type: "heading1", label: "Heading 1", hint: "Large section heading" },
  { type: "heading2", label: "Heading 2", hint: "Medium heading" },
  { type: "todo", label: "Todo", hint: "Checkbox task" },
  { type: "quote", label: "Quote", hint: "Quoted note" },
  { type: "callout", label: "Callout", hint: "Highlighted note" },
  { type: "divider", label: "Divider", hint: "Visual separator" },
  { type: "image", label: "Image", hint: "Local image placeholder" },
  { type: "file", label: "File", hint: "Attach a local file" },
  { type: "table", label: "Simple table", hint: "Editable grid" },
  { type: "database", label: "Table", hint: "Inline database" },
];

export function SlashMenu({ open, onPick }: { open: boolean; onPick: (type: BlockType) => void }) {
  if (!open) return null;
  return (
    <div className="slash-menu" role="menu">
      {commands.map((command) => (
        <button key={command.type} onMouseDown={(event) => event.preventDefault()} onClick={() => onPick(command.type)}>
          <strong>{command.label}</strong><small>{command.hint}</small>
        </button>
      ))}
    </div>
  );
}
