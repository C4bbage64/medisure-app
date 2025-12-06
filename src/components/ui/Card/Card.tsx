import clsx from "clsx";
import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
	padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
	children,
	padding = "md",
	className,
	...props
}: CardProps) {
	return (
		<div
			className={clsx(styles.card, styles[`padding-${padding}`], className)}
			{...props}
		>
			{children}
		</div>
	);
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
}

export function CardHeader({ children, className, ...props }: CardHeaderProps) {
	return (
		<div className={clsx(styles.header, className)} {...props}>
			{children}
		</div>
	);
}

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
	children: ReactNode;
	as?: "h1" | "h2" | "h3" | "h4";
}

export function CardTitle({
	children,
	as: Component = "h3",
	className,
	...props
}: CardTitleProps) {
	return (
		<Component className={clsx(styles.title, className)} {...props}>
			{children}
		</Component>
	);
}

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
}

export function CardContent({
	children,
	className,
	...props
}: CardContentProps) {
	return (
		<div className={clsx(styles.content, className)} {...props}>
			{children}
		</div>
	);
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
}

export function CardFooter({ children, className, ...props }: CardFooterProps) {
	return (
		<div className={clsx(styles.footer, className)} {...props}>
			{children}
		</div>
	);
}

