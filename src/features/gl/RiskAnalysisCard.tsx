"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import styles from "./RiskAnalysisCard.module.css";

interface RiskResult {
	band: string;
	score?: number;
	explanation: string;
}

interface RiskAnalysisCardProps {
	riskResult: RiskResult | null;
	isAnalyzing: boolean;
	hasLetter: boolean;
	canGenerateLetter: boolean;
	onAnalyze: () => void;
	onGenerateLetter: () => void;
}

function getRiskBadgeVariant(band: string) {
	switch (band) {
		case "High":
			return "danger";
		case "Medium":
			return "warning";
		case "Low":
			return "success";
		default:
			return "default";
	}
}

export function RiskAnalysisCard({
	riskResult,
	isAnalyzing,
	hasLetter,
	canGenerateLetter,
	onAnalyze,
	onGenerateLetter,
}: RiskAnalysisCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Risk Analysis</CardTitle>
				{hasLetter && (
					<Badge variant="info" size="sm">
						Letter attached
					</Badge>
				)}
			</CardHeader>
			<CardContent>
				{!riskResult && !isAnalyzing && (
					<div className={styles.notAnalyzed}>
						<p>Not analyzed yet. Click the button below to analyze risk.</p>
						<Button type="button" onClick={onAnalyze}>
							Analyze Risk
						</Button>
					</div>
				)}

				{isAnalyzing && (
					<div className={styles.analyzing}>
						<div className={styles.spinner} />
						<p>Analyzing GL risk...</p>
					</div>
				)}

				{riskResult && !isAnalyzing && (
					<div className={styles.result}>
						<div className={styles.resultHeader}>
							<Badge
								variant={getRiskBadgeVariant(riskResult.band)}
								size="md"
							>
								{riskResult.band} Risk
							</Badge>
							{riskResult.score !== undefined && (
								<span className={styles.score}>
									Score: {riskResult.score}/100
								</span>
							)}
						</div>

						<div className={styles.explanation}>
							<p>{riskResult.explanation}</p>
						</div>

						{riskResult.band === "High" && (
							<div className={styles.highRiskPrompt}>
								<p>
									This case is high risk. Generate doctor's explanation letter?
								</p>
								{canGenerateLetter ? (
									<Button type="button" variant="outline" onClick={onGenerateLetter}>
										Generate Letter
									</Button>
								) : (
									<p className={styles.saveFirst}>
										Save the request first to generate a letter.
									</p>
								)}
							</div>
						)}

						<div className={styles.reanalyze}>
							<Button type="button" variant="ghost" size="sm" onClick={onAnalyze}>
								Re-analyze
							</Button>
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}

