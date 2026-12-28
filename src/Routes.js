import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RestrictedAccess } from "./PrivateComponent/RestrictedAccess";
import Login from "./pages/login";
import SiteDetails from "./pages/siteDetails";
import DailyActivityReport from "./pages/dailyActivityReport";
import IncidentReport from "./pages/IncidentReport";
import MaintenanceRequest from "./pages/MaintenanceRequest";
import IncidentChecklist from "./pages/IncidentChecklist";
import PassOnLogWrite from "./pages/PassOnLogWrite";
import PassOnLogRead from "./pages/PassOnLogRead";
import ParkingViolation from "./pages/ParkingViolation";
import TemperatureLog from "./pages/TemperatureLog";
import TruckLog from "./pages/TruckLog";
import TruckLogOut from "./pages/TruckLogOut";
import PostOrders from "./pages/PostOrders";
import VisitorLog from "./pages/VisitorLog";
import VisitorLogOut from "./pages/VisitorLogOut";
import PolicyManual from "./pages/PolicyManual";
import VacationRequest from "./pages/VacationRequest";
import VacationRequestReview from "./pages/VacationRequestReview";
import ParkingViolationSearch from "./pages/ParkingViolationSearch";
import FieldInspection from "./pages/FieldInspection";
import EditProfile from "./pages/EditProfile";
import Dashboard from "./pages/Dashboard";
import ViewSchedule from "./pages/ViewSchedule";
import TourTrackerWeb from "./pages/TourTrackerWeb";
import ViewTimeSheet from "./pages/TimeSheet";
import I9Form from "./Common/I9Form";
import W4Form from "./Common/W4Form";
import EmployeeRecord from "./Common/EmployeeRecord";
import HandBook from "./Common/HandBook";
import OfficerTimeSheetFiles from "./pages/OfficerTimeSheetFiles";
import ManualTimeSheet from "./pages/ManualTimeSheet";
import OfficerChat from "./pages/chat/OfficerChat";
import HourlyReport from "./pages/HourlyReport";
import SubmitAppearance from "./pages/SubmitAppearance";
import DisciplinaryActionSign from "./pages/DisciplinaryActionSign";
import DisciplinaryActionOfficerList from "./pages/DisciplinaryActionOfficerList";
import SeperationReportOfficerList from "./pages/SeperationReportOfficerList";
import SeperationReportSign from "./pages/SeperationReportSign";
import Availability from "./pages/Availability";
import SiteMemo from "./pages/SiteMemo";
import SiteMemosOfficer from "./pages/SiteMemosOfficer";
import AntiHarassmentPolicy from "./pages/AntiHarassmentPolicy";
import ZeroTolerancePolicy from "./pages/ZeroTolerancePolicy";
// import VacationCoverageList from "./pages/VacationCoverageList";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/" element={<Login />} />
        <Route element={<RestrictedAccess />}>
          <Route exact path="/dashboard" element={<Dashboard />}>
            <Route exact path="site-details/:id" element={<SiteDetails />} />
            <Route exact path="view-schedule" element={<ViewSchedule />} />
            {/* <Route
              exact
              path="vacation-coverage"
              element={<VacationCoverageList />}
            /> */}
            <Route exact path="edit-profile" element={<EditProfile />} />
            <Route exact path="time-sheet" element={<ViewTimeSheet />} />
            <Route
              exact
              path="manual-time-sheet"
              element={<ManualTimeSheet />}
            />
            <Route
              exact
              path="time-sheet-files"
              element={<OfficerTimeSheetFiles />}
            />
            <Route exact path="chat" element={<OfficerChat />} />
            <Route exact path="documents/hand-book" element={<HandBook />} />
            <Route exact path="documents/i-9" element={<I9Form />} />
            <Route exact path="documents/w-4" element={<W4Form />} />
            <Route
              exact
              path="documents/employee-record"
              element={<EmployeeRecord />}
            />
            <Route
              exact
              path="disciplinary-actions"
              element={<DisciplinaryActionOfficerList />}
            />
            <Route
              exact
              path="disciplinary-action/sign/:id"
              element={<DisciplinaryActionSign />}
            />
            <Route
              exact
              path="seperation-reports"
              element={<SeperationReportOfficerList />}
            />
            <Route
              exact
              path="seperation-report/sign/:id"
              element={<SeperationReportSign />}
            />
            <Route exact path="availability" element={<Availability />} />
            <Route exact path="site-memo/:id" element={<SiteMemo />} />
            <Route exact path="site-memos/:id" element={<SiteMemosOfficer />} />
            <Route
              exact
              path="documents/anti-harassment-policy"
              element={<AntiHarassmentPolicy />}
            />
            <Route
              exact
              path="documents/zero-tolerance-policy"
              element={<ZeroTolerancePolicy />}
            />
          </Route>

          <Route
            exact
            path="/dailyactivity-report"
            element={<DailyActivityReport />}
          />
          <Route exact path="/tour-tracker" element={<TourTrackerWeb />} />
          <Route exact path="/incident-report" element={<IncidentReport />} />
          <Route
            exact
            path="/maintenance-request"
            element={<MaintenanceRequest />}
          />

          <Route
            exact
            path="/incident-checklist"
            element={<IncidentChecklist />}
          />
          <Route exact path="/pass-on-log" element={<PassOnLogWrite />} />
          <Route exact path="/pass-on-log-read" element={<PassOnLogRead />} />
          <Route
            exact
            path="/parking-violation"
            element={<ParkingViolation />}
          />
          <Route exact path="/temperature-log" element={<TemperatureLog />} />
          <Route exact path="/truck-log" element={<TruckLog />} />
          <Route exact path="/truck-log-out" element={<TruckLogOut />} />
          <Route exact path="/post-orders" element={<PostOrders />} />
          <Route exact path="/visitor-log" element={<VisitorLog />} />
          <Route exact path="/visitor-log-out" element={<VisitorLogOut />} />
          <Route exact path="/policy-manual" element={<PolicyManual />} />
          <Route exact path="/vacation-request" element={<VacationRequest />} />
          <Route
            exact
            path="/vacation-request-review"
            element={<VacationRequestReview />}
          />
          <Route
            exact
            path="/parking-violation-search"
            element={<ParkingViolationSearch />}
          />
          <Route exact path="/field-inspection" element={<FieldInspection />} />
          <Route exact path="/hourly-report" element={<HourlyReport />} />
          <Route
            exact
            path="/submit-appearance"
            element={<SubmitAppearance />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
