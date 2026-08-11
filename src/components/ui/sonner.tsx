"use client";

import {
	CheckCircle,
	CircleNotch,
	Info,
	Warning,
	XCircle,
} from "@phosphor-icons/react/ssr";
import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useTheme } from "#/lib/use-theme.ts";

/**
 * The notifications.
 *
 * The CLI's upstream version reads the theme through `next-themes`. This project
 * has no need of it: the theme is an attribute on `<html>`, and `useTheme` reads
 * it directly. One dependency fewer, and above all a single source of truth for
 * the theme state.
 *
 * `--normal-border` stays wired to `--border`, which is `transparent`: the
 * notification is a surface detaching through its lightness, not a frame.
 */
const Toaster = ({ ...props }: ToasterProps) => {
	const { resolved } = useTheme();

	return (
		<Sonner
			theme={resolved}
			className="toaster group"
			icons={{
				success: <CheckCircle weight="fill" className="size-[15px]" />,
				info: <Info weight="fill" className="size-[15px]" />,
				warning: <Warning weight="fill" className="size-[15px]" />,
				error: <XCircle weight="fill" className="size-[15px]" />,
				loading: (
					<CircleNotch weight="bold" className="size-[15px] animate-spin" />
				),
			}}
			style={
				{
					"--normal-bg": "var(--surface)",
					"--normal-text": "var(--foreground)",
					"--normal-border": "var(--border)",
					"--border-radius": "var(--radius-md)",
				} as React.CSSProperties
			}
			{...props}
		/>
	);
};

export { Toaster };
