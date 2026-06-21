import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, TrendingDown, CheckCircle, Clock, MessageCircle, Smartphone, Phone } from "lucide-react";
import GlassCard from "../components/UI/GlassCard";
import { useUser } from "@clerk/clerk-react";
import { fetchContactDetail } from "../services/api";
import { formatAmount, CATEGORY_ICONS } from "../services/format";

function formatShortDate(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, gave, got
  const { user } = useUser();

  const load = useCallback(async () => {
    try {
      const res = await fetchContactDetail(id);
      setContact(res);
    } catch (err) {
      console.error("Contact detail load failed:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-white/40 text-sm">Loading ledger...</span>
        </div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-white/40">Contact not found</p>
      </div>
    );
  }

  const netBalance = contact.net_balance ?? contact.stats?.pending ?? 0;
  const theyOweYou = netBalance > 0;
  const isSettled = netBalance === 0;
  const avatarInitial = contact.name?.charAt(0).toUpperCase() || "?";
  const hasPhone = contact.phone && contact.phone.trim().length > 0;

  // Filter transactions
  const allTxns = contact.transactions || [];
  const filteredTxns = filter === "all"
    ? allTxns
    : allTxns.filter((t) => t.type === filter);

  // Share helpers
  const getShareMsg = () => {
    const myName = user?.fullName || user?.firstName || "Me";
    if (theyOweYou) {
      return `Hisaab-Kitaab\n\n${contact.name} owes ${myName} Rs.${formatAmount(netBalance)}\n\nTotal given: Rs.${formatAmount(contact.stats?.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.stats?.total_received || 0)}`;
    } else if (netBalance < 0) {
      return `Hisaab-Kitaab\n\n${myName} owes ${contact.name} Rs.${formatAmount(Math.abs(netBalance))}\n\nTotal given: Rs.${formatAmount(contact.stats?.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.stats?.total_received || 0)}`;
    }
    return `Hisaab-Kitaab\n\nAll settled with ${contact.name}`;
  };

  const openWhatsApp = () => {
    if (!hasPhone) return;
    const msg = encodeURIComponent(getShareMsg());
    window.open(`https://wa.me/${contact.phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
  };

  const openSMS = () => {
    if (!hasPhone) return;
    const msg = encodeURIComponent(getShareMsg());
    window.open(`sms:${contact.phone}?body=${msg}`, "_blank");
  };

  const openCall = () => {
    if (!hasPhone) return;
    window.open(`tel:${contact.phone}`, "_blank");
  };

  return (
    <div className="flex-1 pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-2 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold truncate">{contact.name}</h1>
      </div>

      {/* Contact Header + Balance */}
      <div className="px-5 mb-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-16 h-16 mx-auto mb-2 rounded-2xl bg-gradient-to-br from-blue-500/40 to-violet-500/40 flex items-center justify-center text-2xl font-bold">
            {avatarInitial}
          </div>
          {contact.phone && (
            <p className="text-xs text-white/40 mt-0.5">{contact.phone}</p>
          )}

          {/* Net Balance Banner */}
          <div
            className={`mt-3 px-4 py-2.5 rounded-2xl inline-flex items-center gap-2 ${
              theyOweYou
                ? "bg-emerald-500/15 border border-emerald-500/25"
                : isSettled
                ? "bg-white/5 border border-white/10"
                : "bg-red-500/15 border border-red-500/25"
            }`}
          >
            {theyOweYou ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : isSettled ? (
              <CheckCircle className="w-4 h-4 text-white/40" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-400" />
            )}
            <span
              className={`text-sm font-bold ${
                theyOweYou ? "text-emerald-400" : isSettled ? "text-white/40" : "text-red-400"
              }`}
            >
              {isSettled
                ? "All Settled"
                : theyOweYou
                ? `They owe you ₹${formatAmount(netBalance)}`
                : `You owe them ₹${formatAmount(Math.abs(netBalance))}`}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Stats Dashboard Grid */}
      <div className="px-5 grid grid-cols-2 gap-2 mb-4">
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">You Gave</p>
          <p className="text-base font-bold text-emerald-400">
            ₹{formatAmount(contact.stats?.total_gave ?? 0)}
          </p>
        </GlassCard>
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">You Got</p>
          <p className="text-base font-bold text-amber-400">
            ₹{formatAmount(contact.stats?.total_received ?? 0)}
          </p>
        </GlassCard>
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">Settled</p>
          <p className="text-base font-bold text-blue-400">
            ₹{formatAmount(contact.stats?.settled ?? 0)}
          </p>
        </GlassCard>
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">Balance</p>
          <p
            className={`text-base font-bold ${
              theyOweYou ? "text-emerald-400" : isSettled ? "text-white/40" : "text-red-400"
            }`}
          >
            {netBalance > 0 ? "+" : ""}₹{formatAmount(netBalance)}
          </p>
        </GlassCard>
      </div>

      {/* Filter Chips */}
      <div className="px-5 mb-3 flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "all", label: "All" },
          { key: "gave", label: "You Gave" },
          { key: "got", label: "You Received" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`tag text-xs min-h-[36px] px-3 capitalize active:scale-95 transition-transform ${
              filter === f.key ? "selected" : ""
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="text-[10px] text-white/30 self-center ml-auto">
          {filteredTxns.length} txn{filteredTxns.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Transaction Ledger */}
      <div className="px-5">
        {filteredTxns.length > 0 ? (
          <div className="space-y-2">
            {filteredTxns.map((txn, i) => {
              const isGave = txn.type === "gave";
              const icon = CATEGORY_ICONS[txn.category] || CATEGORY_ICONS.Other;
              const settlement = txn.settlement;
              const isSettlement = txn.is_settlement;

              return (
                <motion.div
                  key={txn.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`glass-card p-3 ${
                    isSettlement ? "border-l-2 border-l-emerald-500/40" : ""
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Date column */}
                    <div className="text-center flex-shrink-0 w-10">
                      <p className="text-[10px] text-white/30">
                        {formatShortDate(txn.date || txn.created_at)}
                      </p>
                      <p className="text-[9px] text-white/20">
                        {new Date(txn.date || txn.created_at).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>

                    {/* Transaction line */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm">{icon}</span>
                          <span className="text-xs font-medium text-white/80 truncate">
                            {isSettlement ? "Repayment" : isGave ? "You Gave" : "You Received"}
                          </span>
                          <span className="text-[10px] px-1 rounded-full bg-white/5 text-white/30 truncate">
                            {txn.category}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold flex-shrink-0 ${
                            isGave ? "text-emerald-400" : "text-amber-400"
                          }`}
                        >
                          {isGave ? "+" : "-"}₹{formatAmount(txn.amount)}
                        </span>
                      </div>

                      {/* Running Balance + Status */}
                      <div className="flex items-center justify-between mt-0.5">
                        <div className="flex items-center gap-2">
                          {txn.note && (
                            <span className="text-[10px] text-white/30 truncate italic">
                              "{txn.note}"
                            </span>
                          )}
                          {settlement && (
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${settlement.color}`}
                            >
                              {settlement.label}
                            </span>
                          )}
                          {txn.image && (
                            <span className="text-[9px] text-blue-400">📷</span>
                          )}
                        </div>
                        <span className="text-[10px] text-white/30 flex-shrink-0 font-mono">
                          Bal: {txn.running_balance > 0 ? "+" : ""}₹{formatAmount(txn.running_balance)}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <GlassCard className="p-8 text-center">
            <div className="text-4xl mb-2">📒</div>
            <p className="text-sm text-white/40">
              {filter !== "all" ? `No "${filter === "gave" ? "You Gave" : "You Received"}" transactions` : "No transactions yet"}
            </p>
          </GlassCard>
        )}
      </div>

      {/* Bottom Action Bar */}
      {hasPhone && (
        <div
          className="fixed bottom-20 left-0 right-0 px-5 z-40"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <div className="max-w-lg mx-auto">
            <GlassCard className="p-2 flex gap-2">
              <button
                onClick={openWhatsApp}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 active:scale-[0.97] transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">WhatsApp</span>
              </button>
              <button
                onClick={openSMS}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/20 active:scale-[0.97] transition-all min-h-[44px]"
              >
                <Smartphone className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-blue-400">SMS</span>
              </button>
              <button
                onClick={openCall}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/20 active:scale-[0.97] transition-all min-h-[44px]"
              >
                <Phone className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-medium text-violet-400">Call</span>
              </button>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}