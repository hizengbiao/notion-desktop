import { useState } from "react";
import { nanoid } from "nanoid";
import { convertFileSrc, isTauri } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import type { Attachment, Block, BlockType, WorkspaceSnapshot } from "../../lib/domain";
import { DatabaseBlock } from "../databases/DatabaseBlock";
import { BlockToolbar } from "./BlockToolbar";
import { SlashMenu } from "./SlashMenu";
import { addTableColumn, addTableRow, createAttachmentBlockContent, fileKindFromMime, makeTableContent, updateTableCell, type TableContent } from "../attachments/attachmentLogic";

interface Props {
  block: Block;
  snapshot: WorkspaceSnapshot;
  onChange: (block: Block) => void;
  onEnter: (blockId: string) => void;
  onBackspaceEmpty: (blockId: string) => void;
  onTransform: (blockId: string, type: BlockType) => void;
  onMove: (blockId: string, direction: "up" | "down") => void;
  onDuplicate: (blockId: string) => void;
  onDelete: (blockId: string) => void;
  onAddRow: (databaseId: string) => void;
  onAddProperty: (databaseId: string) => void;
  onValue: (rowId: string, propertyId: string, value: unknown) => void;
  onOpenRow: (pageId: string) => void;
  onAddAttachment: (attachment: Attachment) => void;
}

