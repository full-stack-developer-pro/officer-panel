import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const VisitorLog = () => {
  const fileInputRef = useRef(null);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);
  const [visitorIdData, setVisitorIdData] = useState([]);
  const [sendEmail, setSendEmail] = useState(true);

  // ###############################################################

  const [visitorName, setVisitorName] = useState("");
  const [destination, setDestination] = useState("");
  const [whatType, setWhatType] = useState("");
  const [badge, setBadge] = useState("");
  const [lP, setLP] = useState("");
  const [temperature, setTemperature] = useState("");
  const [company, setCompany] = useState("");
  const [entryNotes, setEntryNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [selectedVisitorId, setSelectedVisitorId] = useState("");
  const [faceCovering, setFaceCovering] = useState("");

  useEffect(() => {
    document.title = "Visitor Log";
  }, []);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleSelectVehicleTowed = (event) => {
    setFaceCovering(event.target.value);
  };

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

  useEffect(() => {
    getVisitorIdType();
  }, []);

  const getVisitorIdType = () => {
    DataService.getVisitorIdType()
      .then((data) => {
        setVisitorIdData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Parking Violation types:", error);
      });
  };
  const addVisitorLog = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // if (!visitorName) {
    //   toast.error("Visitor Name is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!destination) {
    //   toast.error("Destination is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!selectedVisitorId) {
    //   toast.error("Type of ID is required.");
    //   setBtnloading(false);
    //   return;
    // }

    const formData = new FormData();
    formData.append("visitorName", visitorName);
    formData.append("destination", destination);
    formData.append("visitorIdTypeId", selectedVisitorId);
    formData.append("typeIfOther", whatType);
    formData.append("badgeNumber", badge);
    formData.append("emailSendToClient", sendEmail);
    formData.append("LPNumber", lP);
    formData.append("temperature", temperature);
    formData.append("faceCovering", faceCovering);
    formData.append("company", company);
    formData.append("inNotes", entryNotes);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addVisitorLog(formData)
      .then((response) => {
        setFileData([]);
        setVisitorName("");
        setDestination("");
        setSelectedVisitorId("");
        setWhatType("");
        setBadge("");
        setLP("");
        setTemperature("");
        setFaceCovering("");
        setCompany("");
        setEntryNotes("");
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
    setVisitorName("");
    setDestination("");
    setSelectedVisitorId("");
    setWhatType("");
    setBadge("");
    setLP("");
    setTemperature("");
    setFaceCovering("");
    setCompany("");
    setEntryNotes("");
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Visitor Log</h2>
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
          <p>Visitor Information</p>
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
              <label>Visitor Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Destination:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Type of ID:</label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2 "
                value={selectedVisitorId}
                onChange={(e) => setSelectedVisitorId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Violation type
                </option>
                {visitorIdData && visitorIdData.length > 0 ? (
                  visitorIdData.map((item) => (
                    <option key={item?._id} value={item?._id}>
                      {item?.typeName}
                    </option>
                  ))
                ) : (
                  <option disabled>No options available</option>
                )}
              </select>
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Other, What Type:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={whatType}
                onChange={(e) => setWhatType(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Badge #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>LP #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={lP}
                onChange={(e) => setLP(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field ">
              <label>Temperature:</label>
            </div>
            <div className="right-side-shift-sec show-arrows ">
              <input
                className="main-input-field "
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Face Covering:</label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2 "
                value={faceCovering}
                onChange={handleSelectVehicleTowed}
              >
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Company:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field  "
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Entry Notes:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={entryNotes}
                onChange={(e) => setEntryNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="Officer-details-bar">
            <p>Photos, Videos, Audio</p>
          </div>
          <div className="observation-sec-officer Photos-Videos-sec">
            <button
              className="common-border pointer"
              onClick={handleButtonClick}
            >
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

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field"></div>
            <div className="right-side-shift-sec">
              <div className="bottom-form-btn">
                <button
                  className="form-btn-submit pointer"
                  onClick={addVisitorLog}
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

export default VisitorLog;
