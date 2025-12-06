"use client";

import clsx from "clsx";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { forwardRef } from "react";
import styles from "./FormField.module.css";

interface FormFieldProps {
	label: string;
	error?: string;
	hint?: string;
	required?: boolean;
	children: ReactNode;
}

export function FormField({
	label,
	error,
	hint,
	required,
	children,
}: FormFieldProps) {
	return (
		<div className={styles.field}>
			<label className={styles.label}>
				{label}
				{required && <span className={styles.required}>*</span>}
			</label>
			{children}
			{hint && !error && <span className={styles.hint}>{hint}</span>}
			{error && <span className={styles.error}>{error}</span>}
		</div>
	);
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
	({ hasError, className, ...props }, ref) => {
		return (
			<input
				ref={ref}
				className={clsx(styles.input, hasError && styles.inputError, className)}
				{...props}
			/>
		);
	},
);

Input.displayName = "Input";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
	hasError?: boolean;
	children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
	({ hasError, className, children, ...props }, ref) => {
		return (
			<select
				ref={ref}
				className={clsx(styles.select, hasError && styles.inputError, className)}
				{...props}
			>
				{children}
			</select>
		);
	},
);

Select.displayName = "Select";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ hasError, className, ...props }, ref) => {
		return (
			<textarea
				ref={ref}
				className={clsx(styles.textarea, hasError && styles.inputError, className)}
				{...props}
			/>
		);
	},
);

Textarea.displayName = "Textarea";

