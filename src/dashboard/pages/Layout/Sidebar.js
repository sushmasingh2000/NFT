import { useState } from "react";
import {
  FaAngleRight,
  FaCheck,
  FaCoins,
  FaExchangeAlt,
  FaMoneyBillWave,
  FaNetworkWired,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaUserAlt,
  FaUserCog,
  FaUserFriends,
  FaWallet,
} from "react-icons/fa";
import { useQuery } from "react-query";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/favicon.png";
import { apiConnectorGet } from "../../../utils/APIConnector";
import { endpoint } from "../../../utils/APIRoutes";
import { Analytics } from "@mui/icons-material";

const Sidebar = () => {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [activeSubMenu, setActiveSubMenu] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const navigate = useNavigate();

  const handleMenuClick = (title, hasSubItems, path) => {
    if (hasSubItems) {
      setActiveMenu(title);
      setActiveSubMenu((prev) => (prev === title ? "" : title));
    } else {
      setActiveMenu(title);
      setActiveSubMenu("");
      setShowSidebar(false);
      // if (path) navigate(path);
    }
  };

  const handleSubItemClick = (menuTitle, subItem) => {
    setActiveMenu(`${menuTitle} > ${subItem.title}`);
    setShowSidebar(false);
    // if (subItem.path) navigate(subItem.path);
  };

  const menuItems = [
    { title: "Dashboard", icon: <FaTachometerAlt />, path: "/dashboard" },
    { title: "History ", icon: <Analytics />, path: "/nft_purchase" },
    {
      title: "Activation",
      icon: <FaCheck />,
      subItems: [
        { title: "Activation ", path: "/topup_data" },
        { title: "NFT Fund ", path: "/nft_fund" },
        { title: "Activation Report", path: "/activation" },
      ],
    },
    {
      title: "Payout Report ",
      icon: <FaWallet />,
      path: "/payout_details",
    },

    {
      title: "Income",
      icon: <FaCoins />,
      subItems: [
        { title: "Direct Income", path: "/income/roi" },
        { title: "Package Level Income", path: "/income/level" },
        { title: "NFT Trading Income", path: "/income/nft_trad" },
        { title: "NFT Level Income", path: "/income/nft_level" },
        { title: " Delay Compensation", path: "/income/nft_delay" },
        { title: "MileStone Reward", path: "/income/direct" },
        { title: "NFT Wallet History", path: "/wallet_history" },
      ],
    },

    {
      title: "Community",
      icon: <FaNetworkWired />,
      subItems: [
        // { title: "Direct Team", path: "/referral" },
        { title: "Level View", path: "/downline" },
        { title: "Tree View", path: "/team" },
      ],
    },
    { title: "Profile", icon: <FaUserCog />, path: "/profile" },

    {
      title: "Logout",
      icon: <FaSignOutAlt />,
      onClick: () => {
        localStorage.clear();
        navigate("/");
      },
    },
  ];

  const sidebarBg = "linear-gradient(180deg, #0a0800 0%, #130e00 60%, #0a0800 100%)";
  const goldBorder = "rgba(212,175,55,0.25)";
  const goldActive = "linear-gradient(135deg, #B8860B, #FFD700)";

  return (
    <>
      {/* ── Mobile Top Header ── */}
      <div className="block lg:hidden">
        <div
          className="px-4 py-3 flex justify-between items-center shadow-lg"
          style={{
            background: "linear-gradient(90deg, #0a0800, #1a1200)",
            borderBottom: `1px solid ${goldBorder}`,
          }}
        >
          <button
            className="text-2xl transition-transform hover:scale-110"
            style={{ color: "#FFD700" }}
            onClick={() => setShowSidebar(true)}
          >
            ☰
          </button>
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-9 filter brightness-150" />
          </div>
          {/* top gold line */}
          <div
            className="absolute top-0 left-0 w-full h-0.5"
            style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
          />
        </div>
      </div>

      {/* ── Sidebar ── */}
      <aside
        className={`fixed lg:static top-0 left-0 z-50 h-full w-64 flex flex-col transform transition-transform duration-300 ease-in-out ${
          showSidebar ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{
          background: sidebarBg,
          borderRight: `1px solid ${goldBorder}`,
          boxShadow: "4px 0 24px rgba(0,0,0,0.6)",
        }}
      >
        {/* Right glow edge */}
        <div
          className="absolute top-0 right-0 w-px h-full pointer-events-none"
          style={{ background: "linear-gradient(180deg, transparent, #D4AF37 40%, #D4AF37 60%, transparent)" }}
        />

        {/* Mobile header inside sidebar */}
        <div
          className="flex items-center justify-between p-4 lg:hidden"
          style={{ borderBottom: `1px solid ${goldBorder}` }}
        >
          <img src={logo} alt="" className="h-9 filter brightness-150" />
          <button
            onClick={() => setShowSidebar(false)}
            className="text-xl transition-transform hover:scale-110"
            style={{ color: "#FFD700" }}
          >
            <FaTimes />
          </button>
        </div>

        {/* Desktop logo */}
        <div
          className="hidden lg:flex flex-col items-center justify-center py-5 px-4"
          style={{ borderBottom: `1px solid ${goldBorder}` }}
        >
          <img src={logo} alt="" className="h-12 filter brightness-150" />
          <div
            className="mt-2 text-[10px] uppercase tracking-[4px] font-bold"
            style={{ color: "rgba(212,175,55,0.55)" }}
          >
            META NFT-WORLD
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-3 space-y-1 text-sm overflow-y-auto">
          {menuItems.map((item, i) => {
            const isMenuActive =
              activeMenu === item.title ||
              activeMenu.startsWith(`${item.title} >`);
            const isSubOpen = activeSubMenu === item.title;

            return (
              <div key={i}>
                {/* Main Menu Row */}
                <div
                  onClick={() => {
                    if (item.subItems) {
                      handleMenuClick(item.title, true);
                    } else if (item.path) {
                      handleMenuClick(item.title, false, item.path);
                      navigate(item.path);
                    } else if (item.onClick) {
                      item.onClick();
                    }
                  }}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 font-medium select-none"
                  style={
                    isMenuActive
                      ? {
                          background: goldActive,
                          color: "#0a0800",
                          boxShadow: "0 2px 12px rgba(255,215,0,0.3)",
                        }
                      : {
                          color: "rgba(255,240,160,0.8)",
                        }
                  }
                  onMouseEnter={(e) => {
                    if (!isMenuActive)
                      e.currentTarget.style.background = "rgba(212,175,55,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isMenuActive) e.currentTarget.style.background = "";
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="text-base"
                      style={{ color: isMenuActive ? "#0a0800" : "#D4AF37" }}
                    >
                      {item.icon}
                    </span>
                    <span>{item.title}</span>
                  </div>
                  {item.subItems && (
                    <span
                      className="text-xs transition-transform duration-200"
                      style={{
                        transform: isSubOpen ? "rotate(90deg)" : "rotate(0deg)",
                        color: isMenuActive ? "#0a0800" : "#D4AF37",
                      }}
                    >
                      <FaAngleRight />
                    </span>
                  )}
                </div>

                {/* Submenu */}
                {item.subItems && isSubOpen && (
                  <div className="ml-5 mt-1 space-y-0.5 pb-1">
                    {/* Vertical gold line */}
                    <div className="relative">
                      <div
                        className="absolute left-0 top-0 bottom-0 w-px"
                        style={{ background: "linear-gradient(180deg, #D4AF37, transparent)" }}
                      />
                      {item.subItems.map((sub, index) => {
                        const isSubActive =
                          activeMenu === `${item.title} > ${sub.title}`;
                        return (
                          <div
                            key={index}
                            onClick={() => {
                              handleSubItemClick(item.title, sub);
                              if (sub.path) navigate(sub.path);
                            }}
                            className="pl-4 pr-3 py-2 rounded-lg cursor-pointer transition-all duration-150 text-xs font-medium"
                            style={
                              isSubActive
                                ? {
                                    background: goldActive,
                                    color: "#0a0800",
                                    boxShadow: "0 1px 8px rgba(255,215,0,0.2)",
                                  }
                                : { color: "rgba(255,240,160,0.65)" }
                            }
                            onMouseEnter={(e) => {
                              if (!isSubActive)
                                e.currentTarget.style.background =
                                  "rgba(212,175,55,0.1)";
                            }}
                            onMouseLeave={(e) => {
                              if (!isSubActive)
                                e.currentTarget.style.background = "";
                            }}
                          >
                            {sub.title}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Divider */}
                <div
                  className="my-1 h-px mx-2 opacity-20"
                  style={{ background: "#D4AF37" }}
                />
              </div>
            );
          })}
        </nav>

        {/* Bottom glow strip */}
        <div
          className="h-0.5 w-full"
          style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
        />
      </aside>
    </>
  );
};

export default Sidebar;
