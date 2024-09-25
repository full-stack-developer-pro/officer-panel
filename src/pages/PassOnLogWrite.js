import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";

const PassOnLogWrite = () => {
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [fileData, setFileData] = useState([]);
  const [shift, setShift] = useState("");
  const [note, setNote] = useState("");

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  console.log(storedClientData);
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################
  useEffect(() => {
    document.title = "Pass On Log Write ";
  },[] );

  const handleButtonClick = () => {
    fileInputRef.current.click();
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

  const addPassOnLog = (e) => {
    e.preventDefault();
    setBtnloading(true);
    if (!shift) {
      toast.error("Post/Shift is required.");
      setBtnloading(false);
      return;
    }
    if (!shift) {
      toast.error("Note is required.");
      setBtnloading(false);
      return;
    }
    const formData = new FormData();
    formData.append("postShift", shift);
    formData.append("note", note);
    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addPassOnLog(formData)
      .then((response) => {
        setShift("");
        setNote("");
        setFileData([]);
        toast.success("Submitted successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Error Edit observation:", error);
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setFileData([]);
    setShift("");
    setNote("");
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Pass On Log Entry</h2>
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
          <p>Write to POL</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Post/Shift: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
              />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Note: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={note}
                onChange={(e) => setNote(e.target.value)}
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

        <div className="inner-shift-start-sec">
          <div className="left-side-shift-sec main-label-field"></div>
          <div className="right-side-shift-sec">
            <div className="bottom-form-btn">
              <button
                className="form-btn-submit pointer"
                onClick={addPassOnLog}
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

export default PassOnLogWrite;
