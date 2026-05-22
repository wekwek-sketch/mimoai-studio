import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}

export function formatTokens(tokens: number): string {
  if (tokens >= 1000) return (tokens / 1000).toFixed(1) + 'k';
  return tokens.toString();
}

export function formatCost(cost: number): string {
  return '$' + cost.toFixed(4);
}
