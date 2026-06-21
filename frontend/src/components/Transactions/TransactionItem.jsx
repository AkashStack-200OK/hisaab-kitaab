import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Image } from "lucide-react";
import { formatAmount, CATEGORY_ICONS } from "../../services/format";

function formatFullDateTime(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function TransactionItem({ transaction, delay = 0, onClick }) {
  const { type, amount, contact_name, category, note, notes, image, date, settlement, running_balance, is_settlement } = transaction;
  const isGave = type === "gave";
  const icon = CATEGORY_ICONS[category] || CATEGORY_ICONS.Other;
  const noteText = note || notes;
  const [showImage, setShowImage] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay }}
        onClick={onClick}
        className={`glass-card p-3.5 ${
          onClick ? "cursor-pointer active:scale-[0.98] transition-transform" : ""
        } ${is_settlement ? "border-l-2 border-l-emerald-500/30" : ""}`}
      >
        <div className="flex items-start gap-3">
          {/* Category Icon */}
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0 mt-0.5">
            {icon}
          </div>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold truncate">
                {contact_name || "Unknown"}
              </span>
              <span
                className={`text-sm font-bold flex-shrink-0 ${
                  isGave ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {isGave ? "+" : "-"}₹{formatAmount(amount)}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                  isGave
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {is_settlement ? "Repayment" : isGave ? "You Gave" : "You Received"}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-white/40">
                {category}
              </span>
              {settlement && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${settlement.color}`}>
                  {settlement.label}
                </span>
              )}
            </div>

            <p className="text-[11px] text-white/30 mt-1.5">
              {formatFullDateTime(date || transaction.created_at)}
            </p>

            {noteText && (
              <p className="text-xs text-white/40 mt-1 italic truncate">
                "{noteText}"
              </p>
            )}

            <div className="flex items-center justify-between mt-1.5">
              <div className="flex items-center gap-2">
                {image && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowImage(true);
                    }}
                    className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Image className="w-3.5 h-3.5" />
                    View Screenshot
                  </button>
                )}
              </div>
              {running_balance !== undefined && (
                <span className="text-[10px] text-white/25 font-mono flex-shrink-0">
                  Bal: {running_balance > 0 ? "+" : ""}₹{formatAmount(running_balance)}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Full-screen image viewer */}
      <AnimatePresence>
        {showImage && image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowImage(false)}
          >
            <button
              onClick={() => setShowImage(false)}
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-xl bg-white/10 flex items-center justify-center z-10"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <motion.img
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              src={image}
              alt="Transaction screenshot"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}