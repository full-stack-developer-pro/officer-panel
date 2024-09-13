import React, { useState, useRef } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const VacationRequest = () => {
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Vacation Request</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
            <table className="officer-detail-table">
              <tbody>
                <tr>
                  <td className="td-text">Officer :</td>
                  <td className="td-text2">Officer </td>
                </tr>
                <tr>
                  <td className="td-text">Client :</td>
                  <td className="td-text2">Officer </td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">Officer </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Phone:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="number" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Email:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="email" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Start Date:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field w-25" type="date" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                End Date: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input className="main-input-field w-25" type="date" />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Reason:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
              <div className="bottom-form-btn">
                <button className="form-btn-submit pointer">submit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VacationRequest;
