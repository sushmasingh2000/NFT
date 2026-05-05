import "animate.css";
import "aos/dist/aos.css";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "../src/index.css";
import "./App.css";

import Login from "./authentication/login";
import Registration from "./authentication/Registration";
import { routes } from "./routes/Routes";
import { adminroutes } from "./AdminRoutes";
import AdminLayout from "./Adminpages/Layout";
import LogIn from "./Adminpages/Authentication/Login";
import ForgotPassword from "./authentication/Forgotpassword";
import TopupWithContWithoutPull from "./dashboard/pages/TopUp/TopUp";
import MainLayout from "./dashboard/pages/Layout/MainLayout";
import Test from "./Test";
import { useEffect } from "react";

const App = () => {
  const user = localStorage.getItem("logindataen");

  //   useEffect(() => {
  //   const handleKeyDown = (e) => {
  //     const key = (e.key || "").toLowerCase();
  //     const code = e.code || "";

  //     // F12 (browser shortcut)
  //     if (key === "f12" || code === "F12" || e.keyCode === 123) {
  //       e.preventDefault();
  //       e.stopPropagation();
  //       if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  //       return false;
  //     }

  //     // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+Shift+C
  //     if (
  //       ((e.ctrlKey || e.metaKey) &&
  //         e.shiftKey &&
  //         (key === "i" || key === "j" || key === "c")) ||
  //       ((e.ctrlKey || e.metaKey) && key === "u")
  //     ) {
  //       e.preventDefault();
  //       e.stopPropagation();
  //       if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  //       return false;
  //     }

  //     return true;
  //   };

  //   const handleContextMenu = (e) => {
  //     e.preventDefault();
  //     e.stopPropagation();
  //     if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  //     return false;
  //   };

  //   // Capture phase helps intercept before most other handlers.
  //   document.addEventListener("keydown", handleKeyDown, true);
  //   document.addEventListener("keyup", handleKeyDown, true);
  //   document.addEventListener("keypress", handleKeyDown, true);
  //   window.addEventListener("keydown", handleKeyDown, true);
  //   window.addEventListener("keyup", handleKeyDown, true);
  //   window.addEventListener("keypress", handleKeyDown, true);
  //   document.addEventListener("contextmenu", handleContextMenu, true);
  //   window.addEventListener("contextmenu", handleContextMenu, true);

  //   return () => {
  //     document.removeEventListener("keydown", handleKeyDown, true);
  //     document.removeEventListener("keyup", handleKeyDown, true);
  //     document.removeEventListener("keypress", handleKeyDown, true);
  //     window.removeEventListener("keydown", handleKeyDown, true);
  //     window.removeEventListener("keyup", handleKeyDown, true);
  //     window.removeEventListener("keypress", handleKeyDown, true);
  //     document.removeEventListener("contextmenu", handleContextMenu, true);
  //     window.removeEventListener("contextmenu", handleContextMenu, true);
  //   };
  // }, []);
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/test" element={<Test />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/forgot" element={<ForgotPassword />} />
        {/* //admin */}
        <Route path="/10dmhkv45bne87kq6jw" element={<LogIn />} />
        <Route path="/topup_without" element={<TopupWithContWithoutPull />} />

        {user ? (
          adminroutes.map((route, i) => (
            <Route
              key={i}
              path={route.path}
              element={
                <AdminLayout
                  id={route.id}
                  navLink={route.path}
                  navItem={route.navItem}
                  component={route.component}
                />
              }
            />
          ))
        ) : (
          <Route path="*" element={<Login />} />
        )}
        {/* Protected Routes */}
        {
          // user ? (
          routes.map((route, i) => (
            <Route key={i} path={route.path} element={route.element} />
          ))
          // ) : (
          //   <Route path="*" element={<Dashboard />} />
          // )
        }
      </Routes>
    </Router>
  );
};

export default App;
