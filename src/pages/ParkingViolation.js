import React, { useState, useRef } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const ParkingViolation = () => {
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
          <h2 className="heading-color-landing ">Parking Violation</h2>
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
          <p>Parking Violation Info</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Violator First Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Violator Last Name:</label>
            </div>
            <div className="right-side-shift-sec">
              {/* <input className="main-input-field w-25" type="datetime-local" /> */}
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Vehicle Make:<span className="required-icon"> * </span>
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
              <label>
                Model: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                LP#: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>VIN:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Vehicle Color:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Violation Type: <span className="required-icon"> * </span>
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
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Violation #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Location:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Fine:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Was Vehicle Towed?:<span className="required-icon"> * </span>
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
              <label>
                Detail:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea className="main-textarea-field" />
            </div>
          </div>
        </div>

        <div className="Officer-details-bar">
          <p>Photos, Videos, Audio</p>
        </div>
        <div className="observation-sec-officer Photos-Videos-sec">
          <button className="common-border pointer" onClick={handleButtonClick}>
            <i className="fas fa-plus-circle"></i> Add Photo, <br />
            video, or Audio
          </button>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChangeCapture={onFileChangeCapture}
        />
        {file && (
          <div className="selected-file-sec">
            {file.type.startsWith("image/") && (
              <>
                <img src={mediaUrl} alt="Selected" />
                <hr className="under-line-sec" />
              </>
            )}
            {file.type.startsWith("video/") && (
              <>
                <video controls width="500" src={mediaUrl}>
                  Your browser does not support the video tag.
                </video>
                <hr className="under-line-sec" />
              </>
            )}
            {file.type.startsWith("audio/") && (
              <>
                <audio controls>
                  <source src={mediaUrl} type={file.type} />
                  Your browser does not support the audio element.
                </audio>
                <hr className="under-line-sec" />
              </>
            )}
            <div className="remove-file-btn">
              <button
                onClick={handleRemove}
                className="remove-button common-border"
              >
                Remove
              </button>
            </div>
          </div>
        )}

        <div className="additionalnotes-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field"></div>
            <div className="right-side-shift-sec">
              <div className="bottom-form-btn">
                <button className="form-btn-submit pointer">submit</button>
                <button className="form-btn-submit pointer">Clear Form</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ParkingViolation;
