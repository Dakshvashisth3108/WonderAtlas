import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";

// In-memory session storage (will be reset on server restart)
let userSessions: Record<string, { interests: string[]; mapData: any }> = {};

export const loadUserSession = action({
  args: {
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const session = userSessions[args.username];
    return session || null;
  },
});

export const saveUserSession = action({
  args: {
    username: v.string(),
    interests: v.array(v.string()),
    mapData: v.any(),
  },
  handler: async (ctx, args) => {
    userSessions[args.username] = {
      interests: args.interests,
      mapData: args.mapData,
    };
    return true;
  },
});

export const clearUserSession = action({
  args: {
    username: v.string(),
  },
  handler: async (ctx, args) => {
    delete userSessions[args.username];
    return true;
  },
});
