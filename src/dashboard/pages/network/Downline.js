import React, { useState } from "react";
import { useQuery, useQueryClient } from "react-query";
import { apiConnectorPost } from "../../../utils/APIConnector";
import { endpoint } from "../../../utils/APIRoutes";
import CustomTable from "../../../Shared/CustomTable";
import CustomToPagination from "../../../Shared/Pagination";
import { useFormik } from "formik";
import moment from "moment";

const Downline = () => {
  const [page, setPage] = useState(1);
  const initialValues = {
    level_id: "1",
    search: "",
    page: "",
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
      "data-downline",
      fk.values.search,
      fk.values.start_date,
      fk.values.end_date,
      fk.values.level_id,
      page,
    ],
    () =>
      apiConnectorPost(endpoint.get_downline_api, {
        search: fk.values.search,
        level_id: fk.values.level_id,
        start_date: fk.values.start_date,
        end_date: fk.values.end_date,
        page: page,
        count: 10,
      }),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: false,
      retryOnMount: false,
      refetchOnWindowFocus: false,
    }
  );

  const allData = data?.data?.result || [];
  // const checked = allData?.data?.filter((i) => i?.Level_id !== 0 && allData)

  const tablehead = [
    <span>S.No.</span>,
    <span>Cust ID</span>,
    <span>User Name</span>,
    <span>Package</span>,
    // <span>Total Income</span>,
    <span> Level</span>,
    <span>Registration Date</span>,
    <span>Topup Date</span>,
  ];

  const tablerow = allData?.data?.map((row, index) => {
    return [
      <span>{(page - 1) * 10 + index + 1}</span>,
      <span>{row.lgn_cust_id}</span>,
      <span>{row.lgn_name || "--"}</span>,
      <span>{Number(row.tr03_topup_wallet || 0).toFixed(2)}</span>,
      // <span>{Number(row.tr03_total_income || 0).toFixed(2)}</span>,
      <span>Level {row.level_id}</span>,
      <span>
        {row.tr03_reg_date
          ? moment(row.tr03_reg_date).format("DD-MM-YYYY")
          : "--"}
      </span>,
      <span>
        {row.tr03_topup_date
          ? moment(row.tr03_topup_date).format("DD-MM-YYYY")
          : "--"}
      </span>,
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
          Level View
        </h2>

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 20 }, (_, i) => (
            <button
              key={i + 1}
              type="button"
              onClick={() => fk.setFieldValue("level_id", i + 1)}
              className="py-1.5 px-3 rounded-lg text-xs font-bold transition-all hover:scale-105"
              style={
                Number(fk.values.level_id) === i + 1
                  ? { background: "linear-gradient(135deg, #B8860B, #FFD700)", color: "#0a0800" }
                  : { background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.25)", color: "#D4AF37" }
              }
            >
              Level {i + 1}
            </button>
          ))}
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

export default Downline;
