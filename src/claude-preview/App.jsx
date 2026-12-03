import { useCallback, useEffect, useRef, useState } from "react";
import { read, write } from "./lib/storage";
import {
  guard,
  INACT_MS,
  user,
  applyTheme,
  seedStaff,
  checkAndDeleteExpiredFiles,
} from "./lib/helpers";
import { NavContext } from "./components/Nav";
import Landing from "./components/Landing";
import AuthScreen from "./components/AuthScreen";
import Dashboard from "./components/Dashboard";
import OrderForm, { OrderPlacedModal } from "./components/OrderForm";
import Wallet from "./components/Wallet";
import MyAssignments from "./components/MyAssignments";
import AssignmentDetail from "./components/AssignmentDetail";
import Notifications from "./components/Notifications";
import Messages from "./components/Messages";
import Chat from "./components/Chat";
import Courses from "./components/Courses";
import CourseDetail from "./components/CourseDetail";
import Settings from "./components/Settings";
import Support from "./components/Support";
import "./StudentApp.css";

const PROTECTED = ["/dashboard", "/my-assignments", "/wallet", "/notifications", "/messages", "/courses", "/settings", "/project-support"];

/* Replaces the hash router: `route` is plain React state ("/wallet?reason=low_balance", "/courses/Law", ...). */
export default function App() {
  const [route, setRoute] = useState("/");
  const [toastText, setToastText] = useState("");
  const [toastShow, setToastShow] = useState(false);
  const [placed, setPlaced] = useState(null);
  const inactTimer = useRef(null);
  const toastTimer = useRef(null);

  const [p, query = ""] = route.split("?");
  const path = p || "/";

  const navigate = useCallback((to) => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    setPlaced(null);
    setRoute(to);
    window.scrollTo(0, 0);
  }, []);

  const toast = useCallback((t) => {
    setToastText(t);
    setToastShow(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastShow(false), 2500);
  }, []);

  const doLogout = useCallback(() => {
    const active = user() || read("unieveryhelp_user", null);
    const id = String(active?.username || active?.id || active?.email || active?.phone || "").trim();
    if (id) {
      localStorage.removeItem(`unieveryhelp_draft_${id}`);
      localStorage.removeItem(`unieveryhelp_pending_${id}`);
    }
    ["currentUser", "isLoggedIn", "lastActivity"].forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
    clearTimeout(inactTimer.current);
    navigate("/");
  }, []);

  const resetInactivity = useCallback(() => {
    clearTimeout(inactTimer.current);
    if (guard()) {
      write("lastActivity", Date.now());
      inactTimer.current = setTimeout(() => {
        if (Number(read("rememberUntil", 0)) > Date.now()) return;
        doLogout();
        toast("Logged out due to inactivity");
      }, INACT_MS);
    }
  }, [doLogout, toast]);

  /* session start: expire stale sessions, seed staff, clean expired files hourly */
  useEffect(() => {
    applyTheme();
    if (guard()) {
      const last = Number(read("lastActivity", 0));
      const rem = Number(read("rememberUntil", 0));
      if (rem && rem < Date.now()) localStorage.removeItem("rememberUntil");
      if (last && Date.now() - last > INACT_MS && !(rem > Date.now())) {
        ["currentUser", "isLoggedIn", "lastActivity"].forEach((k) => localStorage.removeItem(k));
      }
    }
    seedStaff();
    checkAndDeleteExpiredFiles();
    const t = setInterval(checkAndDeleteExpiredFiles, 60 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  /* inactivity activity listeners */
  useEffect(() => {
    const evs = ["click", "keydown", "mousemove", "touchstart", "scroll"];
    evs.forEach((ev) => addEventListener(ev, resetInactivity, { passive: true }));
    return () => evs.forEach((ev) => removeEventListener(ev, resetInactivity));
  }, [resetInactivity]);

  const isProt =
    PROTECTED.includes(path) ||
    path.startsWith("/my-assignments/") ||
    path.startsWith("/messages/") ||
    path.startsWith("/courses/");
  const allowed = !isProt || guard();

  /* protected pages: history guard + start inactivity timer */
  useEffect(() => {
    if (!isProt || !allowed) return undefined;
    history.pushState({ protected: true }, "", location.href);
    window.onpopstate = () => {
      if (!guard()) {
        location.replace("/");
        return;
      }
      history.pushState({ protected: true }, "", location.href);
    };
    resetInactivity();
    return () => {
      window.onpopstate = null;
    };
  }, [isProt, allowed, path]); // eslint-disable-line react-hooks/exhaustive-deps

  const common = { onLogout: doLogout, toast };

  const screen = (() => {
    if (path === "/") return <Landing onLogin={() => navigate("/login")} onGetStarted={() => navigate("/create-account")} />;
    if (path === "/create-account") return <AuthScreen key="signup" initialMode="signup" onLoginSuccess={() => navigate("/dashboard")} />;
    if (path === "/forgot-password") return <AuthScreen key="forgot" initialMode="login" initialView="forgot" onLoginSuccess={() => navigate("/dashboard")} />;
    if (path === "/login") return <AuthScreen key="login" initialMode="login" onLoginSuccess={() => navigate("/dashboard")} />;
    if (isProt && !allowed) return <AuthScreen key="login-guard" initialMode="login" onLoginSuccess={() => navigate("/dashboard")} />;
    if (path === "/dashboard") return <Dashboard {...common} />;
    if (path === "/my-assignments") return <MyAssignments {...common} />;
    if (path === "/my-assignments/new") return <OrderForm {...common} onOrderPlaced={setPlaced} />;
    if (path.startsWith("/my-assignments/")) return <AssignmentDetail key={path} id={path.split("/")[2]} {...common} />;
    if (path === "/wallet") return <Wallet query={query} {...common} />;
    if (path === "/notifications") return <Notifications {...common} />;
    if (path === "/messages") return <Messages {...common} />;
    if (path.startsWith("/messages/")) return <Chat key={path} staffId={decodeURIComponent(path.split("/")[2])} {...common} />;
    if (path === "/courses") return <Courses {...common} />;
    if (path.startsWith("/courses/")) return <CourseDetail key={path} name={decodeURIComponent(path.split("/")[2])} {...common} />;
    if (path === "/settings") return <Settings {...common} resetInactivity={resetInactivity} onAccountDeleted={() => navigate("/")} />;
    if (path === "/project-support") return <Support {...common} />;
    return <Landing onLogin={() => navigate("/login")} onGetStarted={() => navigate("/create-account")} />;
  })();

  return (
    <NavContext.Provider value={navigate}>
      {screen}
      <div className={`toast ${toastShow ? "" : "hide"}`}>{toastText}</div>
      {placed && (
        <OrderPlacedModal
          info={placed}
          onClose={() => {
            setPlaced(null);
          }}
        />
      )}
    </NavContext.Provider>
  );
}
