import type { DatabaseProperty, DatabaseRow, DatabaseValue, Page } from "../../lib/domain";
import { formatPropertyValue, getRowValue, groupRowsForBoard } from "./databaseLogic";

export function BoardView({ rows, pages, properties, values, groupPropertyId, onOpenRow }: { rows: DatabaseRow[]; pages: Page[]; properties: DatabaseProperty[]; values: DatabaseValue[]; groupPropertyId: string; onOpenRow: (pageId: string) => void }) {
  const groups = groupRowsForBoard(rows, values, groupPropertyId);
  return (
    <div className="board-view">
      {Object.entries(groups).map(([name, groupRows]) => (
        <section className="board-column" key={name}>
          <h3>{name}<span>{groupRows.length}</span></h3>
          {groupRows.map((row) => {
            const page = pages.find((item) => item.id === row.pageId);
            return (
              <button key={row.id} className="board-card" onClick={() => onOpenRow(row.pageId)}>
                <strong>{page?.title ?? "Untitled"}</strong>
                {properties.filter((property) => property.id !== groupPropertyId && property.type !== "title").slice(0, 3).map((property) => (
                  <small key={property.id}>{property.name}: {formatPropertyValue(getRowValue(values, row.id, property.id))}</small>
                ))}
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}
