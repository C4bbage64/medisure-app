import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
	...authTables,

	glRequests: defineTable({
		// Patient & Policy info
		patientName: v.string(),
		patientId: v.optional(v.string()),
		policyNumber: v.string(),
		insurer: v.string(),
		policyStartDate: v.string(),

		// Diagnosis & Clinical info
		diagnosisCode: v.string(),
		diagnosisDescription: v.optional(v.string()),
		symptomStartDate: v.string(),
		procedureCode: v.optional(v.string()),
		notes: v.optional(v.string()),

		// Cost & Admission
		estimatedCost: v.number(),
		admissionType: v.optional(
			v.union(v.literal("daycare"), v.literal("inpatient"), v.literal("outpatient"))
		),

		// Risk analysis results
		riskBand: v.optional(v.string()),
		riskScore: v.optional(v.number()),
		riskExplanation: v.optional(v.string()),

		// Explanation letter
		explanationLetter: v.optional(v.string()),

		// Simulated outcome
		simulatedOutcome: v.optional(
			v.union(v.literal("Approved"), v.literal("Pending"), v.literal("Rejected"))
		),

		// Ownership
		userId: v.optional(v.id("users")),
	}).index("by_user", ["userId"]),

	policies: defineTable({
		name: v.string(),
		insurer: v.string(),
		extractedText: v.optional(v.string()),
		fileStorageId: v.optional(v.id("_storage")),
		userId: v.optional(v.id("users")),
	}).index("by_user", ["userId"]),

	qaLogs: defineTable({
		policyId: v.id("policies"),
		question: v.string(),
		answer: v.string(),
		snippets: v.array(v.string()),
		userId: v.optional(v.id("users")),
	}).index("by_policy", ["policyId"]),
});

