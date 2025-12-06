"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";
import { createContext, useContext, useState, useCallback } from "react";

// Create a simple auth context for the demo
interface AuthContextType {
	isAuthenticated: boolean;
	isLoading: boolean;
	user: { email: string; role: string } | null;
	signIn: (email: string, role: string) => void;
	signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within ConvexClientProvider");
	}
	return context;
}

// Also export a hook that matches useConvexAuth API
export function useConvexAuth() {
	const auth = useAuth();
	return {
		isAuthenticated: auth.isAuthenticated,
		isLoading: auth.isLoading,
	};
}

interface ConvexClientProviderProps {
	children: ReactNode;
}

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: ConvexClientProviderProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [user, setUser] = useState<{ email: string; role: string } | null>(() => {
		// Check localStorage for existing session (client-side only)
		if (typeof window !== "undefined") {
			const stored = localStorage.getItem("demo-user");
			if (stored) {
				try {
					return JSON.parse(stored);
				} catch {
					return null;
				}
			}
		}
		return null;
	});

	const signIn = useCallback((email: string, role: string) => {
		setIsLoading(true);
		// Simulate async sign in
		setTimeout(() => {
			const newUser = { email, role };
			setUser(newUser);
			if (typeof window !== "undefined") {
				localStorage.setItem("demo-user", JSON.stringify(newUser));
			}
			setIsLoading(false);
		}, 500);
	}, []);

	const signOut = useCallback(() => {
		setUser(null);
		if (typeof window !== "undefined") {
			localStorage.removeItem("demo-user");
		}
	}, []);

	const authValue: AuthContextType = {
		isAuthenticated: !!user,
		isLoading,
		user,
		signIn,
		signOut,
	};

	return (
		<AuthContext.Provider value={authValue}>
			<ConvexProvider client={convex}>{children}</ConvexProvider>
		</AuthContext.Provider>
	);
}
