import React, { useState, useRef } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const TemperatureLog = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const onFileChangeCapture = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onloadend = (e) => {
      setMediaUrl(e.target.result);
    };
    if (selectedFile) {
      reader.readAsDataURL(selectedFile);
    }
  };
  const handleRemove = () => {
    setFile(null);
    setMediaUrl("");
    fileInputRef.current.value = null; // Clear the file input value
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Temperature Log</h2>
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
          <p>Temperature Log</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Equipment Type: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select className="main-select-field pointer mb-2 w-25">
                <option>option1</option>
                <option>option1</option>
                <option>option1</option>
              </select>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Other, What Type:</label>
            </div>
            <div className="right-side-shift-sec">
              {/* <input className="main-input-field w-25" type="datetime-local" /> */}
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Equipment ID:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              {/* <select className="main-select-field pointer mb-2 w-25">
                <option>option1</option>
                <option>option1</option>
                <option>option1</option>
              </select> */}
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Temperature:  <span className="required-icon"> * </span></label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input className="main-input-field w-25" type="number" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Humidity:</label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input className="main-input-field w-25" type="number" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Fuel Level:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>C02 Level:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
              <div className="bottom-form-btn">
                <button className="form-btn-submit pointer">submit</button>
                <button className="form-btn-submit pointer">Clear Form</button>
              </div>
            </div>
          </div>
          {/* <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Violation Type:</label>
            </div>
            <div className="right-side-shift-sec">
              <select className="main-select-field pointer mb-2 w-25">
                <option>option1</option>
                <option>option1</option>
                <option>option1</option>
              </select>
            </div>
          </div> */}
        </div>

        {/* <div className="additionalnotes-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field"></div>
            <div className="right-side-shift-sec"></div>
          </div>
        </div> */}
      </div>
    </>
  );
};

export default TemperatureLog;
