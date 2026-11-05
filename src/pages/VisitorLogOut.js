import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";

const VisitorLogOut = () => {
  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [visitorData, setVisitorData] = useState([]);
  const [driverName, setDriverName] = useState("");

  const [dataById, setDataById] = useState([]);
  const [selectedLogId, setSelectedLogId] = useState(null);
  const [trailer, setTrailer] = useState("");
  const [seal, setSeal] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  useEffect(() => {
    getVisitorCheckOut();
  }, []);

  useEffect(() => {
    document.title = "Visitor Log Out";
  }, []);

  const getVisitorCheckOut = () => {
    DataService.getVisitorCheckOut(userId)
      .then((data) => {
        setVisitorData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  const handleItemClick = (id) => {
    setSelectedLogId(id);
    getVisitorCheckOutById(id);
  };
  const getVisitorCheckOutById = (id) => {
    DataService.getVisitorCheckOutById(id)
      .then((data) => {
        setDataById(data?.data?.data);
        setNotes(data?.data?.data?.outNotes);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  const updateVisitorCheckOut = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      outNotes: notes,
      isCheckOut: true,
    };
    DataService.updateVisitorCheckOut(selectedLogId, data)
      .then((response) => {
        setNotes("");
        toast.success("Submitted successfully!");
        setBtnloading(false);
        setSelectedLogId(false);
        getVisitorCheckOut();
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
          <h2 className="heading-color-landing ">Visitor Check-Out</h2>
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
          <p>Visitors</p>
        </div>
        <div className="truck-out-main-sec">
          {visitorData && visitorData.length > 0 ? (
            visitorData
              ?.filter((item) => !item?.isCheckOut)
              .map((log, index) => (
                <div
                  className="truck-out-inner-sec"
                  key={log._id}
                  onClick={() => handleItemClick(log._id)}
                >
                  <p>
                    <b>Visitor Name:</b> {log?.visitorName}
                  </p>
                  <p>
                    <b>Date:</b>
                    {moment(log.updatedAt).format("MMM D, YYYY, h:mm:ss A")}
                  </p>
                  <p>
                    <b>Company:</b> {log?.company || "N/A"}
                  </p>
                  <p>
                    <b>Destination #:</b> {log?.destination || "N/A"}
                  </p>
                </div>
              ))
          ) : (
            <p>No logs available.</p>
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
                  <label>Visitor Name:</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.visitorName}</p>
                </div>
              </div>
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
                  <label>Destination:</label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.destination}</p>
                </div>
              </div>

              <div className="inner-sec-pop-truck-log align-sec-inner">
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
                  <button onClick={updateVisitorCheckOut}>Check Out</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VisitorLogOut;
