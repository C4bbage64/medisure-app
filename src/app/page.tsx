"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useConvexAuth } from "@/features/auth";

export default function HomePage() {
	const { isAuthenticated, isLoading } = useConvexAuth();
	const router = useRouter();

	useEffect(() => {
		if (!isLoading) {
			if (isAuthenticated) {
				router.push("/dashboard");
			} else {
				router.push("/login");
			}
		}
	}, [isAuthenticated, isLoading, router]);

	return (
		<div
			style={{
				minHeight: "100vh",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "#f8fafc",
			}}
		>
			<div
				style={{
					width: "2.5rem",
					height: "2.5rem",
					border: "3px solid #e2e8f0",
					borderTopColor: "#2563eb",
					borderRadius: "50%",
					animation: "spin 0.8s linear infinite",
				}}
			/>
		</div>
	);
}
