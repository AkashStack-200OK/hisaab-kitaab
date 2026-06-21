import { motion } from "framer-motion";

export default function GlassCard({
  children,
  className = "",
  strong = false,
  glow = "",
  delay = 0,
  onClick,
}) {
  const base = strong ? "glass-card-strong" : "glass-card";

  const glowClass =
    glow === "green"
      ? "glow-green"
      : glow === "amber"
      ? "glow-amber"
      : glow === "blue"
      ? "glow-blue"
      : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`${base} ${glowClass} ${className} ${onClick ? "cursor-pointer active:scale-[0.98] transition-transform" : ""}`}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}