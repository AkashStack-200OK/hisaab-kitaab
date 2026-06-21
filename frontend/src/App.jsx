import { useState, useCallback, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth, useUser, SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/clerk-react";
import { IndianRupee, ArrowRight, LogIn, Shield, Users, TrendingUp, Share2, Lock, Zap } from "lucide-react";
import BottomNav from "./components/UI/BottomNav";
import AddTransactionModal from "./components/Transactions/AddTransactionModal";
import Dashboard from "./pages/Dashboard";
import Contacts from "./pages/Contacts";
import ContactDetail from "./pages/ContactDetail";
import Activity from "./pages/Activity";
import Profile from "./pages/Profile";
import { setUserId, ensureProfile } from "./services/api";

function App() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [defaultTxnType, setDefaultTxnType] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const location = useLocation();
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();

  // Set userId and auto-create profile when user signs in
  useEffect(() => {
    if (user?.id) {
      setUserId(user.id);
      ensureProfile(user.id, {
        fullName: user.fullName,
        email: user.primaryEmailAddress?.emailAddress,
        avatarUrl: user.imageUrl,
        phone: user.primaryPhoneNumber?.phoneNumber,
      }).catch(console.error);
    }
  }, [user?.id]);

  useEffect(() => {
    // Show install banner after 3 seconds if PWA not installed
    const timer = setTimeout(() => {
      if (window.deferredInstallPrompt && !window.matchMedia("(display-mode: standalone)").matches) {
        setShowInstallBanner(true);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleTransactionSuccess = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleQuickAdd = useCallback((type) => {
    setDefaultTxnType(type);
    setShowAddModal(true);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-navy-900 max-w-lg mx-auto relative">
      {/* Clerk auth loading state */}
      {!isLoaded ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
            <span className="text-white/40 text-sm">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <SignedIn>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route
                  path="/"
                  element={
                    <motion.div
                      key={refreshKey}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1"
                    >
                      <Dashboard onQuickAdd={handleQuickAdd} />
                    </motion.div>
                  }
                />
                <Route
                  path="/contacts"
                  element={
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1"
                    >
                      <Contacts />
                    </motion.div>
                  }
                />
                <Route
                  path="/contacts/:id"
                  element={
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1"
                    >
                      <ContactDetail />
                    </motion.div>
                  }
                />
                <Route
                  path="/activity"
                  element={
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1"
                    >
                      <Activity />
                    </motion.div>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1"
                    >
                      <Profile />
                    </motion.div>
                  }
                />
              </Routes>
            </AnimatePresence>

            {/* Bottom Navigation */}
            <BottomNav onAddClick={() => setShowAddModal(true)} />

            {/* Add Transaction Modal */}
            <AddTransactionModal
              isOpen={showAddModal}
              onClose={() => {
                setShowAddModal(false);
                setDefaultTxnType(null);
              }}
              onSuccess={handleTransactionSuccess}
              defaultType={defaultTxnType}
              requireAuth={false}
            />
          </SignedIn>

          <SignedOut>
            {/* ─── Landing Page ─── */}
            <div className="flex-1 overflow-y-auto pb-20">
              <div className="px-5 pt-12 pb-6 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Logo */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 15, stiffness: 200, delay: 0.1 }}
                    className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shadow-lg shadow-blue-500/30"
                  >
                    <IndianRupee className="w-10 h-10 text-white" />
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl font-bold text-white mb-2"
                  >
                    Hisaab<span className="text-blue-400">-</span>Kitaab
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-white/40 text-sm mb-8"
                  >
                    The smartest ledger for your friends & family. Finally.
                  </motion.p>

                  {/* ── CTA Buttons ── */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-3 w-full max-w-xs mx-auto"
                  >
                    <SignUpButton mode="modal">
                      <button className="w-full min-h-[52px] rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold text-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25">
                        ✨ Create Free Account
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </SignUpButton>
                    <SignInButton mode="modal">
                      <button className="w-full min-h-[52px] rounded-xl bg-white/5 border border-white/10 text-white/60 font-medium text-sm hover:bg-white/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                        <LogIn className="w-4 h-4" />
                        Sign In
                      </button>
                    </SignInButton>
                  </motion.div>

                  {/* Trust copy */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55 }}
                    className="text-xs text-white/25 mt-4"
                  >
                    ⚡ No credit card. Instant access.
                  </motion.p>
                </motion.div>
              </div>

              {/* ─── Features Section ─── */}
              <div className="px-5 mb-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                >
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-white/30 mb-4 text-center">
                    Why Hisaab-Kitaab?
                  </h2>

                  <div className="space-y-3">
                    {/* Feature 1 */}
                    <div className="glass-card-strong p-4 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Users className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white mb-0.5">Track Who Owes What</h3>
                        <p className="text-xs text-white/40 leading-relaxed">
                          See net balance with every contact at a glance. No more confusion, no more forgotten dues.
                        </p>
                      </div>
                    </div>

                    {/* Feature 2 */}
                    <div className="glass-card-strong p-4 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <TrendingUp className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white mb-0.5">Smart Analytics</h3>
                        <p className="text-xs text-white/40 leading-relaxed">
                          Total receivable, payable, and net balance — all in one beautiful dashboard. Know your money.
                        </p>
                      </div>
                    </div>

                    {/* Feature 3 */}
                    <div className="glass-card-strong p-4 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Share2 className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white mb-0.5">Share Instantly</h3>
                        <p className="text-xs text-white/40 leading-relaxed">
                          Send transaction receipts via WhatsApp or SMS with one tap. No more "I forgot" excuses.
                        </p>
                      </div>
                    </div>

                    {/* Feature 4 */}
                    <div className="glass-card-strong p-4 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="w-5 h-5 text-violet-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white mb-0.5">100% Private & Synced</h3>
                        <p className="text-xs text-white/40 leading-relaxed">
                          Your data is encrypted end-to-end. Synced across all your devices. Only you can see it.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* ─── Bottom CTA ─── */}
              <div className="px-5 pb-8 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.4 }}
                >
                  <p className="text-sm text-white/50 mb-4 flex items-center justify-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Ready to simplify your hisaab-kitaab?
                  </p>
                  <div className="w-full max-w-xs mx-auto">
                    <SignUpButton mode="modal">
                      <button className="w-full min-h-[52px] rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold text-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25">
                        ✨ Get Started — It's Free
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </SignUpButton>
                  </div>
                  <p className="text-xs text-white/15 mt-3">
                    Join 10,000+ people managing their money better
                  </p>
                </motion.div>
              </div>
            </div>
          </SignedOut>

          {/* Install PWA Banner */}
          <AnimatePresence>
            {showInstallBanner && (
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-24 left-0 right-0 px-5 z-[60]"
              >
                <div className="max-w-lg mx-auto glass-card-strong p-5 rounded-2xl border border-blue-500/30">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-2xl flex-shrink-0 shadow-lg shadow-blue-500/20">
                      ₹
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white">
                        Own Your Ledger
                      </h3>
                      <p className="text-xs text-white/50 mt-1">
                        One tap, always there. Install on your home screen.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowInstallBanner(false)}
                      className="min-w-[32px] min-h-[32px] rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0"
                    >
                      <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <button
                    onClick={async () => {
                      if (window.deferredInstallPrompt) {
                        await window.deferredInstallPrompt.prompt();
                        const { outcome } = await window.deferredInstallPrompt.userChoice;
                        if (outcome === "accepted") {
                          setShowInstallBanner(false);
                        }
                        window.deferredInstallPrompt = null;
                      }
                    }}
                    className="w-full mt-3 min-h-[48px] rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 text-white font-bold text-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add to Home Screen — Always One Tap Away
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

export default App;