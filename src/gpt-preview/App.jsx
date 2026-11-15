import React, { useState } from "react";
import StudentShell from "./components/StudentShell.jsx";
import Dashboard from "./components/Dashboard.jsx";
import OrderForm from "./components/OrderForm.jsx";
import Wallet from "./components/Wallet.jsx";
import Assignments, { AssignmentDetail } from "./components/Assignments.jsx";
import Notifications from "./components/Notifications.jsx";
import Messages, { Chat, defaultStaff } from "./components/Messages.jsx";
import Courses, { CourseDetail, defaultCourses } from "./components/Courses.jsx";
import Settings from "./components/Settings.jsx";
import Support from "./components/Support.jsx";
import AuthScreen from "./components/AuthScreen.jsx";
import Landing from "./components/Landing.jsx";

/**
 * Source-faithful UI conversion. This component owns only view state; real
 * account, messaging, notification, payment and persistence behavior must be
 * supplied by the integrating application through callbacks and props.
 */
export default function App({
  assignments = [], walletBalance = 0, onPostAssignment, onNavigate,
  user = { username: "student" }, notifications = [], staff = defaultStaff,
  chatMessages = [], onSendMessage, courses = defaultCourses, onAddCourse,
  onSaveProfile, onSaveAcademic, onChangePassword, onNotificationSettingsChange,
  notificationSettings, theme = "light", onThemeChange, onSubmitReport,
  onAuthSubmit, onLogout, onDeleteAccount, onCompleteAcademicProfile,
  onFundWallet, virtualAccount, requiredBalance, onReturnToAssignment,
}) {
  const [page, setPage] = useState("dashboard");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [authMode, setAuthMode] = useState("login");

  const navigate = (nextPage) => {
    if (nextPage === "home") {
      setPage("landing");
    } else if (["login", "signup", "forgot"].includes(nextPage)) {
      setAuthMode(nextPage);
      setPage("auth");
    } else {
      setPage(nextPage);
    }
    onNavigate?.(nextPage);
  };
  const openAssignment = (assignment) => { setSelectedAssignment(assignment); setPage("assignment-detail"); };
  const openCourse = (name) => { setSelectedCourse(name); setPage("course-detail"); };
  const openChat = (member) => { setSelectedStaff(member); setPage("chat"); };

  if (page === "auth") return <AuthScreen mode={authMode} onSubmit={onAuthSubmit} onNavigate={(mode) => { if (mode === "home") setPage("landing"); else setAuthMode(mode); }} />;
  if (page === "landing") return <Landing onNavigate={navigate} />;

  const title = ({ "my-assignments": "My Assignments", "new-assignment": "New Assignment", wallet: "Wallet", messages: "Messages", chat: "Messages", notifications: "Notifications", courses: "Courses", "course-detail": selectedCourse || "Courses", settings: "Settings", support: "Help & Support", "assignment-detail": selectedAssignment?.title || "Assignment" }[page] || "Dashboard");
  const content = (() => {
    switch (page) {
      case "dashboard": return <Dashboard assignments={assignments} walletBalance={walletBalance} onNavigate={navigate} />;
      case "my-assignments": return <Assignments assignments={assignments} onOpen={openAssignment} onNewAssignment={() => navigate("new-assignment")} />;
      case "assignment-detail": return <AssignmentDetail assignment={selectedAssignment} onBack={() => setPage("my-assignments")} />;
      case "new-assignment": return <OrderForm onPostAssignment={onPostAssignment} user={user} onCompleteAcademicProfile={onCompleteAcademicProfile} />;
      case "wallet": return <Wallet walletBalance={walletBalance} virtualAccount={virtualAccount} requiredBalance={requiredBalance} onFundWallet={onFundWallet} onReturnToAssignment={onReturnToAssignment} />;
      case "notifications": return <Notifications notifications={notifications} />;
      case "messages": return <Messages staff={staff} onOpenChat={openChat} />;
      case "chat": return <Chat staff={selectedStaff} messages={chatMessages} onSendMessage={onSendMessage} onBack={() => setPage("messages")} />;
      case "courses": return <Courses assignments={assignments} courses={courses} onOpenCourse={openCourse} onAddCourse={onAddCourse} />;
      case "course-detail": return <CourseDetail name={selectedCourse} assignments={assignments} onBack={() => setPage("courses")} onOpenAssignment={openAssignment} onNewAssignment={() => navigate("new-assignment")} />;
      case "settings": return <Settings user={user} onSaveProfile={onSaveProfile} onSaveAcademic={onSaveAcademic} onChangePassword={onChangePassword} onNotificationSettingsChange={onNotificationSettingsChange} notificationSettings={notificationSettings} theme={theme} onThemeChange={onThemeChange} onDeleteAccount={onDeleteAccount} />;
      case "support": return <Support assignments={assignments} onSubmitReport={onSubmitReport} />;
      default: return <Dashboard assignments={assignments} walletBalance={walletBalance} onNavigate={navigate} />;
    }
  })();

  return <StudentShell user={user} page={page} onNavigate={navigate} onLogout={onLogout}>
    {page !== "dashboard" && <div className="mb-5"><h1 className="text-[22px] font-extrabold text-[#0a1931]">{title}</h1></div>}
    {content}
  </StudentShell>;
}
