import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const FieldInspection = () => {
  const fileInputRef = useRef(null);
  const fileInputOfficerRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [incidentTypes, setIncidentTypes] = useState([]);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [otherOfficer, setOtherOfficer] = useState("");
  const [incidentSummary, setIncidentSummary] = useState("");
  const [policeCalled, setPoliceCalled] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [fileData, setFileData] = useState([]);
  const [fileVehicleData, setFileVehicleData] = useState([]);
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

  useEffect(() => {
    document.title = "Field Inspection";
  }, []);

  const handleButtonClick = () => {
    fileInputOfficerRef.current.click();
  };
  const handleVehicleClick = () => {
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
  const onFileChangeCaptureVehicle = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const updatedFileData = selectedFiles.map((file) => {
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileVehicleData((prevData) => [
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
  const handleRemoveVehicle = (index) => {
    setFileVehicleData((prevData) => prevData.filter((_, i) => i !== index));
  };

  useEffect(() => {
    getIncidentType();
  }, []);

  const getIncidentType = () => {
    DataService.getOfficers()
      .then((data) => {
        setIncidentTypes(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const handleSelectincidentTypes = (event) => {
    setSelectedOfficer(event.target.value);
  };

  const handleSelectPolice = (event) => {
    setPoliceCalled(event.target.value);
  };

  // const addFieldInspection = (e) => {
  //   e.preventDefault();
  //   setBtnloading(true);

  //   if (!alert) {
  //     toast.error("alert is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!distracted) {
  //     toast.error("Distracted is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!uniform) {
  //     toast.error("Proper Uniform is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!groomed) {
  //     toast.error("Properly Groomed is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!validLicenses) {
  //     toast.error("All Valid Licenses is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!dAR) {
  //     toast.error("Is DAR completed Properly is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!postOrders) {
  //     toast.error("Does Officer know the Post Orders is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!administrative) {
  //     toast.error(
  //       "Does the officer have payroll or administrative questions is required."
  //     );
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!condition) {
  //     toast.error("Is company vehicle in good condition is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!service) {
  //     toast.error("Does the vehicle require service is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!documents) {
  //     toast.error(
  //       "Vehicle Documents Present (Insurance, Gas, Registration is required."
  //     );
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!client) {
  //     toast.error("Did you meet with the client is required.");
  //     setBtnloading(false);
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append("InspectedOfficer", selectedOfficer);
  //   formData.append("InspectedOfficerOther", otherOfficer);
  //   formData.append("alert", alert);
  //   formData.append("alertDetail", alertDescribe);
  //   formData.append("distracted", distracted);
  //   formData.append("distractedDetail", distractedDescribe);
  //   formData.append("properUniform", uniform);
  //   formData.append("properUniformDetail", uniformDescribe);
  //   formData.append("properlyGroomed", groomed);
  //   formData.append("properlyGroomedDetail", groomedDescribe);
  //   formData.append("validLicenses", validLicenses);
  //   formData.append("validLicensesDetail", validLicensesDes);
  //   formData.append("DARCompleted", dAR);
  //   formData.append("DARCompletedDetail", dARDes);
  //   formData.append("knowPostOrders", postOrders);
  //   formData.append("knowPostOrdersDetail", postOrdersDes);
  //   formData.append("adminQuestions", administrative);
  //   formData.append("adminQuestionDetail", administrativeDes);
  //   formData.append("vehicleGoodCondition", condition);
  //   formData.append("vehicleConditionDetail", conditionDes);
  //   formData.append("vehicleServiceRequired", service);
  //   formData.append("vehicleServiceRequiredDetail", serviceDes);
  //   formData.append("vehicleDocsPresent", documents);
  //   formData.append("vehicleDocsPresentDetail", documentsDes);
  //   formData.append("meetClient", client);
  //   formData.append("meetClientDetail", clientDes);
  //   formData.append("additionalComments", comments);

  //   if (fileData.length > 0) {
  //     fileData.forEach(({ file }) => {
  //       formData.append("officerAttachments", file);
  //     });
  //   }
  //   if (fileVehicleData.length > 0) {
  //     fileVehicleData.forEach(({ file }) => {
  //       formData.append("vehicleAttachments", file);
  //     });
  //   }

  //   formData.append("clientSiteId", storedClientData?.testI);
  //   formData.append("userId", userId);
  //   DataService.addFieldInspection(formData)
  //     .then((response) => {
  //       setFileData([]);
  //       setSelectedOfficer("");
  //       setOtherOfficer("");
  //       setAlert("");
  //       setAlertDescribe("");
  //       setDistracted("");
  //       setDistractedDescribe("");
  //       setUniform("");
  //       setUniformDescribe("");
  //       setGroomed("");
  //       setGroomedDescribe("");
  //       setValidLicenses("");
  //       setValidLicensesDes("");
  //       setDAR("");
  //       setDARDes("");
  //       setPostOrders("");
  //       setPostOrdersDes("");
  //       setAdministrative("");
  //       setAdministrativeDes("");
  //       setCondition("");
  //       setConditionDes("");
  //       setService("");
  //       setServiceDes("");
  //       setDocuments("");
  //       setDocumentsDes("");
  //       setClient("");
  //       setClientDes("");
  //       setComments("");
  //       setFileVehicleData([]);
  //       toast.success("Submitted successfully!");
  //       setBtnloading(false);
  //     })
  //     .catch((error) => {
  //       toast.error("Submission failed. Please try again.");
  //       setBtnloading(false);
  //     });
  // };

  const addFieldInspection = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // Check if browser supports geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const createdLatitude = position.coords.latitude;
          const createdLongitude = position.coords.longitude;

          // Continue with the form submission
          // if (!alert) {
          //   toast.error("alert is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!distracted) {
          //   toast.error("Distracted is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!uniform) {
          //   toast.error("Proper Uniform is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!groomed) {
          //   toast.error("Properly Groomed is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!validLicenses) {
          //   toast.error("All Valid Licenses is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!dAR) {
          //   toast.error("Is DAR completed Properly is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!postOrders) {
          //   toast.error("Does Officer know the Post Orders is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!administrative) {
          //   toast.error(
          //     "Does the officer have payroll or administrative questions is required."
          //   );
          //   setBtnloading(false);
          //   return;
          // }
          // if (!condition) {
          //   toast.error("Is company vehicle in good condition is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!service) {
          //   toast.error("Does the vehicle require service is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!documents) {
          //   toast.error(
          //     "Vehicle Documents Present (Insurance, Gas, Registration is required."
          //   );
          //   setBtnloading(false);
          //   return;
          // }
          // if (!client) {
          //   toast.error("Did you meet with the client is required.");
          //   setBtnloading(false);
          //   return;
          // }

          // Prepare FormData
          const formData = new FormData();
          formData.append("inspectedOfficer", selectedOfficer);
          formData.append("inspectedOfficerOther", otherOfficer);
          formData.append("alert", alert);
          formData.append("emailSendToClient", sendEmail);
          formData.append("alertDetail", alertDescribe);
          formData.append("distracted", distracted);
          formData.append("distractedDetail", distractedDescribe);
          formData.append("properUniform", uniform);
          formData.append("properUniformDetail", uniformDescribe);
          formData.append("properlyGroomed", groomed);
          formData.append("properlyGroomedDetail", groomedDescribe);
          formData.append("validLicenses", validLicenses);
          formData.append("validLicensesDetail", validLicensesDes);
          formData.append("DARCompleted", dAR);
          formData.append("DARCompletedDetail", dARDes);
          formData.append("knowPostOrders", postOrders);
          formData.append("knowPostOrdersDetail", postOrdersDes);
          formData.append("adminQuestions", administrative);
          formData.append("adminQuestionDetail", administrativeDes);
          formData.append("vehicleGoodCondition", condition);
          formData.append("vehicleConditionDetail", conditionDes);
          formData.append("vehicleServiceRequired", service);
          formData.append("vehicleServiceRequiredDetail", serviceDes);
          formData.append("vehicleDocsPresent", documents);
          formData.append("vehicleDocsPresentDetail", documentsDes);
          formData.append("meetClient", client);
          formData.append("meetClientDetail", clientDes);
          formData.append("additionalComments", comments);
          if (fileData.length > 0) {
            fileData.forEach(({ file }) => {
              formData.append("officerAttachments", file);
            });
          }
          if (fileVehicleData.length > 0) {
            fileVehicleData.forEach(({ file }) => {
              formData.append("vehicleAttachments", file);
            });
          }
          formData.append("createdLatitude", createdLatitude);
          formData.append("createdLongitude", createdLongitude);

          formData.append("clientSiteId", storedClientData?.testI);
          formData.append("userId", userId);
          DataService.addFieldInspection(formData)
            .then((response) => {
              setFileData([]);
              setSelectedOfficer("");
              setOtherOfficer("");
              setAlert("");
              setAlertDescribe("");
              setDistracted("");
              setDistractedDescribe("");
              setUniform("");
              setUniformDescribe("");
              setGroomed("");
              setGroomedDescribe("");
              setValidLicenses("");
              setValidLicensesDes("");
              setDAR("");
              setDARDes("");
              setPostOrders("");
              setPostOrdersDes("");
              setAdministrative("");
              setAdministrativeDes("");
              setCondition("");
              setConditionDes("");
              setService("");
              setServiceDes("");
              setDocuments("");
              setDocumentsDes("");
              setClient("");
              setClientDes("");
              setComments("");
              setFileVehicleData([]);
              toast.success("Submitted successfully!");
              setBtnloading(false);
            })
            .catch((error) => {
              toast.error("Submission failed. Please try again.");
              setBtnloading(false);
            });
        },
        (error) => {
          toast.error(
            "Unable to fetch location. Please enable location services."
          );
          setBtnloading(false);
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
      setBtnloading(false);
    }
  };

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
              <label>
                Inspected Officer:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={selectedOfficer}
                onChange={handleSelectincidentTypes}
              >
                <option value="" disabled>
                  Select Inspected Officer
                </option>
                {incidentTypes && incidentTypes.length > 0 ? (
                  incidentTypes.map((type) => (
                    <option key={type._id} value={type._id}>
                      {type.firstName}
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
                value={otherOfficer}
                onChange={(e) => setOtherOfficer(e.target.value)}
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
                  <i className="fas fa-plus-circle"></i> Add Photo, <br />
                  video, or Audio
                </button>
              </div>
              <input
                type="file"
                ref={fileInputOfficerRef}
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
                Alert: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={alert === "true"}
                  onChange={(e) => setAlert(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={alert === "false"}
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
                Distracted: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={distracted === "true"}
                  onChange={(e) => setDistracted(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={distracted === "false"}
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
                Proper Uniform: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={uniform === "true"}
                  onChange={(e) => setUniform(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={uniform === "false"}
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
                Properly Groomed: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={groomed === "true"}
                  onChange={(e) => setGroomed(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={groomed === "false"}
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
                All Valid Licenses: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={validLicenses === "true"}
                  onChange={(e) => setValidLicenses(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={validLicenses === "false"}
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
                Is DAR completed Properly?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={dAR === "true"}
                  onChange={(e) => setDAR(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={dAR === "false"}
                  onChange={(e) => setDAR(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="N/A"
                  checked={dAR === "N/A"}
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
                Does Officer know the Post Orders?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={postOrders === "true"}
                  onChange={(e) => setPostOrders(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={postOrders === "false"}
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
                Does the officer have payroll or administrative questions?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={administrative === "true"}
                  onChange={(e) => setAdministrative(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={administrative === "false"}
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
                Is company vehicle in good condition?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={condition === "true"}
                  onChange={(e) => setCondition(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={condition === "false"}
                  onChange={(e) => setCondition(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="N/A"
                  checked={condition === "N/A"}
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
              <label>Photo(s) of Vehicle:</label>
            </div>
            <div className="right-side-shift-sec">
              <div className="observation-sec-officer Photos-Videos-sec">
                <button
                  className="common-border pointer "
                  onClick={handleVehicleClick}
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
                onChangeCapture={onFileChangeCaptureVehicle}
              />
              {fileVehicleData.length > 0 && (
                <div className="selected-file-sec">
                  {fileVehicleData.map((data, index) => (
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
                          onClick={() => handleRemoveVehicle(index)}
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
                Does the vehicle require service?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={service === "true"}
                  onChange={(e) => setService(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={service === "false"}
                  onChange={(e) => setService(e.target.value)}
                />
                No
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="N/A"
                  checked={service === "N/A"}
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
                Vehicle Documents Present (Insurance, Gas, Registration, etc)?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={documents === "true"}
                  onChange={(e) => setDocuments(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={documents === "false"}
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
                Did you meet with the client?:{" "}
                
              </label>
            </div>
            <div className="right-side-shift-sec">
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="true"
                  checked={client === "true"}
                  onChange={(e) => setClient(e.target.value)}
                />
                Yes
              </label>
              <label className="radio-field-sec">
                <input
                  type="radio"
                  className="radio-field-sec"
                  value="false"
                  checked={client === "false"}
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
                  onClick={addFieldInspection}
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
      </div>
    </>
  );
};

export default FieldInspection;
