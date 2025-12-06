import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
	args: {},
	handler: async (ctx) => {
		const policies = await ctx.db.query("policies").order("desc").collect();
		return policies;
	},
});

export const getById = query({
	args: { id: v.id("policies") },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.id);
	},
});

export const create = mutation({
	args: {
		name: v.string(),
		insurer: v.string(),
		extractedText: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const id = await ctx.db.insert("policies", {
			name: args.name,
			insurer: args.insurer,
			extractedText: args.extractedText,
		});
		return id;
	},
});

export const deletePolicy = mutation({
	args: { id: v.id("policies") },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});

