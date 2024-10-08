import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const MaintenanceRequest = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [maintenanceTypeData, setMaintenanceTypeData] = useState([]);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [maintenanceType, setMaintenanceType] = useState("");
  const [whatType, setWhatType] = useState("");
  const [details, setDetails] = useState("");
  const [notified, setNotified] = useState("");
  const [emailClient, setEmailClient] = useState("");
  const [fileData, setFileData] = useState([]);

  const handleSelectEmailClient = (event) => {
    setEmailClient(event.target.value);
  };

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };
  useEffect(() => {
    document.title = "Maintenance Request";
  },[] );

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
    getMaintenanceTypes();
  }, []);

  const getMaintenanceTypes = () => {
    DataService.getMaintenanceType()
      .then((data) => {
        setMaintenanceTypeData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const addMaintenanceRequest = (e) => {
    e.preventDefault();
    setBtnloading(true);

    if (!maintenanceType) {
      toast.error("Maintenance Type is required.");
      setBtnloading(false);
      return;
    }
    if (!details) {
      toast.error("Details is required.");
      setBtnloading(false);
      return;
    }
    if (!emailClient) {
      toast.error("Email Client is required.");
      setBtnloading(false);
      return;
    }

    const formData = new FormData();
    formData.append("maintenanceTypeId", maintenanceType);
    formData.append("typeIfOther", whatType);
    formData.append("details", details);
    formData.append("notification", notified);
    formData.append("emailClient", emailClient);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }

    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addMaintenanceReport(formData)
      .then((response) => {
        setMaintenanceType("");
        setWhatType("");
        setDetails("");
        setNotified("");
        setEmailClient("");
        setFileData([]);
        toast.success("Submitted successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Error submitting incident report:", error);
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setFileData([]);
    setMaintenanceType("");
    setWhatType("");
    setDetails("");
    setNotified("");
    setEmailClient("");
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Maintenance Request</h2>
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
          <p>Maintenance Request</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Maintenance Type: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={maintenanceType}
                onChange={(e) => setMaintenanceType(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Maintenance type
                </option>
                {maintenanceTypeData && maintenanceTypeData.length > 0 ? (
                  maintenanceTypeData.map((item) => (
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
                className="main-input-field"
                type="text"
                value={whatType}
                onChange={(e) => setWhatType(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Details: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Notification</p>
        </div>
        <div className="observation-sec-officer">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Who has been notified?:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={notified}
                onChange={(e) => setNotified(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Email Client: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2 w-25"
                value={emailClient}
                onChange={handleSelectEmailClient}
              >
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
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

        <div className="inner-shift-start-sec">
          <div className="left-side-shift-sec main-label-field"></div>
          <div className="right-side-shift-sec">
            <div className="bottom-form-btn">
              <button
                className="form-btn-submit pointer"
                onClick={addMaintenanceRequest}
                disabled={btnloading}
              >
                {btnloading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  " submit"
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
    </>
  );
};

export default MaintenanceRequest;
