import React from "react";
import logo from "../images/logo.png";
import { FaUserEdit } from "react-icons/fa";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const wTestI = JSON.stringify(localStorage.getItem("wTestI"));

  const sidebarLinks = [
    {
      label: "Edit Profile",
      path: "/dashboard/edit-profile",
      icon: <FaUserEdit />,
    },
    {
      label: "site deatils",
      path: "/dashboard/site-details",
      icon: <FaUserEdit />,
    },
    // {
    //   label: "site deatils",
    //   path: "/dashboard/site-details",
    //   icon: <FaUserEdit />,
    // },
    // {
    //   label: "site deatils",
    //   path: "/dashboard/site-details",
    //   icon: <FaUserEdit />,
    // },
  ];
  return (
    <div className="site-deatils-sidebar-div">
      <div className="logo-sec-site-page">
        <img src={logo} alt="Logo" />
      </div>

      <div style={{ marginTop: "1rem" }}>
        {sidebarLinks.map((link, idx) => (
          <NavLink key={idx} to={link.path} className="sidebar-link">
            {({ isActive }) => (
              <>
                <div
                  className={`sidebar-icon ${
                    isActive ? "active-sidebar-icon" : "inactive-sidebar-icon"
                  }`}
                >
                  {link.icon}
                </div>
                <span
                  className={`sidebar-label ${
                    isActive ? "active-sidebar-label" : "inactive-sidebar-label"
                  }`}
                >
                  {link.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
