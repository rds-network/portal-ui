import { lazy } from "react"
import { Navigate, RouteProps } from "react-router"
import { ExternalRedirect } from "src/app/router/ExternalRedirect"
import { HELPDESK_URL } from "src/shared/constants/externalLinks"

const DesktopPage = lazy(() => import("src/pages/desktop/DesktopPage"))
const Logout = lazy(() => import("src/pages/logout/Logout"))
const Profile = lazy(() => import("src/pages/profile/Profile"))
const Report = lazy(() => import("src/pages/report/ReportPage"))
const EditReport = lazy(() => import("src/pages/reportEdit/EditReport"))
const MyReports = lazy(() => import("src/pages/reportsPersonal/MyReports"))
const ReportList = lazy(() => import("src/pages/reports/ReportList"))
const UserList = lazy(() => import("src/pages/users/UserList"))
const Application = lazy(() => import("src/pages/application/Application"))
const ApplicationForm = lazy(() => import("src/pages/application/form/Form"))
const ApplicationFormPreview = lazy(() => import("src/pages/application/form/FormPreview"))
const ApplicationStatusView = lazy(() => import("src/pages/application/view/ViewStatus"))
const ApplicationList = lazy(() => import("src/pages/applications/Applications"))
const ApplicationInteractionsPage = lazy(
    () => import("src/pages/applications/interactions/ApplicationInteractionsPage")
)
const ApplicationView = lazy(() => import("src/pages/applications/view/ApplicationView"))
const ReportingGuide = lazy(() => import("src/pages/reporting/ReportingGuide"))
const VolunteerReports = lazy(() => import("src/pages/volunteers/reports/VolunteerReports"))
const VolunteerHeatmapPage = lazy(() => import("src/pages/heatmap/VolunteerHeatmapPage"))
const AnnouncementsAdminPage = lazy(() => import("src/pages/announcements/AnnouncementsAdminPage"))
const WorkTasksPage = lazy(() => import("src/pages/tasks/WorkTasksPage"))
const MessagesPage = lazy(() => import("src/pages/inbox/MessagesPage"))
const ChatPage = lazy(() => import("src/pages/chat/ChatPage"))
const IdeasPage = lazy(() => import("src/pages/ideas/IdeasPage"))
const OverdueReportsPage = lazy(() => import("src/pages/overdue/OverdueReportsPage"))
const DissolutionPage = lazy(() => import("src/pages/dissolution/DissolutionPage"))
const ResourcesPage = lazy(() => import("src/pages/resources/ResourcesPage"))
const MupDirectoryPage = lazy(() => import("src/pages/resources/mup/MupDirectoryPage"))
const ActivityPage = lazy(() => import("src/pages/activity/ActivityPage"))
const CuratorsPage = lazy(() => import("src/pages/curators/CuratorsPage"))
const CuratorReportsPage = lazy(() => import("src/pages/reportsReview/CuratorReportsPage"))
const LeavePage = lazy(() => import("src/pages/leave/LeavePage"))
const DissolutionRequestsPage = lazy(() => import("src/pages/dissolution/DissolutionRequestsPage"))
const ControlledVolunteersPage = lazy(() => import("src/pages/controlled/ControlledVolunteersPage"))
const AccountStatusPage = lazy(() => import("src/pages/accountStatus/AccountStatusPage"))
const MaintenanceSettingsPage = lazy(() => import("src/pages/maintenance/MaintenanceSettingsPage"))
const ApplicationJoinSettingsPage = lazy(() => import("src/pages/application/joinSettings/ApplicationJoinSettingsPage"))
const ZahvalnicaPage = lazy(() => import("src/pages/zahvalnica/ZahvalnicaPage"))
const VolIdPage = lazy(() => import("src/pages/volId/VolIdPage"))
const DocumentsPage = lazy(() => import("src/pages/documents/DocumentsPage"))
const OfficialPotvrdaEditorPage = lazy(() => import("src/pages/documents/OfficialPotvrdaEditorPage"))
const TerminationPotvrdaEditorPage = lazy(() => import("src/pages/documents/TerminationPotvrdaEditorPage"))
const AchievementsPage = lazy(() => import("src/pages/achievements/AchievementsPage"))
const PointMissionsAdminPage = lazy(() => import("src/pages/missions/PointMissionsAdminPage"))
const VotingPage = lazy(() => import("src/pages/voting/VotingPage"))
const VotingAdminPage = lazy(() => import("src/pages/voting/VotingAdminPage"))
const YearReviewPage = lazy(() => import("src/pages/yearReview/YearReviewPage"))
const MyDocumentsPage = lazy(() => import("src/pages/yearReview/MyDocumentsPage"))

