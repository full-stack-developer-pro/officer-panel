import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import daily from "../images/Daily Activity.png";
import Incident from "../images/Incident Report.png";
import Checklist from "../images/Incident checklist.png";
import Maintenance from "../images/maintanance.png";
import Parking from "../images/parking violation.png";
import PassWrite from "../images/pass write.png";
import PassResd from "../images/pass read.png";
import Policy from "../images/poilcy manual.png";
import Orders from "../images/Orders.png";
import Temperature from "../images/temperature.png";
import TruckIn from "../images/truck checkin.png";
import Truckout from "../images/truck checkout.png";
import Vocation from "../images/vacation request.png";
import VocationReview from "../images/vacation review.png";
import VisitorIn from "../images/visitor checkin.png";
import VisitorOut from "../images/visitor-logout.png";
import logOut from "../images/logout.png";

const MenuPopUp = ({ setMenuPop }) => {
  const siteDetailsData = [
    { title: "Daily", image: daily, Link: "/dailyactivity-report" },
    { title: "Tour Tracker", image: Parking, Link: "/tour-tracker" },
    { title: "Incident", image: Incident, Link: "/incident-report" },
    { title: "Maintenance", image: Maintenance, Link: "/maintenance-request" },
    { title: " Checklist", image: Checklist, Link: "/incident-checklist" },
    { title: "Write POL", image: PassWrite, Link: "/pass-on-log" },
    { title: "Read POL", image: PassResd, Link: "/pass-on-log-read" },
    { title: "Parking", image: Parking, Link: "/parking-violation" },
    { title: "Temperature", image: Temperature, Link: "/temperature-log" },
    { title: " In", image: TruckIn, Link: "/truck-log" },
    { title: "Out", image: Truckout, Link: "/truck-log-out" },
    { title: "Orders", image: Orders, Link: "/post-orders" },
    { title: "Visitor In", image: VisitorIn, Link: "/visitor-log" },
    { title: "Visitor Out", image: VisitorOut, Link: "/visitor-log-out" },
    { title: "Policy Manual", image: Policy, Link: "/policy-manual" },
    { title: "Request", image: Vocation, Link: "/vacation-request" },
    {
      title: "Vocation Review",
      image: VocationReview,
      Link: "/vacation-request-review",
    },
    { title: "Sign Out", image: logOut, Link: "" },
  ];
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("wTestI");
    localStorage.removeItem("shfthn78");
    localStorage.removeItem("lastScan");
    window.location.href = "/";
  };
  const handleOptionClick = (title) => {
    if (title === "Sign Out") {
      logout();
    }
  };
  return (
    <>
      <div className="main-popup-sec ">
        <div className="inner-main-popup-sec main-pop-menu">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Menu</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={(e) => setMenuPop(false)}
          >
            <i className="fas fa-times"></i>
          </div>
          <div className="menu-pop-flex">
            {siteDetailsData.map((detail, index) => (
              <>
                <div
                  className="menu-popup-content pointer"
                  key={index}
                  onClick={() => handleOptionClick(detail.title)}
                >
                  <Link to={detail?.Link}>
                    <img src={detail.image} alt={`${detail.title} `} />
                    <p>{detail.title}</p>
                  </Link>
                </div>
              </>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default MenuPopUp;
