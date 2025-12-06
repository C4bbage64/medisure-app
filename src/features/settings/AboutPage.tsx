"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import styles from "./AboutPage.module.css";

export function AboutPage() {
	const [isResetting, setIsResetting] = useState(false);
	const [resetMessage, setResetMessage] = useState("");

	const seedDemoData = useMutation(api.seed.seedDemoData);

	const handleResetDemo = async () => {
		setIsResetting(true);
		setResetMessage("");
		try {
			await seedDemoData();
			setResetMessage("Demo data has been reset successfully!");
		} catch (error) {
			console.error("Reset failed:", error);
			setResetMessage("Failed to reset demo data. Please try again.");
		}
		setIsResetting(false);
	};

	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<h1 className={styles.title}>Settings & About</h1>
				<p className={styles.subtitle}>
					System information and demo controls
				</p>
			</div>

			<div className={styles.grid}>
				{/* About Section */}
				<Card>
					<CardHeader>
						<CardTitle>About Auto-GL</CardTitle>
					</CardHeader>
					<CardContent>
						<p className={styles.description}>
							<strong>Auto-GL</strong> is a Smart Guarantee Letter Agent designed
							for Malaysian private hospitals. It streamlines the GL workflow
							for coordinators and specialists by providing:
						</p>
						<ul className={styles.featureList}>
							<li>Automated risk analysis for GL requests</li>
							<li>AI-powered pre-existing condition detection</li>
							<li>Doctor's explanation letter generation</li>
							<li>Policy document Q&A capabilities</li>
							<li>Simulated insurer outcome tracking</li>
						</ul>
					</CardContent>
				</Card>

				{/* Tech Stack */}
				<Card>
					<CardHeader>
						<CardTitle>Technology Stack</CardTitle>
					</CardHeader>
					<CardContent>
						<div className={styles.techGrid}>
							<div className={styles.techItem}>
								<span className={styles.techIcon}>⚡</span>
								<div>
									<strong>Next.js 15</strong>
									<p>React framework with App Router</p>
								</div>
							</div>
							<div className={styles.techItem}>
								<span className={styles.techIcon}>🔄</span>
								<div>
									<strong>Convex</strong>
									<p>Real-time backend & database</p>
								</div>
							</div>
							<div className={styles.techItem}>
								<span className={styles.techIcon}>🤖</span>
								<div>
									<strong>LLM Integration</strong>
									<p>AI-powered analysis & generation</p>
								</div>
							</div>
							<div className={styles.techItem}>
								<span className={styles.techIcon}>📋</span>
								<div>
									<strong>React Hook Form</strong>
									<p>Form handling with Zod validation</p>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* User Roles */}
				<Card>
					<CardHeader>
						<CardTitle>User Roles</CardTitle>
					</CardHeader>
					<CardContent>
						<div className={styles.roleList}>
							<div className={styles.roleItem}>
								<span className={styles.roleBadge}>GL Coordinator</span>
								<p>
									Primary user who creates and manages GL requests, runs risk
									analysis, and handles insurer communications.
								</p>
							</div>
							<div className={styles.roleItem}>
								<span className={styles.roleBadge}>Specialist</span>
								<p>
									Reviews high-risk cases, provides medical justification, and
									approves explanation letters.
								</p>
							</div>
							<div className={styles.roleItem}>
								<span className={styles.roleBadge}>Administrator</span>
								<p>
									Manages system settings, user access, and policy document
									uploads.
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Demo Controls */}
				<Card>
					<CardHeader>
						<CardTitle>Demo Controls</CardTitle>
					</CardHeader>
					<CardContent>
						<p className={styles.demoDescription}>
							Use the controls below to manage demo data for hackathon
							presentation.
						</p>

						<div className={styles.demoActions}>
							<Button
								variant="secondary"
								onClick={() => window.open("/sample-policy.pdf", "_blank")}
							>
								View Sample Policy
							</Button>
							<Button
								variant="danger"
								onClick={handleResetDemo}
								isLoading={isResetting}
							>
								Reset Demo Data
							</Button>
						</div>

						{resetMessage && (
							<p
								className={`${styles.resetMessage} ${resetMessage.includes("success") ? styles.success : styles.error}`}
							>
								{resetMessage}
							</p>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

