import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useUser, useClerk } from "@clerk/clerk-react";
import { LogOut, User, Mail, Phone, Users, TrendingUp, Calendar, Shield, ArrowRight } from "lucide-react";
import GlassCard from "../components/UI/GlassCard";
import { fetchDashboard } from "../services/api";

export default function Profile() {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then((data) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
          <span className="text-white/40 text-sm">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 pb-28 overflow-y-auto">
      {/* Header Section */}
      <div className="px-5 pt-12 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <p className="text-white/40 text-sm mt-1">Your account & activity</p>
        </motion.div>
      </div>

      {/* Avatar & Identity Card */}
      <div className="px-5 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <GlassCard className="p-5">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="relative">
                <img
                  src={user.imageUrl}
                  alt={user.fullName || "User"}
                  className="w-16 h-16 rounded-2xl ring-2 ring-blue-500/30 object-cover"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-navy-900 flex items-center justify-center">
                  <Shield className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-white truncate">
                  {user.fullName || user.firstName || "User"}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                  <span className="text-sm text-white/50 truncate">
                    {user.primaryEmailAddress?.emailAddress || "No email"}
                  </span>
                </div>
                {user.primaryPhoneNumber?.phoneNumber && (
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                    <span className="text-sm text-white/50">
                      {user.primaryPhoneNumber.phoneNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Stats Section */}
      {!loading && stats && (
        <div className="px-5 mb-6">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3"
          >
            Your Stats
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="grid grid-cols-2 gap-3"
          >
            {/* Total Contacts */}
            <div className="glass-card-strong p-4 flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Users className="w-4.5 h-4.5 text-blue-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{stats.total_contacts}</p>
                <p className="text-xs text-white/40">Total Contacts</p>
              </div>
            </div>

            {/* Total Transactions */}
            <div className="glass-card-strong p-4 flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{stats.total_transactions}</p>
                <p className="text-xs text-white/40">Transactions</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Net Balance Card */}
      {!loading && stats && (
        <div className="px-5 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <GlassCard className="p-5 glow-blue" strong>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-1">
                    Net Balance
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      stats.net_balance > 0
                        ? "text-emerald-400"
                        : stats.net_balance < 0
                        ? "text-red-400"
                        : "text-white"
                    }`}
                  >
                    {stats.net_balance > 0 ? "+" : ""}
                    {stats.net_balance < 0 ? "-" : ""}₹
                    {Math.abs(stats.net_balance).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-400 mb-0.5">
                    To Receive: ₹{stats.total_receivable.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-amber-400">
                    To Pay: ₹{stats.total_payable.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}

      {/* Account Info */}
      <div className="px-5 mb-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3"
        >
          Account
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="space-y-2"
        >
          {/* Edit Profile */}
          <button
            onClick={() => openUserProfile()}
            className="w-full flex items-center gap-4 p-4 rounded-2xl glass-card-strong hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
              <User className="w-4.5 h-4.5 text-blue-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white">Edit Profile</p>
              <p className="text-xs text-white/40">Manage name, photo & security</p>
            </div>
            <ArrowRight className="w-4 h-4 text-white/30 flex-shrink-0" />
          </button>

          {/* Member Since */}
          <div className="flex items-center gap-4 p-4 rounded-2xl glass-card-strong">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white">Member Since</p>
              <p className="text-xs text-white/40">
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
          </div>

          {/* Sign Out */}
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/15 active:scale-[0.98] transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-red-500/15 flex items-center justify-center flex-shrink-0">
              <LogOut className="w-4.5 h-4.5 text-red-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-red-400">Sign Out</p>
              <p className="text-xs text-red-400/60">Log out of your account</p>
            </div>
            <ArrowRight className="w-4 h-4 text-red-400/50 flex-shrink-0" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}