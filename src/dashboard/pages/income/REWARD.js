import React, { useState } from "react";
import { useQuery, useQueryClient } from "react-query";
import { apiConnectorPost } from "../../../utils/APIConnector";
import { endpoint } from "../../../utils/APIRoutes";
import CustomTable from "../../../Shared/CustomTable";
import CustomToPagination from "../../../Shared/Pagination";
import { useFormik } from "formik";
import moment from "moment";
import { TextField } from "@mui/material";

const REWARD = () => {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const initialValues = {
    income_type: "",
    search: "",
    page: "",
    start_date: "",
    end_date: "",
  };

  const fk = useFormik({
    initialValues: initialValues,
    enableReinitialize: true,
  });
  const { data, isLoading } = useQuery(
    [
      "get_direct",
      fk.values.search,
      fk.values.start_date,
      fk.values.end_date,
      page,
    ],
    () =>
      apiConnectorPost(endpoint?.roi_income_api, {
        income_type: "DIRECT",
        search: fk.values.search,
        start_date: fk.values.start_date,
        end_date: fk.values.end_date,
        page: page,
        wallet_type: "INCOME",
        count: 10,
      }),
    {
      keepPreviousData: true,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      onError: (err) => console.error("Error fetching ROI data:", err),
    }
  );

  const allData = data?.data?.result || [];

  const tablehead = [
    <span>S.No.</span>,
    <span>Date</span>,
    <span>User Id</span>,
    <span>User Name</span>,
    <span>Amount ($)</span>,
    <span>Description</span>,
  ];
  const tablerow = allData?.data?.map((row, index) => {
    return [
      <span> {(page - 1) * 10 + index + 1}</span>,
      <span>{moment(row.tr07_created_at)?.format("DD-MM-YYYY")}</span>,
      <span>{row?.from_cust_id || "--"}</span>,
            <span>{row.from_name}</span>,
      <span> {Number(row.tr07_amount || 0)?.toFixed(4) || "$0.00"}</span>,
      <span>{row.tr07_description || "--"}</span>,
    ];
  });
  return (
    <div
      className="min-h-screen p-4 sm:p-6"
      style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
    >
      <div
        className="h-0.5 w-full mb-6 rounded-full"
        style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
      />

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
          style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
        />
        <h2
          className="text-xl font-extrabold tracking-wide mb-5"
          style={{
            background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Direct Income
        </h2>

        <div className="flex flex-col sm:flex-wrap md:flex-row items-center gap-3 w-full text-sm">
          <input
            type="text"
            name="search"
            id="search"
            value={fk.values.search}
            onChange={fk.handleChange}
            placeholder="Search By User ID"
            className="rounded-full py-2 px-4 text-sm w-full sm:w-auto outline-none"
            style={{
              background: "rgba(212,175,55,0.07)",
              border: "1px solid rgba(212,175,55,0.35)",
              color: "#FFD700",
            }}
          />
          <button
            onClick={() => { setPage(1); client.invalidateQueries(["get_direct"]); }}
            type="submit"
            className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 w-full sm:w-auto"
            style={{ background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }}
          >
            Search
          </button>
          <button
            onClick={() => { fk.handleReset(); setPage(1); }}
            className="px-5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 w-full sm:w-auto"
            style={{ border: "1px solid rgba(212,175,55,0.4)", color: "#D4AF37", background: "rgba(212,175,55,0.07)" }}
          >
            Clear
          </button>
        </div>
      </div>

      <div
        className="rounded-2xl p-4 sm:p-5"
        style={{
          background: "linear-gradient(145deg, #1a1200, #0f0a00)",
          border: "1px solid rgba(212,175,55,0.3)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        }}
      >
        <CustomTable tablehead={tablehead} tablerow={tablerow} isLoading={isLoading} />
        <div className="mt-4">
          <CustomToPagination page={page} setPage={setPage} data={allData} />
        </div>
      </div>
    </div>
  );
};

export default REWARD;