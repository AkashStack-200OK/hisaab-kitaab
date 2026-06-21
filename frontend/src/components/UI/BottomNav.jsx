import { useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Clock, Plus } from "lucide-react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Home" },
  { path: "/contacts", icon: Users, label: "Contacts" },
  { path: "#add", icon: Plus, label: "Add", isFab: true },
  { path: "/activity", icon: Clock, label: "Activity" },
];

export default function BottomNav({ onAddClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around max-w-lg mx-auto px-1">
        {navItems.map((item) => {
          if (item.isFab) {
            return (
              <button
                key={item.label}
                onClick={onAddClick}
                className="flex flex-col items-center justify-center gap-1 -mt-5"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shadow-lg shadow-blue-500/30 active:scale-90 transition-transform">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-[10px] text-white/50">{item.label}</span>
              </button>
            );
          }

          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 transition-colors ${
                isActive ? "text-blue-400" : "text-white/40"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}

        {/* Profile Tab */}
        <button
          onClick={() => navigate("/profile")}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-2 transition-colors ${
            currentPath === "/profile" ? "text-blue-400" : "text-white/40"
          }`}
        >
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-5 h-5",
                  userButtonPopoverCard: "!shadow-xl",
                },
              }}
            />
          </SignedIn>
          <SignedOut>
            <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </SignedOut>
          <span className="text-[10px] font-medium">You</span>
        </button>
      </div>
    </nav>
  );
}