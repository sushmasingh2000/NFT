import { useFormik } from "formik";
import moment from "moment";
import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { getRemainingTime } from "../../../Shared/CustomeTimer";
import { apiConnectorGet } from "../../../utils/APIConnector";
import { endpoint } from "../../../utils/APIRoutes";

const Salryfn = () => {
  const [timeLeft, setTimeLeft] = useState(getRemainingTime());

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
  const { data: profile } = useQuery(
    ["get_profile_user"],
    () => apiConnectorGet(endpoint?.member_profile_detail),
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: true,
      retry: true,
    }
  );
  const user_profile = profile?.data?.result?.[0] || {};

  const rankDate = moment(user_profile?.tr03_rank_date);
  const today = moment();

  const diffDays = today.diff(rankDate, "days");

  const displayDate =
    diffDays <= 15 ? rankDate.add(15, "days") : rankDate.add(30, "days");

  useEffect(() => {
    const endDate = displayDate;
    const interval = setInterval(() => {
      const updated = getRemainingTime(endDate);
      setTimeLeft(updated);
      if (updated.totalSec <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start p-4 sm:p-6"
      style={{ background: "linear-gradient(135deg, #0a0800 0%, #1a1200 40%, #0d0900 100%)" }}
    >
      <div
        className="h-0.5 w-full mb-6 rounded-full"
        style={{ background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }}
      />

      <div className="w-full max-w-lg">
        <h2
          className="text-xl font-extrabold tracking-wide mb-6 text-center"
          style={{
            background: "linear-gradient(90deg, #FFD700, #FFF0A0, #D4AF37)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          MileStone Reward
        </h2>

        <div
          className="relative rounded-2xl p-6 overflow-hidden"
          style={{
            background: "linear-gradient(145deg, #1a1200, #0f0a00)",
            border: "1px solid rgba(212,175,55,0.35)",
            boxShadow: "0 0 30px rgba(212,175,55,0.1)",
          }}
        >
          <div
            className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10 pointer-events-none"
            style={{ background: "radial-gradient(circle, #FFD700, transparent)" }}
          />

          <h3 className="text-lg font-bold mb-5" style={{ color: "#FFD700" }}>
            🎉 Milestone Achieved
          </h3>

          <div className="flex justify-between items-start gap-8">
            <div className="flex flex-col gap-3" style={{ color: "rgba(212,175,55,0.6)" }}>
              <p className="font-semibold">Achieve Date:</p>
              <p className="font-semibold">Release Date:</p>
              <p className="font-semibold">Amount:</p>
              <p className="font-semibold">Rank:</p>
            </div>
            <div className="flex flex-col gap-3 text-right" style={{ color: "#FFF0A0" }}>
              <p>
                {user_profile?.tr03_rank_date
                  ? moment(user_profile.tr03_rank_date)?.format("DD-MM-YYYY")
                  : "--"}
              </p>
              <p>
                {user_profile?.tr03_rank_date
                  ? displayDate.format("DD-MM-YYYY")
                  : "--"}
              </p>
              <p>${Number(user_profile.m06_income || 0)?.toFixed(2)}</p>
              <p>{user_profile.m06_name || "--"}</p>
            </div>
          </div>

          {user_profile?.tr03_rank_date && (
            <div
              className="mt-5 font-mono text-lg font-bold"
              style={{ color: "#FF6B6B" }}
            >
              ⏰ {timeLeft.hrs}H:{timeLeft.mins}M:{timeLeft.secs}S
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Salryfn;
