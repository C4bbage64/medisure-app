import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
	args: {},
	handler: async (ctx) => {
		const glRequests = await ctx.db.query("glRequests").order("desc").collect();
		return glRequests;
	},
});

export const getById = query({
	args: { id: v.id("glRequests") },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.id);
	},
});

export const create = mutation({
	args: {
		patientName: v.string(),
		patientId: v.optional(v.string()),
		policyNumber: v.string(),
		insurer: v.string(),
		policyStartDate: v.string(),
		diagnosisCode: v.string(),
		diagnosisDescription: v.optional(v.string()),
		symptomStartDate: v.string(),
		procedureCode: v.optional(v.string()),
		notes: v.optional(v.string()),
		estimatedCost: v.number(),
		admissionType: v.optional(
			v.union(v.literal("daycare"), v.literal("inpatient"), v.literal("outpatient"))
		),
		riskBand: v.optional(v.string()),
		riskScore: v.optional(v.number()),
		riskExplanation: v.optional(v.string()),
		simulatedOutcome: v.optional(
			v.union(v.literal("Approved"), v.literal("Pending"), v.literal("Rejected"))
		),
	},
	handler: async (ctx, args) => {
		const id = await ctx.db.insert("glRequests", {
			...args,
		});
		return id;
	},
});

export const update = mutation({
	args: {
		id: v.id("glRequests"),
		patientName: v.string(),
		patientId: v.optional(v.string()),
		policyNumber: v.string(),
		insurer: v.string(),
		policyStartDate: v.string(),
		diagnosisCode: v.string(),
		diagnosisDescription: v.optional(v.string()),
		symptomStartDate: v.string(),
		procedureCode: v.optional(v.string()),
		notes: v.optional(v.string()),
		estimatedCost: v.number(),
		admissionType: v.optional(
			v.union(v.literal("daycare"), v.literal("inpatient"), v.literal("outpatient"))
		),
		riskBand: v.optional(v.string()),
		riskScore: v.optional(v.number()),
		riskExplanation: v.optional(v.string()),
		simulatedOutcome: v.optional(
			v.union(v.literal("Approved"), v.literal("Pending"), v.literal("Rejected"))
		),
	},
	handler: async (ctx, args) => {
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
		return id;
	},
});

export const saveLetter = mutation({
	args: {
		id: v.id("glRequests"),
		letter: v.string(),
	},
	handler: async (ctx, args) => {
		await ctx.db.patch(args.id, {
			explanationLetter: args.letter,
		});
	},
});

export const deleteGlRequest = mutation({
	args: { id: v.id("glRequests") },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});

