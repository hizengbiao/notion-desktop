import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listPages = query({
  args: {},
  handler: async (ctx) => ctx.db.query("pages").collect(),
});

export const upsertPage = mutation({
  args: {
    localId: v.string(),
    parentId: v.union(v.string(), v.null()),
    title: v.string(),
    icon: v.string(),
    cover: v.string(),
    isFavorite: v.boolean(),
    isArchived: v.boolean(),
    updatedAt: v.string(),
    version: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("pages").withIndex("by_local_id", (q) => q.eq("localId", args.localId)).unique();
    if (existing) {
      await ctx.db.patch(existing._id, args);
      return existing._id;
    }
    return ctx.db.insert("pages", args);
  },
});
