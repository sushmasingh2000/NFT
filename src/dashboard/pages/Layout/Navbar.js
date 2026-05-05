import React from 'react';
import { FaUserCircle, FaRegFileAlt } from 'react-icons/fa'; 
import logo from "../../../assets/favicon.png";
import { useQuery } from 'react-query';
import { apiConnectorGet } from '../../../utils/APIConnector';
import { endpoint } from '../../../utils/APIRoutes';


const Navbar = () => {
     const { data:profile } = useQuery(
    ["get_profile_"],
    () => apiConnectorGet(endpoint?.trader_profile_api),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    }
  );
  const user_profile = profile?.data?.result || 0 ;
  
  return (
    <nav
      className="text-white px-6 py-3 flex items-center justify-between sticky top-0 z-50"
      style={{
        background: "linear-gradient(90deg, #0a0800 0%, #1a1200 50%, #0a0800 100%)",
        borderBottom: "1px solid rgba(212,175,55,0.25)",
        boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
      }}
    >
      {/* Left: bottom gold accent line */}
      <div
        className="absolute bottom-0 left-0 w-full h-px pointer-events-none"
        style={{ background: "linear-gradient(90deg, transparent, #D4AF37 40%, #D4AF37 60%, transparent)" }}
      />

      {/* Left placeholder (for mobile hamburger parity if needed) */}
      <div />

      {/* Right: user info */}
      <div
        className="flex items-center gap-3 px-4 py-1.5 rounded-full"
        style={{
          background: "rgba(212,175,55,0.08)",
          border: "1px solid rgba(212,175,55,0.3)",
        }}
      >
        <FaUserCircle style={{ color: "#D4AF37", fontSize: 20 }} />
        <span
          className="font-semibold text-sm"
          style={{ color: "#FFF0A0" }}
        >
          {user_profile?.Associate_Name || "—"}
        </span>
      </div>
    </nav>
  );
};

export default Navbar;