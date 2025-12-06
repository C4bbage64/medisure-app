"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { GlForm } from "@/features/gl/GlForm";
import styles from "../gl.module.css";

export default function GlDetailPage() {
	const params = useParams();
	const id = params.id as Id<"glRequests">;
	const glRequest = useQuery(api.glRequests.getById, { id });

	if (glRequest === undefined) {
		return (
			<div className={styles.container}>
				<div className={styles.loading}>Loading...</div>
			</div>
		);
	}

	if (glRequest === null) {
		return (
			<div className={styles.container}>
				<div className={styles.error}>GL Request not found</div>
			</div>
		);
	}

	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<h1 className={styles.title}>Edit GL Request</h1>
				<p className={styles.subtitle}>
					Update the guarantee letter request for {glRequest.patientName}
				</p>
			</div>
			<GlForm existingData={glRequest} />
		</div>
	);
}

