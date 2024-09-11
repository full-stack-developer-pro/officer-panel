import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RestrictedAccess } from "./PrivateComponent/RestrictedAccess";
import Login from "./pages/login";
import SiteDetails from "./pages/siteDetails";
import DailyActivityReport from "./pages/dailyActivityReport";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* <Route path="/" element={<Loginpage />} /> */}
        {/* <Route exact path="/Login" element={<Loginpage />} /> */}
        {/* <Route exact path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset-password/:token" element={<Resetpassword />} /> */}
        <Route exact path="/" element={<Login />} />
        <Route exact path="/site-details" element={<SiteDetails />} />
        <Route exact path="/dailyactivity-report" element={<DailyActivityReport />} />
        <Route element={<RestrictedAccess />}></Route>
      </Routes>
    </BrowserRouter>
  );
}
