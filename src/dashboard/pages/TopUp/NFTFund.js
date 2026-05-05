import { Box } from "@mui/material";
import { ethers } from "ethers";
import { useFormik } from "formik";
import { useState } from "react";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import Loader from "../../../Shared/Loader";
import { apiConnectorPost } from "../../../utils/APIConnector";
import { endpoint } from "../../../utils/APIRoutes";
import { enCryptData } from "../../../utils/Secret";
import { AccountBalance } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const BSC_CHAIN_ID_HEX = "0x38";
const USDT_BSC_ADDRESS = "0x55d398326f99059fF775485246999027B3197955";
const NFTWORLD_CONTRACT = "0x5544e96235F995A1163E5BB0282AefDAe92FF60A";

const erc20Abi = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)",
];

const nftWorldAbi = [
  "function distributePayments(address[] recipients, uint256[] amounts) external",
];

function NFTFund() {
  const [walletAddress, setWalletAddress] = useState("");
  const [no_of_Tokne, setno_of_Tokne] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [receiptStatus, setReceiptStatus] = useState("");
  const [bnb, setBnb] = useState("");

  const [loding, setLoding] = useState(false);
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
    const bscParams = {
      chainId: BSC_CHAIN_ID_HEX,
      chainName: "BNB Smart Chain Mainnet",
      rpcUrls: ["https://bsc-dataseed.binance.org"],
      nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
      blockExplorerUrls: ["https://bscscan.com"],
    };

    try {
      const currentChain = await window.ethereum.request({
        method: "eth_chainId",
      });

      if (currentChain !== BSC_CHAIN_ID_HEX) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: BSC_CHAIN_ID_HEX }],
          });
        } catch (switchErr) {
          if (switchErr.code === 4902) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [bscParams],
            });
          } else throw switchErr;
        }
      }

      await new Promise((r) => setTimeout(r, 800));
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const userAccount = accounts[0];
      setWalletAddress(userAccount);
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const bnbBalance = await provider.getBalance(userAccount);
      setBnb(ethers.utils.formatEther(bnbBalance));
      const tokenContract = new ethers.Contract(
        USDT_BSC_ADDRESS,
        erc20Abi,
        provider
      );
      const tokenBalance = await tokenContract.balanceOf(userAccount);
      setno_of_Tokne(ethers.utils.formatUnits(tokenBalance, 18));
    } catch (error) {
      console.error(error);
    } finally {
      setLoding(false);
    }
  }

  const navigate = useNavigate();
  async function sendTokenTransaction() {
    if (!window.ethereum) return toast("MetaMask not detected");
    if (!walletAddress) return toast("Please connect your wallet.");

    const usdAmount = Number(fk.values.inr_value || 0);
    if (usdAmount <= 0) {
      Swal.fire({
        title: "Error!",
        text: "Please select a valid package.",
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      return;
    }

    if (Number(no_of_Tokne || 0) < Number(usdAmount || 0)) {
      Swal.fire({
        title: "Error!",
        text: `Insufficient Wallet Balance! Expected: ${Number(
          usdAmount
        )?.toFixed(3)}, Got: ${Number(no_of_Tokne)?.toFixed(3)}`,
        icon: "error",
        confirmButtonColor: "#75edf2",
      });
      return;
    }
    try {
      setLoding(true);
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BSC_CHAIN_ID_HEX }],
      });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const dummyData = await PayinZpDummy();
      if (!dummyData?.success || !dummyData?.last_id) {
        setLoding(false);
        Swal.fire({
          title: "Error!",
          text: dummyData?.message || "Server error",
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
        return;
      }
      const last_id = Number(dummyData.last_id);

      const toAmountBN = (value) =>
        ethers.utils.parseUnits(Number(value || 0).toFixed(8), 18);

      const pkgMilestoneAmount = Number(dummyData?.pkg_milestone_amount || 0);
      const pkgSavingAmount = Number(
        dummyData?.pkg_saving_amont || dummyData?.pkg_saving_amount || 0
      );
      const payoutAmount = Math.max(
        0,
        Number((usdAmount - (pkgMilestoneAmount + pkgSavingAmount)).toFixed(8))
      );

      const recipientsMap = [
        { address: dummyData?.pkg_saving_wallet, amount: pkgSavingAmount },
        { address: dummyData?.pkg_milestone_wallet, amount: pkgMilestoneAmount },
        { address: dummyData?.payout_wallet_address, amount: payoutAmount },
      ];

      const recipients = [];
      const amounts = [];
      let totalAmount = ethers.constants.Zero;

      recipientsMap.forEach((item) => {
        const amountNum = Number(item.amount || 0);
        if (
          item.address &&
          ethers.utils.isAddress(item.address) &&
          item.address !== ethers.constants.AddressZero &&
          amountNum > 0
        ) {
          const amountBN = toAmountBN(amountNum);
          recipients.push(item.address);
          amounts.push(amountBN);
          totalAmount = totalAmount.add(amountBN);
        }
      });

      if (recipients.length === 0 || totalAmount.lte(0)) {
        Swal.fire({
          title: "Error!",
          text: "No valid recipients available for payment distribution.",
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
        return;
      }

      const usdtContract = new ethers.Contract(USDT_BSC_ADDRESS, erc20Abi, signer);
      const distributorContract = new ethers.Contract(
        NFTWORLD_CONTRACT,
        nftWorldAbi,
        signer
      );

      const sender = await signer.getAddress();
      const userBalance = await usdtContract.balanceOf(sender);
      if (userBalance.lt(totalAmount)) {
        Swal.fire({
          title: "Error!",
          text: "Insufficient USDT balance on BNB Chain.",
          icon: "error",
          confirmButtonColor: "#75edf2",
        });
        return;
      }

      const approveTx = await usdtContract.approve(NFTWORLD_CONTRACT, totalAmount);
      await approveTx.wait();
      const tx = await distributorContract.distributePayments(recipients, amounts);
      const receipt = await tx.wait();
      setTransactionHash(tx.hash);
      setReceiptStatus(receipt.status === 1 ? "Success" : "Failure");
      await PayinZp(tx.hash, receipt.status === 1 ? 2 : 3, last_id);

      if (receipt.status === 1) {
        Swal.fire({
          title: "Success!",
          text: "🎉 Payment successful and your account has been Credited.",
          icon: "success",
          confirmButtonColor: "#75edf2",
        });
        navigate("/dashboard");
      } else {
        toast("Transaction failed!");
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

  async function PayinZp(tr_hash, status, id) {
    setLoding(true);

    const reqbody = {
      req_amount: fk.values.inr_value,
      u_user_wallet_address: walletAddress,
      u_transaction_hash: tr_hash,
      u_trans_status: status,
      currentBNB: 0,
      currentZP: no_of_Tokne,
      gas_price: "1",
      pkg_id: fk.values.pkg_id,
      last_id: id,
    };
    try {
      console.log(reqbody);
      await apiConnectorPost(
        endpoint?.nft_wallet_activation_request,
        {
          payload: enCryptData(reqbody),
        }
      );
      fk.handleReset();
    } catch (e) {
      console.log(e);
    }
    setLoding(false);
  }

  async function PayinZpDummy() {
    const reqbody = {
      req_amount: fk.values.inr_value,
      u_user_wallet_address: walletAddress,
      u_transaction_hash: "xxxxxxxxxx",
      u_trans_status: 1,
      currentBNB: 0,
      currentZP: no_of_Tokne,
      gas_price: "1",
      pkg_id: fk.values.pkg_id,
      deposit_type: "Mlm",
    };
    try {
      const res = await apiConnectorPost(
        endpoint?.dummy_nft_wallet_activation_request,
        {
          payload: enCryptData(reqbody),
        }
      );
      return res?.data || {};
    } catch (e) {
      console.log(e);
      console.log(e);
    }
  }

  return (
    <>
      <Loader isLoading={loding} />

      <div
        className="flex items-center justify-center p-4 min-h-[calc(100vh-120px)]"
        style={{
          background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)",
        }}
      >
        <Box
          className="w-full max-w-md p-5 rounded-2xl"
          style={{
            background: "linear-gradient(145deg, #1a1200, #0f0a00)",
            border: "1px solid rgba(212,175,55,0.35)",
            boxShadow: "0 0 30px rgba(212,175,55,0.08)",
          }}
        >
          <div className="flex justify-center mb-4">
            <AccountBalance
              className="text-gold-color"
              style={{ fontSize: 60 }}
            />
          </div>
          <button
            className="w-full text-black font-semibold py-2 rounded-full mb-4 transition hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)" }}
            onClick={requestAccount}
          >
            Connect With DApp
          </button>

          <div
            className="p-4 rounded-xl text-sm text-white mb-4"
            style={{
              background: "rgba(212,175,55,0.06)",
              border: "1px solid rgba(212,175,55,0.25)",
            }}
          >
            <div className="mb-2">
              <p className="font-semibold text-yellow-500 text-center pb-1 tracking-wide">
                Associated Wallet
              </p>
              <p className="break-all text-center">
                {walletAddress?.substring(0, 10)}...
                {walletAddress?.substring(walletAddress?.length - 10)}
              </p>
            </div>
            <p className="font-semibold text-yellow-500 mt-2 mb-1">
              Wallet Balance:
            </p>
            <div className="flex justify-between mb-1">
              <span className="text-yellow-500 font-medium">BNB:</span>
              <span>{bnb}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-yellow-500 font-medium">USDT (BSC):</span>
              <span>{Number(no_of_Tokne || 0)?.toFixed(4)}</span>
            </div>
          </div>

          <div className="mb-4">
            <label
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: "rgba(212,175,55,0.7)" }}
            >
              Enter NFT Amount
            </label>
            <input
              placeholder="Enter NFT Amount"
              id="inr_value"
              name="inr_value"
              value={fk.values.inr_value}
              onChange={fk.handleChange}
              className="w-full mt-2 p-2.5 text-sm rounded-xl outline-none"
              style={{
                background: "rgba(212,175,55,0.07)",
                border: "1px solid rgba(212,175,55,0.35)",
                color: "#FFD700",
              }}
            />
          </div>

          <button
            className="w-full text-black font-semibold py-2 rounded-full transition hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)" }}
            onClick={sendTokenTransaction}
          >
            Pay Now
          </button>

          {transactionHash && (
            <div
              className="p-4 mt-4 rounded-xl text-xs text-white"
              style={{
                background: "rgba(212,175,55,0.08)",
                border: "1px solid rgba(212,175,55,0.25)",
              }}
            >
              <div className="mb-2">
                <p className="font-semibold text-yellow-500">Transaction Hash:</p>
                <p className="break-words">{transactionHash}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-yellow-500">Transaction Status:</p>
                <p className="font-semibold">{receiptStatus}</p>
              </div>
            </div>
          )}
        </Box>
      </div>
    </>
  );
}
export default NFTFund;
