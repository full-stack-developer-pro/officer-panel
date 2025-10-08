import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const TruckLog = () => {
  const fileInputRef = useRef(null);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);

  // ###############################################################

  const [company, setCompany] = useState("");
  const [driver, setDriver] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [tractor, setTractor] = useState("");
  const [lP, setLP] = useState("");
  const [vIN, setVIN] = useState("");
  const [trailerIn, setTrailerIn] = useState("");
  const [seal, setSeal] = useState("");
  const [dockBy, setDockBy] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };
  useEffect(() => {
    document.title = "Truck Log";
  }, []);

  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const updatedFileData = selectedFiles.map((file) => {
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData((prevData) => [
          ...prevData,
          { file, url: event.target.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemove = (index) => {
    setFileData((prevData) => prevData.filter((_, i) => i !== index));
  };

  const addTruckLog = (e) => {
    e.preventDefault();
    setBtnloading(true);
    // if (!company) {
    //   toast.error("Company is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!driver) {
    //   toast.error("Driver is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!tractor) {
    //   toast.error("Tractor is required.");
    //   setBtnloading(false);
    //   return;
    // }
    const formData = new FormData();
    formData.append("company", company);
    formData.append("inDriver", driver);
    formData.append("tractorNumber", tractor);
    formData.append("LPNumber", lP);
    formData.append("emailSendToClient", sendEmail);
    formData.append("VIN", vIN);
    formData.append("inTrailerNumber", trailerIn);
    formData.append("inSealNumber", seal);
    formData.append("dockBayNumber", dockBy);
    formData.append("inNotes", notes);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addTruckLog(formData)
      .then((response) => {
        setFileData([]);

        toast.success("Submitted successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setFileData([]);
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Truck Log</h2>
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
            </table>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Truck Check-In</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Send Report Email to Client?</label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field"
                value={sendEmail ? "yes" : "no"}
                onChange={(e) => setSendEmail(e.target.value === "yes")}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Company:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Driver:</label>
            </div>
            <div className="right-side-shift-sec">
              {/* <input className="main-input-field w-25" type="datetime-local" /> */}
              <input
                className="main-input-field"
                type="text"
                value={driver}
                onChange={(e) => setDriver(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Tractor #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={tractor}
                onChange={(e) => setTractor(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>LP #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={lP}
                onChange={(e) => setLP(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>VIN:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={vIN}
                onChange={(e) => setVIN(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Trailer # In:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={trailerIn}
                onChange={(e) => setTrailerIn(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Seal #</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={seal}
                onChange={(e) => setSeal(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Dock / Bay #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={dockBy}
                onChange={(e) => setDockBy(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Notes:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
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
          multiple
          onChangeCapture={onFileChangeCapture}
        />
        {fileData.length > 0 && (
          <div className="selected-file-sec">
            {fileData.map((data, index) => (
              <div key={index} className="inner-sec-select-files">
                {data.file.type.startsWith("image/") && (
                  <>
                    <img src={data.url} alt="Selected" />
                    <hr className="under-line-sec" />
                  </>
                )}
                {data.file.type.startsWith("video/") && (
                  <>
                    <video controls width="500" src={data.url}>
                      Your browser does not support the video tag.
                    </video>
                    <hr className="under-line-sec" />
                  </>
                )}
                {data.file.type.startsWith("audio/") && (
                  <>
                    <audio controls>
                      <source src={data.url} type={data.file.type} />
                      Your browser does not support the audio element.
                    </audio>
                    <hr className="under-line-sec" />
                  </>
                )}
                <div className="remove-file-btn">
                  <button
                    onClick={() => handleRemove(index)}
                    className="remove-button common-border"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="additionalnotes-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field"></div>
            <div className="right-side-shift-sec">
              <div className="bottom-form-btn">
                <button
                  className="form-btn-submit pointer"
                  onClick={addTruckLog}
                  disabled={btnloading}
                >
                  {btnloading ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    "Submit"
                  )}
                </button>
                <button
                  className="form-btn-submit pointer"
                  onClick={handleClearAll}
                >
                  Clear Form
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TruckLog;
