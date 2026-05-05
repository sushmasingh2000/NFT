import React from "react";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import { IconButton } from "@mui/material";

const CustomToPagination = ({ setPage, page, data }) => {
  const totalPages = data?.totalPage || 1;
  const currentPage = data?.currPage || 1;

  return (
    <div
      className="w-full px-4 py-2 flex flex-row items-center justify-between sm:justify-end gap-4 rounded-xl mt-4"
      style={{
        background: "rgba(212,175,55,0.06)",
        border: "1px solid rgba(212,175,55,0.25)",
      }}
    >
      {/* Page info */}
      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <span
          className="font-semibold"
          style={{ color: "rgba(212,175,55,0.6)" }}
        >
          Total Pages:{" "}
          <span style={{ color: "#FFD700" }}>{totalPages}</span>
        </span>
        <span
          className="font-semibold"
          style={{ color: "rgba(212,175,55,0.6)" }}
        >
          Current Page:{" "}
          <span style={{ color: "#FFD700" }}>{currentPage}</span>
        </span>
      </div>

      {/* Prev / Next buttons */}
      <div className="flex items-center gap-2">
        <IconButton
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          style={{
            background: page <= 1 ? "rgba(212,175,55,0.05)" : "linear-gradient(135deg,#B8860B,#FFD700)",
            color: page <= 1 ? "rgba(212,175,55,0.25)" : "#0a0800",
            borderRadius: "50%",
            width: 32,
            height: 32,
            transition: "all 0.2s",
            boxShadow: page <= 1 ? "none" : "0 2px 8px rgba(255,215,0,0.3)",
          }}
        >
          <ChevronLeftIcon style={{ fontSize: 18 }} />
        </IconButton>

        <IconButton
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
          style={{
            background: page >= totalPages ? "rgba(212,175,55,0.05)" : "linear-gradient(135deg,#B8860B,#FFD700)",
            color: page >= totalPages ? "rgba(212,175,55,0.25)" : "#0a0800",
            borderRadius: "50%",
            width: 32,
            height: 32,
            transition: "all 0.2s",
            boxShadow: page >= totalPages ? "none" : "0 2px 8px rgba(255,215,0,0.3)",
          }}
        >
          <ChevronRightIcon style={{ fontSize: 18 }} />
        </IconButton>
      </div>
    </div>
  );
};

export default CustomToPagination;
