import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const askAboutPolicy = action({
	args: {
		policyId: v.id("policies"),
		question: v.string(),
	},
	handler: async (ctx, args) => {
		// Get the policy
		const policy = await ctx.runQuery(api.policies.getById, { id: args.policyId });
		
		if (!policy) {
			throw new Error("Policy not found");
		}

		const policyText = policy.extractedText || "";
		const question = args.question.toLowerCase();

		// Simulated Q&A logic for demo
		// In production, this would call an LLM with the policy text and question
		let answer = "";
		const snippets: string[] = [];

		// Check for common questions
		if (question.includes("robotic surgery") || question.includes("robot")) {
			answer = `Based on the ${policy.name} policy from ${policy.insurer}, robotic surgery is covered under surgical procedures with a limit of RM50,000. This coverage applies to medically necessary procedures performed at approved panel hospitals.`;
			snippets.push(
				"Surgical procedures including robotic surgery with limit of RM50,000"
			);
		} else if (question.includes("limit") || question.includes("coverage")) {
			answer = `The ${policy.name} policy provides the following coverage limits:\n- General hospitalization: up to RM150,000 per year\n- Surgical procedures: varies by procedure type\n- ICU coverage: up to RM1,500 per day\n- Outpatient specialist consultation included`;
			snippets.push(
				"General hospitalization up to RM150,000 per year",
				"ICU coverage up to RM1,500 per day"
			);
		} else if (question.includes("pre-existing") || question.includes("preexisting")) {
			answer = `Pre-existing conditions are excluded from coverage within the first 12 months of policy inception. After this waiting period, coverage may apply subject to underwriting review.`;
			snippets.push(
				"Pre-existing conditions within 12 months of policy inception"
			);
		} else if (question.includes("waiting period") || question.includes("wait")) {
			answer = `The ${policy.name} policy has the following waiting periods:\n- 30 days for general illness\n- 120 days for specified illnesses\n- No waiting period for accidents`;
			snippets.push(
				"30 days for general illness",
				"120 days for specified illnesses",
				"No waiting period for accidents"
			);
		} else if (question.includes("exclusion") || question.includes("not covered")) {
			answer = `The following are excluded from coverage under this policy:\n- Pre-existing conditions within 12 months\n- Cosmetic procedures\n- Dental treatments (unless due to accident)\n- Self-inflicted injuries`;
			snippets.push(
				"Cosmetic procedures",
				"Dental treatments unless due to accident",
				"Self-inflicted injuries"
			);
		} else {
			// Generic response
			answer = `Based on the ${policy.name} policy from ${policy.insurer}, I found the following relevant information:\n\n${policyText.slice(0, 500)}...\n\nPlease ask a more specific question for detailed coverage information.`;
			if (policyText) {
				snippets.push(policyText.slice(0, 200));
			}
		}

		// Log the Q&A for tracking
		await ctx.runMutation(api.qa.logQa, {
			policyId: args.policyId,
			question: args.question,
			answer,
			snippets,
		});

		return { answer, snippets };
	},
});

import { mutation } from "./_generated/server";

export const logQa = mutation({
	args: {
		policyId: v.id("policies"),
		question: v.string(),
		answer: v.string(),
		snippets: v.array(v.string()),
	},
	handler: async (ctx, args) => {
		await ctx.db.insert("qaLogs", {
			policyId: args.policyId,
			question: args.question,
			answer: args.answer,
			snippets: args.snippets,
		});
	},
});

