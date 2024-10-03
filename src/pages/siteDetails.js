import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../images/logo.png";
import clock from "../images/icon_clock.png";
import daily from "../images/Daily Activity.png";
import Field from "../images/field inspection.png";
import Incident from "../images/Incident Report.png";
import Checklist from "../images/Incident checklist.png";
import Maintenance from "../images/maintanance.png";
import Parking from "../images/parking violation.png";
import ParkingSearch from "../images/parking search.png";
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
import ClockPopUp from "../popup/clockPopUp";

const SiteDetails = () => {
  const [clockPopUp, setClockPopUp] = useState(false);
  useEffect(() => {
    document.title = "Site Details";
  }, []);
  const siteDetailsData = [
    { title: "Clock In / Out", image: clock },
    {
      title: "Daily Activity Report",
      image: daily,
      Link: "/dailyactivity-report",
    },
    { title: "Field Inspection", image: Field, Link: "/field-inspection" },
    {
      title: "Incident Report",
      image: Incident,
      Link: "/incident-report",
    },
    {
      title: "Incident Checklist",
      image: Checklist,
      Link: "/incident-checklist",
    },
    {
      title: "Maintenance Report",
      image: Maintenance,
      Link: "/maintenance-request",
    },
    {
      title: "Parking Violation",
      image: Parking,
      Link: "/parking-violation",
    },
    {
      title: "Parking Violation Search",
      image: ParkingSearch,
      Link: "/parking-violation-search",
    },
    {
      title: "Pass On Log - Write",
      image: PassWrite,
      Link: "/pass-on-log",
    },
    {
      title: "Pass On Log - Read",
      image: PassResd,
      Link: "/pass-on-log-read",
    },
    { title: "Policy Manual", image: Policy, Link: "/policy-manual" },
    { title: "Post Orders", image: Orders, Link: "/post-orders" },
    {
      title: "Temperature Log",
      image: Temperature,
      Link: "/temperature-log",
    },
    {
      title: "Truck Check - In",
      image: TruckIn,
      Link: "/truck-log",
    },
    {
      title: "Truck Check - Out",
      image: Truckout,
      Link: "/truck-log-out",
    },
    {
      title: "Vocation Request",
      image: Vocation,
      Link: "/vacation-request",
    },
    {
      title: "Vocation Review",
      image: VocationReview,
      Link: "/vacation-request-review",
    },
    {
      title: "Visitor Check In",
      image: VisitorIn,
      Link: "/visitor-log",
    },
    {
      title: "Visitor Check Out",
      image: VisitorOut,
      Link: "/visitor-log-out",
    },
    { title: "Sign Out", image: logOut, Link: "#" },
  ];

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    window.location.href = "/";
  };
  const handleOptionClick = (title) => {
    console.log("I am called");
    if (title === "Sign Out") {
      logout();
    }
  };
  return (
    <>
      <div className="main-sec-site-details">
        <div className="logo-sec-site-page">
          <img src={logo} alt="Logo" />
        </div>
        {siteDetailsData.map((detail, index) => (
          <div
            className="site-details-list-sec"
            key={index}
            onClick={() => handleOptionClick(detail.title)}
          >
            {detail?.Link ? (
              <Link to={detail?.Link}>
                <div className="inner-sec-site-details-list">
                  <h3>{detail.title}</h3>
                  <img src={detail.image} alt={`${detail.title} icon`} />
                </div>
              </Link>
            ) : (
              <>
                <div
                  className="inner-sec-site-details-list"
                  onClick={() => setClockPopUp(true)}
                >
                  <h3>{detail.title}</h3>
                  <img src={detail.image} alt={`${detail.title} icon`} />
                </div>
                {clockPopUp && <ClockPopUp popupClose={setClockPopUp} />}
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default SiteDetails;
