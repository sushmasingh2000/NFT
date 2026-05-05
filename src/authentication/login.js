import { Refresh } from "@mui/icons-material";
import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import logo from "../assets/logo.png";
import Loader from "../Shared/Loader";
import { saveToken, saveUid, saveUserCP, saveUsername, saveWalletAddress } from "../Shared/redux/slices/counterSlice";
import { endpoint } from "../utils/APIRoutes";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletAddressArray, setwalletAddressArray] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    requestAccount();
  }, []);

  async function requestAccount() {
    setLoading(true);
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x38" }], // Chain ID for Binance Smart Chain Mainnet
        });
        const userAccount = accounts[0];
        // console.log(accounts)
        setWalletAddress(userAccount);
        setwalletAddressArray(accounts);
      } catch (error) {
        Swal.fire({
          title: "Error!",
          text: "Error connecting..." + error,
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
        // alert("Error connecting...", error);
      }
    } else {
      Swal.fire({
        title: "Error!",
        text: "Wallet not detected.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      // alert("Wallet not detected.");
    }
    setLoading(false);
  }

  const loginFn = async (reqBody) => {
    setLoading(true);
    const reqBodyy = {

      mobile: String("N/A"),
      email: String("N/A"),
      wallet_address: String(walletAddress)?.toLocaleLowerCase(),
      type: "user",
      password: String("N/A"),
    };
    // const reqBodyy = {
    //   mobile: String("9876543210"),
    //   email: String("9876543210"),
    //   full_name: String(datatele?.username||"N/A"),
    //   referral_id: String("9876543210"),
    //   username: String("9876543210"),
    //   password: String("9876543210"),
    // };

    try {
      const response = await axios.post(endpoint?.login_api, reqBodyy, {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });

      // toast(response?.data?.message);
      setLoading(false);
      if (response?.data?.message === "Credential not found in our record") {
        // setOpenDialogBox(true);
        return;
      }
      const resultData = response?.data?.result;
      const istopup = resultData?.is_topup;
      const is_real_launching = resultData?.is_real_launching;
      if (response?.data?.success) {
        dispatch(saveUid(reqBodyy?.mobile));
        dispatch(saveToken(response?.data?.result?.token));
        dispatch(saveUsername(reqBodyy?.username));
        dispatch(saveUserCP(response?.data?.result?.isCP));
        dispatch(saveWalletAddress(walletAddress));
        localStorage.setItem("logindataen", response?.data?.result?.token);
        localStorage.setItem("uid", reqBodyy?.mobile);
        localStorage.setItem("username", reqBodyy?.username);
        localStorage.setItem("isCP", response?.data?.result?.isCP);
        localStorage.setItem("walletAddress", walletAddress);

        Swal.fire({
          title: "🎉 Congratulations!",
          html: `
            <p style="font-size:14px; margin-bottom:8px;">${response?.data?.message}</p>
            <p style="font-weight:bold; color:#f39c12; margin:0;">Subscriber Wallet Address</p>
            <p style="font-size:13px; word-break:break-all; color:#16a085; margin-top:4px;">
              ${walletAddress}
            </p>
          `,
          icon: "success",
          confirmButtonColor: "#75edf2",

        }).then((result) => {
          if (result.isConfirmed) {
            if (is_real_launching === 0) { 
              if (!istopup) {
                navigate("/topup_without");
              } else {
                navigate("/dashboard");
              }
            } else {
              navigate("/dashboard");
            }
            window.location.reload();
          }
        });
      } else {
        Swal.fire({
          title: "Error!",
          text: response?.data?.message,
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
        // toast(response?.data?.message);
      }
    } catch (error) {
      // toast.error("Error during login.");
      Swal.fire({
        title: "Error!",
        text: "Error during login.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      setLoading(false);
    }
  };
  // useEffect(() => {
  //   if (walletAddress) {
  //     // alert("ID: " + walletAddress);
  //     Swal.fire({
  //       title: "Wallet Found!",
  //       text: walletAddress,
  //       icon: "success",
  //       confirmButtonColor: "#75edf2",
  //     });
  //     if (
  //       String(uid)?.toLocaleLowerCase() ==
  //       String(walletAddress || "")?.toLocaleLowerCase()
  //     ) {
  //       // navigate("/home");
  //     }
  //   }
  // }, [walletAddress]);
  return (
    <>
      <Loader isLoading={loading} />
      <div className="flex justify-center items-center min-h-screen login-section relative overflow-hidden">

        {/* Dark overlay */}
        <div className="absolute inset-0" style={{ background: "#050505" }} />

        {/* Golden glow blobs */}
        <div
          className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,215,0,0.12), transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-60px] right-[-60px] w-[300px] h-[300px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(184,134,11,0.15), transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-60px] left-[-60px] w-[260px] h-[260px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,215,0,0.08), transparent 70%)" }}
        />

        <div className="relative z-10 w-full max-w-sm px-4">

          {/* Golden bordered card */}
          <div
            className="rounded-2xl p-[1.5px] shadow-2xl"
            style={{ background: "linear-gradient(135deg, #FFD700, #7a5c00, #FFD700, #B8860B)" }}
          >
            <div className="rounded-2xl px-8 py-10" style={{ background: "#0f0f0f" }}>

              {/* Logo */}
              <div className="flex justify-center mb-6">
                <img
                  src={logo}
                  alt="logo"
                  className="w-[150px]"
                  style={{ filter: "drop-shadow(0 0 14px rgba(255,215,0,0.6))" }}
                />
              </div>

              {/* Heading */}
              <div className="text-center mb-8">
                <h1
                  className="text-2xl font-bold tracking-wide"
                  style={{
                    background: "linear-gradient(135deg, #FFD700, #FFF5B0, #B8860B)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Welcome Back
                </h1>
                <p className="text-gray-500 text-xs mt-1 tracking-widest uppercase">
                  Connect your wallet to continue
                </p>
              </div>

              <div className="space-y-5">
                {/* Wallet Address */}
                <div>
                  <label
                    className="block text-xs font-semibold mb-2 tracking-wider uppercase"
                    style={{ color: "#FFD700" }}
                  >
                    Wallet Address
                    <Refresh
                      onClick={requestAccount}
                      className="inline cursor-pointer ml-2"
                      style={{ fontSize: "15px", color: "#FFD700" }}
                    />
                  </label>
                  <div
                    className="rounded-xl p-[1px]"
                    style={{ background: "linear-gradient(135deg, #B8860B, #FFD700, #7a5c00)" }}
                  >
                    <select
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl text-white text-[12px] focus:outline-none"
                      style={{ background: "#161616" }}
                    >
                      <option value="" disabled style={{ background: "#161616" }}>
                        Select Wallet Address
                      </option>
                      {walletAddressArray?.map((addr, i) => (
                        <option key={i} value={addr} style={{ background: "#161616", color: "#fff" }}>
                          {addr.substring(0, 6)}...{addr.substring(addr.length - 4)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  onClick={loginFn}
                  type="submit"
                  className="w-full font-bold py-3 rounded-xl tracking-widest uppercase text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.97]"
                  style={{
                    background: "linear-gradient(135deg, #B8860B, #FFD700, #B8860B)",
                    color: "#0a0a0a",
                    boxShadow: "0 4px 24px rgba(255,215,0,0.35)",
                  }}
                >
                  Connect &amp; Login
                </button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, #B8860B)" }} />
                <span className="text-[10px] tracking-widest text-gray-600 uppercase">or</span>
                <div className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, #B8860B)" }} />
              </div>

              <p className="text-gray-600 text-xs text-center">
                Don&apos;t have an account?{" "}
                <span
                  className="font-semibold cursor-pointer hover:underline transition-colors"
                  style={{ color: "#FFD700" }}
                  onClick={() => navigate("/register")}
                >
                  Sign Up
                </span>
              </p>
            </div>
          </div>

          {/* Bottom label */}
          <div className="flex items-center justify-center mt-5 gap-3">
            <div className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, rgba(255,215,0,0.3))" }} />
            <span className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "rgba(255,215,0,0.4)" }}>
              NFT Vault
            </span>
            <div className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, rgba(255,215,0,0.3))" }} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
