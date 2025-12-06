"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	variant?: ButtonVariant;
	size?: ButtonSize;
	isLoading?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

export function Button({
	children,
	variant = "primary",
	size = "md",
	isLoading = false,
	leftIcon,
	rightIcon,
	className,
	disabled,
	...props
}: ButtonProps) {
	return (
		<button
			className={clsx(
				styles.button,
				styles[variant],
				styles[size],
				isLoading && styles.loading,
				className,
			)}
			disabled={disabled || isLoading}
			{...props}
		>
			{isLoading ? (
				<span className={styles.spinner} />
			) : (
				<>
					{leftIcon && <span className={styles.icon}>{leftIcon}</span>}
					{children}
					{rightIcon && <span className={styles.icon}>{rightIcon}</span>}
				</>
			)}
		</button>
	);
}

