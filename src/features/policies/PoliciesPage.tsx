"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";
import styles from "./PoliciesPage.module.css";

const uploadSchema = z.object({
	policyName: z.string().min(1, "Policy name is required"),
	insurer: z.string().min(1, "Insurer is required"),
});

type UploadFormData = z.infer<typeof uploadSchema>;

const qaSchema = z.object({
	question: z.string().min(1, "Please enter a question"),
});

type QaFormData = z.infer<typeof qaSchema>;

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

export function PoliciesPage() {
	const [selectedPolicyId, setSelectedPolicyId] = useState<Id<"policies"> | null>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isAsking, setIsAsking] = useState(false);
	const [qaResult, setQaResult] = useState<{
		answer: string;
		snippets: string[];
	} | null>(null);

	const policies = useQuery(api.policies.list);
	const createPolicy = useMutation(api.policies.create);
	const askQuestion = useAction(api.qa.askAboutPolicy);

	const {
		register: registerUpload,
		handleSubmit: handleUploadSubmit,
		reset: resetUpload,
		formState: { errors: uploadErrors },
	} = useForm<UploadFormData>({
		resolver: zodResolver(uploadSchema),
	});

	const {
		register: registerQa,
		handleSubmit: handleQaSubmit,
		formState: { errors: qaErrors },
	} = useForm<QaFormData>({
		resolver: zodResolver(qaSchema),
	});

	const onUpload = async (data: UploadFormData) => {
		setIsUploading(true);
		try {
			// For demo, simulate policy extraction
			await createPolicy({
				name: data.policyName,
				insurer: data.insurer,
				extractedText: `This is a simulated policy document for ${data.policyName} from ${data.insurer}. 
				
Coverage includes:
- General hospitalization up to RM150,000 per year
- Surgical procedures including robotic surgery with limit of RM50,000
- ICU coverage up to RM1,500 per day
- Outpatient specialist consultation
- Pre and post hospitalization coverage

Exclusions:
- Pre-existing conditions within 12 months of policy inception
- Cosmetic procedures
- Dental treatments unless due to accident
- Self-inflicted injuries

Waiting periods:
- 30 days for general illness
- 120 days for specified illnesses
- No waiting period for accidents`,
			});
			resetUpload();
		} catch (error) {
			console.error("Upload failed:", error);
		}
		setIsUploading(false);
	};

	const onAsk = async (data: QaFormData) => {
		if (!selectedPolicyId) return;
		setIsAsking(true);
		setQaResult(null);
		try {
			const result = await askQuestion({
				policyId: selectedPolicyId,
				question: data.question,
			});
			setQaResult(result);
		} catch (error) {
			console.error("Question failed:", error);
			setQaResult({
				answer: "Sorry, I couldn't process your question. Please try again.",
				snippets: [],
			});
		}
		setIsAsking(false);
	};

	const selectedPolicy = policies?.find((p) => p._id === selectedPolicyId);

	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<h1 className={styles.title}>Policies & Q&A</h1>
				<p className={styles.subtitle}>
					Upload policy documents and ask questions about coverage
				</p>
			</div>

			<div className={styles.layout}>
				{/* Left Column: Upload & List */}
				<div className={styles.leftColumn}>
					{/* Upload Panel */}
					<Card>
						<CardHeader>
							<CardTitle>Upload Policy PDF</CardTitle>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleUploadSubmit(onUpload)} className={styles.uploadForm}>
								<FormField
									label="Policy Name"
									error={uploadErrors.policyName?.message}
									required
								>
									<Input
										{...registerUpload("policyName")}
										hasError={!!uploadErrors.policyName}
										placeholder="e.g., PruValue Med 2023"
									/>
								</FormField>

								<FormField
									label="Insurer"
									error={uploadErrors.insurer?.message}
									required
								>
									<Select
										{...registerUpload("insurer")}
										hasError={!!uploadErrors.insurer}
									>
										<option value="">Select insurer</option>
										{insurers.map((ins) => (
											<option key={ins} value={ins}>
												{ins}
											</option>
										))}
									</Select>
								</FormField>

								<div className={styles.dropzone}>
									<div className={styles.dropzoneIcon}>📄</div>
									<p>Drag & drop PDF or click to browse</p>
									<span className={styles.dropzoneHint}>
										(Demo mode: PDF upload simulated)
									</span>
								</div>

								<Button type="submit" isLoading={isUploading}>
									{isUploading ? "Extracting..." : "Upload & Index Policy"}
								</Button>
							</form>
						</CardContent>
					</Card>

					{/* Uploaded Policies List */}
					<Card>
						<CardHeader>
							<CardTitle>Uploaded Policies</CardTitle>
						</CardHeader>
						<CardContent>
							{policies === undefined ? (
								<p className={styles.loading}>Loading...</p>
							) : policies.length === 0 ? (
								<p className={styles.empty}>No policies uploaded yet.</p>
							) : (
								<ul className={styles.policyList}>
									{policies.map((policy) => (
										<li
											key={policy._id}
											className={`${styles.policyItem} ${selectedPolicyId === policy._id ? styles.policyItemSelected : ""}`}
										>
											<div className={styles.policyInfo}>
												<span className={styles.policyName}>{policy.name}</span>
												<span className={styles.policyInsurer}>
													{policy.insurer}
												</span>
											</div>
											<Button
												type="button"
												variant={
													selectedPolicyId === policy._id
														? "primary"
														: "secondary"
												}
												size="sm"
												onClick={() => setSelectedPolicyId(policy._id)}
											>
												{selectedPolicyId === policy._id ? "Selected" : "Select"}
											</Button>
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Right Column: Q&A Panel */}
				<div className={styles.rightColumn}>
					<Card>
						<CardHeader>
							<CardTitle>Ask About Policy</CardTitle>
						</CardHeader>
						<CardContent>
							{!selectedPolicyId ? (
								<div className={styles.noPolicy}>
									<p>Please select a policy from the list to ask questions.</p>
								</div>
							) : (
								<div className={styles.qaPanel}>
									<div className={styles.selectedPolicy}>
										<span className={styles.selectedLabel}>Active Policy:</span>
										<span className={styles.selectedName}>
											{selectedPolicy?.name} ({selectedPolicy?.insurer})
										</span>
									</div>

									<form onSubmit={handleQaSubmit(onAsk)} className={styles.qaForm}>
										<FormField
											label="Your Question"
											error={qaErrors.question?.message}
										>
											<Textarea
												{...registerQa("question")}
												hasError={!!qaErrors.question}
												placeholder="Example: Does this policy cover robotic surgery? What is the limit?"
												rows={3}
											/>
										</FormField>
										<Button type="submit" isLoading={isAsking}>
											{isAsking ? "Reading policy..." : "Ask"}
										</Button>
									</form>

									{qaResult && (
										<div className={styles.qaResult}>
											<h4 className={styles.answerTitle}>Answer</h4>
											<div className={styles.answerContent}>
												<p>{qaResult.answer}</p>
											</div>

											{qaResult.snippets.length > 0 && (
												<div className={styles.snippets}>
													<h5 className={styles.snippetsTitle}>Based on:</h5>
													{qaResult.snippets.map((snippet, i) => (
														<blockquote key={i} className={styles.snippet}>
															{snippet}
														</blockquote>
													))}
												</div>
											)}
										</div>
									)}
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}

