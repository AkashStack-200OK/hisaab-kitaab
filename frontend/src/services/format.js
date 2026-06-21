export function formatCurrency(amount) {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(abs);

  if (amount > 0) return `+₹${formatted}`;
  if (amount < 0) return `-₹${formatted}`;
  return `₹${formatted}`;
}

export function formatAmount(amount) {
  const abs = Math.abs(amount);
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(abs);
}

export function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function trustLabel(score) {
  if (score == null) return { label: "New", color: "text-gray-400" };
  if (score >= 85) return { label: "Excellent", color: "text-emerald-400" };
  if (score >= 70) return { label: "Good", color: "text-blue-400" };
  if (score >= 50) return { label: "Average", color: "text-amber-400" };
  return { label: "Risky", color: "text-red-400" };
}

export const CATEGORIES = [
  "Food",
  "Trip",
  "Emergency",
  "Rent",
  "Fuel",
  "Shopping",
  "Medical",
  "Loan",
  "Gift",
  "Other",
];

export const CATEGORY_ICONS = {
  Food: "🍕",
  Trip: "✈️",
  Emergency: "🚨",
  Rent: "🏠",
  Fuel: "⛽",
  Shopping: "🛍️",
  Medical: "💊",
  Loan: "💰",
  Gift: "🎁",
  Other: "📌",
};