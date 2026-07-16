import { describe, expect, it } from "vitest";
import type { DatabaseRow, DatabaseValue } from "../../lib/domain";
import { applyFilters, applySorts, groupRowsForBoard } from "./databaseLogic";

const rows: DatabaseRow[] = [
  { id: "r1", databaseId: "d", pageId: "p1", position: 0, createdAt: "", updatedAt: "" },
  { id: "r2", databaseId: "d", pageId: "p2", position: 1, createdAt: "", updatedAt: "" },
];
const values: DatabaseValue[] = [
  { rowId: "r1", propertyId: "title", value: "Alpha task" },
  { rowId: "r1", propertyId: "done", value: false },
  { rowId: "r1", propertyId: "points", value: 3 },
  { rowId: "r1", propertyId: "status", value: "Doing" },
  { rowId: "r2", propertyId: "title", value: "Beta task" },
  { rowId: "r2", propertyId: "done", value: true },
  { rowId: "r2", propertyId: "points", value: 1 },
  { rowId: "r2", propertyId: "status", value: "Done" },
];

describe("database logic", () => {
  it("filters text and checkbox values", () => {
    expect(applyFilters(rows, values, [{ id: "f", propertyId: "title", operator: "contains", value: "alpha" }]).map((row) => row.id)).toEqual(["r1"]);
    expect(applyFilters(rows, values, [{ id: "f", propertyId: "done", operator: "checked" }]).map((row) => row.id)).toEqual(["r2"]);
  });

  it("sorts numeric values", () => {
    expect(applySorts(rows, values, [{ id: "s", propertyId: "points", direction: "asc" }]).map((row) => row.id)).toEqual(["r2", "r1"]);
  });

  it("groups board rows by status", () => {
    expect(Object.keys(groupRowsForBoard(rows, values, "status"))).toEqual(["Doing", "Done"]);
  });
});
