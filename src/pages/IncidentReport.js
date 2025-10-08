import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const IncidentReport = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [incidentTypes, setIncidentTypes] = useState([]);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [incidentReport, setIncidentReport] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [selectedIncidentType, setSelectedIncidentType] = useState("");
  const [whatType, setWhatType] = useState("");
  const [victimName, setVictimName] = useState("");
  const [victimNumber, setVictimNumber] = useState("");
  const [suspectName, setSuspectName] = useState("");
  const [suspectNumber, setSuspectNumber] = useState("");
  const [witnessName, setWitnessName] = useState("");
  const [witnessNumber, setWitnessNumber] = useState("");
  const [incidentLocation, setIncidentLocation] = useState("");
  const [incidentSummary, setIncidentSummary] = useState("");
  const [postReceived, setPostReceived] = useState("");
  const [policeCalled, setPoliceCalled] = useState("");
  const [whyNotPolice, setWhyNotPolice] = useState("");
  const [policeName, setPoliceName] = useState("");
  const [fireTruckNumber, setFireTruckNumber] = useState("");
  const [ambulanceNumber, setAmbulanceNumber] = useState("");
  const [whatWhen, setWhatWhen] = useState("");
  const [fileData, setFileData] = useState([]);
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  useEffect(() => {
    document.title = "Incident Report";
  }, []);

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

  const addDailyActivity = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // if (!incidentDate) {
    //   toast.error("Date and Time of Incident is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!selectedIncidentType) {
    //   toast.error("Incident Type is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!incidentLocation) {
    //   toast.error("Incident Location is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!incidentSummary) {
    //   toast.error("Incident Summary is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (policeCalled && policeName === "") {
    //   console.log(
    //     "police called",
    //     policeCalled + " " + "police name",
    //     policeName
    //   );
    //   toast.error("Police Name is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!whatWhen) {
    //   toast.error("Who, What, When, etc is required.");
    //   setBtnloading(false);
    //   return;
    // }

    const formData = new FormData();
    formData.append("incidentReportNumber", incidentReport);
    formData.append("incidentDate", incidentDate);
    formData.append("incidentTypeId", selectedIncidentType);
    formData.append("incidentOtherType", whatType);
    formData.append("victimName", victimName);
    formData.append("victimContactInfo", victimNumber);
    formData.append("suspectNames", suspectName);
    formData.append("suspectContactInfo", suspectNumber);
    formData.append("witnessNames", witnessName);
    formData.append("emailSendToClient", sendEmail);
    formData.append("witnessContactInfo", witnessNumber);
    formData.append("incidentLocation", incidentLocation);
    formData.append("incidentSummary", incidentSummary);
    formData.append("policeCalled", policeCalled);
    formData.append("whyPoliceNotCalled", whyNotPolice);
    formData.append("policeInfo", policeName);
    formData.append("fireTruckNumber", fireTruckNumber);
    formData.append("ambulanceNumber", ambulanceNumber);
    formData.append("incidentDetails", whatWhen);
    formData.append("officerActions", details);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }

    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);

    DataService.addIncidentReport(formData)
      .then((response) => {
        setFileData([]);
        toast.success("Submitted successfully!");
        // Clear all form fields here
        setIncidentReport("");
        setIncidentDate("");
        setSelectedIncidentType("");
        setWhatType("");
        setVictimName("");
        setVictimNumber("");
        setSuspectName("");
        setSuspectNumber("");
        setWitnessName("");
        setWitnessNumber("");
        setIncidentLocation("");
        setIncidentSummary("");
        setPoliceCalled("");
        setWhyNotPolice("");
        setPoliceName("");
        setFireTruckNumber("");
        setAmbulanceNumber("");
        setWhatWhen("");
        setDetails("");
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Error Edit observation:", error);
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };
  const handleClearAll = () => {
    setIncidentReport("");
    setIncidentDate("");
    setSelectedIncidentType("");
    setWhatType("");
    setVictimName("");
    setVictimNumber("");
    setSuspectName("");
    setSuspectNumber("");
    setWitnessName("");
    setWitnessNumber("");
    setIncidentLocation("");
    setIncidentSummary("");
    setPoliceCalled("");
    setWhyNotPolice("");
    setPoliceName("");
    setFireTruckNumber("");
    setAmbulanceNumber("");
    setWhatWhen("");
    setDetails("");
    setFileData([]);
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Incident Report</h2>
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
          <p>Overview</p>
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
              <label>Incident Report #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={incidentReport}
                onChange={(e) => setIncidentReport(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Date and Time of Incident:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="datetime-local"
                value={incidentDate}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) => setIncidentDate(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Incident Type:</label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={selectedIncidentType}
                onChange={handleSelectincidentTypes}
              >
                <option value="" disabled>
                  Select incident type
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
              <label>Victim Name(s):</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={victimName}
                onChange={(e) => setVictimName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Victim Contact Info:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={victimNumber}
                onChange={(e) => setVictimNumber(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Suspect Name(s):</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={suspectName}
                onChange={(e) => setSuspectName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Suspect Contact Info:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={suspectNumber}
                onChange={(e) => setSuspectNumber(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Witness Name(s):</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={witnessName}
                onChange={(e) => setWitnessName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Witness Contact Info:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={witnessNumber}
                onChange={(e) => setWitnessNumber(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Incident Location:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={incidentLocation}
                onChange={(e) => setIncidentLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Incident Summary:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={incidentSummary}
                onChange={(e) => setIncidentSummary(e.target.value)}
              />
            </div>
          </div>

          {/* <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Post Items Received:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={postReceived}
                onChange={(e) => setPostReceived(e.target.value)}
              />
            </div>
          </div> */}
        </div>
        <div className="Officer-details-bar">
          <p>Responder Info</p>
        </div>
        <div className="observation-sec-officer">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Police Called:</label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={policeCalled}
                onChange={handleSelectPolice}
              >
                <option value="">Select</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>If Not, Why?:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={whyNotPolice}
                onChange={(e) => setWhyNotPolice(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Police Name(s) & Badge(s): </label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={policeName}
                onChange={(e) => setPoliceName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Fire Truck Number:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="number"
                value={fireTruckNumber}
                onChange={(e) => setFireTruckNumber(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Ambulance Number:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="number"
                value={ambulanceNumber}
                onChange={(e) => setAmbulanceNumber(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Details</p>
        </div>
        <div className="Details-sec-bar">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Who, What, When, etc:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={whatWhen}
                onChange={(e) => setWhatWhen(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="Officer-details-bar">
          <p>Photos, Videos, Audio</p>
        </div>
        <div className="observation-sec-officer Photos-Videos-sec">
          <button
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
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

        <div className="Officer-details-bar">
          <p>Officer Actions</p>
        </div>
        <div className="additionalnotes-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Details:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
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
    </>
  );
};

export default IncidentReport;
