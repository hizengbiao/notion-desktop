import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  pages: defineTable({
    localId: v.string(),
    parentId: v.union(v.string(), v.null()),
    title: v.string(),
    icon: v.string(),
    cover: v.string(),
    isFavorite: v.boolean(),
    isArchived: v.boolean(),
    updatedAt: v.string(),
    version: v.number(),
  }).index("by_local_id", ["localId"]),
  blocks: defineTable({
    localId: v.string(),
    pageId: v.string(),
    parentBlockId: v.union(v.string(), v.null()),
    type: v.string(),
    contentJson: v.string(),
    position: v.number(),
    updatedAt: v.string(),
    version: v.number(),
  }).index("by_page", ["pageId"]),
  databases: defineTable({
    localId: v.string(),
    sourcePageId: v.string(),
    name: v.string(),
    updatedAt: v.string(),
    version: v.number(),
  }).index("by_local_id", ["localId"]),
  databaseProperties: defineTable({
    localId: v.string(),
    databaseId: v.string(),
    name: v.string(),
    type: v.string(),
    configJson: v.string(),
    position: v.number(),
    version: v.number(),
  }).index("by_database", ["databaseId"]),
  databaseRows: defineTable({
    localId: v.string(),
    databaseId: v.string(),
    pageId: v.string(),
    position: v.number(),
    updatedAt: v.string(),
    version: v.number(),
  }).index("by_database", ["databaseId"]),
  databaseValues: defineTable({
    rowId: v.string(),
    propertyId: v.string(),
    valueJson: v.string(),
    version: v.number(),
  }).index("by_row", ["rowId"]),
});
