import clsx from "clsx";
import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import styles from "./Table.module.css";

interface TableProps extends HTMLAttributes<HTMLTableElement> {
	children: ReactNode;
}

export function Table({ children, className, ...props }: TableProps) {
	return (
		<div className={styles.wrapper}>
			<table className={clsx(styles.table, className)} {...props}>
				{children}
			</table>
		</div>
	);
}

interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
	children: ReactNode;
}

export function TableHeader({
	children,
	className,
	...props
}: TableHeaderProps) {
	return (
		<thead className={clsx(styles.header, className)} {...props}>
			{children}
		</thead>
	);
}

interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
	children: ReactNode;
}

export function TableBody({ children, className, ...props }: TableBodyProps) {
	return (
		<tbody className={clsx(styles.body, className)} {...props}>
			{children}
		</tbody>
	);
}

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
	children: ReactNode;
	clickable?: boolean;
}

export function TableRow({
	children,
	clickable,
	className,
	...props
}: TableRowProps) {
	return (
		<tr
			className={clsx(styles.row, clickable && styles.clickable, className)}
			{...props}
		>
			{children}
		</tr>
	);
}

interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
	children: ReactNode;
}

export function TableHead({ children, className, ...props }: TableHeadProps) {
	return (
		<th className={clsx(styles.th, className)} {...props}>
			{children}
		</th>
	);
}

interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
	children: ReactNode;
}

export function TableCell({ children, className, ...props }: TableCellProps) {
	return (
		<td className={clsx(styles.td, className)} {...props}>
			{children}
		</td>
	);
}

interface TableEmptyProps {
	children: ReactNode;
	colSpan: number;
}

export function TableEmpty({ children, colSpan }: TableEmptyProps) {
	return (
		<tr>
			<td colSpan={colSpan} className={styles.empty}>
				{children}
			</td>
		</tr>
	);
}

