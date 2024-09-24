import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const FieldInspection = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [incidentTypes, setIncidentTypes] = useState([]);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [selectedIncidentType, setSelectedIncidentType] = useState("");
  const [whatType, setWhatType] = useState("");
  const [incidentSummary, setIncidentSummary] = useState("");
  const [policeCalled, setPoliceCalled] = useState("");
  const [fileData, setFileData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [alert, setAlert] = useState("");
  const [alertDescribe, setAlertDescribe] = useState("");
  const [distracted, setDistracted] = useState("");
  const [distractedDescribe, setDistractedDescribe] = useState("");
  const [uniform, setUniform] = useState("");
  const [uniformDescribe, setUniformDescribe] = useState("");
  const [groomed, setGroomed] = useState("");
  const [groomedDescribe, setGroomedDescribe] = useState("");
  const [validLicenses, setValidLicenses] = useState("");
  const [validLicensesDes, setValidLicensesDes] = useState("");
  const [dAR, setDAR] = useState("");
  const [dARDes, setDARDes] = useState("");
  const [postOrders, setPostOrders] = useState("");
  const [postOrdersDes, setPostOrdersDes] = useState("");
  const [administrative, setAdministrative] = useState("");
  const [administrativeDes, setAdministrativeDes] = useState("");
  const [condition, setCondition] = useState("");
  const [conditionDes, setConditionDes] = useState("");
  const [service, setService] = useState("");
  const [serviceDes, setServiceDes] = useState("");
  const [documents, setDocuments] = useState("");
  const [documentsDes, setDocumentsDes] = useState("");
  const [client, setClient] = useState("");
  const [clientDes, setClientDes] = useState("");
  const [comments, setComments] = useState("");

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

  useEffect(() => {
    getIncidentType();
  }, []);

  const getIncidentType = () => {
    DataService.getIncidentTypes()
      .then((data) => {
        setIncidentTypes(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const handleSelectincidentTypes = (event) => {
    setSelectedIncidentType(event.target.value);
  };

  const handleSelectPolice = (event) => {
    setPoliceCalled(event.target.value);
  };

  // const addDailyActivity = (e) => {
  //   e.preventDefault();
  //   setBtnloading(true);

  //   if (!incidentDate) {
  //     toast.error("Date and Time of Incident is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!selectedIncidentType) {
  //     toast.error("Incident Type is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!incidentLocation) {
  //     toast.error("Incident Location is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!incidentSummary) {
  //     toast.error("Incident Summary is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!policeName) {
  //     toast.error("Police Called is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!whatWhen) {
  //     toast.error("Who, What, When, etc is required.");
  //     setBtnloading(false);
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append("incidentReportNumber", incidentReport);
  //   formData.append("incidentDate", incidentDate);
  //   formData.append("incidentTypeId", selectedIncidentType);
  //   formData.append("incidentOtherType", whatType);
  //   formData.append("victimName", victimName);
  //   formData.append("victimContactInfo", victimNumber);
  //   formData.append("suspectNames", suspectName);
  //   formData.append("suspectContactInfo", suspectNumber);
  //   formData.append("witnessNames", witnessName);
  //   formData.append("witnessContactInfo", witnessNumber);
  //   formData.append("incidentLocation", incidentLocation);
  //   formData.append("incidentSummary", incidentSummary);
  //   formData.append("policeCalled", policeCalled);
  //   formData.append("whyPoliceNotCalled", whyNotPolice);
  //   formData.append("policeInfo", policeName);
  //   formData.append("fireTruckNumber", fireTruckNumber);
  //   formData.append("ambulanceNumber", ambulanceNumber);
  //   formData.append("incidentDetails", whatWhen);
  //   formData.append("officerActions", details);

  //   if (fileData.length > 0) {
  //     fileData.forEach(({ file }) => {
  //       formData.append("attachments", file);
  //     });
  //   }

  //   formData.append("clientSiteId", storedClientData?.testI);
  //   formData.append("userId", userId);

  //   DataService.addIncidentReport(formData)
  //     .then((response) => {
  //       setFileData([]);
  //       toast.success("Submitted successfully!");
  //       // Clear all form fields here
  //       setIncidentReport("");
  //       setIncidentDate("");
  //       setSelectedIncidentType("");
  //       setWhatType("");
  //       setVictimName("");
  //       setVictimNumber("");
  //       setSuspectName("");
  //       setSuspectNumber("");
  //       setWitnessName("");
  //       setWitnessNumber("");
  //       setIncidentLocation("");
  //       setIncidentSummary("");
  //       setPoliceCalled("");
  //       setWhyNotPolice("");
  //       setPoliceName("");
  //       setFireTruckNumber("");
  //       setAmbulanceNumber("");
  //       setWhatWhen("");
  //       setDetails("");
  //       setBtnloading(false);
  //     })
  //     .catch((error) => {
  //       console.error("Error Edit observation:", error);
  //       toast.error("Submission failed. Please try again.");
  //       setBtnloading(false);
  //     });
  // };
  // const handleClearAll = () => {
  //   setIncidentReport("");
  //   setIncidentDate("");
  //   setSelectedIncidentType("");
  //   setWhatType("");
  //   setVictimName("");
  //   setVictimNumber("");
  //   setSuspectName("");
  //   setSuspectNumber("");
  //   setWitnessName("");
  //   setWitnessNumber("");
  //   setIncidentLocation("");
  //   setIncidentSummary("");
  //   setPoliceCalled("");
  //   setWhyNotPolice("");
  //   setPoliceName("");
  //   setFireTruckNumber("");
  //   setAmbulanceNumber("");
  //   setWhatWhen("");
  //   setDetails("");
  //   setFileData([]);
  // };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Field Inspection</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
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
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Field Inspection</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Inspected Officer:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2 w-25"
                value={selectedIncidentType}
                onChange={handleSelectincidentTypes}
              >
                <option value="" disabled>
                  Select Inspected Officer
                </option>
                {incidentTypes && incidentTypes.length > 0 ? (
                  incidentTypes.map((type) => (
                    <option key={type._id} value={type._id}>
                      {type.typeName}
                    </option>
                  ))
                ) : (
                  <option disabled>No incident types available</option>
                )}
              </select>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Inspected Officer - Other:</label>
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
              <label>Photo(s) of Officer:</label>
            </div>
            <div className="right-side-shift-sec">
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
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                alert: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={alert === "Option1"}
                  onChange={(e) => setAlert(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={alert === "Option2"}
                  onChange={(e) => setAlert(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={alertDescribe}
                onChange={(e) => setAlertDescribe(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Distracted: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={distracted === "Option1"}
                  onChange={(e) => setDistracted(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={distracted === "Option2"}
                  onChange={(e) => setDistracted(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Yes, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={distractedDescribe}
                onChange={(e) => setDistractedDescribe(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Proper Uniform: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={uniform === "Option1"}
                  onChange={(e) => setUniform(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={uniform === "Option2"}
                  onChange={(e) => setUniform(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={uniformDescribe}
                onChange={(e) => setUniformDescribe(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Properly Groomed: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={groomed === "Option1"}
                  onChange={(e) => setGroomed(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={groomed === "Option2"}
                  onChange={(e) => setGroomed(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={groomedDescribe}
                onChange={(e) => setGroomedDescribe(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              All Valid Licenses: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={validLicenses === "Option1"}
                  onChange={(e) => setValidLicenses(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={validLicenses === "Option2"}
                  onChange={(e) => setValidLicenses(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={validLicensesDes}
                onChange={(e) => setValidLicensesDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Is DAR completed Properly?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={dAR === "Option1"}
                  onChange={(e) => setDAR(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={dAR === "Option2"}
                  onChange={(e) => setDAR(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option3"
                  checked={dAR === "Option3"}
                  onChange={(e) => setDAR(e.target.value)}
                />
                N/A
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={dARDes}
                onChange={(e) => setDARDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Does Officer know the Post Orders?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={postOrders === "Option1"}
                  onChange={(e) => setPostOrders(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={postOrders === "Option2"}
                  onChange={(e) => setPostOrders(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={postOrdersDes}
                onChange={(e) => setPostOrdersDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Does the officer have payroll or administrative questions?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={administrative === "Option1"}
                  onChange={(e) => setAdministrative(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={administrative === "Option2"}
                  onChange={(e) => setAdministrative(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Yes, what are they: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={administrativeDes}
                onChange={(e) => setAdministrativeDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Is company vehicle in good condition?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={condition === "Option1"}
                  onChange={(e) => setCondition(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={condition === "Option2"}
                  onChange={(e) => setCondition(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option3"
                  checked={condition === "Option3"}
                  onChange={(e) => setCondition(e.target.value)}
                />
                N/A
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If No, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={conditionDes}
                onChange={(e) => setConditionDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Does the vehicle require service?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={service === "Option1"}
                  onChange={(e) => setService(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={service === "Option2"}
                  onChange={(e) => setService(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option3"
                  checked={service === "Option3"}
                  onChange={(e) => setService(e.target.value)}
                />
                N/A
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Yes, Describe: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={serviceDes}
                onChange={(e) => setServiceDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Vehicle Documents Present (Insurance, Gas, Registration, etc)?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={documents === "Option1"}
                  onChange={(e) => setDocuments(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={documents === "Option2"}
                  onChange={(e) => setDocuments(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Yes, what are they: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={documentsDes}
                onChange={(e) => setDocumentsDes(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
              Did you meet with the client?: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option1"
                  checked={client === "Option1"}
                  onChange={(e) => setClient(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="Option2"
                  checked={client === "Option2"}
                  onChange={(e) => setClient(e.target.value)}
                />
                No
              </label>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Yes, what are they: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={clientDes}
                onChange={(e) => setClientDes(e.target.value)}
              />
            </div>
          </div>
         
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Additional Comments: </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="additionalnotes-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field"></div>
            <div className="right-side-shift-sec">
              <div className="bottom-form-btn">
                <button
                  className="form-btn-submit pointer"
                  // onClick={addDailyActivity}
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
                  // onClick={handleClearAll}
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

export default FieldInspection;
