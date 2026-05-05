import React from "react";
import { Skeleton } from "@mui/material";

const CustomTable = ({
  tablehead = [],
  tablerow = [],
  className,
  isLoading,
}) => {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid rgba(212,175,55,0.3)" }}
    >
      {/* Scrollable wrapper */}
      <div className="w-full overflow-x-auto">
        <table className="min-w-full table-auto text-sm">
          <thead>
            <tr style={{ background: "linear-gradient(90deg, #1a1200, #261a00, #1a1200)" }}>
              {Array.isArray(tablehead) &&
                tablehead.map((column, index) => (
                  <th
                    key={index}
                    scope="col"
                    className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest whitespace-nowrap"
                    style={{
                      color: "#D4AF37",
                      borderBottom: "1px solid rgba(212,175,55,0.35)",
                      borderRight: index < tablehead.length - 1 ? "1px solid rgba(212,175,55,0.12)" : "none",
                    }}
                  >
                    {column}
                  </th>
                ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, rowIndex) => (
                <tr
                  key={rowIndex}
                  style={{
                    background: rowIndex % 2 === 0 ? "rgba(212,175,55,0.03)" : "transparent",
                    borderBottom: "1px solid rgba(212,175,55,0.1)",
                  }}
                >
                  {Array.isArray(tablehead) &&
                    tablehead.map((_, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="px-4 py-3 whitespace-nowrap"
                      >
                        <Skeleton
                          animation="wave"
                          height={18}
                          sx={{ bgcolor: "rgba(212,175,55,0.1)", borderRadius: 1 }}
                        />
                      </td>
                    ))}
                </tr>
              ))
            ) : tablerow.length === 0 ? (
              <tr>
                <td
                  colSpan={tablehead?.length || 1}
                  className="text-center px-4 py-10 text-sm font-medium"
                  style={{ color: "rgba(212,175,55,0.5)" }}
                >
                  No data found
                </td>
              </tr>
            ) : (
              tablerow.map((row, rowIndex) => {
                const isMemberRow = row.some(
                  (cell) => cell?.props?.className?.includes("text-red-400")
                );

                return (
                  <tr
                    key={rowIndex}
                    style={{
                      background: rowIndex % 2 === 0 ? "rgba(212,175,55,0.03)" : "transparent",
                      borderBottom: "1px solid rgba(212,175,55,0.1)",
                      color: isMemberRow ? "#f87171" : "#FFF0A0",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.09)")}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        rowIndex % 2 === 0 ? "rgba(212,175,55,0.03)" : "transparent")
                    }
                  >
                    {Array.isArray(row) &&
                      row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="px-4 py-3 whitespace-nowrap text-sm"
                          style={{
                            borderRight: cellIndex < row.length - 1 ? "1px solid rgba(212,175,55,0.08)" : "none",
                          }}
                        >
                          {React.cloneElement(cell, {
                            className: cell.props.className?.replace("block", "inline-block"),
                          })}
                        </td>
                      ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomTable;
