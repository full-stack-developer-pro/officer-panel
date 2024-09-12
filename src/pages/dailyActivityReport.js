import React, { useState, useRef } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const DailyActivityReport = () => {
  const fileInputRef = useRef(null);
  const [observationPop, setObservationPop] = useState(false);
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
    fileInputRef.current.value = null;
  };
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
          <button
            className="common-border pointer"
            onClick={(e) => setObservationPop(true)}
          >
            <i class="fas fa-plus-circle"></i> Add Observation
          </button>
        </div>
        <div className="Officer-details-bar">
          <p>Photos, Videos, Audio</p>
        </div>
        <div className="observation-sec-officer Photos-Videos-sec">
          <button
            className="common-border pointer "
            onClick={handleButtonClick}
          >
            <i class="fas fa-plus-circle"></i> Add Photo, <br />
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
        <div className="Officer-details-bar">
          <p>Relieving Officer Information</p>
        </div>
        <div className="Relieving-Officer-info-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Relieving Officer First Name:
                <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Relieving Officer Last Name:
                <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input className="main-input-field" type="text" />
            </div>
          </div>
          <div className="Officer-details-bar">
            <p>Additional Notes</p>
          </div>
          <div className="additionalnotes-sec">
            <div className="inner-shift-start-sec">
              <div className="left-side-shift-sec main-label-field">
                <label>Special Instructions:</label>
              </div>
              <div className="right-side-shift-sec">
                <textarea className="main-textarea-field" />
                <div className="bottom-form-btn">
                  <button className="form-btn-submit pointer">submit</button>
                  <button className="form-btn-submit pointer">
                    Clear Form
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {observationPop && (
        <AddObservation setObservationPop={setObservationPop} />
      )}
    </>
  );
};

export default DailyActivityReport;
