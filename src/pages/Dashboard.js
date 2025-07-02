import React, { useState } from "react";
import Sidebar from "../Common/Sidebar";
import { Outlet } from "react-router-dom";
import Header from "../Common/Header";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSidebarOpen = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="site-details-outer">
      <div className={`sidebar-container ${sidebarOpen ? "" : "collapsed"}`}>
        <Sidebar />
      </div>

      <div className="dashboard-outlet-div">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="outlet-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
