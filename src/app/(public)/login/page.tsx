"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/features/auth";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Select } from "@/components/ui/FormField";
import styles from "./login.module.css";

const loginSchema = z.object({
	email: z.string().email("Please enter a valid email"),
	role: z.enum(["coordinator", "specialist", "admin"]),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
	const router = useRouter();
	const { signIn, isLoading } = useAuth();

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "coordinator@hospital.my",
			role: "coordinator",
		},
	});

	const onSubmit = async (data: LoginFormData) => {
		signIn(data.email, data.role);
		// Wait a bit for the state to update, then redirect
		setTimeout(() => {
			router.push("/dashboard");
		}, 600);
	};

	const handleDemoLogin = () => {
		signIn("coordinator@hospital.my", "coordinator");
		setTimeout(() => {
			router.push("/dashboard");
		}, 600);
	};

	return (
		<div className={styles.container}>
			<div className={styles.card}>
				<div className={styles.header}>
					<div className={styles.logo}>🏥</div>
					<h1 className={styles.title}>Auto-GL</h1>
					<p className={styles.subtitle}>
						Smart Guarantee Letter Agent for Malaysian Private Hospitals
					</p>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
					<FormField
						label="Email"
						error={errors.email?.message}
						required
					>
						<Input
							type="email"
							{...register("email")}
							hasError={!!errors.email}
							placeholder="coordinator@hospital.my"
						/>
					</FormField>

					<FormField label="Role" required>
						<Select {...register("role")}>
							<option value="coordinator">GL Coordinator</option>
							<option value="specialist">Specialist</option>
							<option value="admin">Administrator</option>
						</Select>
					</FormField>

					<div className={styles.actions}>
						<Button type="submit" isLoading={isSubmitting || isLoading} size="lg">
							Sign In
						</Button>

						<div className={styles.divider}>
							<span>or</span>
						</div>

						<Button
							type="button"
							variant="secondary"
							size="lg"
							onClick={handleDemoLogin}
							disabled={isLoading}
						>
							Enter as GL Coordinator (Demo)
						</Button>
					</div>
				</form>

				<p className={styles.footer}>
					Demo credentials are pre-filled. Click sign in to continue.
				</p>
			</div>
		</div>
	);
}
