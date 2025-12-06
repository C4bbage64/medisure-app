"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";
import { Badge } from "@/components/ui/Badge";
import { ExplanationLetterModal } from "./ExplanationLetterModal";
import { RiskAnalysisCard } from "./RiskAnalysisCard";
import styles from "./GlForm.module.css";

const glRequestSchema = z.object({
	// Patient & Policy
	patientName: z.string().min(1, "Patient name is required"),
	patientId: z.string().optional(),
	policyNumber: z.string().min(1, "Policy number is required"),
	insurer: z.string().min(1, "Insurer is required"),
	policyStartDate: z.string().min(1, "Policy start date is required"),

	// Diagnosis & Clinical
	diagnosisCode: z.string().min(1, "Diagnosis code is required"),
	diagnosisDescription: z.string().optional(),
	symptomStartDate: z.string().min(1, "Symptom start date is required"),
	procedureCode: z.string().optional(),
	notes: z.string().optional(),

	// Cost & Admission
	estimatedCost: z.coerce.number().min(0, "Cost must be positive"),
	admissionType: z.enum(["daycare", "inpatient", "outpatient"]).optional(),

	// Simulated Outcome
	outcomeMode: z.enum(["auto", "approved", "pending", "rejected"]),
});

type GlFormData = z.infer<typeof glRequestSchema>;

interface GlFormProps {
	existingData?: Doc<"glRequests">;
}

const insurers = [
	"Prudential",
	"AIA",
	"Great Eastern",
	"Allianz",
	"AXA",
	"Manulife",
	"Tokio Marine",
	"Etiqa",
];

