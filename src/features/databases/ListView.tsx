import type { DatabaseProperty, DatabaseRow, DatabaseValue, Page } from "../../lib/domain";
import { formatPropertyValue, getRowValue } from "./databaseLogic";

export function ListView({ rows, pages, properties, values, onOpenRow }: { rows: DatabaseRow[]; pages: Page[]; properties: DatabaseProperty[]; values: DatabaseValue[]; onOpenRow: (pageId: string) => void }) {
  return (
    <div className="list-view">
      {rows.map((row) => {
        const page = pages.find((item) => item.id === row.pageId);
        return (
          <button key={row.id} className="list-row" onClick={() => onOpenRow(row.pageId)}>
            <strong>{page?.title ?? "Untitled"}</strong>
            <span>{properties.filter((property) => property.type !== "title").map((property) => `${property.name}: ${formatPropertyValue(getRowValue(values, row.id, property.id))}`).join(" · ")}</span>
          </button>
        );
      })}
    </div>
  );
}
