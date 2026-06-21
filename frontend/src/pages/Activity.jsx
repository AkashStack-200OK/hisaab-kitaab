import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Filter } from "lucide-react";
import TransactionItem from "../components/Transactions/TransactionItem";
import GlassCard from "../components/UI/GlassCard";
import { fetchTransactions } from "../services/api";

export default function Activity() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all"); // all, gave, received

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 25 };
      if (filter === "gave") params.type = "gave";
      if (filter === "received") params.type = "received";
      const res = await fetchTransactions(params);
      const items = res.items || res;
      if (page === 1) {
        setTransactions(items);
      } else {
        setTransactions((prev) => [...prev, ...items]);
      }
    } catch (err) {
      console.error("Activity load failed:", err);
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    load();
  }, [load]);

  // Group transactions by date
  const grouped = transactions.reduce((acc, txn) => {
    const dateKey = new Date(txn.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(txn);
    return acc;
  }, {});

  return (
    <div className="flex-1 pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Activity</h1>
          </div>
        </motion.div>
      </div>

      {/* Filter Chips */}
      <div className="px-5 mb-5 flex gap-2 overflow-x-auto pb-1">
        {["all", "gave", "received"].map((f) => (
          <button
            key={f}
            onClick={() => {
              setFilter(f);
              setPage(1);
            }}
            className={`tag capitalize ${filter === f ? "selected" : ""}`}
          >
            {f === "all" ? "All" : f === "gave" ? "You Gave" : "Received"}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="px-5">
        {loading && page === 1 ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-sm text-white/40">No transactions yet</p>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([date, txns]) => (
              <div key={date}>
                <p className="text-xs text-white/40 font-medium mb-2 ml-1">
                  {date}
                </p>
                <div className="space-y-2">
                  {txns.map((txn, i) => (
                    <TransactionItem
                      key={txn.id}
                      transaction={txn}
                      delay={0.05 * i}
                      onClick={() => navigate(`/contacts/${txn.contact_id}`)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More */}
        {transactions.length >= page * 25 && (
          <div className="flex justify-center mt-4 pb-4">
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-white/5 text-sm text-blue-400 hover:bg-white/10 transition-colors"
            >
              {loading ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}