export function BlockEditor(props: Props) {
  const { block } = props;
  const [slashOpen, setSlashOpen] = useState(false);
  const text = String(block.content.text ?? "");
  const updateText = (value: string) => {
    setSlashOpen(value.endsWith("/"));
    props.onChange({ ...block, content: { ...block.content, text: value.replace(/\/$/, "") } });
  };
  const pick = (type: BlockType) => {
    setSlashOpen(false);
    if (type === "database" && !block.content.databaseId) {
      props.onChange({ ...block, type, content: { databaseId: "db-projects" } });
      return;
    }
    props.onTransform(block.id, type);
  };

  const setAttachment = (attachment: Attachment) => {
    props.onAddAttachment(attachment);
    props.onChange({ ...block, type: fileKindFromMime(attachment.mimeType), content: createAttachmentBlockContent(attachment) });
  };

  const chooseFile = async (acceptImagesOnly = false) => {
    if (isTauri()) {
      const selected = await open({ multiple: false, filters: acceptImagesOnly ? [{ name: "Images", extensions: ["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg"] }] : undefined });
      if (typeof selected === "string") {
        const name = selected.split(/[\\/]/).pop() ?? "Local file";
        const mimeType = /\.(png|jpg|jpeg|gif|webp|bmp|svg)$/i.test(name) ? `image/${name.split(".").pop()?.replace("jpg", "jpeg")}` : "application/octet-stream";
        setAttachment({ id: `att-${nanoid(8)}`, localPath: convertFileSrc(selected), mimeType, originalName: name, createdAt: new Date().toISOString() });
      }
    }
  };

  if (block.type === "database") {
    return (
      <div className="block-frame">
        <BlockToolbar onMoveUp={() => props.onMove(block.id, "up")} onMoveDown={() => props.onMove(block.id, "down")} onDuplicate={() => props.onDuplicate(block.id)} onDelete={() => props.onDelete(block.id)} />
        <DatabaseBlock databaseId={String(block.content.databaseId ?? "db-projects")} snapshot={props.snapshot} onAddRow={props.onAddRow} onAddProperty={props.onAddProperty} onValue={props.onValue} onOpenRow={props.onOpenRow} />
      </div>
    );
  }

  if (block.type === "divider") {
    return <div className="block-frame divider-frame"><BlockToolbar onMoveUp={() => props.onMove(block.id, "up")} onMoveDown={() => props.onMove(block.id, "down")} onDuplicate={() => props.onDuplicate(block.id)} onDelete={() => props.onDelete(block.id)} /><hr /></div>;
  }

  if (block.type === "image" || block.type === "file") {
    const src = String(block.content.src ?? "");
    const name = String(block.content.name ?? "");
    return (
      <div className={`block-frame ${block.type}-block`}>
        <BlockToolbar onMoveUp={() => props.onMove(block.id, "up")} onMoveDown={() => props.onMove(block.id, "down")} onDuplicate={() => props.onDuplicate(block.id)} onDelete={() => props.onDelete(block.id)} />
        {src && block.type === "image" ? <img className="image-preview" src={src} alt={name || "Attached image"} /> : null}
        {src && block.type === "file" ? <a className="file-chip" href={src} target="_blank" rel="noreferrer">📎 {name || "Attached file"}</a> : null}
        {!src ? (
          <label className={block.type === "image" ? "image-placeholder" : "file-placeholder"}>
            {block.type === "image" ? "Choose a local image" : "Choose a local file"}
            <input
              type="file"
              accept={block.type === "image" ? "image/*" : undefined}
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setAttachment({ id: `att-${nanoid(8)}`, localPath: URL.createObjectURL(file), mimeType: file.type || "application/octet-stream", originalName: file.name, createdAt: new Date().toISOString() });
              }}
            />
          </label>
        ) : null}
        {isTauri() ? <button className="toolbar-button inline-choose" onClick={() => chooseFile(block.type === "image")}>Browse</button> : null}
      </div>
    );
  }

  if (block.type === "table") {
    const content = (block.content.rows ? block.content : makeTableContent()) as unknown as TableContent;
    return (
      <div className="block-frame table-block">
        <BlockToolbar onMoveUp={() => props.onMove(block.id, "up")} onMoveDown={() => props.onMove(block.id, "down")} onDuplicate={() => props.onDuplicate(block.id)} onDelete={() => props.onDelete(block.id)} />
        <div className="simple-table-wrap">
          <table className="simple-table">
            <tbody>
              {content.rows.map((row, rowIndex) => (
                <tr key={row.id}>
                  {row.cells.map((cell, columnIndex) => (
                    <td key={`${row.id}-${columnIndex}`}>
                      <input value={cell} onChange={(event) => props.onChange({ ...block, content: updateTableCell(content, rowIndex, columnIndex, event.target.value) as unknown as Record<string, unknown> })} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="simple-table-actions">
            <button onClick={() => props.onChange({ ...block, content: addTableRow(content) as unknown as Record<string, unknown> })}>+ Row</button>
            <button onClick={() => props.onChange({ ...block, content: addTableColumn(content) as unknown as Record<string, unknown> })}>+ Column</button>
          </div>
        </div>
      </div>
    );
  }

  const className = `text-block ${block.type}`;
  return (
    <div className="block-frame">
      <BlockToolbar onMoveUp={() => props.onMove(block.id, "up")} onMoveDown={() => props.onMove(block.id, "down")} onDuplicate={() => props.onDuplicate(block.id)} onDelete={() => props.onDelete(block.id)} />
      {block.type === "todo" ? <input type="checkbox" checked={block.content.checked === true} onChange={(event) => props.onChange({ ...block, content: { ...block.content, checked: event.target.checked } })} /> : null}
      <textarea
        className={className}
        value={text}
        placeholder={block.type === "paragraph" ? "Type / for commands" : ""}
        rows={Math.max(1, text.split("\n").length)}
        onChange={(event) => updateText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            props.onEnter(block.id);
          }
          if (event.key === "Backspace" && text === "") props.onBackspaceEmpty(block.id);
          if (event.key === "/" && text === "") setSlashOpen(true);
        }}
      />
      <SlashMenu open={slashOpen} onPick={(type) => pick(type)} />
    </div>
  );
}

export function newBlock(pageId: string, type: BlockType = "paragraph", position = 0): Block {
  return { id: `block-${nanoid(8)}`, pageId, type, content: type === "todo" ? { text: "", checked: false } : type === "table" ? makeTableContent() as unknown as Record<string, unknown> : { text: "" }, position };
}
