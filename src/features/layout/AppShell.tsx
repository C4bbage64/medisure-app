"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import type { ReactNode } from "react";
import styles from "./AppShell.module.css";

interface AppShellProps {
	children: ReactNode;
}

const navItems = [
	{ href: "/dashboard", label: "Dashboard", icon: "📋" },
	{ href: "/policies", label: "Policies", icon: "📄" },
	{ href: "/about", label: "Settings", icon: "⚙️" },
];

export function AppShell({ children }: AppShellProps) {
	const pathname = usePathname();

	return (
		<div className={styles.shell}>
			<aside className={styles.sidebar}>
				<div className={styles.logo}>
					<span className={styles.logoIcon}>🏥</span>
					<span className={styles.logoText}>Auto-GL</span>
				</div>

				<nav className={styles.nav}>
					{navItems.map((item) => {
						const isActive =
							pathname === item.href || pathname?.startsWith(`${item.href}/`);
						return (
							<Link
								key={item.href}
								href={item.href}
								className={clsx(styles.navItem, isActive && styles.navItemActive)}
							>
								<span className={styles.navIcon}>{item.icon}</span>
								<span className={styles.navLabel}>{item.label}</span>
							</Link>
						);
					})}
				</nav>

				<div className={styles.sidebarFooter}>
					<div className={styles.userInfo}>
						<div className={styles.userAvatar}>GC</div>
						<div className={styles.userDetails}>
							<span className={styles.userName}>GL Coordinator</span>
							<span className={styles.userRole}>KPJ Damansara</span>
						</div>
					</div>
				</div>
			</aside>

			<div className={styles.mainWrapper}>
				<header className={styles.topBar}>
					<div className={styles.searchWrapper}>
						<span className={styles.searchIcon}>🔍</span>
						<input
							type="text"
							placeholder="Search insurance or patient..."
							className={styles.searchInput}
						/>
					</div>
					<div className={styles.headerActions}>
						<button type="button" className={styles.notificationBtn}>
							🔔
						</button>
					</div>
				</header>

				<main className={styles.main}>{children}</main>
			</div>
		</div>
	);
}

