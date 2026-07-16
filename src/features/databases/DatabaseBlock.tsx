import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type { WorkspaceSnapshot } from "../../lib/domain";
import { applyFilters, applySorts } from "./databaseLogic";
import { TableView } from "./TableView";
import { ListView } from "./ListView";
import { BoardView } from "./BoardView";
import { PropertyEditor } from "./PropertyEditor";

interface Props {
  databaseId: string;
  snapshot: WorkspaceSnapshot;
  onAddRow: (databaseId: string) => void;
  onAddProperty: (databaseId: string) => void;
  onValue: (rowId: string, propertyId: string, value: unknown) => void;
  onOpenRow: (pageId: string) => void;
}

export function DatabaseBlock({ databaseId, snapshot, onAddRow, onAddProperty, onValue, onOpenRow }: Props) {
  const database = snapshot.databases.find((item) => item.id === databaseId);
  const views = snapshot.views.filter((view) => view.databaseId === databaseId).sort((a, b) => a.position - b.position);
  const [viewId, setViewId] = useState(views[0]?.id ?? "");
  const view = views.find((item) => item.id === viewId) ?? views[0];
  const properties = snapshot.properties.filter((property) => property.databaseId === databaseId).sort((a, b) => a.position - b.position);
  const visibleProperties = properties.filter((property) => view?.config.visiblePropertyIds.includes(property.id));
  const rows = useMemo(() => {
    const sourceRows = snapshot.rows.filter((row) => row.databaseId === databaseId);
    return applySorts(applyFilters(sourceRows, snapshot.values, view?.config.filters ?? []), snapshot.values, view?.config.sorts ?? []);
  }, [databaseId, snapshot.rows, snapshot.values, view]);

  if (!database || !view) return null;
  return (
    <section className="database-block">
      <div className="database-header">
        <div>
          <h2>{database.name}</h2>
          <small>{rows.length} rows · local database</small>
        </div>
        <button className="toolbar-button" onClick={() => onAddRow(databaseId)}><Plus size={16} /> Row</button>
      </div>
      <div className="view-tabs">
        {views.map((item) => <button key={item.id} className={item.id === view.id ? "active" : ""} onClick={() => setViewId(item.id)}>{item.name}</button>)}
      </div>
      <PropertyEditor properties={properties} onAddProperty={() => onAddProperty(databaseId)} />
      {view.layout === "table" ? <TableView rows={rows} pages={snapshot.pages} properties={visibleProperties} values={snapshot.values} onValue={onValue} onOpenRow={onOpenRow} /> : null}
      {view.layout === "list" ? <ListView rows={rows} pages={snapshot.pages} properties={visibleProperties} values={snapshot.values} onOpenRow={onOpenRow} /> : null}
      {view.layout === "board" ? <BoardView rows={rows} pages={snapshot.pages} properties={visibleProperties} values={snapshot.values} groupPropertyId={view.config.boardGroupPropertyId ?? properties[1]?.id} onOpenRow={onOpenRow} /> : null}
    </section>
  );
}
