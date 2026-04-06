import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const HourlyReport = () => {
  const fileInputRef = useRef(null);
  const [notes, setNotes] = useState("");
  const [fileData, setFileData] = useState([]);
  const [btnloading, setBtnloading] = useState(false);

  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    document.title = "Hourly Report";
  }, []);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const imageFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (imageFiles.length === 0) {
      toast.error("Only image files are allowed.");
      return;
    }

    const remaining = 5 - fileData.length;
    if (remaining <= 0) {
      toast.error("Maximum 5 images allowed.");
      return;
    }

    const filesToAdd = imageFiles.slice(0, remaining);
    if (imageFiles.length > remaining) {
      toast.warning(`Only ${remaining} more image(s) can be added.`);
    }

    filesToAdd.forEach((file) => {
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

  const addHourlyReport = (e) => {
    e.preventDefault();
    setBtnloading(true);

    if (!notes.trim()) {
      toast.error("Notes field is required.");
      setBtnloading(false);
      return;
    }

    if (fileData.length === 0) {
      toast.error("At least one image attachment is required.");
      setBtnloading(false);
      return;
    }

    const formData = new FormData();
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("notes", notes);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }

    DataService.createHourlyReport(formData)
      .then((response) => {
        setNotes("");
        setFileData([]);
        toast.success("Hourly report submitted successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Error submitting hourly report:", error);
        toast.error(
          error?.response?.data?.message ||
            "Submission failed. Please try again.",
        );
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setNotes("");
    setFileData([]);
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Hourly Report</h2>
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
          <p>Hourly Report</p>
        </div>

        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Notes:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter your notes here..."
                rows={5}
              />
            </div>
          </div>
        </div>

        <div className="Officer-details-bar">
          <p>Attachments (Images Only - Max 5)</p>
        </div>
        <div
          className="observation-sec-officer Photos-Videos-sec"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {fileData.length > 0 && (
            <div
              className="selected-file-sec"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              {fileData.map((data, index) => (
                <div
                  key={index}
                  className="inner-sec-select-files"
                  style={{ marginBottom: "0px" }}
                >
                  <img
                    src={data.url}
                    alt="Selected"
                    style={{ paddingBottom: "0px" }}
                  />
                  <div
                    className="remove-file-btn"
                    style={{
                      position: "absolute",
                      top: "-10px",
                      right: "-10px",
                      left: "auto",
                      zIndex: "1",
                    }}
                  >
                    <i
                      className="fas fa-times-circle"
                      style={{
                        color: "red",
                        fontSize: "25px",
                        cursor: "pointer",
                        backgroundColor: "white",
                        borderRadius: "50%",
                      }}
                      onClick={() => handleRemove(index)}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            className="common-border pointer"
            onClick={handleButtonClick}
            disabled={fileData.length >= 5}
            style={{ margin: "0 auto" }}
          >
            <i className="fas fa-plus-circle"></i> Add Photo
          </button>
          {fileData.length >= 5 && (
            <p
              style={{
                color: "red",
                marginTop: "5px",
                fontSize: "12px",
                textAlign: "center",
              }}
            >
              Maximum 5 images reached.
            </p>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          accept="image/*"
          multiple
          onChangeCapture={onFileChangeCapture}
        />

        <div className="inner-shift-start-sec">
          <div className="left-side-shift-sec main-label-field"></div>
          <div className="right-side-shift-sec">
            <div className="bottom-form-btn">
              <button
                className="form-btn-submit pointer"
                onClick={addHourlyReport}
                disabled={btnloading}
              >
                {btnloading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HourlyReport;
