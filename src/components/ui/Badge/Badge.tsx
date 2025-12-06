import clsx from "clsx";
import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Badge.module.css";

type BadgeVariant =
	| "default"
	| "success"
	| "warning"
	| "danger"
	| "info"
	| "outline";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	children: ReactNode;
	variant?: BadgeVariant;
	size?: "sm" | "md";
}

export function Badge({
	children,
	variant = "default",
	size = "md",
	className,
	...props
}: BadgeProps) {
	return (
		<span
			className={clsx(styles.badge, styles[variant], styles[size], className)}
			{...props}
		>
			{children}
		</span>
	);
}

