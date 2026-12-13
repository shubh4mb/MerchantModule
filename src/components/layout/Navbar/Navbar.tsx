import React from "react";
import { useNavigate } from "react-router-dom";
import OnlineToggle from "../../utils/OnlineToggle";
import { Menu, X, User, RefreshCw } from "lucide-react";
import FlashFitsLogo from "../../../assets/fevicon.webp";
import { useAuth } from "../../../context/AuthContext";
import NotificationDropdown from "./NotificationDropdown";
import { InstallPwaButton } from "../../pwa/InstallPwaPrompt";

interface NavbarProps {
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ sidebarOpen, onSidebarToggle }) => {
  const navigate = useNavigate();
  const { merchant } = useAuth();
  const merchantId = merchant?.id || localStorage.getItem("merchant_id");

  return (
    <header
      className="flex items-center justify-between px-2.5 sm:px-4"
      style={{
        height: "calc(56px + env(safe-area-inset-top, 0px))",
        paddingTop: "env(safe-area-inset-top, 0px)",
        background: "var(--color-sidebar)",
        position: "sticky",
        top: 0,
        zIndex: 1100,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Left: Sidebar toggle & Logo */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        <button
          onClick={onSidebarToggle}
          className="flex items-center justify-center"
          style={{
            background: "transparent",
            border: "none",
            color: "var(--color-sidebar-text)",
            cursor: "pointer",
            width: "36px",
            height: "36px",
            borderRadius: "var(--radius-md)",
            transition: "all var(--transition-fast)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-sidebar-hover)";
            e.currentTarget.style.color = "var(--color-sidebar-active)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--color-sidebar-text)";
          }}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Logo */}
        <div 
          className="flex items-center justify-center select-none pointer-events-none"
          style={{
            background: "white",
            padding: "3px 8px",
            borderRadius: "6px"
          }}
        >
          <img 
            src={FlashFitsLogo} 
            alt="FlashFits" 
            style={{ maxHeight: "18px", objectFit: "contain" }} 
          />
        </div>
      </div>

      {/* Center: Online Toggle (Only for Try & Buy merchants) */}
      <div className="flex-shrink-0">
        {merchant?.zoneId && typeof merchantId === "string" ? (
          <OnlineToggle merchantId={merchantId} />
        ) : null}
      </div>

      {/* Right: Refresh, Install, Notifications & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center justify-center"
          style={{
            background: "transparent",
            border: "none",
            color: "var(--color-sidebar-text)",
            cursor: "pointer",
            width: "34px",
            height: "34px",
            borderRadius: "var(--radius-md)",
          }}
          title="Refresh"
          aria-label="Refresh page"
        >
          <RefreshCw size={16} />
        </button>
        <InstallPwaButton />
        <NotificationDropdown />
        
        <button
          onClick={() => navigate("/merchant/profile")}
          className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5"
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "var(--color-sidebar-text)",
            cursor: "pointer",
            borderRadius: "var(--radius-full)",
            fontSize: "var(--text-sm)",
            fontWeight: 500,
            fontFamily: "var(--font-family)",
            transition: "all var(--transition-fast)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-sidebar-hover)";
            e.currentTarget.style.color = "var(--color-sidebar-active)";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--color-sidebar-text)";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
          }}
          title="Profile"
        >
          <User size={15} />
          <span className="hidden sm:inline">Profile</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
