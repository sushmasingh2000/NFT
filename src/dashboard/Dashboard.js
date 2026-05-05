import { ethers } from "ethers";
import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaChartLine } from "react-icons/fa";
import { useQuery, useQueryClient } from "react-query";
import Swal from "sweetalert2";
import { getRemainingTime } from "../Shared/CustomeTimer";
import Loader from "../Shared/Loader";
import { apiConnectorGet, apiConnectorPost } from "../utils/APIConnector";
import { domain, endpoint, frontend, token_contract } from "../utils/APIRoutes";
import { enCryptData } from "../utils/Secret";
import copy from "copy-to-clipboard";
import { CopyAll, Refresh } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button } from "@mui/material";

const tokenABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function transferFrom(address sender, address recipient, uint256 amount) external returns (bool)",
  "function balanceOf(address account) external view returns (uint256)",
  "function deposit(uint256 usdtAmount, uint256 fstAmount) external",
  "function burnToken(address token, address user, uint256 amount) external",
  "function checkAllowance(address token, address user) external view returns (uint256)",
  "event Deposited(address indexed user, uint256 usdtAmount, uint256 fstAmount)",
  "event TokenBurned(address indexed user, uint256 amount)",
];
const erc20Abi = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
];
const rpcUrl = "https://opbnb-mainnet-rpc.bnbchain.org";

