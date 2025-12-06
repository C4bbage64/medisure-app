"use client";

import { GlForm } from "@/features/gl/GlForm";
import styles from "../gl.module.css";

export default function NewGlPage() {
	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<h1 className={styles.title}>New GL Request</h1>
				<p className={styles.subtitle}>
					Create a new guarantee letter request for a patient
				</p>
			</div>
			<GlForm />
		</div>
	);
}

