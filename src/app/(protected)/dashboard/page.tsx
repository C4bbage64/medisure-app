"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
	Table,
	TableHeader,
	TableBody,
	TableRow,
	TableHead,
	TableCell,
	TableEmpty,
} from "@/components/ui/Table";
import styles from "./dashboard.module.css";

function getRiskBadgeVariant(risk: string | undefined) {
	switch (risk) {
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

function getOutcomeBadgeVariant(outcome: string | undefined) {
	switch (outcome) {
		case "Approved":
			return "success";
		case "Pending":
			return "warning";
		case "Rejected":
			return "danger";
		default:
			return "default";
	}
}

function formatDate(timestamp: number | undefined) {
	if (!timestamp) return "—";
	return new Date(timestamp).toLocaleDateString("en-MY", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

export default function DashboardPage() {
	const router = useRouter();
	const glRequests = useQuery(api.glRequests.list);

	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<div className={styles.headerLeft}>
					<h1 className={styles.title}>GL Overview</h1>
					<p className={styles.subtitle}>
						Manage guarantee letter requests and track their status
					</p>
				</div>
				<div className={styles.headerActions}>
					<Link href="/policies">
						<Button variant="secondary">Policy Q&A Demo</Button>
					</Link>
					<Link href="/gl/new">
						<Button>+ New GL Request</Button>
					</Link>
				</div>
			</div>

			<div className={styles.stats}>
				<div className={styles.statCard}>
					<span className={styles.statValue}>
						{glRequests?.length ?? 0}
					</span>
					<span className={styles.statLabel}>Total Requests</span>
				</div>
				<div className={styles.statCard}>
					<span className={styles.statValue}>
						{glRequests?.filter((r) => r.riskBand === "High").length ?? 0}
					</span>
					<span className={styles.statLabel}>High Risk</span>
				</div>
				<div className={styles.statCard}>
					<span className={styles.statValue}>
						{glRequests?.filter((r) => r.simulatedOutcome === "Pending").length ?? 0}
					</span>
					<span className={styles.statLabel}>Pending</span>
				</div>
				<div className={styles.statCard}>
					<span className={styles.statValue}>
						{glRequests?.filter((r) => r.simulatedOutcome === "Approved").length ?? 0}
					</span>
					<span className={styles.statLabel}>Approved</span>
				</div>
			</div>

			<div className={styles.tableSection}>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Patient Name</TableHead>
							<TableHead>Insurer</TableHead>
							<TableHead>Diagnosis (ICD-10)</TableHead>
							<TableHead>Risk Band</TableHead>
							<TableHead>Outcome</TableHead>
							<TableHead>Created</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{glRequests === undefined ? (
							<TableEmpty colSpan={6}>Loading...</TableEmpty>
						) : glRequests.length === 0 ? (
							<TableEmpty colSpan={6}>
								<div className={styles.emptyState}>
									<p>No GL requests yet.</p>
									<Link href="/gl/new">
										<Button>Create your first GL request</Button>
									</Link>
								</div>
							</TableEmpty>
						) : (
							glRequests.map((request) => (
								<TableRow
									key={request._id}
									clickable
									onClick={() => router.push(`/gl/${request._id}`)}
								>
									<TableCell>{request.patientName}</TableCell>
									<TableCell>{request.insurer}</TableCell>
									<TableCell>
										<code className={styles.icdCode}>
											{request.diagnosisCode}
										</code>{" "}
										{request.diagnosisDescription}
									</TableCell>
									<TableCell>
										<Badge variant={getRiskBadgeVariant(request.riskBand)}>
											{request.riskBand ?? "Not analyzed"}
										</Badge>
									</TableCell>
									<TableCell>
										<Badge variant={getOutcomeBadgeVariant(request.simulatedOutcome)}>
											{request.simulatedOutcome ?? "—"}
										</Badge>
									</TableCell>
									<TableCell>{formatDate(request._creationTime)}</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}

