import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";

const TruckLogOut = () => {
  const fileInputRef = useRef(null);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);

  // ###############################################################

  const [truckLogData, setTruckLogData] = useState([]);
  const [dataById, setDataById] = useState([]);
  const [selectedLogId, setSelectedLogId] = useState(null);
  const [driverName, setDriverName] = useState("");
  const [trailer, setTrailer] = useState("");
  const [seal, setSeal] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  useEffect(() => {
    gettruckLog();
  }, []);
  useEffect(() => {
    document.title = "Truck Log Out";
  }, []);

  const gettruckLog = () => {
    DataService.gettruckLog(userId)
      .then((data) => {
        setTruckLogData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  const handleItemClick = (id) => {
    setSelectedLogId(id);
    gettruckLogIn(id);
  };
  const gettruckLogIn = (id) => {
    DataService.getTruckCheckIn(id)
      .then((data) => {
        setDataById(data?.data?.data);
        setDriverName(data?.data?.data?.inDriver);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  const addCheckOut = (e) => {
    e.preventDefault();
    setBtnloading(true);
    if (!driverName) {
      toast.error("Outbound Driver is required.");
      setBtnloading(false);
      return;
    }

    const data = {
      outDriver: driverName,
      outTrailerNumber: trailer,
      outSealNumber: seal,
      outNotes: notes,
    };
    DataService.addCheckOut(selectedLogId, data)
      .then((response) => {
        setDriverName("");
        setTrailer("");
        setSeal("");
        setNotes("");
        toast.success("Submitted successfully!");
        setBtnloading(false);
        setSelectedLogId(false);
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Truck Check-Out</h2>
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
          <p>Trucks</p>
        </div>
        <div className="truck-out-main-sec">
          {truckLogData && truckLogData.length > 0 ? (
            truckLogData.map((log, index) => (
              <div
                className="truck-out-inner-sec"
                key={log._id}
                onClick={() => handleItemClick(log._id)}
              >
                <p>
                  <b>Date:</b> {new Date(log.createdAt).toLocaleString()}
                </p>
                <p>
                  <b>Company:</b> {log.company || "N/A"}
                </p>
                <p>
                  <b>Driver:</b> {log.inDriver || "N/A"}
                </p>
                <p>
                  <b>Tractor #:</b> {log.tractorNumber || "N/A"}
                </p>
              </div>
            ))
          ) : (
            <p>No truck logs available.</p>
          )}
        </div>
      </div>

      {selectedLogId && (
        <div className="main-popup-sec ">
          <div className="inner-main-popup-sec main-pop-menu">
            <div className="top-bar-pop-up">
              <h6 className="heading-color">Details</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={(e) => setSelectedLogId(false)}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="main-sec-pop-truck-log">
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Date:</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>
                    {moment(dataById.updatedAt).format(
                      "MMM D, YYYY, h:mm:ss A"
                    )}
                  </p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Company:</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.company}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Inbound Driver:</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.inDriver}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Tractor :</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.tractorNumber}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>LP :</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.LPNumber}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>VIN :</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.VIN}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    Outbound Driver <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Trailer #</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <input
                    type="text"
                    value={trailer}
                    onChange={(e) => setTrailer(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>Seal #</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <input
                    type="text"
                    value={seal}
                    onChange={(e) => setSeal(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-sec-pop-truck-log  align-sec-inner">
                <div className="left-side-pop-truck-log">
                  <label>Notes on Exit</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <textarea
                    className="main-textarea-field"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log"></div>
                <div className="right-side-pop-truck-log">
                  <button onClick={addCheckOut}>Check Out</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TruckLogOut;
