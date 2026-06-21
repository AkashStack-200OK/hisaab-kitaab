import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App";
import "./index.css";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env.local");
}

const clerkAppearance = {
  baseTheme: undefined,
  variables: {
    colorPrimary: "#3b82f6",
    colorBackground: "#ffffff",
    colorInputBackground: "#f5f5f7",
    colorInputText: "#1a1a1a",
    colorInputBorder: "rgba(0,0,0,0.12)",
    colorText: "#1a1a1a",
    colorTextSecondary: "rgba(0,0,0,0.5)",
    colorDanger: "#ef4444",
    colorSuccess: "#10b981",
    borderRadius: "0.75rem",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  elements: {
    card: {
      backgroundColor: "#ffffff",
      border: "1px solid rgba(0,0,0,0.06)",
      borderRadius: "1.5rem",
      boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
    },
    headerTitle: {
      color: "#1a1a1a",
      fontSize: "1.25rem",
      fontWeight: "700",
    },
    headerSubtitle: {
      color: "rgba(0,0,0,0.45)",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#ffffff",
      border: "1px solid rgba(0,0,0,0.12)",
      borderRadius: "0.75rem",
      color: "#1a1a1a",
      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
      "&:hover": {
        backgroundColor: "#f5f5f7",
      },
    },
    socialButtonsBlockButtonText: {
      color: "#1a1a1a",
      fontWeight: "600",
      fontSize: "0.875rem",
    },
    socialButtonsBlockButton__apple: {
      backgroundColor: "#ffffff",
      border: "1px solid rgba(0,0,0,0.15)",
      color: "#1a1a1a",
      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
      "&:hover": {
        backgroundColor: "#f5f5f7",
      },
    },
    socialButtonsBlockButton__google: {
      backgroundColor: "#ffffff",
      border: "1px solid #dadce0",
      color: "#3c4043",
      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
      "&:hover": {
        backgroundColor: "#f8f9fa",
        border: "1px solid #c4c7cc",
      },
    },
    socialButtonsBlockButton__facebook: {
      backgroundColor: "#1877F2",
      border: "1px solid rgba(0,0,0,0.05)",
      color: "#ffffff",
      boxShadow: "0 1px 2px rgba(24,119,242,0.25)",
      "&:hover": {
        backgroundColor: "#166FE5",
      },
    },
    socialButtonsProviderIcon: {
      width: "22px",
      height: "22px",
    },
    formButtonPrimary: {
      background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
      borderRadius: "0.75rem",
      fontSize: "0.875rem",
      fontWeight: "600",
      textTransform: "none",
      border: "none",
      minHeight: "48px",
    },
    formFieldInput: {
      backgroundColor: "#f5f5f7",
      border: "1px solid rgba(0,0,0,0.1)",
      borderRadius: "0.75rem",
      color: "#1a1a1a",
      fontSize: "1rem",
      minHeight: "48px",
    },
    formFieldLabel: {
      color: "rgba(0,0,0,0.55)",
      fontSize: "0.75rem",
    },
    formFieldInput__firstName: {
      display: "none",
    },
    formFieldLabel__firstName: {
      display: "none",
    },
    formFieldInput__lastName: {
      display: "none",
    },
    formFieldLabel__lastName: {
      display: "none",
    },
    footerActionText: {
      color: "rgba(0,0,0,0.4)",
    },
    footerActionLink: {
      color: "#3b82f6",
      fontWeight: "500",
    },
    dividerLine: {
      backgroundColor: "rgba(0,0,0,0.06)",
    },
    dividerText: {
      color: "rgba(0,0,0,0.3)",
    },
    userButtonPopoverCard: {
      backgroundColor: "rgba(10, 14, 39, 0.98)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "1rem",
      boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
    },
    userButtonPopoverActionButton: {
      backgroundColor: "rgba(255,255,255,0.05)",
      borderRadius: "0.5rem",
      "&:hover": {
        backgroundColor: "rgba(255,255,255,0.1)",
      },
    },
    userButtonPopoverActionButtonIcon: {
      color: "rgba(255,255,255,0.7)",
      width: "16px",
      height: "16px",
    },
    userButtonPopoverActionButtonText: {
      color: "#ffffff",
      fontWeight: "500",
      fontSize: "0.8125rem",
    },
    userButtonPopoverFooter: {
      borderTop: "1px solid rgba(255,255,255,0.08)",
      padding: "0.5rem",
    },
    identityPreviewText: {
      color: "#ffffff",
    },
    userButtonPopoverMain: {
      backgroundColor: "rgba(10, 14, 39, 0.98)",
    },
    userPreviewMainIdentifier: {
      color: "#ffffff",
      fontWeight: "600",
    },
    userPreviewSecondaryIdentifier: {
      color: "rgba(255,255,255,0.5)",
    },
  },
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      appearance={clerkAppearance}
      signUp={{
        fields: {
          firstName: { enabled: false },
          lastName: { enabled: false },
        },
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ClerkProvider>
  </React.StrictMode>
);

// Register service worker for PWA
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

// Capture beforeinstallprompt for custom install banner
window.deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  window.deferredInstallPrompt = e;
});