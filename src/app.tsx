import { Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";
import SopPage from "@/pages/SopPage/SopPage";
import SopDetailPage from "@/pages/SopDetailPage/SopDetailPage";
import QaPage from "@/pages/QaPage/QaPage";
import TodoPage from "@/pages/TodoPage/TodoPage";
import AttendancePage from "@/pages/AttendancePage/AttendancePage";
import TemplatePage from "@/pages/TemplatePage/TemplatePage";
import TemplateDetailPage from "@/pages/TemplateDetailPage/TemplateDetailPage";
import DashboardPage from "@/pages/DashboardPage/DashboardPage";
import ReminderPage from "@/pages/ReminderPage/ReminderPage";
import ChecklistPage from "@/pages/ChecklistPage/ChecklistPage";
import EmployeePage from "@/pages/EmployeePage/EmployeePage";
import DocumentPage from "@/pages/DocumentPage/DocumentPage";
import HrCalendarPage from "@/pages/HrCalendarPage/HrCalendarPage";
import RecruitingPage from "@/pages/RecruitingPage/RecruitingPage";
import ScenarioPackPage from "@/pages/ScenarioPackPage/ScenarioPackPage";
import RelationMapPage from "@/pages/RelationMapPage/RelationMapPage";
import WeeklyReviewPage from "@/pages/WeeklyReviewPage/WeeklyReviewPage";
import ApprovalWatchPage from "@/pages/ApprovalWatchPage/ApprovalWatchPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="reminders" element={<ReminderPage />} />
        <Route path="checklists" element={<ChecklistPage />} />
        <Route path="employees" element={<EmployeePage />} />
        <Route path="documents" element={<DocumentPage />} />
        <Route path="hr-calendar" element={<HrCalendarPage />} />
        <Route path="recruiting" element={<RecruitingPage />} />
        <Route path="scenario-packs" element={<ScenarioPackPage />} />
        <Route path="relations" element={<RelationMapPage />} />
        <Route path="weekly-review" element={<WeeklyReviewPage />} />
        <Route path="approval-watch" element={<ApprovalWatchPage />} />
        <Route path="sop" element={<SopPage />} />
        <Route path="sop/:id" element={<SopDetailPage />} />
        <Route path="qa" element={<QaPage />} />
        <Route path="todo" element={<TodoPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="template" element={<TemplatePage />} />
        <Route path="template/:id" element={<TemplateDetailPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
