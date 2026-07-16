import type { DatabaseProperty, DatabaseRow, DatabaseValue, Page } from "../../lib/domain";
import { getRowValue } from "./databaseLogic";

interface Props {
  rows: DatabaseRow[];
  pages: Page[];
  properties: DatabaseProperty[];
  values: DatabaseValue[];
  onValue: (rowId: string, propertyId: string, value: unknown) => void;
  onOpenRow: (pageId: string) => void;
}

export function TableView({ rows, pages, properties, values, onValue, onOpenRow }: Props) {
  return (
    <div className="table-view">
      <div className="db-grid header" style={{ gridTemplateColumns: `minmax(220px, 1.5fr) repeat(${Math.max(0, properties.length - 1)}, minmax(130px, 1fr)) 42px` }}>
        {properties.map((property) => <div key={property.id} className="db-cell db-head">{property.name}</div>)}
        <div className="db-cell db-head" />
      </div>
      {rows.map((row) => {
        const page = pages.find((item) => item.id === row.pageId);
        return (
          <div key={row.id} className="db-grid" style={{ gridTemplateColumns: `minmax(220px, 1.5fr) repeat(${Math.max(0, properties.length - 1)}, minmax(130px, 1fr)) 42px` }}>
            {properties.map((property) => {
              const value = property.type === "title" ? page?.title : getRowValue(values, row.id, property.id);
              return <EditableCell key={property.id} property={property} value={value} onChange={(next) => onValue(row.id, property.id, next)} />;
            })}
            <button className="open-row" onClick={() => onOpenRow(row.pageId)}>↗</button>
          </div>
        );
      })}
    </div>
  );
}

function EditableCell({ property, value, onChange }: { property: DatabaseProperty; value: unknown; onChange: (value: unknown) => void }) {
  if (property.type === "checkbox") {
    return <label className="db-cell checkbox-cell"><input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} /></label>;
  }
  if (property.type === "status" || property.type === "select") {
    return (
      <select className="db-cell cell-input" value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}>
        <option value="">Empty</option>
        {(property.config.options ?? []).map((option) => <option key={option.id} value={option.name}>{option.name}</option>)}
      </select>
    );
  }
  return <input className="db-cell cell-input" type={property.type === "number" ? "number" : property.type === "date" ? "date" : "text"} value={String(value ?? "")} onChange={(event) => onChange(property.type === "number" ? Number(event.target.value) : event.target.value)} />;
}
