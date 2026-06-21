import { motion } from "framer-motion";
import { formatCurrency } from "../../services/format";

export default function StatCard({ label, amount, type = "net", delay = 0 }) {
  const isPositive = amount > 0;
  const isNegative = amount < 0;

  const typeStyles = {
    receivable: {
      icon: "↑",
      glow: "glow-green",
      color: "text-emerald-400",
      label: "Total Receivable",
    },
    payable: {
      icon: "↓",
      glow: "glow-amber",
      color: "text-amber-400",
      label: "Total Payable",
    },
    net: {
      icon: isPositive ? "▲" : isNegative ? "▼" : "◆",
      glow: "glow-blue",
      color: isPositive
        ? "text-emerald-400"
        : isNegative
        ? "text-red-400"
        : "text-blue-400",
      label: label || "Net Balance",
    },
  };

  const style = typeStyles[type] || typeStyles.net;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`glass-card-strong ${style.glow} p-5 flex flex-col`}
    >
      <span className="text-xs font-medium uppercase tracking-wider text-white/50 mb-2">
        {label || style.label}
      </span>
      <span className={`text-2xl font-bold ${style.color}`}>
        {formatCurrency(amount)}
      </span>
    </motion.div>
  );
}