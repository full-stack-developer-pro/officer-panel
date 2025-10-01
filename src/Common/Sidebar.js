import React, { useEffect, useState } from "react";
import logo from "../images/logo.png";
import { Link } from "react-router-dom";
import DataService from "../services/data.service";
import EditUser from "../images/edit-user.svg";
import TimeIcon from "../images/time.svg";
import Sites from "../images/sites.svg";
import { useNavigate } from "react-router-dom";
import TimeSheet from "../images/time-sheet.svg"

const Sidebar = () => {
  const navigate = useNavigate();
  const userId = JSON.parse(localStorage.getItem("userId"));
  const user = JSON.parse(localStorage.getItem("user"));
  const [siteData, setSiteData] = useState(null);
  const [siteSubLinks, setSiteSubLinks] = useState([]);
  const [offcerPopOpen, setOffcerPopOpen] = useState(true);
  const [openMenus, setOpenMenus] = useState([]);
  const [openInnerMenus, setOpenInnerMenus] = useState([]);
  const [subSiteData, setSubsiteData] = useState([]);
  const [url, setUrl] = useState("");

  useEffect(() => {
    getAllSites();
  }, []);

  const getAllSites = () => {
    DataService.getSites(userId)
      .then((response) => {
        if (response?.data?.success) {
          const sites = response.data.data;

          const filteredSites = sites.filter((id) =>
            user.assignSiteIds.some((item) => item === id._id)
          );
          setSubsiteData(filteredSites);

          const subSites = filteredSites.map((item) => ({
            title: item.siteName,
            link: `/dashboard/site-details/${item._id}`,
          }));

          setSiteSubLinks(subSites);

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
      title: "Edit Profile",
      icon: EditUser,
      link: "/dashboard/edit-profile",
      submenu: [],
    },
    {
      title: "View Sites",
      icon: Sites,
      link: "#",
      submenu: siteSubLinks,
    },
    {
      title: "View Schedule",
      icon: TimeIcon,
      link: "view-schedule",
      submenu: [],
    },
    // {
    //   title: "Manage timesheet",
    //   icon: TimeSheet,
    //   link: "time-sheet",
    //   submenu: [],
    // },
  ];

  const handleToggle = (menuName) => {
    setOpenMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName]
    );
  };

  const handleInnerToggle = (menuName) => {
    setOpenInnerMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName]
    );
  };
  useEffect(() => {
    const wUrl = window.location.href;
    setUrl(wUrl);
  }, [navigate]);
  
  return (
    <div className="site-deatils-sidebar-div">
      <div className="logo-sec-site-page">
        <img src={logo} alt="Logo" />
      </div>

      <div className="main_sidebar_menu">
        {sidebarLinks.map((item, index) => (
          <div
            key={index}
            onClick={() =>
              item?.submenu?.length > 0 && handleToggle(item?.title)
            }
            className={`${
              openMenus.includes(item?.title) ||
              url?.includes(item?.link) ||
              item?.submenu?.some((sub) => url?.includes(sub?.link)) ||
              item?.submenu?.some((sub) =>
                sub?.submenu?.some((subInner) => url?.includes(subInner?.link))
              )
                ? "active"
                : ""
            }`}
          >
            <span onClick={() => navigate(item?.link)} className="outerLink">
              <div className="outerLink-inner">
                <div className="icon">
                  <img src={item?.icon} alt="sidebarIcon" />
                </div>

                <div className="title">{item?.title}</div>
              </div>

              {item?.submenu?.length > 0 && (
                <span className="down_arrow">
                  <div
                    className={`fas ${
                      openMenus.includes(item?.title) ||
                      item?.submenu?.some((sub) => url?.includes(sub?.link)) ||
                      item?.submenu?.some((sub) =>
                        sub?.submenu?.some((subInner) =>
                          url?.includes(subInner?.link)
                        )
                      )
                        ? "fa-chevron-down"
                        : "fa-chevron-up"
                    }`}
                  />
                </span>
              )}
            </span>

            {item?.submenu?.length > 0 && (
              <div
                className={`submenuSec ${
                  openMenus.includes(item?.title) ||
                  item?.submenu?.some((sub) => url?.includes(sub?.link)) ||
                  item?.submenu?.some((sub) =>
                    sub?.submenu?.some((subInner) =>
                      url?.includes(subInner?.link)
                    )
                  )
                    ? "open"
                    : ""
                }`}
              >
                {item?.submenu?.map((sub, subIndex) => (
                  <div
                    style={{ marginBottom: "5px" }}
                    key={subIndex}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (sub?.submenu) handleInnerToggle(sub?.title);
                    }}
                    className={`${
                      openInnerMenus.includes(sub?.title) ||
                      url?.includes(sub?.link) ||
                      sub?.submenu?.some((subInner) =>
                        url?.includes(subInner?.link)
                      )
                        ? "activeInner"
                        : ""
                    }`}
                  >
                    <Link to={sub?.link}>
                      {sub?.title}
                      {sub?.submenu && (
                        <span className="down_arrow">
                          <i
                            className={`fas ${
                              openInnerMenus.includes(sub?.title) ||
                              sub?.submenu?.some((subInner) =>
                                url?.includes(subInner?.link)
                              )
                                ? "fa-chevron-down"
                                : "fa-chevron-up"
                            }`}
                          />
                        </span>
                      )}
                    </Link>

                    {sub?.submenu && (
                      <ul
                        className={`innerSubmenuSec ${
                          openInnerMenus.includes(sub?.title) ||
                          sub?.submenu?.some((subInner) =>
                            url?.includes(subInner?.link)
                          )
                            ? "open"
                            : ""
                        }`}
                      >
                        {sub?.submenu?.map((inner, innerIndex) => (
                          <li
                            key={innerIndex}
                            className={`${
                              url?.includes(inner?.link) ? "bottomActive" : ""
                            }`}
                          >
                            <Link to={inner?.link}>{inner?.title}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
