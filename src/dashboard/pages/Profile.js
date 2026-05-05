import React, { useState } from "react";
import { endpoint } from "../../utils/APIRoutes";
import { apiConnectorGet, apiConnectorPost } from "../../utils/APIConnector";
import logo from "../../assets/logo.png";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { useQuery } from "react-query";
import moment from "moment";

const Profile = () => {
  const [loding, setLoding] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false); // Renamed from showModal to avoid confusion
  const [showPasswordModal, setShowPasswordModal] = useState(false); // Renamed from showPsw
  const [showProfileModal, setShowProfileModal] = useState(false); // New state for Update Profile modal

  const { data: profile, refetch: refetchProfile } = useQuery(
    // Added refetch
    ["get_profile"],
    () => apiConnectorGet(endpoint?.member_profile_detail),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    },
  );
  const user_profile = profile?.data?.result?.[0] || {}; // Changed to empty object for safer access
  // Formik for Wallet Address
  const fkWallet = useFormik({
    // Renamed from fk to fkWallet
    initialValues: {
      wallet_address: user_profile?.wallet_Address || "",
    },
    enableReinitialize: true,
    onSubmit: () => {
      const reqbody = {
        wallet_address: fkWallet.values.wallet_address,
      };
      WalletFn(reqbody);
    },
  });

  async function WalletFn(reqbody) {
    setLoding(true);
    try {
      const res = await apiConnectorPost(endpoint?.add_wallet_address, reqbody);
      toast.success(res?.data?.message); // Changed to toast.success
      if (res?.data?.message === "Wallet Add Successfully") {
        setShowWalletModal(false);
        refetchProfile(); // Refetch profile to update wallet address
      }
      fkWallet.handleReset();
    } catch (e) {
      console.error(e); // Changed to console.error
      toast.error(
        e?.response?.data?.message || "Failed to update wallet address",
      ); // Display error message
    }
    setLoding(false);
  }

  // Formik for Update Password
  const fkPassword = useFormik({
    // Renamed from formik to fkPassword
    initialValues: {
      oldPass: "",
      newPass: "",
    },
    enableReinitialize: true,
    onSubmit: () => {
      const reqbody = {
        oldPass: fkPassword.values.oldPass,
        newPass: fkPassword.values.newPass,
      };
      UpdatePasswordFn(reqbody);
    },
  });

  async function UpdatePasswordFn(reqbody) {
    setLoding(true);
    try {
      const res = await apiConnectorPost(
        endpoint?.update_user_password,
        reqbody,
      );
      toast.success(res?.data?.message);
      if (res?.data?.message === "Password Update Successfully") {
        setShowPasswordModal(false);
      }
      fkPassword.handleReset();
    } catch (e) {
      console.error(e);
      toast.error(e?.response?.data?.message);
    }
    setLoding(false);
  }

  const fkProfile = useFormik({
    initialValues: {
      name: user_profile?.lgn_name || "",
      email: user_profile?.lgn_email || "",
      password: "",
      mobile: user_profile?.lgn_mobile || "",
    },
    enableReinitialize: true,
    onSubmit: () => {
      const reqbody = {
        name: fkProfile.values.name,
        email: fkProfile.values.email,
        password: "",
        mobile: fkProfile.values.mobile,
      };
      UpdateProfileFn(reqbody);
    },
  });

  async function UpdateProfileFn(reqbody) {
    setLoding(true);
    try {
      const res = await apiConnectorPost(
        endpoint?.update_user_profile,
        reqbody,
      );
      toast(res?.data?.message);
      if (res?.data?.success) {
        setShowProfileModal(false);
        refetchProfile();
      }
      fkProfile.handleReset();
    } catch (e) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Failed to update profile.");
    }
    setLoding(false);
  }

  return (
    <>
      <div
        className="min-h-screen p-4 sm:p-8"
        style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
      >
        {/* top accent */}
        <div
          className="h-0.5 w-full mb-8 rounded-full"
          style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
        />

        <div className="max-w-2xl mx-auto">
          {/* Profile Card */}
          <div
            className="relative rounded-3xl overflow-hidden p-6 sm:p-8"
            style={{
              background: "linear-gradient(145deg, #1a1200, #0f0a00)",
              border: "1px solid rgba(212,175,55,0.35)",
              boxShadow: "0 0 40px rgba(212,175,55,0.1)",
            }}
          >
            {/* decorative glow */}
            <div
              className="absolute -top-16 -right-16 w-56 h-56 rounded-full opacity-10 pointer-events-none"
              style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
            />
            <div
              className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full opacity-5 pointer-events-none"
              style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
            />

            {/* Avatar + Title */}
            <div className="flex flex-col items-center mb-8">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center mb-4 relative"
                style={{
                  background: "linear-gradient(135deg, #B8860B, #FFD700)",
                  boxShadow: "0 0 24px rgba(212,175,55,0.5)",
                }}
              >
                <img src={logo} alt="Logo" className="w-16 h-16 " />
              </div>
              <h2
                className="text-2xl font-extrabold tracking-wide"
                style={{
                  background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {user_profile?.lgn_name || "My Profile"}
              </h2>
              <p className="text-sm mt-1" style={{ color: "rgba(212,175,55,0.55)" }}>
                {user_profile?.lgn_cust_id || ""}
              </p>
            </div>

            {/* Info rows */}
            <div className="space-y-3 text-sm mb-8">
              {[
                { label: "Cust ID", value: user_profile?.lgn_cust_id },
                { label: "User Name", value: user_profile?.lgn_name },
                { label: "Sponsor Name", value: user_profile?.spon_name },
                {
                  label: "Registration Date",
                  value: moment(user_profile?.lgn_created_at)?.format("DD-MM-YYYY"),
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="flex justify-between items-center px-4 py-3 rounded-xl"
                  style={{
                    background: "rgba(212,175,55,0.05)",
                    border: "1px solid rgba(212,175,55,0.15)",
                  }}
                >
                  <span style={{ color: "rgba(212,175,55,0.6)" }}>{label}</span>
                  <span className="font-semibold" style={{ color: "#FFF0A0" }}>{value || "--"}</span>
                </div>
              ))}

              {/* Wallet address — full width */}
              <div
                className="px-4 py-3 rounded-xl"
                style={{
                  background: "rgba(212,175,55,0.05)",
                  border: "1px solid rgba(212,175,55,0.15)",
                }}
              >
                <div className="flex justify-between items-center mb-1">
                  <span style={{ color: "rgba(212,175,55,0.6)" }}>Wallet Address</span>
                </div>
                <p
                  className="break-all text-xs mt-1 font-mono"
                  style={{ color: user_profile?.lgn_wallet_add ? "#FFD700" : "rgba(212,175,55,0.35)" }}
                >
                  {user_profile?.lgn_wallet_add || "Not set"}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setShowProfileModal(true)}
                className="py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
              >
                ✏️ Update Profile
              </button>
              <button
                onClick={() => setShowWalletModal(true)}
                className="py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{
                  background: "rgba(212,175,55,0.1)",
                  border: "1px solid rgba(212,175,55,0.4)",
                  color: "#FFD700",
                }}
              >
                💳 Wallet Address
              </button>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{
                  background: "rgba(212,175,55,0.1)",
                  border: "1px solid rgba(212,175,55,0.4)",
                  color: "#FFD700",
                }}
              >
                🔒 Change Password
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Wallet Address Modal ── */}
      {showWalletModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.75)" }}>
          <div
            className="w-96 p-6 rounded-2xl relative"
            style={{
              background: "linear-gradient(145deg, #1a1200, #0f0a00)",
              border: "1px solid rgba(212,175,55,0.4)",
              boxShadow: "0 0 40px rgba(212,175,55,0.15)",
            }}
          >
            <h3
              className="text-lg font-extrabold mb-5"
              style={{
                background: "linear-gradient(90deg, #FFD700, #D4AF37)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {fkWallet.values.wallet_address ? "Update Wallet Address" : "Add Wallet Address"}
            </h3>
            <form onSubmit={fkWallet.handleSubmit}>
              <input
                type="text"
                name="wallet_address"
                placeholder="Enter wallet address"
                className="w-full px-4 py-3 rounded-xl mb-5 outline-none text-sm"
                style={{
                  background: "rgba(212,175,55,0.07)",
                  border: "1px solid rgba(212,175,55,0.35)",
                  color: "#FFD700",
                }}
                value={fkWallet.values.wallet_address}
                onChange={fkWallet.handleChange}
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-sm font-bold"
                  style={{ border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
                  onClick={() => { setShowWalletModal(false); fkWallet.handleReset(); }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-sm font-bold hover:scale-105 transition-all"
                  style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
                  disabled={loding}
                >
                  {loding ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Change Password Modal ── */}
      {showPasswordModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.75)" }}>
          <div
            className="w-96 p-6 rounded-2xl"
            style={{
              background: "linear-gradient(145deg, #1a1200, #0f0a00)",
              border: "1px solid rgba(212,175,55,0.4)",
              boxShadow: "0 0 40px rgba(212,175,55,0.15)",
            }}
          >
            <h3
              className="text-lg font-extrabold mb-5"
              style={{
                background: "linear-gradient(90deg, #FFD700, #D4AF37)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Change Password
            </h3>
            <form onSubmit={fkPassword.handleSubmit}>
              <input
                type="password"
                name="oldPass"
                id="oldPass"
                placeholder="Enter Old Password"
                className="w-full px-4 py-3 rounded-xl mb-4 outline-none text-sm"
                style={{
                  background: "rgba(212,175,55,0.07)",
                  border: "1px solid rgba(212,175,55,0.35)",
                  color: "#FFD700",
                }}
                value={fkPassword.values.oldPass}
                onChange={fkPassword.handleChange}
              />
              <input
                type="password"
                name="newPass"
                id="newPass"
                placeholder="Enter New Password"
                className="w-full px-4 py-3 rounded-xl mb-5 outline-none text-sm"
                style={{
                  background: "rgba(212,175,55,0.07)",
                  border: "1px solid rgba(212,175,55,0.35)",
                  color: "#FFD700",
                }}
                value={fkPassword.values.newPass}
                onChange={fkPassword.handleChange}
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-sm font-bold"
                  style={{ border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
                  onClick={() => { setShowPasswordModal(false); fkPassword.handleReset(); }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-sm font-bold hover:scale-105 transition-all"
                  style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
                  disabled={loding}
                >
                  {loding ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Update Profile Modal ── */}
      {showProfileModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.75)" }}>
          <div
            className="w-full max-w-md p-6 rounded-2xl relative mx-4"
            style={{
              background: "linear-gradient(145deg, #1a1200, #0f0a00)",
              border: "1px solid rgba(212,175,55,0.4)",
              boxShadow: "0 0 40px rgba(212,175,55,0.15)",
            }}
          >
            <div className="flex justify-between items-center mb-5">
              <h3
                className="text-lg font-extrabold"
                style={{
                  background: "linear-gradient(90deg, #FFD700, #D4AF37)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Update Profile
              </h3>
              <button
                onClick={() => { setShowProfileModal(false); fkProfile.handleReset(); }}
                style={{ color: "rgba(212,175,55,0.6)" }}
                className="hover:text-yellow-400 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={fkProfile.handleSubmit}>
              <div className="mb-5">
                <label className="block text-xs font-semibold mb-2" style={{ color: "rgba(212,175,55,0.7)" }}>
                  Name <span style={{ color: "#FF6B6B" }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                  style={{
                    background: "rgba(212,175,55,0.07)",
                    border: "1px solid rgba(212,175,55,0.35)",
                    color: "#FFD700",
                  }}
                  value={fkProfile.values.name}
                  onChange={fkProfile.handleChange}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-sm font-bold"
                  style={{ border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
                  onClick={() => { setShowProfileModal(false); fkProfile.handleReset(); }}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-sm font-bold hover:scale-105 transition-all"
                  style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
                  disabled={loding}
                >
                  {loding ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Profile;
