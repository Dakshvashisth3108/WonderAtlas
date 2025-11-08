import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";

// In-memory session storage (will be reset on server restart)
let userSessions: Record<string, { interests: string[]; mapData: any; roadmaps?: Record<string, any> }> = {};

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
    if (!userSessions[args.username]) {
      userSessions[args.username] = {
        interests: args.interests,
        mapData: args.mapData,
        roadmaps: {},
      };
    } else {
      userSessions[args.username].interests = args.interests;
      userSessions[args.username].mapData = args.mapData;
    }
    return true;
  },
});

export const saveRoadmap = action({
  args: {
    username: v.string(),
    nicheName: v.string(),
    roadmapData: v.any(),
  },
  handler: async (ctx, args) => {
    if (!userSessions[args.username]) {
      userSessions[args.username] = {
        interests: [],
        mapData: null,
        roadmaps: {},
      };
    }
    if (!userSessions[args.username].roadmaps) {
      userSessions[args.username].roadmaps = {};
    }
    userSessions[args.username].roadmaps![args.nicheName] = args.roadmapData;
    return true;
  },
});

export const getRoadmap = action({
  args: {
    username: v.string(),
    nicheName: v.string(),
  },
  handler: async (ctx, args) => {
    const session = userSessions[args.username];
    if (!session || !session.roadmaps) {
      return null;
    }
    return session.roadmaps[args.nicheName] || null;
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