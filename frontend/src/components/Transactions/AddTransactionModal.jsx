import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, IndianRupee, Camera, Calendar, Clock, CheckCircle, LogIn, MessageCircle, Smartphone } from "lucide-react";
import { SignInButton, SignUpButton, useUser } from "@clerk/clerk-react";
import { fetchContacts, createContact, createTransaction } from "../../services/api";
import { CATEGORIES, CATEGORY_ICONS } from "../../services/format";

function getNowDateTimeLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function formatDateTime(isoStr) {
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

export default function AddTransactionModal({ isOpen, onClose, onSuccess, defaultType, requireAuth }) {
  const [contacts, setContacts] = useState([]);
  const [type, setType] = useState(defaultType || "gave");

  // New contact inline
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  // Existing contact selection
  const [selectedContactId, setSelectedContactId] = useState(null);

  // Transaction details
  const [amount, setAmount] = useState("");
  const [dateTime, setDateTime] = useState(getNowDateTimeLocal());
  const [category, setCategory] = useState("Other");
  const [notes, setNotes] = useState("");
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Success state for share screen
  const [savedTxn, setSavedTxn] = useState(null);

  const { user } = useUser();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setDateTime(getNowDateTimeLocal());
      fetchContacts()
        .then((list) => setContacts(list))
        .catch(console.error);
    }
  }, [isOpen]);

  const reset = () => {
    setType(defaultType || "gave");
    setNewName("");
    setNewPhone("");
    setSelectedContactId(null);
    setAmount("");
    setDateTime(getNowDateTimeLocal());
    setCategory("Other");
    setNotes("");
    setScreenshot(null);
    setSubmitting(false);
    setSavedTxn(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setScreenshot(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    if (!newName.trim() && !selectedContactId) return;

    setSubmitting(true);
    try {
      let contactId = selectedContactId;

      if (newName.trim()) {
        const newContact = await createContact({
          name: newName.trim(),
          phone: newPhone.trim(),
        });
        contactId = newContact.id;
        fetchContacts()
          .then((list) => setContacts(list))
          .catch(console.error);
      }

      if (!contactId) throw new Error("No contact selected");

      const txn = await createTransaction({
        contact_id: contactId,
        type,
        amount: parseFloat(amount),
        category,
        notes,
        image: screenshot || undefined,
        date: dateTime ? new Date(dateTime).toISOString() : undefined,
      });

      setSavedTxn(txn);
      onSuccess();
    } catch (err) {
      console.error("Transaction creation failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Share helpers
  const getContactNameForTxn = (txn) => {
    if (txn?.contact_name) return txn.contact_name;
    return newName.trim() || contacts.find((c) => c.id === selectedContactId)?.name || "someone";
  };

  const getReceiptMessage = (txn) => {
    if (!txn || !user) return "";
    const myName = user?.fullName || user?.firstName || "Me";
    const contactName = getContactNameForTxn(txn);
    const lenderName = txn.type === "gave" ? myName : contactName;
    const borrowerName = txn.type === "gave" ? contactName : myName;
    const dtStr = formatDateTime(txn.date || txn.created_at);
    const txnDate = txn.date || txn.created_at;
    const dateStr = txnDate ? new Date(txnDate).toISOString().slice(0, 10).replace(/-/g, "") : "00000000";
    const txnId = `HK-${dateStr}-${String(txn.id || "000000").padStart(6, "0").slice(-6)}`;
    const amount = Math.abs(txn.amount || 0);

    return `📒 *HISAAB-KITAAB*\n*TRANSACTION RECORD*\n\nTransaction ID: ${txnId}\n\nLender: ${lenderName}\nBorrower: ${borrowerName}\n\nAmount: ₹${amount.toLocaleString("en-IN")}\nType: ${txn.type === "gave" ? "Money Lent" : "Money Received"}${txn.category ? `\nCategory: ${txn.category}` : ""}\nDate: ${dtStr}${txn.note ? `\n\nNote: ${txn.note}` : ""}\n\nStatus: Pending\n\n---\nGenerated via Hisaab-Kitaab\nSmart Personal Ledger`;
  };

  const shareWhatsApp = (txn) => {
    const msg = encodeURIComponent(getReceiptMessage(txn));
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      window.open(`whatsapp://send?text=${msg}`, "_blank");
    } else {
      window.open(`https://wa.me/?text=${msg}`, "_blank");
    }
  };

  const shareSMS = (txn) => {
    const msg = encodeURIComponent(getReceiptMessage(txn).replace(/\*/g, "").replace(/_/g, ""));
    window.open(`sms:?body=${msg}`, "_blank");
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

  // Get contact name for display
  const t = savedTxn;
  const contactName = newName.trim() || contacts.find((c) => c.id === selectedContactId)?.name;
  const displayAmount = (savedTxn || { amount: parseFloat(amount) || 0 }).amount;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="w-full sm:max-w-md glass-card-strong rounded-t-3xl sm:rounded-3xl flex flex-col"
            style={{ maxHeight: "92vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Auth Gate Screen ── */}
            {requireAuth ? (
              <div className="flex flex-col items-center px-5 py-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 15, stiffness: 200 }}
                  className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/20 flex items-center justify-center"
                >
                  <LogIn className="w-8 h-8 text-blue-400" />
                </motion.div>
                <h2 className="text-lg font-bold mb-2">Sign in to Record</h2>
                <p className="text-sm text-white/50 mb-6">
                  Create an account to track your money, sync across devices, and keep your data private.
                </p>
                <div className="space-y-3 w-full">
                  <SignUpButton mode="modal">
                    <button className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold text-sm active:scale-[0.98] transition-all">
                      Create Free Account
                    </button>
                  </SignUpButton>
                  <SignInButton mode="modal">
                    <button className="w-full min-h-[48px] rounded-xl bg-white/5 text-white/60 font-medium text-sm hover:bg-white/10 active:scale-[0.98] transition-all">
                      I already have an account
                    </button>
                  </SignInButton>
                  <button
                    onClick={handleClose}
                    className="w-full min-h-[44px] rounded-xl text-white/30 text-xs hover:text-white/50 transition-colors"
                  >
                    Maybe later
                  </button>
                </div>
              </div>
            ) : savedTxn ? (
              <div className="flex flex-col">
                <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
                  <h2 className="text-lg font-semibold">Done! ✅</h2>
                  <button
                    onClick={handleClose}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="px-5 pb-4 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 15, stiffness: 200 }}
                    className="w-16 h-16 mx-auto mb-3 rounded-full bg-emerald-500/20 flex items-center justify-center"
                  >
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </motion.div>

                  <p className="text-lg font-bold mb-1">
                    {t.type === "gave" ? "💚" : "🧡"} {t.type === "gave" ? "You Gave" : "You Received"}{" "}
                    ₹{Math.abs(t.amount).toLocaleString("en-IN")}
                  </p>
                  <p className="text-sm text-white/40">
                    {t.type === "gave" ? "To" : "From"}: {contactName}
                  </p>
                  <p className="text-xs text-white/30 mt-1">
                    📅 {formatDateTime(t.date || t.created_at)}
                    {t.note ? ` • ${t.note}` : ""}
                  </p>

                  {/* Share buttons */}
                  <div className="mt-5 space-y-3">
                    <p className="text-xs text-white/40 mb-1">Share Receipt</p>
                    <button
                      onClick={() => shareWhatsApp(t)}
                      className="w-full flex items-center gap-3 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/25 hover:bg-emerald-500/20 active:scale-[0.98] transition-all min-h-[52px]"
                    >
                      <MessageCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      <div className="text-left">
                        <span className="text-sm font-medium text-white block">Send via WhatsApp</span>
                        <span className="text-[11px] text-emerald-400/60">Instant message with full details</span>
                      </div>
                    </button>
                    <button
                      onClick={() => shareSMS(t)}
                      className="w-full flex items-center gap-3 p-4 rounded-xl bg-blue-500/15 border border-blue-500/25 hover:bg-blue-500/20 active:scale-[0.98] transition-all min-h-[52px]"
                    >
                      <Smartphone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <div className="text-left">
                        <span className="text-sm font-medium text-white block">Send via SMS</span>
                        <span className="text-[11px] text-blue-400/60">Text message with transaction details</span>
                      </div>
                    </button>
                    <button
                      onClick={handleClose}
                      className="w-full min-h-[48px] rounded-xl bg-white/5 text-white/50 text-sm font-medium hover:bg-white/10 active:scale-[0.98] transition-all"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* ── Form Header ── */}
                <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
                  <h2 className="text-lg font-semibold">New Transaction</h2>
                  <button
                    onClick={handleClose}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Scrollable content */}
                <div className="px-5 pb-2 overflow-y-auto flex-1" style={{ overscrollBehavior: "contain" }}>
                  {/* ── Type Toggle ── */}
                  <div className="mb-4">
                    <label className="text-xs text-white/50 mb-2 block">Transaction Type</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setType("gave");
                          setSelectedContactId(null);
                        }}
                        className={`flex-1 min-h-[48px] rounded-xl font-semibold text-sm transition-all active:scale-[0.97] ${
                          type === "gave"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-white/5 text-white/50 border border-white/10"
                        }`}
                      >
                        💚 You Gave
                      </button>
                      <button
                        onClick={() => {
                          setType("got");
                          setSelectedContactId(null);
                        }}
                        className={`flex-1 min-h-[48px] rounded-xl font-semibold text-sm transition-all active:scale-[0.97] ${
                          type === "got"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-white/5 text-white/50 border border-white/10"
                        }`}
                      >
                        🧡 You Received
                      </button>
                    </div>
                  </div>

                  {/* ── New Contact (inline) ── */}
                  <div className="mb-4">
                    <label className="text-xs text-white/50 mb-2 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      New Contact
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Enter name"
                        value={newName}
                        onChange={(e) => {
                          setNewName(e.target.value);
                          if (e.target.value.trim()) setSelectedContactId(null);
                        }}
                        className="text-base"
                        style={{ fontSize: "16px", minHeight: "48px" }}
                        autoFocus
                      />
                      <input
                        type="tel"
                        placeholder="Phone (optional)"
                        value={newPhone}
                        onChange={(e) => {
                          setNewPhone(e.target.value);
                        }}
                        className="text-base"
                        style={{ fontSize: "16px", minHeight: "48px" }}
                      />
                    </div>
                  </div>

                  {/* ── Or Choose Existing ── */}
                  {contacts.length > 0 && (
                    <div className="mb-4">
                      <label className="text-xs text-white/50 mb-2 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                        Or choose existing
                      </label>
                      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollSnapType: "x mandatory" }}>
                        {contacts.map((c) => {
                          const isSelected = selectedContactId === c.id && !newName.trim();
                          return (
                            <button
                              key={c.id}
                              onClick={() => {
                                setSelectedContactId(isSelected ? null : c.id);
                                if (!isSelected) {
                                  setNewName("");
                                  setNewPhone("");
                                }
                              }}
                              className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 min-h-[44px] ${
                                isSelected
                                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/40"
                                  : "bg-white/5 text-white/60 border border-white/10 hover:bg-white/10"
                              }`}
                              style={{ scrollSnapAlign: "start" }}
                            >
                              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500/40 to-violet-500/40 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {c.name?.charAt(0).toUpperCase() || "?"}
                              </div>
                              <span className="truncate max-w-[80px]">{c.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ── Transaction Details ── */}
                  <div className="border-t border-white/10 pt-4 mb-2">
                    <label className="text-xs text-white/50 mb-3 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Transaction Details
                    </label>

                    {/* Amount */}
                    <div className="mb-4">
                      <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <input
                          type="number"
                          inputMode="numeric"
                          placeholder="0"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="pl-11 text-xl font-bold"
                          style={{ fontSize: "20px", minHeight: "52px" }}
                        />
                      </div>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {quickAmounts.map((amt) => (
                          <button
                            key={amt}
                            onClick={() => setAmount(String(amt))}
                            className={`tag text-xs min-h-[36px] px-3 active:scale-95 transition-transform ${
                              amount === String(amt) ? "selected" : ""
                            }`}
                          >
                            ₹{amt >= 1000 ? amt / 1000 + "K" : amt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date & Time */}
                    <div className="mb-4">
                      <label className="text-xs text-white/50 mb-2 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        value={dateTime}
                        onChange={(e) => setDateTime(e.target.value)}
                        className="text-base"
                        style={{ fontSize: "16px", minHeight: "48px" }}
                      />
                    </div>

                    {/* Category */}
                    <div className="mb-4">
                      <label className="text-xs text-white/50 mb-2 block">Category</label>
                      <div className="flex gap-2 flex-wrap">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`tag text-xs min-h-[36px] px-3 active:scale-95 transition-transform ${
                              category === cat ? "selected" : ""
                            }`}
                          >
                            {CATEGORY_ICONS[cat]} {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="mb-4">
                      <label className="text-xs text-white/50 mb-2 block">Note (optional)</label>
                      <input
                        type="text"
                        placeholder="e.g., Lunch at Haldiram's"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        style={{ fontSize: "16px", minHeight: "48px" }}
                      />
                    </div>

                    {/* Screenshot */}
                    <div className="mb-1">
                      <label className="text-xs text-white/50 mb-2 block">Screenshot (optional)</label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      {screenshot ? (
                        <div className="relative rounded-xl overflow-hidden border border-white/10">
                          <img
                            src={screenshot}
                            alt="Screenshot"
                            className="w-full h-32 object-cover"
                          />
                          <button
                            onClick={() => setScreenshot(null)}
                            className="absolute top-2 right-2 min-w-[32px] min-h-[32px] rounded-lg bg-black/60 flex items-center justify-center active:scale-90"
                          >
                            <X className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full flex items-center gap-3 p-3 rounded-xl border border-dashed border-white/20 bg-white/5 hover:bg-white/10 active:scale-[0.98] transition-all min-h-[52px]"
                        >
                          <Camera className="w-5 h-5 text-white/40 flex-shrink-0" />
                          <span className="text-sm text-white/40">Tap to attach screenshot</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* ── Submit Button ── */}
                <div className="px-5 pt-2 pb-5 flex-shrink-0" style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom))" }}>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !amount || parseFloat(amount) <= 0 || (!newName.trim() && !selectedContactId)}
                    className="w-full min-h-[52px] rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold disabled:opacity-40 transition-opacity text-base active:scale-[0.98]"
                    style={{ fontSize: "16px" }}
                  >
                    {submitting
                      ? "Saving..."
                      : type === "gave"
                      ? `💚 You Gave ₹${amount || "0"}`
                      : `🧡 Received ₹${amount || "0"}`}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}