const Dashboard = () => {
  const [walletAddress, setWalletAddress] = useState("");
  const [no_of_Tokne, setno_of_Tokne] = useState("");
  const client = useQueryClient();
  const [loding, setLoding] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [timeLeft, setTimeLeft] = useState(getRemainingTime());
  const isBuyingRef = useRef(false);
  const pageIntervalRef = useRef(null);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [user_nft, set_nft_data] = useState([]);
  const [balances, setBalances] = useState({ bnb: "0", usd: "0" });
  const usdTokenAddress = token_contract;
  const loginwalletAddress =
    useSelector((state) => state?.counter?.walletAddress) ||
    localStorage.getItem("walletAddress");

  const fk = useFormik({
    initialValues: {
      inr_value: "",
    },
  });

  async function requestAccount() {
    if (!window.ethereum) {
      Swal.fire({
        title: "Error!",
        text: "Wallet not detected.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      return;
    }

    setLoding(true);
    const chainIdHex = "0xCC"; // 204 opBNB
    const provider = new ethers.providers.Web3Provider(window.ethereum);

    try {
      const currentChain = await window.ethereum.request({
        method: "eth_chainId",
      });

      // ✅ Only switch if not already on opBNB
      // if (currentChain !== chainIdHex) {
      //   try {
      //     await window.ethereum.request({
      //       method: "wallet_switchEthereumChain",
      //       params: [{ chainId: chainIdHex }],
      //     });
      //   } catch (switchErr) {
      //     // 🧩 If network not added, then add
      //     if (switchErr.code === 4902) {
      //       await window.ethereum.request({
      //         method: "wallet_addEthereumChain",
      //         params: [
      //           {
      //             chainId: chainIdHex,
      //             chainName: "opBNB Mainnet",
      //             rpcUrls: ["https://opbnb-mainnet-rpc.bnbchain.org"],
      //             nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
      //             blockExplorerUrls: ["https://mainnet.opbnbscan.com"],
      //           },
      //         ],
      //       });
      //     } else {
      //       throw switchErr;
      //     }
      //   }
      // }

      // ⏳ short delay — allows TokenPocket to settle
      await new Promise((r) => setTimeout(r, 800));

      // ✅ Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const userAccount = accounts[0];
      setWalletAddress(userAccount);

      // ✅ Fetch token balance
      const tokenContract = new ethers.Contract(
        "0x9e5AAC1Ba1a2e6aEd6b32689DFcF62A509Ca96f3", // opBNB USDT
        tokenABI,
        provider,
      );
      const tokenBalance = await tokenContract.balanceOf(userAccount);
      setno_of_Tokne(ethers.utils.formatUnits(tokenBalance, 18));
    } catch (error) {
      console.error(error);
      // Swal.fire({
      //   title: "Error!",
      //   text: "Connection failed: " + (error?.message || JSON.stringify(error)),
      //   icon: "error",
      //   confirmButtonColor: "#75edf2",
      // });
    } finally {
      setLoding(false);
    }
  }

  const startAutoPagination = (currPage, totalPage) => {
    if (pageIntervalRef.current) clearInterval(pageIntervalRef.current);
    pageIntervalRef.current = setInterval(() => {
      setPage((prevPage) => {
        if (prevPage < totalPage) {
          return prevPage + 1;
        } else {
          clearInterval(pageIntervalRef.current);
          return 1;
        }
      });
    }, 10000);
  };

  const handleClick = (nft_id, nft_amount, e) => {
    e?.preventDefault?.();
    isBuyingRef.current = true;
    if (pageIntervalRef.current) clearInterval(pageIntervalRef.current);
    Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to buy this NFT?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, buy it!",
    }).then((result) => {
      if (result.isConfirmed) {
        sendTokenTransaction(nft_id, nft_amount);
      } else {
        isBuyingRef.current = false;
        if (user_nft?.result?.currPage && user_nft?.result?.totalPage) {
          const { currPage, totalPage } = user_nft?.result;
          startAutoPagination(currPage, totalPage);
        }
      }
    });
  };

  // useEffect(() => {
  //   requestAccount();
  // }, []);

  // ✅ Fetch balances
  async function getBalances(wallet) {
    try {
      const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

      // 1️⃣ Get BNB balance
      const rawBnb = await provider.getBalance(wallet);
      const bnb = ethers.utils.formatEther(rawBnb);

      // 2️⃣ Get USD token balance
      const token = new ethers.Contract(usdTokenAddress, erc20Abi, provider);
      const [rawUsd, decimals] = await Promise.all([
        token.balanceOf(wallet),
        token.decimals(),
      ]);

      const usd = ethers.utils.formatUnits(rawUsd, decimals);

      // 3️⃣ Save into object
      setBalances({
        bnb: Number(bnb).toFixed(6),
        usd: Number(usd).toFixed(2),
      });
      setno_of_Tokne(Number(usd).toFixed(2));
    } catch (err) {
      console.error("Balance fetch error:", err);
    }
  }

  useEffect(() => {
    if (walletAddress) {
      getBalances(walletAddress);
    }
  }, [walletAddress]);

  // async function sendTokenTransaction(nft_id, nft_amount) {
  //   if (!walletAddress) return toast("Please connect your wallet.");

  //   if (Number(no_of_Tokne || 0) < Number(nft_amount || 0)) {
  //     Swal.fire({
  //       title: "Error!",
  //       text: `Insufficient Wallet Balance! Expected: ${Number(
  //         nft_amount
  //       )?.toFixed(3)}, Got: ${Number(no_of_Tokne)?.toFixed(3)}`,
  //       icon: "error",
  //       confirmButtonColor: "#75edf2",
  //     });
  //     return;
  //   }

  //   const usdAmount = Number(nft_amount);
  //   if (usdAmount <= 0) {
  //     Swal.fire({
  //       title: "Error!",
  //       text: "Please select a valid package.",
  //       icon: "error",
  //       confirmButtonColor: "#75edf2",
  //     });
  //     return;
  //   }

  //   try {
  //     setLoding(true);

  //     // ✅ Switch to opBNB chain
  //     await window.ethereum.request({
  //       method: "wallet_switchEthereumChain",
  //       params: [{ chainId: "0xCC" }],
  //     });

  //     const provider = new ethers.providers.Web3Provider(window.ethereum);
  //     const signer = provider.getSigner();

  //     // ✅ Get backend data
  //     const dummyData = await PayinZpDummy(nft_id, nft_amount);
  //     if (!dummyData?.success || !dummyData?.last_id) {
  //       setLoding(false);
  //       Swal.fire({
  //         title: "Error!",
  //         text: dummyData?.message || "Server error",
  //         icon: "error",
  //         confirmButtonColor: "#75edf2",
  //       });
  //       return;
  //     }

  //     const last_id = Number(dummyData.last_id);
  //     const contractAddress = "0x668e639bdd4b969558148c85ea53a79e18d866a8";
  //     const usdtContractAddress = "0x9e5AAC1Ba1a2e6aEd6b32689DFcF62A509Ca96f3";

  //     const isFirstNFT = Number(dummyData?.to_id) === 0;
  //     const zero = ethers.constants.AddressZero;

  //     // ✅ Define base wallets
  //     const pkg_milestone_wallet = dummyData?.pkg_milestone_wallet || zero;
  //     const pkg_saving_wallet = dummyData?.pkg_saving_wallet || zero;

  //     // ✅ Default struct values
  //     let transferParams = {
  //       user_wallet: zero,
  //       user_amount: ethers.utils.parseUnits("0", 18),
  //       owner_wallet: zero,
  //       owner_amount: ethers.utils.parseUnits("0", 18),
  //       saving_wallet: pkg_saving_wallet,
  //       saving_amount: ethers.utils.parseUnits("0", 18),
  //       submilestone_wallet: pkg_milestone_wallet,
  //       submilestone_amount: ethers.utils.parseUnits("0", 18),
  //       nft_purchase_wallet: zero,
  //       nft_purchase_amount: ethers.utils.parseUnits("0", 18),
  //       nft_milestone_wallet: zero,
  //       nft_milestone_amount: ethers.utils.parseUnits("0", 18),
  //       burning_wallet: zero,
  //       burning_amount: ethers.utils.parseUnits("0", 18),
  //     };

  //     if (isFirstNFT) {
  //       transferParams.nft_purchase_wallet =
  //         dummyData?.nft_purchase_wallet_address || zero;
  //       transferParams.nft_purchase_amount = ethers.utils.parseUnits(
  //         usdAmount.toString(),
  //         18
  //       );
  //     } else {
  //       const amount_gose_to_user = Number(dummyData?.prenciple_amount || 0);
  //       const amount_gose_to_nft_milestone_wallet = Number(
  //         dummyData?.milestone_wallet_amount || 0
  //       );
  //       const amount_gose_to_burning_wallet = Number(
  //         dummyData?.burning_wallet_amount || 0
  //       );

  //       const raw_payout =
  //         usdAmount -
  //         (amount_gose_to_user +
  //           amount_gose_to_nft_milestone_wallet +
  //           amount_gose_to_burning_wallet);

  //       const amount_gose_to_payout_wallet = Math.max(
  //         0,
  //         Number(raw_payout.toFixed(8))
  //       );

  //       // console.log("💰 Distribution Check:", {
  //       //   usdAmount,
  //       //   amount_gose_to_user,
  //       //   amount_gose_to_nft_milestone_wallet,
  //       //   amount_gose_to_burning_wallet,
  //       //   payout: amount_gose_to_payout_wallet,
  //       // });

  //       transferParams.user_wallet = dummyData?.to_wallet || zero;
  //       transferParams.user_amount = ethers.utils.parseUnits(
  //         amount_gose_to_user.toString(),
  //         18
  //       );

  //       transferParams.owner_wallet = dummyData?.payout_wallet_address || zero;
  //       transferParams.owner_amount = ethers.utils.parseUnits(
  //         amount_gose_to_payout_wallet.toString(),
  //         18
  //       );

  //       transferParams.nft_milestone_wallet =
  //         dummyData?.milestone_wallet_address || zero;
  //       transferParams.nft_milestone_amount = ethers.utils.parseUnits(
  //         amount_gose_to_nft_milestone_wallet.toString(),
  //         18
  //       );

  //       transferParams.burning_wallet =
  //         dummyData?.burning_wallet_address || zero;
  //       transferParams.burning_amount = ethers.utils.parseUnits(
  //         amount_gose_to_burning_wallet.toString(),
  //         18
  //       );
  //     }

  //     const totalApprovalAmount = ethers.utils.parseUnits(
  //       usdAmount.toString(),
  //       18
  //     );

  //     // ✅ Correct ABI (named struct argument)
  //     const usdtAbi = [
  //       "function approve(address spender, uint256 value) public returns (bool)",
  //       "function allowance(address owner, address spender) view returns (uint256)",
  //     ];

  //     const contractAbi = [
  //       "function transferToken((address user_wallet,uint256 user_amount,address owner_wallet,uint256 owner_amount,address saving_wallet,uint256 saving_amount,address submilestone_wallet,uint256 submilestone_amount,address nft_purchase_wallet,uint256 nft_purchase_amount,address nft_milestone_wallet,uint256 nft_milestone_amount,address burning_wallet,uint256 burning_amount) p) external",
  //     ];

  //     const usdtContract = new ethers.Contract(
  //       usdtContractAddress,
  //       usdtAbi,
  //       signer
  //     );
  //     const contract = new ethers.Contract(
  //       contractAddress,
  //       contractAbi,
  //       signer
  //     );

  //     // console.log("🧾 Final transferParams:", transferParams);

  //     // ✅ Approve
  //     const unlimitedAllowence = ethers.constants.MaxUint256;

  //     const approveTx = await usdtContract.approve(
  //       contractAddress,
  //       unlimitedAllowence
  //     );
  //     // const approveTx = await usdtContract.approve(
  //     //   contractAddress,
  //     //   totalApprovalAmount
  //     // );

  //     await approveTx.wait();

  //     // ✅ Execute transfer
  //     const tx = await contract.transferToken(transferParams);
  //     const receipt = await tx.wait();

  //     // ✅ Update backend
  //     await PayinZp(
  //       tx.hash,
  //       receipt.status === 1 ? 2 : 3,
  //       last_id,
  //       nft_id,
  //       nft_amount
  //     );

  //     // ✅ Alerts
  //     if (receipt.status === 1) {
  //       await requestAccount()
  //       Swal.fire({
  //         title: "Success!",
  //         text: "🎉 NFT Bought Successfully",
  //         icon: "success",
  //         confirmButtonColor: "#75edf2",
  //       });
  //       client.refetchQueries("get_nft_by_user");
  //     } else {
  //       Swal.fire({
  //         title: "Error!",
  //         text: "Transaction failed!",
  //         icon: "error",
  //         confirmButtonColor: "#75edf2",
  //       });
  //     }
  //   } catch (error) {
  //     console.error("❌ Error:", error);
  //     if (error?.data?.message) toast(error.data.message);
  //     else if (error?.reason) toast(error.reason);
  //     else toast("Transaction failed.");
  //   } finally {
  //     setLoding(false);
  //   }
  // }

  async function sendTokenTransaction(nft_id, nft_amount) {
    // if (!walletAddress) return toast("Please connect your wallet.");
    const usdAmount = Number(nft_amount);
    if (usdAmount <= 0) {
      Swal.fire({
        title: "Error!",
        text: "Please select a valid nft.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      return;
    }
    try {
      setLoding(true);
      const res = await apiConnectorPost(endpoint?.trading, {
        nft_id,
        trad_type: "BUY",
      });
      if (res?.data?.success) {
        Swal.fire({
          title: "Success!",
          text: "🎉 NFT Bought Successfully",
          icon: "success",
          confirmButtonColor: "#75edf2",
        });
        handleFullRefresh();
      } else {
        Swal.fire({
          title: "Error!",
          text: res?.data?.message,
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
      }
    } catch (error) {
      console.error(" Error:", error);
      if (error?.data?.message) toast(error.data.message);
      else if (error?.reason) toast(error.reason);
      else toast("Transaction failed.");
    } finally {
      setLoding(false);
    }
  }

  const functionTOCopy = (value) => {
    copy(value);
    toast.success("Copied to clipboard!", { id: 1 });
  };

  async function PayinZp(tr_hash, status, id, nft_id, nft_amount) {
    setLoding(true);

    const reqbody = {
      req_amount: nft_amount,
      u_user_wallet_address: walletAddress,
      u_transaction_hash: tr_hash,
      u_trans_status: status,
      currentBNB: 0,
      currentZP: no_of_Tokne,
      gas_price: "1",
      pkg_id: nft_id,
      last_id: id,
    };
    try {
      await apiConnectorPost(
        endpoint?.activation_request_nft,
        {
          payload: enCryptData(reqbody),
        },
        // base64String
      );
      // toast(res?.data?.message);
      fk.handleReset();
    } catch (e) {
      console.log(e);
    }
    setLoding(false);
  }

  async function PayinZpDummy(nft_id, nft_amount) {
    const reqbody = {
      req_amount: nft_amount,
      u_user_wallet_address: walletAddress,
      u_transaction_hash: "xxxxxxxxxx",
      u_trans_status: 1,
      currentBNB: 0,
      currentZP: no_of_Tokne,
      gas_price: "1",
      pkg_id: nft_id,
      deposit_type: "NFT",
    };
    try {
      const res = await apiConnectorPost(
        endpoint?.dummy_activation_request_nft,
        {
          payload: enCryptData(reqbody),
        },
        // base64String
      );
      return res?.data || {};
    } catch (e) {
      console.log(e);
      console.log(e);
    }
  }

  const { data: profile, refetch } = useQuery(
    ["get_profile_user"],
    () => apiConnectorGet(endpoint?.member_profile_detail),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      retry: true,
    },
  );
  const user_profile = profile?.data?.result?.[0] || {};

  const getNFTData = async (search) => {
    try {
      const res = await apiConnectorPost(endpoint?.get_nft, {
        search: search,
        page: page,
        count: "12",
        isreserve: "no",
      });
      set_nft_data(res?.data || []);
    } catch (e) {
      alert(e.message);
    }
  };
  useEffect(() => {
    getNFTData();
  }, [page]);

  const { data: count_dashborad, refetch: incomerefetch } = useQuery(
    ["get_count_dashborad"],
    () => apiConnectorGet(endpoint?.get_member_dashboard_api),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      retry: false,
    },
  );
  const user_count_dashborad = count_dashborad?.data?.result?.[0] || [];

  const handleFullRefresh = async () => {
    setLoding(true);

    try {
      await Promise.all([
        refetch(), // user profile
        incomerefetch(), // income
        getNFTData(),
        client.refetchQueries(["get_nft_by_user"]), // NFTs
      ]);
      toast.success("Dashboard refreshed!");
    } catch (error) {
      console.error("Refresh failed:", error);
      toast.error("Failed to refresh dashboard.");
    } finally {
      setLoding(false);
    }
  };

  // console.log(user_count_dashborad?.NFT_DELAY_COM_ROI);

  // useEffect(() => {
  //   const now = new Date();
  //   const startDate = new Date(
  //     now.getFullYear(),
  //     now.getMonth(),
  //     now.getDate(),
  //     0,
  //     0,
  //     0,
  //     0
  //   );
  //   const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
  //   const interval = setInterval(() => {
  //     const updated = getRemainingTime(endDate);
  //     setTimeLeft(updated);
  //     if (updated.totalSec <= 0) clearInterval(interval);
  //   }, 1000);
  //   return () => clearInterval(interval);
  // }, []);

  useEffect(() => {
    const setupTimer = () => {
      const now = new Date();

      // Start of today at 3:00 PM
      let startDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        15, // 15 = 3:00 PM
        0,
        0,
        0,
      );

      // End time = next day's 3:00 PM
      let endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      // Agar abhi 3PM se pehle hai → previous day ka 3PM se cycle start kare
      if (now < startDate) {
        startDate.setDate(startDate.getDate() - 1);
        endDate.setDate(endDate.getDate() - 1);
      }

      return endDate;
    };

    let endDate = setupTimer();

    const interval = setInterval(() => {
      const updated = getRemainingTime(endDate);
      setTimeLeft(updated);

      // Jab countdown 0 ho jaye to next 3PM cycle start ho
      if (updated.totalSec <= 0) {
        endDate = setupTimer(); // reset next day ke liye
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (
      !isBuyingRef.current &&
      user_nft?.result?.currPage &&
      user_nft?.result?.totalPage
    ) {
      const { currPage, totalPage } = user_nft.result;
      startAutoPagination(currPage, totalPage);
    }

    return () => clearInterval(pageIntervalRef.current);
  }, [user_nft?.result?.currPage, user_nft?.result?.totalPage]);

  const navigate = useNavigate();

  async function payoutFun() {
    if (!payoutAmount || Number(payoutAmount) <= 0) {
      Swal.fire({
        title: "Error!",
        text: "Please enter a valid amount.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      return;
    }

    try {
      setLoding(true);
      const res = await apiConnectorPost(endpoint?.member_payout_nft_wallet, {
        req_amount: payoutAmount,
      });

      if (res?.data?.success) {
        Swal.fire({
          title: "Success!",
          text: "🎉 Payout Successful!",
          icon: "success",
          confirmButtonColor: "#75edf2",
        });
        setIsPayoutModalOpen(false);
        setPayoutAmount("");
        handleFullRefresh();
      } else {
        Swal.fire({
          title: "Error!",
          text: res?.data?.message,
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error?.data?.message || "Transaction failed.");
    } finally {
      setLoding(false);
    }
  }

  return (
    <div
      className="text-white min-h-screen"
      style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
    >
      <Loader isLoading={loding} />

      {/* Top glow bar */}
      <div
        className="h-1 w-full"
        style={{ background: "linear-gradient(90deg, transparent, #D4AF37, #FFD700, #D4AF37, transparent)" }}
      />

      <div className="relative z-10 px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1
              className="text-3xl sm:text-4xl font-extrabold tracking-wide"
              style={{ background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
            >
              META NFT-WORLD
            </h1>
            <p className="text-xs text-yellow-700 tracking-widest uppercase mt-1">Dashboard</p>
          </div>
          <button
            onClick={handleFullRefresh}
            className="flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg"
            style={{ background: "linear-gradient(135deg, #B8860B, #FFD700, #B8860B)", color: "#0a0800" }}
          >
            <Refresh className={`${loding ? "animate-spin" : ""}`} style={{ fontSize: 18 }} />
            Refresh
          </button>
        </div>

        {/* Main Cards Row */}
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Left Card: User Details ── */}
          <div className="w-full lg:w-1/2">
            <div
              className="relative rounded-2xl p-6 shadow-2xl overflow-hidden transition-transform duration-300 hover:scale-[1.01]"
              style={{
                background: "linear-gradient(145deg, #1a1200, #0f0a00)",
                border: "1px solid rgba(212,175,55,0.35)",
                boxShadow: "0 0 30px rgba(212,175,55,0.08), inset 0 1px 0 rgba(255,215,0,0.1)",
              }}
            >
              {/* Decorative corner glow */}
              <div
                className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10 pointer-events-none"
                style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
              />

              {/* Card header */}
              <div className="flex justify-between items-center mb-5">
                <h3
                  className="text-xl font-extrabold tracking-wide"
                  style={{ color: "#FFD700" }}
                >
                  User Details
                </h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate("/topup_data")}
                    className="px-4 py-1.5 rounded-full text-xs font-bold transition-all hover:scale-105"
                    style={{
                      background: "linear-gradient(135deg, #B8860B, #FFD700)",
                      color: "#0a0800",
                      boxShadow: "0 2px 10px rgba(255,215,0,0.3)",
                    }}
                  >
                    Upgrade
                  </button>
                  <button
                    onClick={() =>
                      functionTOCopy(
                        frontend + "/register?referral_id=" + user_profile?.lgn_cust_id,
                      )
                    }
                    className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold transition-all hover:scale-105"
                    style={{
                      border: "1px solid #D4AF37",
                      color: "#FFD700",
                      background: "rgba(212,175,55,0.08)",
                    }}
                  >
                    Refer <CopyAll style={{ fontSize: 14 }} />
                  </button>
                </div>
              </div>

              {/* User ID + Timer */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.3)" }}
                >
                  <span className="text-yellow-600 text-xs uppercase tracking-widest">ID</span>
                  <span className="font-bold text-base" style={{ color: "#FFD700" }}>
                    {user_profile?.lgn_cust_id || "N/A"}
                  </span>
                </div>
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-full animate-pulse"
                  style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.4)" }}
                >
                  <span>🕔</span>
                  <span className="font-mono font-bold text-base" style={{ color: "#FFD700" }}>
                    {timeLeft.hrs}:{timeLeft.mins}:{timeLeft.secs}
                  </span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 mb-5">
                <InfoItem label="Current Package" value={user_profile?.m03_pkg_name || "N/A"} />
                <InfoItem label="Total Leverage" value={Number(user_profile?.total_leverage)?.toFixed(2) || "N/A"} />
                <InfoItem label="Used Leverage" value={user_profile?.used_leverage || "0"} />
                <InfoItem
                  label="Leverage Remaining"
                  value={
                    Number(Number(user_profile?.total_leverage || 0) - Number(user_profile?.used_leverage || 0)) || "0"
                  }
                />
                <InfoItem label="My Direct" value={user_profile?.tr03_dir_mem || "N/A"} />
                <InfoItem label="My Team" value={user_profile?.tr03_team_mem || "N/A"} />
              </div>

              {/* NFT Wallet row */}
              <div
                className="flex flex-wrap items-center gap-3 p-4 rounded-xl"
                style={{ background: "rgba(212,175,55,0.07)", border: "1px solid rgba(212,175,55,0.2)" }}
              >
                <div className="flex-1 min-w-0">
                  <InfoItem label="NFT Wallet" value={user_profile?.tr03_nft_wallet || "N/A"} />
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/nft_fund")}
                  className="px-4 py-1.5 rounded-full text-xs font-bold transition-all hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #B8860B, #FFD700)",
                    color: "#0a0800",
                    boxShadow: "0 2px 8px rgba(255,215,0,0.25)",
                  }}
                >
                  Deposit
                </button>
                <Button
                  variant="contained"
                  disabled
                  className="!rounded-full !text-xs !font-bold"
                  style={{ background: "rgba(212,175,55,0.15)", color: "rgba(255,215,0,0.35)" }}
                >
                  Payout
                </Button>
              </div>

              {loginwalletAddress && (
                <p className="break-all text-[10px] mt-3" style={{ color: "rgba(212,175,55,0.4)" }}>
                  {loginwalletAddress}
                </p>
              )}
            </div>
          </div>

          {/* ── Right Card: Wallet / Income ── */}
          <div className="w-full lg:w-1/2">
            <div
              className="relative rounded-2xl p-6 shadow-2xl overflow-hidden transition-transform duration-300 hover:scale-[1.01]"
              style={{
                background: "linear-gradient(145deg, #1a1200, #0f0a00)",
                border: "1px solid rgba(212,175,55,0.35)",
                boxShadow: "0 0 30px rgba(212,175,55,0.08), inset 0 1px 0 rgba(255,215,0,0.1)",
              }}
            >
              <div
                className="absolute bottom-0 left-0 w-40 h-40 rounded-tr-full opacity-10 pointer-events-none"
                style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
              />

              <h3
                className="text-xl font-extrabold tracking-wide mb-5"
                style={{ color: "#FFD700" }}
              >
                Wallet Details
              </h3>

              {/* Total Income Banner */}
              <div
                className="rounded-xl p-4 mb-6 text-center"
                style={{
                  background: "linear-gradient(135deg, rgba(212,175,55,0.15), rgba(184,134,11,0.1))",
                  border: "1px solid rgba(212,175,55,0.4)",
                }}
              >
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,215,0,0.6)" }}>
                  Total Income
                </p>
                <p className="text-4xl font-black" style={{ color: "#FFD700", textShadow: "0 0 20px rgba(255,215,0,0.4)" }}>
                  {Number(user_count_dashborad?.total_income || 0).toFixed(4)}
                  <span className="text-sm ml-2" style={{ color: "rgba(255,215,0,0.6)" }}>USDT</span>
                </p>
              </div>

              {/* Income Grid */}
              <div className="grid grid-cols-2 gap-4">
                <IncomeItem label="Today Income" value={user_count_dashborad?.today_income || 0} />
                <IncomeItem label="SUB Direct Income" value={user_count_dashborad?.DIRECT || 0} />
                <IncomeItem label="SUB Level Income" value={user_count_dashborad?.LEVEL || 0} />
                <IncomeItem label="Milestone Income" value={user_count_dashborad?.MILESTONE || 0} />
                <IncomeItem label="NFT Trading Income" value={user_count_dashborad?.NFT_TRAD || 0} />
                <IncomeItem label="NFT Level Income" value={user_count_dashborad?.NFT_LEVEL || 0} />
                <IncomeItem label="Delay Compensation" value={user_count_dashborad?.NFT_DELAY_COM_ROI || 0} />
              </div>
            </div>
          </div>
        </div>

        {/* ── NFT Marketplace ── */}
        {user_nft?.result?.data?.length > 0 && (
          <div className="mt-12">
            {/* Section header */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="h-px flex-1 opacity-40"
                style={{ background: "linear-gradient(90deg, transparent, #D4AF37)" }}
              />
              <h2
                className="text-2xl sm:text-3xl font-extrabold tracking-wide px-2"
                style={{
                  background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                NFT Market Place
              </h2>
              <div
                className="h-px flex-1 opacity-40"
                style={{ background: "linear-gradient(90deg, #D4AF37, transparent)" }}
              />
            </div>

            {/* Search bar */}
            {user_nft?.result?.isShow && (
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <input
                  type="text"
                  name="search"
                  id="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search NFT ID…"
                  className="flex-1 rounded-full py-2.5 px-5 text-sm focus:outline-none"
                  style={{
                    background: "rgba(212,175,55,0.08)",
                    border: "1px solid rgba(212,175,55,0.35)",
                    color: "#FFD700",
                  }}
                />
                <button
                  onClick={() => { setPage(1); getNFTData(search); }}
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105"
                  style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
                >
                  Search
                </button>
                <button
                  onClick={() => { setSearch(""); setPage(1); getNFTData(""); }}
                  className="px-6 py-2.5 rounded-full text-sm font-bold transition-all hover:scale-105"
                  style={{ border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
                >
                  Clear
                </button>
              </div>
            )}

            {/* NFT Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {user_nft?.result?.data?.map((nft) => (
                <div
                  key={nft.m02_id}
                  className="group relative rounded-2xl overflow-hidden shadow-xl transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl"
                  style={{
                    background: "linear-gradient(145deg, #1a1200, #0f0a00)",
                    border: "1px solid rgba(212,175,55,0.3)",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
                  }}
                >
                  {/* Image */}
                  <div className="relative overflow-hidden">
                    <img
                      src={domain + nft.m01_image}
                      alt={nft.m01_name}
                      className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {/* Gold shimmer overlay on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none"
                      style={{ background: "linear-gradient(135deg, #FFD700, transparent)" }}
                    />
                    {/* NFT ID badge */}
                    {user_nft?.result?.isShow && (
                      <div
                        className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: "rgba(0,0,0,0.7)", border: "1px solid #D4AF37", color: "#FFD700" }}
                      >
                        #{nft.m02_dist_id}
                      </div>
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-4">
                    <div
                      className="h-px w-full mb-4 opacity-30"
                      style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
                    />
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest mb-1" style={{ color: "rgba(212,175,55,0.6)" }}>
                          Price
                        </p>
                        <p className="text-xl font-extrabold" style={{ color: "#FFD700", textShadow: "0 0 10px rgba(255,215,0,0.3)" }}>
                          {Number(nft.m02_curr_price).toFixed(4)}
                          <span className="text-xs ml-1" style={{ color: "rgba(255,215,0,0.55)" }}>USDT</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleClick(nft?.m02_id, nft?.m02_curr_price, e)}
                        className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 active:scale-95"
                        style={{
                          background: "linear-gradient(135deg, #B8860B, #FFD700, #B8860B)",
                          color: "#0a0800",
                          boxShadow: "0 3px 12px rgba(255,215,0,0.35)",
                        }}
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Payout Modal ── */}
      {isPayoutModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}>
          <div
            className="relative w-[90%] max-w-md rounded-2xl p-6 shadow-2xl"
            style={{
              background: "linear-gradient(145deg, #1a1200, #0f0a00)",
              border: "1px solid rgba(212,175,55,0.45)",
              boxShadow: "0 0 40px rgba(212,175,55,0.15)",
            }}
          >
            {/* Glow top */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 rounded-full"
              style={{ background: "linear-gradient(90deg, transparent, #FFD700, transparent)" }}
            />

            <h2 className="text-xl font-extrabold text-center mb-5" style={{ color: "#FFD700" }}>
              Enter Payout Amount
            </h2>

            <div
              className="flex justify-between items-center p-4 rounded-xl mb-5"
              style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.25)" }}
            >
              <div>
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(212,175,55,0.6)" }}>
                  NFT Wallet Balance
                </p>
                <p className="text-lg font-bold" style={{ color: "#FFD700" }}>
                  {user_profile?.tr03_nft_wallet} <span className="text-xs">USDT</span>
                </p>
              </div>
              <button
                onClick={() => setPayoutAmount(Number(user_profile?.tr03_nft_wallet || 0))}
                className="px-4 py-1.5 rounded-full text-xs font-bold"
                style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
              >
                All
              </button>
            </div>

            <input
              type="number"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              className="w-full p-3 rounded-xl text-sm focus:outline-none mb-5"
              placeholder="Enter amount (USDT)"
              style={{
                background: "rgba(212,175,55,0.07)",
                border: "1px solid rgba(212,175,55,0.4)",
                color: "#FFD700",
              }}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsPayoutModalOpen(false)}
                className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105"
                style={{ border: "1px solid rgba(212,175,55,0.35)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
              >
                Cancel
              </button>
              <button
                onClick={payoutFun}
                className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800", boxShadow: "0 3px 12px rgba(255,215,0,0.3)" }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div className="flex flex-col break-words">
    <span className="text-[11px] uppercase tracking-widest mb-0.5" style={{ color: "rgba(212,175,55,0.55)" }}>
      {label}
    </span>
    <span className="text-[15px] font-semibold break-words whitespace-normal" style={{ color: "#FFF0A0" }}>
      {value}
    </span>
  </div>
);

const IncomeItem = ({ label, value }) => (
  <div
    className="flex items-start gap-3 p-3 rounded-xl"
    style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.15)" }}
  >
    <FaChartLine className="mt-0.5 shrink-0" style={{ color: "#D4AF37", fontSize: 14 }} />
    <div>
      <p className="text-[11px] uppercase tracking-widest mb-0.5" style={{ color: "rgba(212,175,55,0.55)" }}>
        {label}
      </p>
      <p className="text-[15px] font-bold" style={{ color: "#FFD700" }}>
        {Number(value).toFixed(4)}{" "}
        <span className="text-[10px]" style={{ color: "rgba(255,215,0,0.5)" }}>USDT</span>
      </p>
    </div>
  </div>
);

export default Dashboard;
