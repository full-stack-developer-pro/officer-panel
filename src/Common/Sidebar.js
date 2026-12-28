import React, { useEffect, useState } from "react";
import logo from "../images/logo.png";
import { Link, useLocation } from "react-router-dom";
import DataService from "../services/data.service";
import EditUser from "../images/edit-user.svg";
import TimeIcon from "../images/time.svg";
import Sites from "../images/sites.svg";
import { useNavigate } from "react-router-dom";
import TimeSheet from "../images/time-sheet.svg";
import ChatIcon from "../images/chat.svg";
import Disciplinary from "../images/disciplinaryAction.svg";
import Availability from "../images/availability.svg";
import Documents from "../images/documents.svg";
import Schedules from "../images/schedules.svg";
import Seperation from "../images/separation.svg";
import VacationCoverageIcon from "../images/vacation-coverage.svg";

const Sidebar = ({ setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = JSON.parse(localStorage.getItem("userId"));
  const user = JSON.parse(localStorage.getItem("user"));
  const [isOrgOfficer, setIsOrgOfficer] = useState(Boolean(user?.organizationId));
  const [siteSubLinks, setSiteSubLinks] = useState([]);
  const [openMenus, setOpenMenus] = useState([]);
  const [openInnerMenus, setOpenInnerMenus] = useState([]);

  const closeSidebarOnMobile = () => {
    if (window.innerWidth <= 991) {
      setSidebarOpen(false);
    }
  };

  useEffect(() => {
    getAllSites();
  }, []);

  useEffect(() => {
    const currentPath = location.pathname;

    const shouldBeOpen = [];
    sidebarLinks.forEach((item) => {
      if (
        item.submenu &&
        item.submenu.some(
          (sub) =>
            currentPath.includes(sub.link) ||
            (sub.submenu &&
              sub.submenu.some((inner) => currentPath.includes(inner.link))),
        )
      ) {
        shouldBeOpen.push(item.title);
      }
    });
    setOpenMenus(shouldBeOpen);

    const innerShouldBeOpen = [];
    sidebarLinks.forEach((item) => {
      item.submenu?.forEach((sub) => {
        if (
          sub.submenu &&
          sub.submenu.some((inner) => currentPath.includes(inner.link))
        ) {
          innerShouldBeOpen.push(sub.title);
        }
      });
    });
    setOpenInnerMenus(innerShouldBeOpen);
  }, [location.pathname]);

  const getAllSites = () => {
    DataService.getOfficersById(userId)
      .then((response) => {
        if (response?.data?.data) {
          setIsOrgOfficer(Boolean(response.data.data.organizationId));
        }
        if (response?.data?.data?.assignSiteIds) {
          const sites = response.data.data.assignSiteIds;
          const subSites = sites.map((item) => ({
            title: `${item.clientId?.companyName} - ${item.siteName}`,
            link: `/dashboard/site-details/${item._id}`,
          }));
          setSiteSubLinks(subSites);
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
      title: "Availability",
      icon: Availability,
      link: "/dashboard/availability",
      submenu: [],
    },
    {
      title: "Chat",
      icon: ChatIcon,
      link: "/dashboard/chat",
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
      icon: Schedules,
      link: "/dashboard/view-schedule",
      submenu: [],
    },
    // {
    //   title: "Vacation Coverage",
    //   icon: VacationCoverageIcon,
    //   link: "/dashboard/vacation-coverage",
    //   submenu: [],
    // },
    {
      title: "Manage TimeSheets",
      icon: TimeIcon,
      link: "/dashboard/time-sheet",
      submenu: [],
    },
    // {
    //   title: "Manual TimeSheet",
    //   icon: TimeSheet,
    //   link: "/dashboard/manual-time-sheet",
    //   submenu: [],
    // },
    {
      title: "TimeSheet Files",
      icon: TimeSheet,
      link: "/dashboard/time-sheet-files",
      submenu: [],
    },
    {
      title: "Documents",
      icon: Documents,
      link: "#",
      submenu: [
        {
          title: "Handbook",
          link: "/dashboard/documents/hand-book",
        },
        {
          title: "W 4",
          link: "/dashboard/documents/w-4",
        },
        {
          title: "I 9",
          link: "/dashboard/documents/i-9",
        },
        {
          title: "Employee Record",
          link: "/dashboard/documents/employee-record",
        },
        {
          title: "Anti-harassment Policy",
          link: "/dashboard/documents/anti-harassment-policy",
        },
        {
          title: "Zero Tolerance Policy",
          link: "/dashboard/documents/zero-tolerance-policy",
        },
      ],
    },
    {
      title: "Disciplinary Actions",
      icon: Disciplinary,
      link: "/dashboard/disciplinary-actions",
      submenu: [],
    },
    {
      title: "Seperation Reports",
      icon: Seperation,
      link: "/dashboard/seperation-reports",
      submenu: [],
    },
  ];

  const handleToggle = (menuName) => {
    setOpenMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName],
    );
  };

  const handleInnerToggle = (menuName, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpenInnerMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName],
    );
  };

  const isMenuActive = (item) => {
    const currentPath = location.pathname;
    if (currentPath === item.link) return true;
    if (item.submenu?.some((sub) => currentPath === sub.link)) return true;
    if (
      item.submenu?.some((sub) =>
        sub.submenu?.some((inner) => currentPath === inner.link),
      )
    )
      return true;
    return false;
  };

  const isSubmenuActive = (subItem) => {
    return location.pathname === subItem.link;
  };

  const isInnerSubmenuActive = (innerItem) => {
    return location.pathname === innerItem.link;
  };

  return (
    <div className="site-deatils-sidebar-div position-relative">
      <i
        className="fas fa-times mobile-sidebar-close"
        onClick={closeSidebarOnMobile}
      ></i>
      <div className="logo-sec-site-page">
        <img src={logo} alt="Logo" />
      </div>

      <div className="main_sidebar_menu">
        {(isOrgOfficer
          ? sidebarLinks.filter((item) =>
              [
                "Edit Profile",
                "Chat",
                "View Sites",
                "View Schedule",
                "Manage TimeSheets",
                "TimeSheet Files",
              ].includes(item.title),
            )
          : sidebarLinks
        ).map((item, index) => (
          <div key={index} className={`${isMenuActive(item) ? "active" : ""}`}>
            <span
              className="outerLink"
              onClick={(e) => {
                e.stopPropagation();
                if (item.submenu?.length > 0) {
                  handleToggle(item.title);
                } else if (item.link !== "#") {
                  navigate(item.link);
                  closeSidebarOnMobile();
                }
              }}
            >
              <div className="outerLink-inner">
                <div className="icon">
                  <img src={item?.icon} alt="sidebarIcon" />
                </div>
                <div className="title">{item?.title}</div>
              </div>

              {item?.submenu?.length > 0 && (
                <span className="down_arrow">
                  <i
                    className={`fas ${
                      openMenus.includes(item.title)
                        ? "fa-chevron-down"
                        : "fa-chevron-right"
                    }`}
                  />
                </span>
              )}
            </span>

            {item?.submenu?.length > 0 && (
              <div
                className={`submenuSec ${
                  openMenus.includes(item.title) ? "open" : ""
                }`}
              >
                {item.submenu.map((sub, subIndex) => (
                  <div
                    key={subIndex}
                    className={`${isSubmenuActive(sub) ? "activeInner" : ""}`}
                    onClick={closeSidebarOnMobile}
                  >
                    {sub.submenu ? (
                      <>
                        <div
                          onClick={(e) => handleInnerToggle(sub.title, e)}
                          style={{ cursor: "pointer", marginBottom: "5px" }}
                        >
                          <span>{sub.title}</span>
                          <span className="down_arrow">
                            <i
                              className={`fas ${
                                openInnerMenus.includes(sub.title)
                                  ? "fa-chevron-down"
                                  : "fa-chevron-right"
                              }`}
                            />
                          </span>
                        </div>

                        {sub.submenu && (
                          <ul
                            className={`innerSubmenuSec ${
                              openInnerMenus.includes(sub.title) ? "open" : ""
                            }`}
                          >
                            {sub.submenu.map((inner, innerIndex) => (
                              <li
                                key={innerIndex}
                                className={
                                  isInnerSubmenuActive(inner)
                                    ? "bottomActive"
                                    : ""
                                }
                              >
                                <Link to={inner.link}>{inner.title}</Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <Link to={sub.link}>{sub.title}</Link>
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
