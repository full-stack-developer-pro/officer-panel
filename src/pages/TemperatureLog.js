import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const TemperatureLog = () => {
  // ############################ get local store data ###################################
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);
  const [sendEmail, setSendEmail] = useState(true);

  // ###############################################################

  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [equipmentData, setEquipmentData] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [whatType, setWhatType] = useState("");
  const [equipmentID, setEquipmentID] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [fuelLevel, setFuelLevel] = useState("");
  const [c02Level, setC02Level] = useState("");

  useEffect(() => {
    getEquipmentType();
  }, []);

  useEffect(() => {
    document.title = "Temperature Log";
  }, []);

  const getEquipmentType = () => {
    DataService.getEquipmentType()
      .then((data) => {
        setEquipmentData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Parking Violation types:", error);
      });
  };

  const addTemperature = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // if (!selectedEquipment) {
    //   toast.error("Equipment Type is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!equipmentID) {
    //   toast.error("Equipment ID is required.");
    //   setBtnloading(false);
    //   return;
    // }
    // if (!temperature) {
    //   toast.error("Temperature is required.");
    //   setBtnloading(false);
    //   return;
    // }
    const data = {
      equipmentTypeId: selectedEquipment,
      emailSendToClient: sendEmail,
      typeIfOther: whatType,
      equipmentId: equipmentID,
      temperature: temperature,
      humidity: humidity,
      fuelLevel: fuelLevel,
      CO2Level: c02Level,
      clientSiteId: storedClientData?.testI,
      userId: userId,
    };

    DataService.addTemperature(data)
      .then((response) => {
        toast.success("Submitted successfully!");
        setBtnloading(false);
        setSelectedEquipment("");
        setWhatType("");
        setEquipmentID("");
        setTemperature("");
        setHumidity("");
        setFuelLevel("");
        setC02Level("");
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setSelectedEquipment("");
    setWhatType("");
    setEquipmentID("");
    setTemperature("");
    setHumidity("");
    setFuelLevel("");
    setC02Level("");
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Temperature Log</h2>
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
          <p>Temperature Log</p>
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
                Equipment Type:
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={selectedEquipment}
                onChange={(e) => setSelectedEquipment(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Violation type
                </option>
                {equipmentData && equipmentData.length > 0 ? (
                  equipmentData.map((item) => (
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
                Equipment ID
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={equipmentID}
                onChange={(e) => setEquipmentID(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Temperature:
              </label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input
                className="main-input-field"
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Humidity:</label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input
                className="main-input-field"
                type="number"
                value={humidity}
                onChange={(e) => setHumidity(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Fuel Level:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={fuelLevel}
                onChange={(e) => setFuelLevel(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>C02 Level:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field"
                type="text"
                value={c02Level}
                onChange={(e) => setC02Level(e.target.value)}
              />
              <div className="bottom-form-btn">
                <button
                  className="form-btn-submit pointer"
                  onClick={addTemperature}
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

export default TemperatureLog;
