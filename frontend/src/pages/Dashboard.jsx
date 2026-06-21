import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Users, TrendingUp, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import GlassCard from "../components/UI/GlassCard";
import StatCard from "../components/UI/StatCard";
import TransactionItem from "../components/Transactions/TransactionItem";
import { fetchDashboard } from "../services/api";

export default function Dashboard({ onQuickAdd }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const res = await fetchDashboard();
      setData(res);
    } catch (err) {
      console.error("Dashboard load failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
          <span className="text-white/40 text-sm">Loading your hisaab...</span>
        </div>
      </div>
    );
  }

  const hasTransactions =
    data && (data.total_receivable > 0 || data.total_payable > 0);

  return (
    <div className="flex-1 pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold tracking-tight">
            Hisaab<span className="text-blue-400">-</span>Kitaab
          </h1>
          <p className="text-white/40 text-sm mt-1">
            Your money, your relationships
          </p>
        </motion.div>
      </div>

      {/* Quick Action Buttons */}
      <div className="px-5 mb-5 space-y-3">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => onQuickAdd && onQuickAdd("gave")}
          className="w-full flex items-center gap-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 hover:bg-emerald-500/20 active:scale-[0.98] transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/25 flex items-center justify-center flex-shrink-0">
            <ArrowUpRight className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-white">You Gave</p>
            <p className="text-xs text-white/40">I lent money to someone</p>
          </div>
          <ArrowRight className="w-5 h-5 text-emerald-400/60 flex-shrink-0" />
        </motion.button>

        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          onClick={() => onQuickAdd && onQuickAdd("got")}
          className="w-full flex items-center gap-4 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/25 hover:bg-amber-500/20 active:scale-[0.98] transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/25 flex items-center justify-center flex-shrink-0">
            <ArrowDownLeft className="w-6 h-6 text-amber-400" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-white">You Received</p>
            <p className="text-xs text-white/40">Someone gave me money</p>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-400/60 flex-shrink-0" />
        </motion.button>
      </div>

      {/* Stats Row */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-6">
        <StatCard
          label="To Receive"
          amount={data?.total_receivable ?? 0}
          type="receivable"
          delay={0.1}
        />
        <StatCard
          label="To Pay"
          amount={-1 * (data?.total_payable ?? 0)}
          type="payable"
          delay={0.2}
        />
      </div>

      {/* Smart Summary */}
      <div className="px-5 mb-6">
        <StatCard
          label="Net Balance"
          amount={data?.net_balance ?? 0}
          type="net"
          delay={0.3}
        />
        {data?.total_settled > 0 && (
          <div className="mt-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center justify-between">
            <span className="text-xs text-emerald-400">Total Settled</span>
            <span className="text-sm font-bold text-emerald-400">₹{data.total_settled.toLocaleString("en-IN")}</span>
          </div>
        )}
      </div>

      {/* Empty State */}
      {!hasTransactions && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="px-5"
        >
          <GlassCard className="p-8 text-center">
            <div className="text-5xl mb-4">📒</div>
            <h3 className="text-lg font-semibold mb-2">Your ledger is empty</h3>
            <p className="text-white/40 text-sm mb-4">
              Start by adding a contact and recording your first transaction.
            </p>
            <button
              onClick={() => navigate("/contacts")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500/20 text-blue-400 text-sm font-medium hover:bg-blue-500/30 transition-colors"
            >
              <Users className="w-4 h-4" />
              Add Contacts
            </button>
          </GlassCard>
        </motion.div>
      )}

      {/* Quick Stats */}
      {hasTransactions && data?.total_contacts > 0 && (
        <div className="px-5 mb-6">
          <GlassCard className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-lg font-semibold">{data.total_contacts}</p>
                  <p className="text-white/40 text-xs">Total Contacts</p>
                </div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="flex-1 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-lg font-semibold">
                    {data.recent_transactions?.length ?? 0}
                  </p>
                  <p className="text-white/40 text-xs">Recent Activity</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Recent Transactions */}
      {data?.recent_transactions?.length > 0 && (
        <div className="px-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50">
              Recent Activity
            </h2>
            <button
              onClick={() => navigate("/activity")}
              className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              See all
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {data.recent_transactions.map((txn, i) => (
              <TransactionItem
                key={txn.id}
                transaction={txn}
                delay={0.4 + i * 0.05}
                onClick={() => navigate(`/contacts/${txn.contact_id}`)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}