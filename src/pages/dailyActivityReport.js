import React from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";

const DailyActivityReport = () => {
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Daily Activity Report</h2>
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
          <p>Shift Start Notes</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Post/Shift:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Special Instructions:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea className="main-textarea-field" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Post Items Received:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea className="main-textarea-field" />
            </div>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Observations</p>
          <p>
            For every observations, click the "Add Observation" button below.
          </p>
        </div>
        <div className="observation-sec-officer">
          <button className="common-border pointer">
            <i class="fas fa-plus-circle"></i> Add Observation
          </button>
        </div>
        <div className="Officer-details-bar">
          <p>Photos, Videos, Audio</p>
        </div>
        <div className="observation-sec-officer Photos-Videos-sec">
          <button className="common-border pointer">
            <i class="fas fa-plus-circle"></i> Add Photo, <br /> <br />
            video, or Audio
          </button>
        </div>
        <div className="Officer-details-bar">
          <p>Relieving Officer Information</p>
        </div>
        <div className="Relieving-Officer-info-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Relieving Officer First Name:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Relieving Officer Last Name:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DailyActivityReport;
