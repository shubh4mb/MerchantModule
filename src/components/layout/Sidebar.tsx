import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  LogOut,
  Banknote,
  Truck,
  LayoutDashboard,
  Tag,
  Briefcase,
  Warehouse,
  FileText,
  MoreHorizontal,
  X,
  Flame,
} from "lucide-react";
import { useIsWarehouse } from "../../context/AuthContext";
import { isNavActive } from "../../utils/nav";

interface SidebarProps {
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  onLogout: () => void;
}

const NAVBAR_HEIGHT = 56;
const MOBILE_BREAKPOINT = 768;
const COLLAPSED_WIDTH = 64;
const EXPANDED_WIDTH = 220;

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, onLogout }) => {
  const location = useLocation();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const isMobile = windowWidth <= MOBILE_BREAKPOINT;

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isWarehouse = useIsWarehouse();

  const navItems = isWarehouse
    ? [
        { path: "warehouse-dashboard", label: "Dashboard", icon: LayoutDashboard },
        { path: "orders", label: "Orders", icon: ShoppingBag },
        { path: "inventory", label: "Inventory", icon: Package },
        { path: "policies", label: "Policies & Terms", icon: FileText },
      ]
    : [
        // The first four mirror the mobile app's tab order (Dashboard, Orders,
        // Products, Revenue) and the mobile bottom bar below, so the order is the
        // same on every surface. Everything after is secondary, grouped by task.
        { path: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { path: "orders", label: "Orders", icon: ShoppingBag },
        { path: "inventory", label: "Inventory", icon: Package },
        { path: "revenue", label: "Revenue", icon: Banknote },
        { path: "courier-orders", label: "Courier", icon: Truck },
        { path: "warehouse-stock", label: "Warehouse Stock", icon: Warehouse },
        { path: "offers", label: "Offers", icon: Tag },
        { path: "trending", label: "Trending Now", icon: Flame },
        { path: "zip-covers", label: "Zip Covers", icon: Briefcase },
        { path: "policies", label: "Policies & Terms", icon: FileText },
      ];

  const DesktopSidebar = () => (
    <aside
      className="fixed left-0 flex flex-col transition-all duration-200 ease-in-out overflow-hidden"
      style={{
        top: `${NAVBAR_HEIGHT}px`,
        height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
        width: isOpen ? `${EXPANDED_WIDTH}px` : `${COLLAPSED_WIDTH}px`,
        background: "var(--color-sidebar)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        zIndex: 1000,
      }}
    >
      {/* Nav Items */}
      <nav style={{ flex: 1, padding: "var(--space-3) var(--space-2)" }}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavActive(location.pathname, item.path);

            return (
              <li key={item.path}>
                <Link
                  to={`/merchant/${item.path}`}
                  className="group relative flex items-center transition-all duration-150"
                  style={{
                    height: "40px",
                    borderRadius: "var(--radius-md)",
                    textDecoration: "none",
                    padding: `0 ${isOpen ? "var(--space-3)" : "0"}`,
                    background: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                    color: isActive ? "var(--color-sidebar-active)" : "var(--color-sidebar-text)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                      e.currentTarget.style.color = "var(--color-sidebar-active)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--color-sidebar-text)";
                    }
                  }}
                >
                  {/* Active indicator bar */}
                  {isActive && (
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: "8px",
                        bottom: "8px",
                        width: "3px",
                        borderRadius: "0 2px 2px 0",
                        background: "var(--color-sidebar-active)",
                      }}
                    />
                  )}

                  {/* Icon */}
                  <div
                    className="flex items-center justify-center"
                    style={{ width: isOpen ? "32px" : "100%", height: "100%", flexShrink: 0 }}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                  </div>

                  {/* Label */}
                  {isOpen && (
                    <span
                      style={{
                        fontSize: "var(--text-sm)",
                        fontWeight: isActive ? 600 : 400,
                        marginLeft: "var(--space-2)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* Tooltip when collapsed */}
                  {!isOpen && (
                    <div
                      className="absolute opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150"
                      style={{
                        left: "calc(100% + 8px)",
                        top: "50%",
                        transform: "translateY(-50%)",
                        padding: "4px 10px",
                        background: "var(--color-text)",
                        color: "var(--color-text-inverse)",
                        fontSize: "var(--text-xs)",
                        fontWeight: 500,
                        borderRadius: "var(--radius-sm)",
                        whiteSpace: "nowrap",
                        zIndex: 50,
                        boxShadow: "var(--shadow-md)",
                      }}
                    >
                      {item.label}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      {isOpen && (
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.06)",
            padding: "var(--space-3) var(--space-2)",
          }}
        >
          <button
            onClick={onLogout}
            className="flex items-center w-full transition-all duration-150"
            style={{
              height: "40px",
              padding: "0 var(--space-3)",
              borderRadius: "var(--radius-md)",
              background: "transparent",
              border: "none",
              color: "var(--color-danger)",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              fontWeight: 500,
              fontFamily: "var(--font-family)",
              gap: "var(--space-2)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(220,38,38,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  );

  const MobileTabBar = () => {
    const primaryPaths = isWarehouse
      ? ["warehouse-dashboard", "orders", "inventory"]
      : ["dashboard", "orders", "inventory", "revenue"];

    const primaryItems = primaryPaths
      .map((path) => navItems.find((item) => item.path === path))
      .filter(Boolean) as typeof navItems;

    const isMoreActive = !primaryPaths.some((p) => isNavActive(location.pathname, p)) || isOpen;

    return (
      <div
        className="fixed bottom-0 left-0 right-0"
        style={{
          height: "calc(60px + env(safe-area-inset-bottom, 0px))",
          background: "var(--color-sidebar)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          zIndex: 1000,
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div className="flex justify-around items-center h-full" style={{ padding: "0 var(--space-2)" }}>
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavActive(location.pathname, item.path);

            return (
              <Link
                key={item.path}
                to={`/merchant/${item.path}`}
                onClick={() => onToggle(false)}
                className="flex flex-col items-center justify-center flex-1 h-full relative"
                style={{
                  textDecoration: "none",
                  color: isActive ? "var(--color-sidebar-active)" : "var(--color-sidebar-text)",
                  transition: "color var(--transition-fast)",
                }}
              >
                <Icon size={19} strokeWidth={isActive ? 2.5 : 2} />
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: isActive ? 600 : 400,
                    marginTop: "2px",
                  }}
                >
                  {item.label}
                </span>
                {isActive && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      width: "24px",
                      height: "2px",
                      borderRadius: "0 0 2px 2px",
                      background: "white",
                    }}
                  />
                )}
              </Link>
            );
          })}

          {/* More / Menu Drawer Toggle */}
          <button
            type="button"
            onClick={() => onToggle(!isOpen)}
            className="flex flex-col items-center justify-center flex-1 h-full relative bg-transparent border-0 cursor-pointer"
            style={{
              color: isMoreActive ? "var(--color-sidebar-active)" : "var(--color-sidebar-text)",
              transition: "color var(--transition-fast)",
            }}
          >
            <MoreHorizontal size={19} strokeWidth={isMoreActive ? 2.5 : 2} />
            <span
              style={{
                fontSize: "10px",
                fontWeight: isMoreActive ? 600 : 400,
                marginTop: "2px",
              }}
            >
              More
            </span>
            {isMoreActive && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  width: "24px",
                  height: "2px",
                  borderRadius: "0 0 2px 2px",
                  background: "white",
                }}
              />
            )}
          </button>
        </div>
      </div>
    );
  };

  const MobileDrawer = () => (
    <div
      className="fixed inset-0 transition-opacity duration-200"
      style={{
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1200,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
      }}
      onClick={() => onToggle(false)}
    >
      <aside
        className="flex flex-col transition-transform duration-200 ease-in-out overflow-hidden"
        style={{
          width: `${EXPANDED_WIDTH}px`,
          height: "100%",
          background: "var(--color-sidebar)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          paddingLeft: "env(safe-area-inset-left, 0px)",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            height: `calc(${NAVBAR_HEIGHT}px + env(safe-area-inset-top, 0px))`,
            paddingTop: "env(safe-area-inset-top, 0px)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: "var(--space-4)",
            paddingRight: "var(--space-4)",
          }}
        >
          <span style={{ color: "white", fontWeight: 700, fontSize: "var(--text-base)" }}>All Sections</span>
          <button
            type="button"
            onClick={() => onToggle(false)}
            className="p-1 rounded text-gray-400 hover:text-white bg-transparent border-0 cursor-pointer"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: "var(--space-3) var(--space-2)", overflowY: "auto" }}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isNavActive(location.pathname, item.path);

              return (
                <li key={item.path}>
                  <Link
                    to={`/merchant/${item.path}`}
                    onClick={() => onToggle(false)}
                    className="flex items-center transition-all duration-150"
                    style={{
                      height: "40px",
                      borderRadius: "var(--radius-md)",
                      textDecoration: "none",
                      padding: "0 var(--space-3)",
                      background: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                      color: isActive ? "var(--color-sidebar-active)" : "var(--color-sidebar-text)",
                    }}
                  >
                    <div style={{ width: "32px", flexShrink: 0, display: "flex", alignItems: "center" }}>
                      <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                    </div>
                    <span style={{ fontSize: "var(--text-sm)", fontWeight: isActive ? 600 : 400 }}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "var(--space-3) var(--space-2)" }}>
          <button
            onClick={onLogout}
            className="flex items-center w-full transition-all duration-150"
            style={{
              height: "40px",
              padding: "0 var(--space-3)",
              borderRadius: "var(--radius-md)",
              background: "transparent",
              border: "none",
              color: "var(--color-danger)",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              fontWeight: 500,
              gap: "var(--space-2)",
            }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );

  return (
    <>
      {!isMobile && <DesktopSidebar />}
      {isMobile && (
        <>
          <MobileTabBar />
          <MobileDrawer />
        </>
      )}
    </>
  );
};

export default Sidebar;