export function GlForm({ existingData }: GlFormProps) {
	const router = useRouter();
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [riskResult, setRiskResult] = useState<{
		band: string;
		score?: number;
		explanation: string;
	} | null>(
		existingData?.riskBand
			? {
					band: existingData.riskBand,
					score: existingData.riskScore,
					explanation: existingData.riskExplanation ?? "",
				}
			: null,
	);
	const [showLetterModal, setShowLetterModal] = useState(false);
	const [hasLetter, setHasLetter] = useState(!!existingData?.explanationLetter);

	const createGlRequest = useMutation(api.glRequests.create);
	const updateGlRequest = useMutation(api.glRequests.update);
	const analyzeRisk = useAction(api.risk.analyze);

	const {
		register,
		handleSubmit,
		getValues,
		formState: { errors, isSubmitting },
	} = useForm<GlFormData>({
		resolver: zodResolver(glRequestSchema),
		defaultValues: existingData
			? {
					patientName: existingData.patientName,
					patientId: existingData.patientId ?? "",
					policyNumber: existingData.policyNumber,
					insurer: existingData.insurer,
					policyStartDate: existingData.policyStartDate,
					diagnosisCode: existingData.diagnosisCode,
					diagnosisDescription: existingData.diagnosisDescription ?? "",
					symptomStartDate: existingData.symptomStartDate,
					procedureCode: existingData.procedureCode ?? "",
					notes: existingData.notes ?? "",
					estimatedCost: existingData.estimatedCost,
					admissionType: existingData.admissionType ?? "inpatient",
					outcomeMode: "auto",
				}
			: {
					patientName: "",
					policyNumber: "",
					insurer: "",
					policyStartDate: "",
					diagnosisCode: "",
					diagnosisDescription: "",
					symptomStartDate: "",
					procedureCode: "",
					notes: "",
					estimatedCost: 0,
					admissionType: "inpatient",
					outcomeMode: "auto",
				},
	});

	const handleAnalyzeRisk = async () => {
		const values = getValues();
		setIsAnalyzing(true);
		try {
			const result = await analyzeRisk({
				policyStartDate: values.policyStartDate,
				symptomStartDate: values.symptomStartDate,
				diagnosisCode: values.diagnosisCode,
				estimatedCost: values.estimatedCost,
				insurer: values.insurer,
			});
			setRiskResult(result);
		} catch (error) {
			console.error("Risk analysis failed:", error);
			// Fallback to rule-based check
			const policyStart = new Date(values.policyStartDate);
			const symptomStart = new Date(values.symptomStartDate);
			const isPreExisting = symptomStart < policyStart;

			setRiskResult({
				band: isPreExisting ? "High" : "Low",
				explanation: isPreExisting
					? `Symptom date (${values.symptomStartDate}) is before policy start date (${values.policyStartDate}). This is likely to be flagged as a pre-existing condition by insurer. (Rule-based check only - AI service unavailable)`
					: "No pre-existing condition detected based on dates. (Rule-based check only - AI service unavailable)",
			});
		}
		setIsAnalyzing(false);
	};

	const onSubmit = async (data: GlFormData) => {
		// Determine simulated outcome
		let simulatedOutcome: "Approved" | "Pending" | "Rejected" | undefined;
		if (data.outcomeMode === "auto") {
			if (riskResult?.band === "High") {
				simulatedOutcome = "Rejected";
			} else if (riskResult?.band === "Medium") {
				simulatedOutcome = "Pending";
			} else if (riskResult?.band === "Low") {
				simulatedOutcome = "Approved";
			}
		} else if (data.outcomeMode === "approved") {
			simulatedOutcome = "Approved";
		} else if (data.outcomeMode === "pending") {
			simulatedOutcome = "Pending";
		} else if (data.outcomeMode === "rejected") {
			simulatedOutcome = "Rejected";
		}

		const payload = {
			patientName: data.patientName,
			patientId: data.patientId,
			policyNumber: data.policyNumber,
			insurer: data.insurer,
			policyStartDate: data.policyStartDate,
			diagnosisCode: data.diagnosisCode,
			diagnosisDescription: data.diagnosisDescription,
			symptomStartDate: data.symptomStartDate,
			procedureCode: data.procedureCode,
			notes: data.notes,
			estimatedCost: data.estimatedCost,
			admissionType: data.admissionType,
			riskBand: riskResult?.band,
			riskScore: riskResult?.score,
			riskExplanation: riskResult?.explanation,
			simulatedOutcome,
		};

		if (existingData) {
			await updateGlRequest({ id: existingData._id, ...payload });
		} else {
			await createGlRequest(payload);
		}

		router.push("/dashboard");
	};

	const handleSaveDraft = async () => {
		const data = getValues();
		const today = new Date().toISOString().split("T")[0] as string;
		const payload = {
			patientName: data.patientName || "Draft",
			patientId: data.patientId,
			policyNumber: data.policyNumber || "DRAFT",
			insurer: data.insurer || "Unknown",
			policyStartDate: data.policyStartDate || today,
			diagnosisCode: data.diagnosisCode || "DRAFT",
			diagnosisDescription: data.diagnosisDescription,
			symptomStartDate: data.symptomStartDate || today,
			procedureCode: data.procedureCode,
			notes: data.notes,
			estimatedCost: data.estimatedCost || 0,
			admissionType: data.admissionType,
		};

		if (existingData) {
			await updateGlRequest({ id: existingData._id, ...payload });
		} else {
			const id = await createGlRequest(payload);
			router.push(`/gl/${id}`);
			return;
		}
		router.refresh();
	};

	const handleLetterSaved = () => {
		setHasLetter(true);
		setShowLetterModal(false);
	};

	return (
		<>
			<form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
				{/* Patient & Policy Section */}
				<Card>
					<CardHeader>
						<CardTitle>Patient & Policy Information</CardTitle>
					</CardHeader>
					<CardContent>
						<div className={styles.grid}>
							<FormField
								label="Patient Name"
								error={errors.patientName?.message}
								required
							>
								<Input
									{...register("patientName")}
									hasError={!!errors.patientName}
									placeholder="Enter patient name"
								/>
							</FormField>

							<FormField label="Patient ID / NRIC">
								<Input
									{...register("patientId")}
									placeholder="e.g., 900101-01-1234"
								/>
							</FormField>

							<FormField
								label="Policy Number"
								error={errors.policyNumber?.message}
								required
							>
								<Input
									{...register("policyNumber")}
									hasError={!!errors.policyNumber}
									placeholder="e.g., POL-12345678"
								/>
							</FormField>

							<FormField
								label="Insurer"
								error={errors.insurer?.message}
								required
							>
								<Select {...register("insurer")} hasError={!!errors.insurer}>
									<option value="">Select insurer</option>
									{insurers.map((ins) => (
										<option key={ins} value={ins}>
											{ins}
										</option>
									))}
								</Select>
							</FormField>

							<FormField
								label="Policy Start Date"
								error={errors.policyStartDate?.message}
								required
							>
								<Input
									type="date"
									{...register("policyStartDate")}
									hasError={!!errors.policyStartDate}
								/>
							</FormField>
						</div>
					</CardContent>
				</Card>

				{/* Diagnosis & Clinical Section */}
				<Card>
					<CardHeader>
						<CardTitle>Diagnosis & Clinical Info</CardTitle>
					</CardHeader>
					<CardContent>
						<div className={styles.grid}>
							<FormField
								label="Diagnosis Code (ICD-10)"
								error={errors.diagnosisCode?.message}
								required
							>
								<Input
									{...register("diagnosisCode")}
									hasError={!!errors.diagnosisCode}
									placeholder="e.g., A90"
								/>
							</FormField>

							<FormField label="Diagnosis Description">
								<Input
									{...register("diagnosisDescription")}
									placeholder="e.g., Dengue fever"
								/>
							</FormField>

							<FormField
								label="Symptom Start Date"
								error={errors.symptomStartDate?.message}
								required
							>
								<Input
									type="date"
									{...register("symptomStartDate")}
									hasError={!!errors.symptomStartDate}
								/>
							</FormField>

							<FormField label="Procedure Code">
								<Input
									{...register("procedureCode")}
									placeholder="e.g., Blood transfusion"
								/>
							</FormField>

							<div className={styles.fullWidth}>
								<FormField label="Notes">
									<Textarea
										{...register("notes")}
										placeholder="Additional clinical notes..."
										rows={3}
									/>
								</FormField>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Cost & Admission Section */}
				<Card>
					<CardHeader>
						<CardTitle>Cost & Admission Info</CardTitle>
					</CardHeader>
					<CardContent>
						<div className={styles.grid}>
							<FormField
								label="Estimated Cost (RM)"
								error={errors.estimatedCost?.message}
								required
							>
								<Input
									type="number"
									{...register("estimatedCost")}
									hasError={!!errors.estimatedCost}
									placeholder="0.00"
								/>
							</FormField>

							<FormField label="Admission Type">
								<Select {...register("admissionType")}>
									<option value="inpatient">Inpatient</option>
									<option value="daycare">Day Care</option>
									<option value="outpatient">Outpatient</option>
								</Select>
							</FormField>
						</div>
					</CardContent>
					<CardFooter>
						<Button type="button" variant="secondary" onClick={handleSaveDraft}>
							Save Draft
						</Button>
					</CardFooter>
				</Card>

				{/* Risk Analysis Section */}
				<RiskAnalysisCard
					riskResult={riskResult}
					isAnalyzing={isAnalyzing}
					hasLetter={hasLetter}
					canGenerateLetter={!!existingData}
					onAnalyze={handleAnalyzeRisk}
					onGenerateLetter={() => setShowLetterModal(true)}
				/>

				{/* Simulated Outcome Section */}
				<Card>
					<CardHeader>
						<CardTitle>Simulated Insurer Outcome</CardTitle>
					</CardHeader>
					<CardContent>
						<p className={styles.outcomeHint}>
							For demo purposes, choose how to simulate the insurer's response.
						</p>
						<div className={styles.radioGroup}>
							<label className={styles.radioLabel}>
								<input
									type="radio"
									{...register("outcomeMode")}
									value="auto"
								/>
								<span>Auto by Risk</span>
							</label>
							<label className={styles.radioLabel}>
								<input
									type="radio"
									{...register("outcomeMode")}
									value="approved"
								/>
								<span>Force: Approved</span>
							</label>
							<label className={styles.radioLabel}>
								<input
									type="radio"
									{...register("outcomeMode")}
									value="pending"
								/>
								<span>Force: Pending</span>
							</label>
							<label className={styles.radioLabel}>
								<input
									type="radio"
									{...register("outcomeMode")}
									value="rejected"
								/>
								<span>Force: Rejected</span>
							</label>
						</div>
					</CardContent>
					<CardFooter>
						<Button
							type="button"
							variant="secondary"
							onClick={() => router.push("/dashboard")}
						>
							Cancel
						</Button>
						<Button type="submit" isLoading={isSubmitting}>
							Save & Return to Dashboard
						</Button>
					</CardFooter>
				</Card>
			</form>

			{showLetterModal && existingData && (
				<ExplanationLetterModal
					glRequestId={existingData._id}
					riskExplanation={riskResult?.explanation ?? ""}
					patientName={existingData.patientName}
					diagnosisDescription={existingData.diagnosisDescription ?? existingData.diagnosisCode}
					onClose={() => setShowLetterModal(false)}
					onSaved={handleLetterSaved}
				/>
			)}
		</>
	);
}

