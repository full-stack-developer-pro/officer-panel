import React, { useState, useRef,useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const IncidentChecklist = () => {
  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################
  useEffect(() => {
    document.title = "Incident Checklist ";
  },[] );

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Incident Checklist</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
            <tbody>
              <tr>
                <td className="td-text">Officer :</td>
                <td className="td-text2">
                  {storedUserData?.firstName} {storedUserData?.lastName}
                </td>
              </tr>
              <tr>
                <td className="td-text">Client :</td>
                <td className="td-text2">{storedClientData?.tCN} </td>
              </tr>
              <tr>
                <td className="td-text">Site :</td>
                <td className="td-text2">{storedClientData?.tstN} </td>
              </tr>
            </tbody>
          </div>
        </div>
        <div className="incident-checklist">
          <p>Follow the instructions below for each incident type</p>
        </div>
      </div>
    </>
  );
};

export default IncidentChecklist;
