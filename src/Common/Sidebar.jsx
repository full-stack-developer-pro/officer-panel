import React, { useEffect, useState } from "react";
import logo from "../images/logo.png";
import { FaUserEdit } from "react-icons/fa";
import { Link, NavLink } from "react-router-dom";
import DataService from "../services/data.service";
import { IoChevronDown } from "react-icons/io5";

const Sidebar = () => {
  const wTestI = JSON.stringify(localStorage.getItem("wTestI"));
  const userId = localStorage.getItem("userId");
  const [siteData, setSiteData] = useState(null);
  const [siteSubLinks, setSiteSubLinks] = useState([]);
  const [openedLink, setOpenedLink] = useState({ label: "", id: "" });

  useEffect(() => {
    getAllSites();
  }, []);

  const getAllSites = () => {
    DataService.getSites(userId)
      .then((response) => {
        if (response?.data?.success) {
          const sites = response.data.data;
          console.log(sites);

          const subSites = sites.map((item) => ({
            id: item._id,
            label: item.clientId.companyName,
          }));
          setSiteSubLinks(subSites);
          console.log(siteSubLinks);

          setSiteData(response.data.data.assignSiteIds);
        } else {
          console.error(response.data.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching officer data:", error);
      });
  };

  const sidebarLinks = [
    {
      label: "Edit Profile",
      path: "/dashboard/edit-profile",
      icon: <FaUserEdit />,
    },
    {
      label: "site deatils",
      path: "",
      icon: <FaUserEdit />,
      subPaths: siteSubLinks,
    },
  ];

  return (
    <div className="site-deatils-sidebar-div">
      <div className="logo-sec-site-page">
        <img src={logo} alt="Logo" />
      </div>

      <div style={{ marginTop: "1rem" }}>
        {sidebarLinks.map((link, idx) => (
          <NavLink
            className={({ isActive }) =>
              `${
                isActive
                  ? "active-sidebar-icon active-sidebar-label"
                  : "inactive-sidebar-icon inactive-sidebar-label"
              }`
            }
            onClick={() => setOpenedLink({ label: link.label })}
            key={idx}
          >
            <Link
              className="sidebar-main-link"
              to={(link.path && link.path) || "#"}
            >
              <div className="munu-icon">{link.icon}</div>

              <div>{link.label}</div>

              {link.subPaths && <IoChevronDown />}
            </Link>

            {openedLink && openedLink.label === link.label && (
              <div className="subLinks-div">
                {link.subPaths &&
                  link.subPaths.map((subLinkId, idx) => (
                    <Link
                      key={idx}
                      to={`/dashboard/site-details/${subLinkId.id}`}
                    >
                      {subLinkId.label}
                    </Link>
                  ))}
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
