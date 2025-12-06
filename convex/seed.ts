import { mutation } from "./_generated/server";

export const seedDemoData = mutation({
	args: {},
	handler: async (ctx) => {
		// Clear existing data
		const existingGlRequests = await ctx.db.query("glRequests").collect();
		for (const request of existingGlRequests) {
			await ctx.db.delete(request._id);
		}

		const existingPolicies = await ctx.db.query("policies").collect();
		for (const policy of existingPolicies) {
			await ctx.db.delete(policy._id);
		}

		const existingQaLogs = await ctx.db.query("qaLogs").collect();
		for (const log of existingQaLogs) {
			await ctx.db.delete(log._id);
		}

		// Seed sample GL requests
		await ctx.db.insert("glRequests", {
			patientName: "Ahmad bin Ibrahim",
			patientId: "880515-01-5432",
			policyNumber: "PRU-2023-001234",
			insurer: "Prudential",
			policyStartDate: "2023-01-15",
			diagnosisCode: "A90",
			diagnosisDescription: "Dengue fever",
			symptomStartDate: "2024-03-10",
			procedureCode: "Blood transfusion",
			notes: "Patient presented with high fever and low platelet count",
			estimatedCost: 15000,
			admissionType: "inpatient",
			riskBand: "Low",
			riskScore: 20,
			riskExplanation: "No pre-existing condition detected. Estimated cost within normal limits.",
			simulatedOutcome: "Approved",
		});

		await ctx.db.insert("glRequests", {
			patientName: "Siti Nurhaliza binti Hassan",
			patientId: "750820-08-1234",
			policyNumber: "AIA-2022-005678",
			insurer: "AIA",
			policyStartDate: "2024-02-01",
			diagnosisCode: "K80.1",
			diagnosisDescription: "Gallstones with cholecystitis",
			symptomStartDate: "2024-01-15",
			procedureCode: "Laparoscopic cholecystectomy",
			notes: "Patient has recurring abdominal pain, ultrasound confirmed gallstones",
			estimatedCost: 25000,
			admissionType: "inpatient",
			riskBand: "High",
			riskScore: 88,
			riskExplanation: "Symptom date is before policy start date. Pre-existing condition likely to be flagged.",
			simulatedOutcome: "Rejected",
		});

		await ctx.db.insert("glRequests", {
			patientName: "Rajesh a/l Kumar",
			patientId: "920310-10-7890",
			policyNumber: "GE-2023-009012",
			insurer: "Great Eastern",
			policyStartDate: "2023-06-01",
			diagnosisCode: "M54.5",
			diagnosisDescription: "Low back pain",
			symptomStartDate: "2024-04-01",
			procedureCode: "MRI spine, physiotherapy",
			notes: "Chronic lower back pain requiring imaging and therapy",
			estimatedCost: 8000,
			admissionType: "outpatient",
			riskBand: "Low",
			riskScore: 25,
			riskExplanation: "Policy active before symptoms. Standard outpatient procedure.",
			simulatedOutcome: "Approved",
		});

		await ctx.db.insert("glRequests", {
			patientName: "Lee Wei Ming",
			patientId: "850625-14-3456",
			policyNumber: "ALZ-2024-001122",
			insurer: "Allianz",
			policyStartDate: "2024-01-01",
			diagnosisCode: "C50.9",
			diagnosisDescription: "Breast cancer, unspecified",
			symptomStartDate: "2024-03-20",
			procedureCode: "Lumpectomy with sentinel node biopsy",
			notes: "Early stage breast cancer detected during routine screening",
			estimatedCost: 75000,
			admissionType: "inpatient",
			riskBand: "Medium",
			riskScore: 55,
			riskExplanation: "No pre-existing condition. High cost oncology case requiring additional documentation.",
			simulatedOutcome: "Pending",
		});

		// Seed sample policy
		await ctx.db.insert("policies", {
			name: "PruValue Med 2023",
			insurer: "Prudential",
			extractedText: `PRUDENTIAL PRUVALUE MED 2023
Medical Insurance Policy Document

COVERAGE SUMMARY:
- Annual Limit: RM150,000
- Lifetime Limit: RM1,000,000
- Room & Board: RM300 per day
- ICU: RM600 per day

SURGICAL BENEFITS:
- General Surgery: As charged
- Robotic Surgery: Up to RM50,000 per procedure
- Day Surgery: As charged

OUTPATIENT BENEFITS:
- Pre-hospitalization: 60 days before admission
- Post-hospitalization: 90 days after discharge
- Specialist Consultation: RM200 per visit

EXCLUSIONS:
- Pre-existing conditions (first 12 months)
- Cosmetic surgery
- Dental treatment (except accident)
- Self-inflicted injuries
- War and terrorism

WAITING PERIODS:
- General Illness: 30 days
- Specified Illnesses: 120 days
- Accidents: No waiting period`,
		});

		await ctx.db.insert("policies", {
			name: "AIA A-Plus Health",
			insurer: "AIA",
			extractedText: `AIA A-PLUS HEALTH MEDICAL PLAN
Policy Terms and Conditions

HOSPITALIZATION BENEFITS:
- Overall Annual Limit: RM200,000
- Room & Board: RM400 per day (max 180 days)
- ICU: RM800 per day (max 60 days)

SURGICAL COVERAGE:
- Operating Theatre: As charged
- Surgeon's Fee: According to schedule
- Anaesthetist Fee: As charged
- Robotic Surgery: Up to RM60,000

SPECIAL BENEFITS:
- Organ Transplant: RM100,000
- Cancer Treatment: Enhanced coverage
- Rehabilitation: Up to 30 days

WAITING PERIODS:
- 30 days for all illnesses
- 120 days for specified conditions
- Immediate for accidents

GENERAL EXCLUSIONS:
- Pre-existing conditions
- Experimental treatments
- Non-medically necessary procedures`,
		});
	},
});

