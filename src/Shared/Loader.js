import { Dialog, Slide } from "@mui/material";
import React from "react";
import logo from '../assets/logo.png';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const Loader = ({ isLoading }) => {
  return (
    <>
      <style>{`
        @keyframes goldSpin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes goldPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.6; transform: scale(0.92); }
        }
        @keyframes goldOrbit {
          0%   { transform: rotate(0deg)   translateX(38px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(38px) rotate(-360deg); }
        }
        @keyframes goldOrbit2 {
          0%   { transform: rotate(180deg) translateX(38px) rotate(-180deg); }
          100% { transform: rotate(540deg) translateX(38px) rotate(-540deg); }
        }
        .gold-ring {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          border: 3px solid transparent;
          border-top-color: #FFD700;
          border-right-color: #B8860B;
          animation: goldSpin 1s linear infinite;
          position: absolute;
        }
        .gold-ring-2 {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          border: 2px solid transparent;
          border-top-color: #D4AF37;
          border-left-color: #FFF0A0;
          animation: goldSpin 0.7s linear infinite reverse;
          position: absolute;
        }
        .gold-dot-1 {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #FFD700;
          box-shadow: 0 0 8px #FFD700;
          position: absolute;
          animation: goldOrbit 1.4s linear infinite;
        }
        .gold-dot-2 {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #FFF0A0;
          box-shadow: 0 0 6px #FFF0A0;
          position: absolute;
          animation: goldOrbit2 1.4s linear infinite;
        }
        .gold-logo-wrap {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #1a1200, #0a0800);
          border: 1px solid rgba(212,175,55,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: goldPulse 1.6s ease-in-out infinite;
          position: absolute;
          box-shadow: 0 0 16px rgba(212,175,55,0.35);
        }
      `}</style>

      <Dialog
        open={isLoading}
        TransitionComponent={Transition}
        keepMounted
        disableScrollLock={true}
        PaperProps={{
          style: {
            background: "transparent",
            boxShadow: "none",
            overflow: "visible",
          },
        }}
        BackdropProps={{
          style: {
            backgroundColor: "rgba(5, 3, 0, 0.82)",
            backdropFilter: "blur(6px)",
          },
        }}
        sx={{
          "& .MuiDialog-container": { overflow: "hidden" },
          "& .MuiModal-backdrop": { overflow: "hidden" },
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div className="gold-ring" />
          <div className="gold-ring-2" />
          <div className="gold-dot-1" />
          <div className="gold-dot-2" />
          <div className="gold-logo-wrap">
            <img src={logo} alt="Loading" style={{ width: 28, height: 28, objectFit: "contain", filter: "brightness(1.4) sepia(1) saturate(4) hue-rotate(5deg)" }} />
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default Loader;