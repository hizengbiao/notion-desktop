import type { SearchResult, WorkspaceSnapshot } from "../../lib/domain";
import { formatPropertyValue } from "../databases/databaseLogic";

export function searchSnapshot(snapshot: WorkspaceSnapshot, query: string): SearchResult[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const results: SearchResult[] = [];
  for (const page of snapshot.pages.filter((item) => !item.isArchived)) {
    const title = page.title.toLowerCase();
    if (title.includes(needle)) {
      results.push({ id: page.id, type: "page", pageId: page.id, title: page.title, context: "Page title", score: title === needle ? 100 : 70 });
    }
  }
  for (const block of snapshot.blocks) {
    const text = String(block.content.text ?? "");
    if (text.toLowerCase().includes(needle)) {
      const page = snapshot.pages.find((item) => item.id === block.pageId);
      results.push({ id: block.id, type: "block", pageId: block.pageId, title: page?.title ?? "Untitled", context: text, score: 50 });
    }
  }
  for (const row of snapshot.rows) {
    const rowPage = snapshot.pages.find((page) => page.id === row.pageId);
    const joined = snapshot.values.filter((value) => value.rowId === row.id).map((value) => formatPropertyValue(value.value)).join(" ");
    if (joined.toLowerCase().includes(needle)) {
      results.push({ id: row.id, type: "row", pageId: row.pageId, title: rowPage?.title ?? "Database row", context: joined, score: 40 });
    }
  }
  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 20);
}
