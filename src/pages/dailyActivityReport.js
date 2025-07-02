import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";
import DataService from "../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";

const DailyActivityReport = () => {
  const fileInputRef = useRef(null);
  const [observationPop, setObservationPop] = useState(false);
  const [editObserPop, setEditObserPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [obserVationData, setObserVationData] = useState([]);
  const [obserVationDataById, setObserVationDataById] = useState([]);
  const [obserVationTypeData, setObserVationTypeData] = useState([]);
  const [selectedObservationType, setSelectedObservationType] = useState("");
  const [comments, setComments] = useState("");
  const [shift, setShift] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [postItems, setPostItems] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [officerLastName, setOfficerLastName] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [obserId, setObserId] = useState(null);
  const [fileData, setFileData] = useState([]);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  useEffect(() => {
    document.title = "Daily Activity Report";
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

  useEffect(() => {
    getObservations();
    getObservationsType();
  }, []);
  const getObservationsType = () => {
    DataService.getObservationType()
      .then((data) => {
        setObserVationTypeData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const getObservations = () => {
    DataService.getAllObserVation()
      .then((data) => {
        setObserVationData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const deleteObservation = (id) => {
    setLoading(true);
    DataService.deleteObserVation(id).then(
      () => {
        // toast.success("Observation List deleted successfully!");
        getObservations();
        setLoading(false);
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        setLoading(false);
        toast.error(resMessage, {});
      }
    );
  };

  const handleEditObserSubmit = (e) => {
    e.preventDefault();
    const data = {
      observationTypeId: selectedObservationType,
      comments: comments,
    };
    DataService.updateObserVationForm(obserId, data)
      .then((response) => {
        console.log("Observation Edit successfully:", response.data);
        setEditObserPop(false);
        getObservations();
      })
      .catch((error) => {
        console.error("Error Edit observation:", error);
      });
  };

  const getObservationsById = (id) => {
    DataService.getAllObserVationById(id)
      .then((data) => {
        setObserVationDataById(data?.data?.data);
        setSelectedObservationType(data?.data?.data?.observationTypeId || "");
        setComments(data?.data?.data?.comments || "");
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };
  const handleEditFuc = (id) => {
    setObserId(id);
    getObservationsById(id);
    setEditObserPop(true);
  };

  const addDailyActivity = (e) => {
    e.preventDefault();
    setBtnloading(true);
    if (!shift) {
      toast.error("Post/Shift  is required.");
      setBtnloading(false);
      return;
    }
    if (!postItems) {
      toast.error("Post Items Received is required.");
      setBtnloading(false);
      return;
    }
    if (!officerName) {
      toast.error("Relieving Officer First Name is required.");
      setBtnloading(false);
      return;
    }
    if (!officerLastName) {
      toast.error("Relieving Officer Last Name is required.");
      setBtnloading(false);
      return;
    }
    const formData = new FormData();
    formData.append("postShift", shift);
    formData.append("specialInstructions", specialInstructions);
    formData.append("postItemsReceived", postItems);
    if (obserVationData && obserVationData.length > 0) {
      obserVationData.forEach((item, index) => {
        formData.append(`observations[${index}]`, item._id);
      });
    }
    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }
    formData.append("relievingOfficerFirstName", officerName);
    formData.append("relievingOfficerLastName", officerLastName);
    formData.append("additionalNotes", additionalNotes);
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addDailyActivity(formData)
      .then((response) => {
        setShift("");
        setSpecialInstructions("");
        setPostItems("");
        // setObserVationData([]);
        setFileData([]);
        setOfficerName("");
        setOfficerLastName("");
        setAdditionalNotes("");
        toast.success("Submitted successfully!");
        getObservations();
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Error Edit observation:", error);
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
              <label>
                Post Items Received:<span className="required-icon"> * </span>
              </label>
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
        <div className="Officer-details-bar">
          <p>Observations</p>
          <p>
            For every observations, click the "Add Observation" button below.
          </p>
        </div>
        <div className="observation-get-sec">
          {obserVationData && obserVationData.length > 0 ? (
            obserVationData.map((item, index) => (
              <div key={index} className="inner-observation-get-sec">
                <div className="sub-inner-observation-get-sec">
                  <div className="left-side-observation-get">
                    <h6>{item?.observationTypeId?.typeName || "No Title"}</h6>
                    <h5>
                      {item.createdAt
                        ? moment(item.createdAt).format("DD/MM/YYYY HH:mm A")
                        : "No Date"}
                    </h5>
                  </div>
                  <div className="right-side-observation-get">
                    <button onClick={() => deleteObservation(item?._id)}>
                      <i className="fas fa-times"></i> Remove
                    </button>
                    <button onClick={() => handleEditFuc(item?._id)}>
                      <i className="fas fa-pencil-alt"></i> Edit
                    </button>
                  </div>
                </div>
                <p>{item?.comments || "No Description"}</p>
              </div>
            ))
          ) : (
            <p>No observations found</p>
          )}
        </div>
        <div className="observation-sec-officer">
          <button
            className="common-border pointer"
            onClick={(e) => setObservationPop(true)}
          >
            <i className="fas fa-plus-circle"></i> Add Observation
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
              <input
                className="main-input-field"
                type="text"
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
              />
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
              <input
                className="main-input-field"
                type="text"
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
      {observationPop && (
        <AddObservation
          setObservationPop={setObservationPop}
          getObservations={getObservations}
        />
      )}
      {editObserPop && (
        <div className="main-popup-sec">
          <div className="inner-main-popup-sec">
            <div className="top-bar-pop-up">
              <h6 className="heading-color">Add Observation</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={() => setEditObserPop(false)}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="pop-up-content">
              <form onSubmit={handleEditObserSubmit}>
                <div className="Observation-pop-sec">
                  <div className="inner-Observation-pop-sec d-flex ">
                    <div className="left-side-observation">
                      <div className="main-label-field text-end">
                        <label className="mb-2">
                          Type of Observation:
                          <span className="required-icon"> * </span>
                        </label>
                        <label className="mb-2">
                          Comments:
                          <span className="required-icon"> * </span>
                        </label>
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
                          {obserVationTypeData &&
                          obserVationTypeData.length > 0 ? (
                            obserVationTypeData.map((observation) => (
                              <option
                                key={observation._id}
                                value={observation._id}
                              >
                                {observation.typeName}
                              </option>
                            ))
                          ) : (
                            <option disabled>No options available</option>
                          )}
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
                          onClick={() => setEditObserPop(false)}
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
