import type {
  Database,
  DatabaseFilter,
  DatabaseProperty,
  DatabaseRow,
  DatabaseSort,
  DatabaseValue,
  DatabaseView,
  Id,
  WorkspaceSnapshot,
} from "../../lib/domain";
import { nowIso } from "../../lib/domain";

export function getRowValue(values: DatabaseValue[], rowId: Id, propertyId: Id) {
  return values.find((value) => value.rowId === rowId && value.propertyId === propertyId)?.value;
}

export function applyFilters(rows: DatabaseRow[], values: DatabaseValue[], filters: DatabaseFilter[]) {
  return rows.filter((row) =>
    filters.every((filter) => {
      const value = getRowValue(values, row.id, filter.propertyId);
      if (filter.operator === "empty") return value == null || value === "" || (Array.isArray(value) && value.length === 0);
      if (filter.operator === "notEmpty") return !(value == null || value === "" || (Array.isArray(value) && value.length === 0));
      if (filter.operator === "checked") return value === true;
      if (filter.operator === "unchecked") return value !== true;
      if (filter.operator === "contains") return String(value ?? "").toLowerCase().includes(String(filter.value ?? "").toLowerCase());
      if (filter.operator === "equals") return String(value ?? "") === String(filter.value ?? "");
      if (filter.operator === "before") return String(value ?? "") < String(filter.value ?? "");
      if (filter.operator === "after") return String(value ?? "") > String(filter.value ?? "");
      return true;
    }),
  );
}

export function applySorts(rows: DatabaseRow[], values: DatabaseValue[], sorts: DatabaseSort[]) {
  return [...rows].sort((a, b) => {
    for (const sort of sorts) {
      const av = getRowValue(values, a.id, sort.propertyId);
      const bv = getRowValue(values, b.id, sort.propertyId);
      const result = typeof av === "number" && typeof bv === "number" ? av - bv : String(av ?? "").localeCompare(String(bv ?? ""));
      if (result !== 0) return sort.direction === "asc" ? result : -result;
    }
    return a.position - b.position;
  });
}

export function groupRowsForBoard(rows: DatabaseRow[], values: DatabaseValue[], propertyId: Id) {
  return rows.reduce<Record<string, DatabaseRow[]>>((groups, row) => {
    const key = String(getRowValue(values, row.id, propertyId) ?? "No status");
    groups[key] = groups[key] ? [...groups[key], row] : [row];
    return groups;
  }, {});
}

export function formatPropertyValue(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value ?? "");
}

export function createDefaultDatabase(sourcePageId: Id, id: Id): Pick<WorkspaceSnapshot, "databases" | "properties" | "views" | "rows" | "values"> {
  const database: Database = { id, sourcePageId, name: "Project tracker", createdAt: nowIso(), updatedAt: nowIso() };
  const title: DatabaseProperty = { id: `${id}-title`, databaseId: id, name: "Name", type: "title", config: {}, position: 0 };
  const status: DatabaseProperty = {
    id: `${id}-status`,
    databaseId: id,
    name: "Status",
    type: "status",
    config: { options: [{ id: "todo", name: "Todo", color: "gray" }, { id: "doing", name: "Doing", color: "blue" }, { id: "done", name: "Done", color: "green" }] },
    position: 1,
  };
  const due: DatabaseProperty = { id: `${id}-due`, databaseId: id, name: "Due", type: "date", config: {}, position: 2 };
  const view: DatabaseView = {
    id: `${id}-table`,
    databaseId: id,
    name: "Table",
    layout: "table",
    config: { visiblePropertyIds: [title.id, status.id, due.id], filters: [], sorts: [], boardGroupPropertyId: status.id },
    position: 0,
  };
  return { databases: [database], properties: [title, status, due], views: [view], rows: [], values: [] };
}
