import React, { useState, useEffect } from "react";
import Sidebar from "../Common/Sidebar";
import { Outlet } from "react-router-dom";
import Header from "../Common/Header";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 991);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 991) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="site-details-outer">
      {sidebarOpen && window.innerWidth <= 991 && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className={`sidebar-container ${sidebarOpen ? "" : "collapsed"}`}>
        <Sidebar setSidebarOpen={setSidebarOpen} />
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
