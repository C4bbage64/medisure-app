"use client";

import { useState } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/FormField";
import styles from "./ExplanationLetterModal.module.css";

interface ExplanationLetterModalProps {
	glRequestId: Id<"glRequests">;
	riskExplanation: string;
	patientName: string;
	diagnosisDescription: string;
	onClose: () => void;
	onSaved: () => void;
}

export function ExplanationLetterModal({
	glRequestId,
	riskExplanation,
	patientName,
	diagnosisDescription,
	onClose,
	onSaved,
}: ExplanationLetterModalProps) {
	const [isGenerating, setIsGenerating] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [letterContent, setLetterContent] = useState("");

	const generateLetter = useAction(api.risk.generateLetter);
	const saveLetter = useMutation(api.glRequests.saveLetter);

	const handleGenerate = async () => {
		setIsGenerating(true);
		try {
			const letter = await generateLetter({
				patientName,
				diagnosisDescription,
				riskExplanation,
			});
			setLetterContent(letter);
		} catch (error) {
			console.error("Failed to generate letter:", error);
			// Fallback template
			setLetterContent(
				`To Whom It May Concern,

Re: Explanation Letter for ${patientName}

I am writing to provide medical justification for the guarantee letter request regarding the above-named patient.

Diagnosis: ${diagnosisDescription}

Clinical Assessment:
${riskExplanation}

Based on my clinical evaluation, I believe this treatment is medically necessary and recommend approval of the guarantee letter request.

Please do not hesitate to contact me should you require any further information.

Yours sincerely,

_____________________
[Doctor's Name]
[Specialization]
[Hospital Name]
Date: ${new Date().toLocaleDateString("en-MY")}`,
			);
		}
		setIsGenerating(false);
	};

	const handleSave = async () => {
		setIsSaving(true);
		try {
			await saveLetter({
				id: glRequestId,
				letter: letterContent,
			});
			onSaved();
		} catch (error) {
			console.error("Failed to save letter:", error);
		}
		setIsSaving(false);
	};

	return (
		<div className={styles.overlay} onClick={onClose}>
			<div className={styles.modal} onClick={(e) => e.stopPropagation()}>
				<div className={styles.header}>
					<h2 className={styles.title}>Doctor's Explanation Letter</h2>
					<button
						type="button"
						className={styles.closeBtn}
						onClick={onClose}
						aria-label="Close"
					>
						×
					</button>
				</div>

				<div className={styles.content}>
					{!letterContent ? (
						<div className={styles.generatePrompt}>
							<p>
								Generate an AI-assisted explanation letter to justify this GL
								request to the insurer.
							</p>
							<Button
								type="button"
								onClick={handleGenerate}
								isLoading={isGenerating}
							>
								{isGenerating ? "Generating..." : "Generate Letter"}
							</Button>
						</div>
					) : (
						<div className={styles.editor}>
							<p className={styles.editorHint}>
								Review and edit the letter as needed:
							</p>
							<Textarea
								value={letterContent}
								onChange={(e) => setLetterContent(e.target.value)}
								rows={18}
								className={styles.letterTextarea}
							/>
						</div>
					)}
				</div>

				<div className={styles.footer}>
					<Button type="button" variant="secondary" onClick={onClose}>
						Cancel
					</Button>
					{letterContent && (
						<Button
							type="button"
							onClick={handleSave}
							isLoading={isSaving}
						>
							Save Letter
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}

