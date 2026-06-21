import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, UserPlus, X, MessageCircle, Smartphone } from "lucide-react";
import GlassCard from "../components/UI/GlassCard";
import { useUser } from "@clerk/clerk-react";
import { fetchContacts, createContact } from "../services/api";
import { formatAmount, trustLabel } from "../services/format";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const { user } = useUser();

  const load = useCallback(async () => {
    try {
      const res = await fetchContacts(search);
      setContacts(res);
    } catch (err) {
      console.error("Contacts load failed:", err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await createContact({ name: newName.trim(), phone: newPhone.trim() });
      setNewName("");
      setNewPhone("");
      setShowAdd(false);
      load();
    } catch (err) {
      console.error("Add contact failed:", err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="flex-1 pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Contacts</h1>
            <button
              onClick={() => setShowAdd(true)}
              className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center active:scale-90 transition-transform"
            >
              <UserPlus className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Search */}
      <div className="px-5 mb-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 pr-4 py-3 text-sm"
          />
        </div>
      </div>

      {/* Contact List */}
      <div className="px-5 space-y-2">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : contacts.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="text-sm text-white/40">
              {search ? "No contacts found" : "No contacts yet"}
            </p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-3 text-sm text-blue-400"
            >
              Add your first contact
            </button>
          </GlassCard>
        ) : (
          contacts.map((contact, i) => {
            const trust = trustLabel(contact.trust_score?.score);
            return (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard
                  className="p-4"
                  onClick={() => navigate(`/contacts/${contact.id}`)}
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/30 to-violet-500/30 flex items-center justify-center text-lg font-bold flex-shrink-0">
                      {contact.name?.charAt(0).toUpperCase() || "?"}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {contact.name}
                      </p>
                      <p className={`text-xs ${trust.color}`}>{trust.label}</p>
                    </div>

                    {/* Net Balance Pill */}
                    {(contact.net_balance ?? contact.stats?.pending ?? 0) !== 0 && (
                      <div className={`text-right flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${
                        (contact.net_balance ?? contact.stats?.pending ?? 0) > 0
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-red-500/15 text-red-400"
                      }`}>
                        {(contact.net_balance ?? contact.stats?.pending ?? 0) > 0 ? "+" : "-"}₹{formatAmount(Math.abs(contact.net_balance ?? contact.stats?.pending ?? 0))}
                      </div>
                    )}

                    {/* Quick Actions */}
                    {contact.phone && contact.phone.trim() && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const myName = user?.fullName || user?.firstName || "Me";
                            const bal = contact.net_balance ?? contact.stats?.pending ?? 0;
                            let msg = "";
                            if (bal > 0) {
                              msg = `Hisaab-Kitaab\n\n${contact.name} owes ${myName} Rs.${formatAmount(bal)}\n\nTotal given: Rs.${formatAmount(contact.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.total_got || 0)}`;
                            } else if (bal < 0) {
                              msg = `Hisaab-Kitaab\n\n${myName} owes ${contact.name} Rs.${formatAmount(Math.abs(bal))}\n\nTotal given: Rs.${formatAmount(contact.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.total_got || 0)}`;
                            } else {
                              msg = `Hisaab-Kitaab\n\nAll settled with ${contact.name}`;
                            }
                            window.open(`https://wa.me/${contact.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(msg)}`, "_blank");
                          }}
                          className="min-w-[36px] min-h-[36px] rounded-lg bg-emerald-500/15 flex items-center justify-center active:scale-90 transition-transform"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-400" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const myName = user?.fullName || user?.firstName || "Me";
                            const bal = contact.net_balance ?? contact.stats?.pending ?? 0;
                            let msg = "";
                            if (bal > 0) {
                              msg = `Hisaab-Kitaab\n\n${contact.name} owes ${myName} Rs.${formatAmount(bal)}\n\nTotal given: Rs.${formatAmount(contact.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.total_got || 0)}`;
                            } else if (bal < 0) {
                              msg = `Hisaab-Kitaab\n\n${myName} owes ${contact.name} Rs.${formatAmount(Math.abs(bal))}\n\nTotal given: Rs.${formatAmount(contact.total_gave || 0)}\nTotal received: Rs.${formatAmount(contact.total_got || 0)}`;
                            } else {
                              msg = `Hisaab-Kitaab\n\nAll settled with ${contact.name}`;
                            }
                            window.open(`sms:${contact.phone}?body=${encodeURIComponent(msg)}`, "_blank");
                          }}
                          className="min-w-[36px] min-h-[36px] rounded-lg bg-blue-500/15 flex items-center justify-center active:scale-90 transition-transform"
                        >
                          <Smartphone className="w-4 h-4 text-blue-400" />
                        </button>
                      </div>
                    )}

                    {/* Arrow */}
                    <div className="text-white/20">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Add Contact Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full sm:max-w-md glass-card-strong p-6 pb-8 rounded-t-3xl sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold">Add Contact</h2>
                <button
                  onClick={() => setShowAdd(false)}
                  className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="Rahul Sharma"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={adding || !newName.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold disabled:opacity-40 transition-opacity"
                >
                  {adding ? "Adding..." : "Add Contact"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}