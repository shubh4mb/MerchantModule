import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar/Navbar";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const MOBILE_BREAKPOINT = 768;
const COLLAPSED_WIDTH = 64;
const EXPANDED_WIDTH = 220;

export default function AppLayout() {
  const { logout, merchant } = useAuth();
  const [windowWidth, setWindowWidth] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1024));
  const isMobile = windowWidth <= MOBILE_BREAKPOINT;
  const [isSidebarOpen, setSidebarOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > MOBILE_BREAKPOINT : true));

  // Location-based automatic Online/Offline sync when merchant selects 'location' mode
  useEffect(() => {
    const merchantId = merchant?.id || merchant?._id;
    if (!merchantId || merchant?.accountType === "warehouse") return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | null = null;
    let onVisible: (() => void) | null = null;

    const syncLocationStatus = () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await axiosInstance.post("/merchant/location-status", {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
          } catch {
            // Silent retry on next interval
          }
        },
        () => {},
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    };

    axiosInstance
      .get(`/merchant/getMerchant/${merchantId}`)
      .then((res) => {
        if (cancelled) return;
        const m = res.data?.merchant || res.data;
        if (m?.operatingHours?.autoStatusMode !== "location") return;
        syncLocationStatus();
        interval = setInterval(syncLocationStatus, 2 * 60 * 1000);
        onVisible = () => {
          if (document.visibilityState === "visible") syncLocationStatus();
        };
        document.addEventListener("visibilitychange", onVisible);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      if (onVisible) document.removeEventListener("visibilitychange", onVisible);
    };
  }, [merchant?.id, merchant?._id, merchant?.accountType]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      if (width <= MOBILE_BREAKPOINT) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const mainMargin = isMobile ? 0 : isSidebarOpen ? EXPANDED_WIDTH : COLLAPSED_WIDTH;

  return (
    <div className="flex flex-col" style={{ height: "100dvh", background: "var(--color-bg)" }}>
      {/* Navbar */}
      <Navbar
        sidebarOpen={isSidebarOpen}
        onSidebarToggle={() => setSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={setSidebarOpen}
          onLogout={handleLogout}
        />

        {/* Main Content */}
        <main
          className="flex-1 overflow-y-auto overflow-x-hidden transition-all duration-200"
          style={{
            marginLeft: `${mainMargin}px`,
            background: "var(--color-bg)",
            marginBottom: isMobile ? "calc(60px + env(safe-area-inset-bottom, 0px))" : "0",
          }}
        >
          <Outlet context={{ isSidebarOpen, isMobile }} />
        </main>
      </div>
    </div>
  );
}