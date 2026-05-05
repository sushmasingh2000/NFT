import React, { useState } from "react";
import { useQuery, useQueryClient } from "react-query";
import { apiConnectorPost } from "../../utils/APIConnector";
import { endpoint } from "../../utils/APIRoutes";
import CustomTable from "../../Shared/CustomTable";
import CustomToPagination from "../../Shared/Pagination";
import { useFormik } from "formik";
import moment from "moment";
import { TextField } from "@mui/material";

const Activation = () => {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const initialValues = {
    search: "",
    count: 10,
    start_date: "",
    end_date: "",
  };

  const fk = useFormik({
    initialValues: initialValues,
    enableReinitialize: true,
  });
  const { data, isLoading } = useQuery(
    [
      "get_actiavtion",
      fk.values.search,
      fk.values.start_date,
      fk.values.end_date,
      page,
    ],
    () =>
      apiConnectorPost(endpoint?.roi_income_api, {
        income_type: "IN",
        search: fk.values.search,
        start_date: fk.values.start_date,
        end_date: fk.values.end_date,
        pageNumber: page,
        count: "10",
        wallet_type: "FUND",
      }),
    {
      keepPreviousData: true,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      onError: (err) => console.error("Error fetching direct data:", err),
    },
  );

  const allData = data?.data?.result || [];

  const tablehead = [
    <span>S.No.</span>,
    <span>Date</span>,
    <span>Transaction ID</span>,
    <span>Amount ($)</span>,
    <span>Hash</span>,
    <span>Description</span>,
  ];

  const tablerow = allData?.data?.map((row, index) => {
    return [
      <span>{(page - 1) * 10 + index + 1}</span>,
      <span>
        {moment.utc(row.tr07_created_at).format("DD-MM-YYYY HH:mm:ss")}
      </span>,
      <span>{row.tr07_trans_id}</span>,
      <span>{Number(row.tr07_amount).toFixed(4)}</span>,
      <span>
        {row.block_hash ? (
          <span
            className="text-green-500"
            onClick={() =>
              (document.location.href = `https://opbnbscan.com/tx/${row.block_hash}`)
            }
          >
            {" "}
            View in opBNB{" "}
          </span>
        ) : (
          "--"
        )}
      </span>,
      // <span>{row.tr07_wallet || 'N/A'}</span>,
      <span>{row.tr07_description || "N/A"}</span>,
    ];
  });

  return (
    <div
      className="min-h-screen p-4 sm:p-6"
      style={{
        background:
          "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)",
      }}
    >
      {/* top accent */}
      <div
        className="h-0.5 w-full mb-6 rounded-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, #D4AF37, transparent)",
        }}
      />

      {/* Header / filter card */}
      <div
        className="relative rounded-2xl p-5 mb-6 overflow-hidden"
        style={{
          background: "linear-gradient(145deg, #1a1200, #0f0a00)",
          border: "1px solid rgba(212,175,55,0.35)",
          boxShadow: "0 0 30px rgba(212,175,55,0.07)",
        }}
      >
        <div
          className="absolute top-0 right-0 w-28 h-28 rounded-bl-full opacity-10 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #FFD700, transparent)",
          }}
        />

        <h2
          className="text-xl font-extrabold tracking-wide mb-5"
          style={{
            background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Activation Report
        </h2>

        <div className="flex flex-col sm:flex-wrap md:flex-row items-center gap-3 w-full text-sm">
          {/* Start Date */}
          <TextField
            type="date"
            label="Start Date"
            name="start_date"
            id="start_date"
            value={fk.values.start_date}
            onChange={fk.handleChange}
            InputLabelProps={{
              shrink: true,
              style: { color: "rgba(212,175,55,0.7)" },
            }}
            inputProps={{ style: { color: "#FFD700" } }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "rgba(212,175,55,0.35)" },
                "&:hover fieldset": { borderColor: "#D4AF37" },
                "&.Mui-focused fieldset": { borderColor: "#FFD700" },
                background: "rgba(212,175,55,0.06)",
                borderRadius: "12px",
              },
            }}
            className="w-full sm:w-auto"
          />

          {/* End Date */}
          <TextField
            type="date"
            label="End Date"
            name="end_date"
            id="end_date"
            value={fk.values.end_date}
            onChange={fk.handleChange}
            InputLabelProps={{
              shrink: true,
              style: { color: "rgba(212,175,55,0.7)" },
            }}
            inputProps={{ style: { color: "#FFD700" } }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "rgba(212,175,55,0.35)" },
                "&:hover fieldset": { borderColor: "#D4AF37" },
                "&.Mui-focused fieldset": { borderColor: "#FFD700" },
                background: "rgba(212,175,55,0.06)",
                borderRadius: "12px",
              },
            }}
            className="w-full sm:w-auto"
          />

          {/* Search */}
          <input
            type="text"
            name="search"
            id="search"
            value={fk.values.search}
            onChange={fk.handleChange}
            placeholder="User ID"
            className="rounded-full py-2 px-4 text-sm w-full sm:w-auto outline-none"
            style={{
              background: "rgba(212,175,55,0.07)",
              border: "1px solid rgba(212,175,55,0.35)",
              color: "#FFD700",
            }}
          />

          <button
            onClick={() => {
              setPage(1);
              client.invalidateQueries(["get_actiavtion"]);
            }}
            type="submit"
            className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 w-full sm:w-auto"
            style={{
              background: "linear-gradient(135deg, #B8860B, #FFD700)",
              color: "#0a0800",
            }}
          >
            Search
          </button>
          <button
            onClick={() => {
              fk.handleReset();
              setPage(1);
            }}
            className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 w-full sm:w-auto"
            style={{
              border: "1px solid rgba(212,175,55,0.4)",
              color: "#D4AF37",
              background: "rgba(212,175,55,0.07)",
            }}
          >
            Clear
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

export default Activation;
