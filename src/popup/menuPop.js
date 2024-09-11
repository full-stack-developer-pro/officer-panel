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
    { title: "Incident", image: Incident, Link: "" },
    { title: "Maintenance", image: Maintenance, Link: "" },
    { title: " Checklist", image: Checklist, Link: "" },
    { title: "Write POL", image: PassWrite, Link: "" },
    { title: "Read POL - Write", image: PassResd, Link: "" },
    { title: "Parking", image: Parking, Link: "" },
    { title: "Temperature Log", image: Temperature, Link: "" },
    { title: " In", image: TruckIn, Link: "" },
    { title: "Out", image: Truckout, Link: "" },
    { title: "Orders", image: Orders, Link: "" },
    { title: "Visitor In", image: VisitorIn, Link: "" },
    { title: "Visitor Out", image: VisitorOut, Link: "" },
    { title: "Policy Manual", image: Policy, Link: "" },
    { title: "Request", image: Vocation, Link: "" },
    { title: "Vocation Review", image: VocationReview, Link: "" },
    { title: "Sign Out", image: logOut, Link: "" },
  ];
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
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
            <i class="fas fa-times"></i>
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
