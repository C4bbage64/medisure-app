import { v } from "convex/values";
import { action } from "./_generated/server";

export const analyze = action({
	args: {
		policyStartDate: v.string(),
		symptomStartDate: v.string(),
		diagnosisCode: v.string(),
		estimatedCost: v.number(),
		insurer: v.string(),
	},
	handler: async (_ctx, args) => {
		// Parse dates
		const policyStart = new Date(args.policyStartDate);
		const symptomStart = new Date(args.symptomStartDate);

		// Calculate risk factors
		const isPreExisting = symptomStart < policyStart;
		const daysDifference = Math.floor(
			(policyStart.getTime() - symptomStart.getTime()) / (1000 * 60 * 60 * 24)
		);

		// High-cost threshold (RM)
		const highCostThreshold = 50000;
		const isHighCost = args.estimatedCost > highCostThreshold;

		// Determine risk band and score
		let band: string;
		let score: number;
		let explanation: string;

		if (isPreExisting) {
			band = "High";
			score = 85 + Math.min(daysDifference / 30, 10); // Higher score for longer pre-existing period

			explanation = `Symptom date (${args.symptomStartDate}) is before policy start date (${args.policyStartDate}). `;
			explanation += `This is ${Math.abs(daysDifference)} days before the policy started. `;
			explanation += `This is likely to be flagged as a pre-existing condition by ${args.insurer}. `;

			if (isHighCost) {
				explanation += `Additionally, the estimated cost of RM${args.estimatedCost.toLocaleString()} exceeds typical thresholds, which may trigger additional review.`;
			}
		} else if (isHighCost) {
			band = "Medium";
			score = 50 + Math.min(args.estimatedCost / 10000, 30);

			explanation = `No pre-existing condition detected based on dates. `;
			explanation += `However, the estimated cost of RM${args.estimatedCost.toLocaleString()} is above average, `;
			explanation += `which may require additional documentation or pre-authorization from ${args.insurer}.`;
		} else {
			band = "Low";
			score = 20;

			explanation = `Policy start date (${args.policyStartDate}) precedes symptom date (${args.symptomStartDate}). `;
			explanation += `No pre-existing condition flags detected. `;
			explanation += `Estimated cost of RM${args.estimatedCost.toLocaleString()} is within typical limits. `;
			explanation += `This request has a high likelihood of approval from ${args.insurer}.`;
		}

		// Add diagnosis-specific notes
		if (args.diagnosisCode.startsWith("A9")) {
			explanation += ` Note: Diagnosis code ${args.diagnosisCode} is in the infectious disease category, which typically has standard coverage.`;
		} else if (args.diagnosisCode.startsWith("C")) {
			explanation += ` Note: Diagnosis code ${args.diagnosisCode} is in the neoplasm category. Cancer treatments may have specific coverage limits and waiting periods.`;
			if (band === "Low") {
				band = "Medium";
				score = Math.max(score, 40);
			}
		}

		return {
			band,
			score: Math.round(score),
			explanation,
		};
	},
});

export const generateLetter = action({
	args: {
		patientName: v.string(),
		diagnosisDescription: v.string(),
		riskExplanation: v.string(),
	},
	handler: async (_ctx, args) => {
		// In production, this would call an LLM to generate a personalized letter
		// For demo purposes, we generate a template-based letter

		const today = new Date().toLocaleDateString("en-MY", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});

		const letter = `To: Insurance Claims Department
Date: ${today}

RE: Medical Justification Letter for ${args.patientName}

Dear Sir/Madam,

I am writing to provide medical justification and supporting documentation for the guarantee letter request submitted for the above-named patient.

PATIENT DETAILS
Patient Name: ${args.patientName}
Diagnosis: ${args.diagnosisDescription}

CLINICAL ASSESSMENT
${args.riskExplanation}

MEDICAL JUSTIFICATION
Based on my clinical evaluation of the patient, I can confirm that:

1. The presenting symptoms and diagnosis are consistent with a new medical condition requiring immediate treatment.

2. The recommended treatment plan is medically necessary and appropriate for the patient's condition.

3. Delay in treatment may result in deterioration of the patient's health status and potential complications.

4. The proposed treatment follows established medical guidelines and best practices.

RECOMMENDATION
I strongly recommend approval of this guarantee letter request to ensure timely and appropriate medical care for the patient. The treatment is essential for the patient's recovery and well-being.

Please do not hesitate to contact me should you require any additional information or clarification.

Yours sincerely,

_________________________
[Attending Physician Name]
[Medical License Number]
[Department/Specialization]
[Hospital Name]
[Contact Number]`;

		return letter;
	},
});

