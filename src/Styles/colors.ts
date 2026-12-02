/**
 * KREDITLY — single place for every color used in the product.
 
 * Tailwind classes come from the semantic tokens in src/styles.css.
 
 * Raw values here are only for JS consumers (charts, canvas, inline SVG).
 **/

export const colors = {
  background: "oklch(1 0 0)",
  foreground: "oklch(0.22 0.02 180)",
  primary: "oklch(0.5 0.093 172)",
  primarySoft: "oklch(0.96 0.02 172)",
  accent: "oklch(0.72 0.15 62)",
  success: "oklch(0.58 0.14 155)",
  warning: "oklch(0.72 0.15 75)",
  info: "oklch(0.55 0.13 245)",
  destructive: "oklch(0.56 0.2 25)",
  muted: "oklch(0.975 0.005 180)",
  mutedForeground: "oklch(0.53 0.02 190)",
  border: "oklch(0.92 0.006 190)",
} as const;

/** Ordered palette for charts. */
export const chartPalette = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

/** Status -> semantic tailwind class pairs. Use these instead of ad-hoc colors. */
export const statusStyles = {
  neutral: "bg-muted text-muted-foreground border-border",
  primary: "bg-primary-soft text-primary border-primary/20",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/25",
  info: "bg-info-soft text-info border-info/20",
  danger: "bg-danger-soft text-destructive border-destructive/20",
} as const;

export type StatusTone = keyof typeof statusStyles;
