import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const ParkingViolation = () => {
  const fileInputRef = useRef(null);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);

  // ###############################################################

  const [parkingViolation, setParkingViolation] = useState([]);
  const [sendEmail, setSendEmail] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [model, setModel] = useState("");
  const [lP, setLP] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");
  const [whatType, setWhatType] = useState("");
  const [violation, setViolation] = useState("");
  const [location, setLocation] = useState("");
  const [fine, setFine] = useState("");
  const [detail, setDetail] = useState("");
  const [selectedParking, setSelectedParking] = useState("");
  const [vIN, setVIN] = useState("");
  const [vehicleTowed, setVehicleTowed] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  useEffect(() => {
    document.title = "Parking Violation";
  }, []);

  const handleSelectVehicleTowed = (event) => {
    setVehicleTowed(event.target.value);
  };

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
    getParkingViolationType();
  }, []);

  const getParkingViolationType = () => {
    DataService.getParkingViolationType()
      .then((data) => {
        setParkingViolation(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Parking Violation types:", error);
      });
  };

  const addParkingViolation = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // if (!vehicleMake) {
    //   toast.error("Vehicle Make is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!model) {
    //   toast.error("Model is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!lP) {
    //   toast.error("LP# is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!selectedParking) {
    //   toast.error("Violation Type is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!location) {
    //   toast.error("Location is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!vehicleTowed) {
    //   toast.error("Was Vehicle Towed is required.");
    //   setBtnloading(false);
    //   return;
    // }

    const formData = new FormData();
    formData.append("violatorFirstName", firstName);
    formData.append("violatorLastName", lastName);
    formData.append("vehicleMake", vehicleMake);
    formData.append("vehicleModel", model);
    formData.append("licensePlateNumber", lP);
    formData.append("vin", vIN);
    formData.append("emailSendToClient", sendEmail);
    formData.append("vehicleColor", vehicleColor);
    formData.append("parkingViolationTypeId", selectedParking);
    formData.append("typeIfOther", whatType);
    formData.append("violationNumber", violation);
    formData.append("location", location);
    formData.append("fine", fine);
    formData.append("vehicleTowed", vehicleTowed);
    formData.append("detail", detail);

    if (fileData.length > 0) {
      fileData.forEach(({ file }) => {
        formData.append("attachments", file);
      });
    }
    formData.append("clientSiteId", storedClientData?.testI);
    formData.append("userId", userId);
    DataService.addParkingViolation(formData)
      .then((response) => {
        setFileData([]);
        setFirstName("");
        setLastName("");
        setVehicleMake("");
        setModel("");
        setLP("");
        setVIN("");
        setVehicleColor("");
        setSelectedParking("");
        setWhatType("");
        setViolation("");
        setLocation("");
        setFine("");
        setVehicleTowed("");
        setDetail("");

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
    setFirstName("");
    setLastName("");
    setVehicleMake("");
    setModel("");
    setLP("");
    setVIN("");
    setVehicleColor("");
    setSelectedParking("");
    setWhatType("");
    setViolation("");
    setLocation("");
    setFine("");
    setVehicleTowed("");
    setDetail("");
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Parking Violation</h2>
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
          <p>Parking Violation Info</p>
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
              <label>Violator First Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Violator Last Name:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Vehicle Make:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={vehicleMake}
                onChange={(e) => setVehicleMake(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Model: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                LP#: 
              </label>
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
              <label>Vehicle Color:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={vehicleColor}
                onChange={(e) => setVehicleColor(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Violation Type: 
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={selectedParking}
                onChange={(e) => setSelectedParking(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Violation type
                </option>
                {parkingViolation && parkingViolation.length > 0 ? (
                  parkingViolation.map((item) => (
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
              <label>Violation #:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={violation}
                onChange={(e) => setViolation(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Location:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Fine:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={fine}
                onChange={(e) => setFine(e.target.value)}
              />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Was Vehicle Towed?:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={vehicleTowed}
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
              <label>Detail:</label>
            </div>
            <div className="right-side-shift-sec">
              <textarea
                className="main-textarea-field"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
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
                  onClick={addParkingViolation}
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

export default ParkingViolation;
