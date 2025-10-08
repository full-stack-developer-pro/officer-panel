import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";

const DailyActivityReport = () => {
  const fileInputRef = useRef(null);
  const [observationPop, setObservationPop] = useState(false);
  const [editObserPop, setEditObserPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [obserVationData, setObserVationData] = useState([]); // Local list of observations
  const [obserVationTypeData, setObserVationTypeData] = useState([]);
  const [selectedObservationType, setSelectedObservationType] = useState("");
  const [comments, setComments] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  const [shift, setShift] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [postItems, setPostItems] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [officerLastName, setOfficerLastName] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [fileData, setFileData] = useState([]);

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    document.title = "Daily Activity Report";
    getObservationsTypes();
  }, []);

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);
    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData((prev) => [...prev, { file, url: event.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemove = (index) => {
    setFileData((prevData) => prevData.filter((_, i) => i !== index));
  };

  const getObservationsTypes = () => {
    DataService.getObservationType()
      .then((data) => {
        setObserVationTypeData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  // Add or update local observation
  const handleSaveObservation = () => {
    if (!selectedObservationType || !comments) {
      alert("Please fill all required fields");
      return;
    }

    const newObservation = {
      observationTypeId: selectedObservationType,
      comments,
      createdAt: new Date(),
      tempId: Date.now(),
    };

    if (editingIndex !== null) {
      setObserVationData((prev) =>
        prev.map((obs, i) => (i === editingIndex ? newObservation : obs))
      );
      setEditingIndex(null);
    } else {
      setObserVationData((prev) => [...prev, newObservation]);
    }

    setSelectedObservationType("");
    setComments("");
    setObservationPop(false);
    setEditObserPop(false);
  };

  const handleEditFuc = (index) => {
    const obs = obserVationData[index];
    setSelectedObservationType(obs.observationTypeId);
    setComments(obs.comments);
    setEditingIndex(index);
    setEditObserPop(true);
  };

  const deleteObservation = (index) => {
    setObserVationData((prev) => prev.filter((_, i) => i !== index));
  };

  const addDailyActivity = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // if (!shift || !postItems || !officerName || !officerLastName) {
    //   toast.error("Please fill all required fields");
    //   setBtnloading(false);
    //   return;
    // }

    const formData = new FormData();
    formData.append("postShift", shift);
    formData.append("specialInstructions", specialInstructions);
    formData.append("postItemsReceived", postItems);
    formData.append("emailSendToClient", sendEmail);
    obserVationData.forEach((item, index) => {
      formData.append(
        `observations[${index}][observationTypeId]`,
        item.observationTypeId
      );
      formData.append(`observations[${index}][comment]`, item.comments);
    });

    fileData.forEach(({ file }) => formData.append("attachments", file));
    formData.append("relievingOfficerFirstName", officerName);
    formData.append("relievingOfficerLastName", officerLastName);
    formData.append("additionalNotes", additionalNotes);
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);

    DataService.addDailyActivity(formData)
      .then(() => {
        toast.success("Submitted successfully!");
        setShift("");
        setSpecialInstructions("");
        setPostItems("");
        setOfficerName("");
        setOfficerLastName("");
        setAdditionalNotes("");
        setFileData([]);
        setObserVationData([]);
        setBtnloading(false);
      })
      .catch(() => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setShift("");
    setSpecialInstructions("");
    setPostItems("");
    setFileData([]);
    setOfficerName("");
    setOfficerLastName("");
    setAdditionalNotes("");
    setObserVationData([]);
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        {/* Top Bar */}
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing">Daily Activity Report</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>

        {/* Officer & Site Info */}
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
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
                <td className="td-text2">{storedClientData?.tCN}</td>
              </tr>
              <tr>
                <td className="td-text">Site :</td>
                <td className="td-text2">{storedClientData?.tstN}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Shift Start Notes */}
        <div className="Officer-details-bar">
          <p>Shift Start Notes</p>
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
              <label>Special Instructions:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Post Items Received:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={postItems}
                onChange={(e) => setPostItems(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Observations */}
        <div className="Officer-details-bar">
          <p>Observations</p>
          <p>
            For every observation, click the "Add Observation" button below.
          </p>
        </div>
        <div className="observation-get-sec">
          {obserVationData.length > 0 ? (
            obserVationData.map((item, index) => (
              <div key={index} className="inner-observation-get-sec">
                <div className="sub-inner-observation-get-sec">
                  <div className="left-side-observation-get">
                    <h6>
                      {obserVationTypeData.find(
                        (t) => t._id === item.observationTypeId
                      )?.typeName || "No Title"}
                    </h6>
                    <h5>
                      {moment(item.createdAt).format("DD/MM/YYYY HH:mm A")}
                    </h5>
                  </div>
                  <div className="right-side-observation-get">
                    <button onClick={() => deleteObservation(index)}>
                      <i className="fas fa-times"></i> Remove
                    </button>
                    <button onClick={() => handleEditFuc(index)}>
                      <i className="fas fa-pencil-alt"></i> Edit
                    </button>
                  </div>
                </div>
                <p>{item.comments}</p>
              </div>
            ))
          ) : (
            <p className="text-center mt-2 mb-1">No observations added yet</p>
          )}
        </div>
        <div className="observation-sec-officer">
          <button
            className="common-border pointer m-auto"
            onClick={() => setObservationPop(true)}
          >
            <i className="fas fa-plus-circle"></i> Add Observation
          </button>
        </div>

        {/* Files Section */}
        <div className="Officer-details-bar">
          <p>Photos, Videos, Audio</p>
        </div>
        <div className="observation-sec-officer Photos-Videos-sec">
          <button
            className="common-border pointer m-auto"
            onClick={handleButtonClick}
          >
            <i className="fas fa-plus-circle"></i> Add Photo, <br /> video, or
            Audio
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          style={{ display: "none" }}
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
                    <video controls width="500" src={data.url}></video>
                    <hr className="under-line-sec" />
                  </>
                )}
                {data.file.type.startsWith("audio/") && (
                  <>
                    <audio controls>
                      <source src={data.url} type={data.file.type} />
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

        {/* Officer Info & Notes */}
        <div className="Officer-details-bar">
          <p>Relieving Officer Information</p>
        </div>
        <div className="Relieving-Officer-info-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Relieving Officer First Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Relieving Officer Last Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                value={officerLastName}
                onChange={(e) => setOfficerLastName(e.target.value)}
              />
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
                <textarea
                  className="main-textarea-field"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                />
                <div className="bottom-form-btn">
                  <button
                    className="form-btn-submit pointer"
                    onClick={addDailyActivity}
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
      </div>

      {/* Add / Edit Observation Popup */}
      {(observationPop || editObserPop) && (
        <div className="main-popup-sec">
          <div className="inner-main-popup-sec">
            <div className="top-bar-pop-up">
              <h6 className="heading-color">Add Observation</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={() => {
                setObservationPop(false);
                setEditObserPop(false);
              }}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="pop-up-content">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveObservation();
                }}
              >
                <div className="Observation-pop-sec">
                  <div className="inner-Observation-pop-sec d-flex ">
                    <div className="left-side-observation">
                      <div className="main-label-field text-end">
                        <label className="mb-2">Type of Observation:</label>
                        <label className="mb-2">Comments:</label>
                      </div>
                    </div>
                    <div className="right-side-observation">
                      <div>
                        <select
                          className="main-select-field pointer mb-2"
                          value={selectedObservationType}
                          onChange={(e) =>
                            setSelectedObservationType(e.target.value)
                          }
                          required
                        >
                          <option value="" disabled>
                            Select observation type
                          </option>
                          {obserVationTypeData.map((observation) => (
                            <option
                              key={observation._id}
                              value={observation._id}
                            >
                              {observation.typeName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <textarea
                          className="main-textarea-field mb-2 w-100"
                          value={comments}
                          onChange={(e) => setComments(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <button
                          type="submit"
                          className="common-border btn-padding"
                        >
                          Submit
                        </button>
                        <button
                          type="button"
                          className="common-border btn-padding"
                          onClick={() => {
                            setObservationPop(false);
                            setEditObserPop(false);
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DailyActivityReport;
