
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useNavigate, useLocation } from "react-router-dom";
import { FaHome, FaUser, FaBox, FaWallet } from "react-icons/fa";

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { label: "Home",    icon: <FaHome />,   path: "/dashboard" },
    { label: "Profile", icon: <FaUser />,   path: "/profile" },
    { label: "Package", icon: <FaBox />,    path: "/topup_data" },
    { label: "Payout",  icon: <FaWallet />, path: "/payout_details" },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex lg:hidden"
      style={{
        background: "linear-gradient(90deg, #0a0800, #1a1200, #0a0800)",
        borderTop: "1px solid rgba(212,175,55,0.35)",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.6)",
      }}
    >
      {tabs.map(({ label, icon, path }) => {
        const isActive = location.pathname === path;
        return (
          <button
            key={label}
            onClick={() => navigate(path)}
            className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-all active:scale-95"
            style={{ background: "transparent", border: "none", outline: "none" }}
          >
            {isActive && (
              <div
                className="absolute top-0 h-0.5 w-12 rounded-full"
                style={{ background: "linear-gradient(90deg, transparent, #FFD700, transparent)" }}
              />
            )}
            <span
              className="text-lg"
              style={{ color: isActive ? "#FFD700" : "rgba(212,175,55,0.4)" }}
            >
              {icon}
            </span>
            <span
              className="text-[10px] font-bold tracking-wide"
              style={{ color: isActive ? "#FFD700" : "rgba(212,175,55,0.4)" }}
            >
              {label}
            </span>
            {isActive && (
              <div
                className="w-1 h-1 rounded-full mt-0.5"
                style={{ background: "#FFD700", boxShadow: "0 0 6px #FFD700" }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};

const MainLayout = ({ children }) => {
  return (
    <div
      className="lg:flex lg:h-screen lg:overflow-hidden min-h-screen"
      style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
    >
      <Sidebar />
      <div className="flex-1 lg:overflow-auto flex flex-col">
        <div className="hidden md:block">
          <Navbar />
        </div>
        <div className="flex-1 pb-16 lg:pb-0">
          {children}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default MainLayout;
