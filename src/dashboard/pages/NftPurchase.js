import React, { useState } from "react";
import { useQuery, useQueryClient } from "react-query";
import { apiConnectorPost } from "../../utils/APIConnector";
import { endpoint } from "../../utils/APIRoutes";
import CustomTable from "../../Shared/CustomTable";
import CustomToPagination from "../../Shared/Pagination";
import { useFormik } from "formik";
import moment from "moment";
import { TextField } from "@mui/material";
import { Refresh } from "@mui/icons-material";

const NFTPurchase = () => {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const fk = useFormik({
    initialValues: {
      search: "",
      start_date: "",
      end_date: "",
      trade_type: "ALL", // default
    },
    enableReinitialize: true,
  });

  const { data, isLoading, refetch } = useQuery(
    [
      "get_nft_details",
      fk.values.search,
      fk.values.start_date,
      fk.values.end_date,
      fk.values.trade_type,
      page,
    ],
    () =>
      apiConnectorPost(endpoint?.get_nft_details, {
        search: fk.values.search,
        start_date: fk.values.start_date,
        end_date: fk.values.end_date,
        trade_type: fk.values.trade_type,
        page: page,
        count: "10",
      }),
    {
      keepPreviousData: true,
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
      onError: (err) => console.error("Error fetching NFT data:", err),
    }
  );

  const allData = data?.data?.result || [];

  const tablehead = [
    <span>S.No.</span>,
    <span>Date/Time</span>,
    <span>NFT ID</span>,
    // <span>Transaction ID</span>,
    // <span>Hash</span>,
    // <span>Sold  Hash</span>,
    // <span>Sold Transaction ID</span>,
    <span>Amount ($)</span>,
    <span> Status</span>,
  ];

  const tablerow = allData?.data?.map((row, index) => {
    return [
      <span>{(page - 1) * 10 + index + 1}</span>,
      <span>{moment?.(row.tr10_updated_at).format("DD-MM-YYYY HH:mm:ss")}</span>,
      <span>{row.m02_dist_id}</span>,
      // <span>{row.tr10_trans_id}</span>,
      // <span
      //   onClick={() =>
      //     (document.location.href = `https://opbnbscan.com/tx/${row.tr08_trans_hash}`)
      //   }
      //   className="!text-blue-500 cursor-pointer"
      // >
      //   View in opBNB
      // </span>,
      // <span  className="!text-green-500 cursor-pointer" >
      //   {row.sold_hash ? 
      //   <span onClick={() =>
      //     (document.location.href = `https://opbnbscan.com/tx/${row.sold_hash}`)
      //   }> View in opBNB     </span> : "--"
      //   }
      // </span>,
      // <span>{row.sold_transaction_id || "---"}</span>,
      <span>{parseFloat(row.tr10_buy_price).toFixed(2)}</span>,
      <span
        className={`${!row.tr10_sell_req
          ? "text-rose-500" // HOLD = red
          : row.tr10_sell_req === "Pending"
            ? "text-green-400" // SELL = green
            : "text-yellow-400" // SOLD = yellow
          }`}
      // className={`${row.tr10_sell_req === "Pending" ? "text-green-400" : "text-rose-500"  }`}
      >
        {!row.tr10_sell_req
          ? "HOLD"
          : row.tr10_sell_req === "Pending"
            ? "SELL"
            : "SOLD"}
      </span>,
    ];
  });
  return (
    <div
      className="min-h-screen p-4 sm:p-6"
      style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
    >
      {/* Top gold bar */}
      <div
        className="h-0.5 w-full mb-6 rounded-full"
        style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
      />

      {/* Header card */}
      <div
        className="relative rounded-2xl p-5 mb-6 overflow-hidden"
        style={{
          background: "linear-gradient(145deg, #1a1200, #0f0a00)",
          border: "1px solid rgba(212,175,55,0.35)",
          boxShadow: "0 0 30px rgba(212,175,55,0.07), inset 0 1px 0 rgba(255,215,0,0.08)",
        }}
      >
        <div
          className="absolute top-0 right-0 w-28 h-28 rounded-bl-full opacity-10 pointer-events-none"
          style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
        />
        <div className="flex items-center gap-3">
          <h2
            className="text-xl font-extrabold tracking-wide"
            style={{
              background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            NFT History
          </h2>
          <button
            onClick={refetch}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #B8860B, #FFD700)",
              color: "#0a0800",
              boxShadow: "0 2px 8px rgba(255,215,0,0.25)",
            }}
          >
            <Refresh style={{ fontSize: 14 }} />
            Refresh
          </button>
        </div>
      </div>

      {/* Table card */}
      <div
        className="rounded-2xl p-4 sm:p-5"
        style={{
          background: "linear-gradient(145deg, #1a1200, #0f0a00)",
          border: "1px solid rgba(212,175,55,0.3)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        }}
      >
        <CustomTable
          tablehead={tablehead}
          tablerow={tablerow}
          isLoading={isLoading}
        />
        <div className="mt-4">
          <CustomToPagination page={page} setPage={setPage} data={allData} />
        </div>
      </div>
    </div>
  );
};

export default NFTPurchase;
