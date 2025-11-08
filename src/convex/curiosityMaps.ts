import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

export const create = mutation({
  args: {
    interests: v.array(v.string()),
    mapData: v.object({
      nodes: v.array(v.object({
        id: v.string(),
        name: v.string(),
        type: v.string(),
        description: v.string(),
        shortDescription: v.optional(v.string()),
        howToExplore: v.string(),
      })),
      edges: v.array(v.object({
        source: v.string(),
        target: v.string(),
      })),
    }),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    
    const mapId = await ctx.db.insert("curiosityMaps", {
      userId: user?._id,
      interests: args.interests,
      mapData: args.mapData,
    });
    
    return mapId;
  },
});

export const getUserMaps = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      return [];
    }
    
    return await ctx.db
      .query("curiosityMaps")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(10);
  },
});

export const getLatestMap = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    
    if (!user) {
      return null;
    }
    
    const maps = await ctx.db
      .query("curiosityMaps")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(1);
    
    return maps[0] || null;
  },
});