export const routes: RouteProps[] = [
    {
        path: "/logout",
        element: <Logout />,
    },
    {
        path: "/profile/:login",
        element: <Profile />,
    },
    {
        path: "/report/create",
        element: <EditReport />,
    },
    {
        path: "/report/:id/edit",
        element: <EditReport />,
    },
    {
        path: "/report/:id",
        element: <Report />,
    },
    {
        path: "/reports/personal",
        element: <MyReports />,
    },
    {
        path: "/reports",
        element: <ReportList />,
    },
    {
        path: "/volunteers",
        element: <UserList />,
    },
    {
        path: "/volunteers/reports",
        element: <VolunteerReports />,
    },
    {
        path: "/application/:id",
        element: <ApplicationView />,
    },
    {
        path: "/applications",
        element: <ApplicationList />,
    },
    {
        path: "/applications/form-preview",
        element: <ApplicationFormPreview />,
    },
    {
        path: "/applications/interactions",
        element: <ApplicationInteractionsPage />,
    },
    {
        path: "/application",
        element: <Application />,
    },
    {
        path: "/application/form",
        element: <ApplicationForm />,
    },
    {
        path: "/application-status/:id",
        element: <ApplicationStatusView />,
    },
    {
        path: "/cleaning-how-to",
        element: <Navigate to="/reporting-guide" replace />,
    },
    {
        path: "/reporting-guide",
        element: <ReportingGuide />,
    },
    {
        path: "/volunteers/heatmap",
        element: <VolunteerHeatmapPage />,
    },
    {
        path: "/volunteers/controlled",
        element: <ControlledVolunteersPage />,
    },
    {
        path: "/support",
        element: <ExternalRedirect to={HELPDESK_URL} />,
    },
    {
        path: "/announcements/admin",
        element: <AnnouncementsAdminPage />,
    },
    {
        path: "/tasks",
        element: <WorkTasksPage />,
    },
    {
        path: "/messages",
        element: <MessagesPage />,
    },
    {
        path: "/chat",
        element: <ChatPage />,
    },
    {
        path: "/ideas",
        element: <IdeasPage />,
    },
    {
        path: "/reports/overdue",
        element: <OverdueReportsPage />,
    },
    {
        path: "/reports/dissolution",
        element: <DissolutionPage />,
    },
    {
        path: "/reports/account-status",
        element: <AccountStatusPage />,
    },
    {
        path: "/reports/review",
        element: <CuratorReportsPage />,
    },
    {
        path: "/resources",
        element: <ResourcesPage />,
    },
    {
        path: "/resources/mup",
        element: <MupDirectoryPage />,
    },
    {
        path: "/activity",
        element: <ActivityPage />,
    },
    {
        path: "/settings/maintenance",
        element: <MaintenanceSettingsPage />,
    },
    {
        path: "/settings/application-join",
        element: <ApplicationJoinSettingsPage />,
    },
    {
        path: "/zahvalnica",
        element: <ZahvalnicaPage />,
    },
    {
        path: "/vol-id",
        element: <VolIdPage />,
    },
    {
        path: "/documents",
        element: <DocumentsPage />,
    },
    {
        path: "/documents/official-potvrda",
        element: <OfficialPotvrdaEditorPage />,
    },
    {
        path: "/documents/termination-potvrda",
        element: <TerminationPotvrdaEditorPage />,
    },
    {
        path: "/achievements",
        element: <AchievementsPage />,
    },
    {
        path: "/achievements/missions",
        element: <PointMissionsAdminPage />,
    },
    {
        path: "/voting",
        element: <VotingPage />,
    },
    {
        path: "/voting/admin",
        element: <VotingAdminPage />,
    },
    {
        path: "/voting/:id",
        element: <VotingPage />,
    },
    {
        path: "/my/year-review/:year",
        element: <YearReviewPage />,
    },
    {
        path: "/my/documents",
        element: <MyDocumentsPage />,
    },
    {
        path: "/curators",
        element: <CuratorsPage />,
    },
    {
        path: "/leave",
        element: <LeavePage />,
    },
    {
        path: "/dissolution-requests",
        element: <DissolutionRequestsPage />,
    },
    {
        path: "/",
        element: <DesktopPage />,
    },
]
