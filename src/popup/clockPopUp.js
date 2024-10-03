import React, { useState, useEffect } from "react";
import DataService from "../services/data.service";
import breakRe from "../images/BreakReturn.png";
import lunchRe from "../images/LunchReturn.png";
import shiftSt from "../images/ShiftStart.png";

const ClockPopUp = ({ popupClose }) => {
  const [data, setData] = useState([]);
  const [selectedObservationType, setSelectedObservationType] = useState("");
  const [comments, setComments] = useState("");
  const [clockPopUp, setClockPopUp] = useState(true);
  const [showIMg, setShowIMg] = useState(false);

  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));


  const handleShow = () => {
    setShowIMg(true);

  };

  // Get the user's current location and pass it to the API
  const getForAttendence = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          DataService.getForAttendence(storedClientData?.testI,latitude, longitude)
            .then((response) => {
              setData(response?.data?.data);
              localStorage.setItem('attendanceData', JSON.stringify(response?.data?.data));
            })
            .catch((error) => {
              console.error("Error fetching observation types:", error);
            });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };

  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Clock In / Out</h6>
          </div>
          <div className="cross-icon-sec-pop" onClick={() => popupClose(false)}>
            <i className="fas fa-times"></i>
          </div>
          <div className="main-sec-clock-in-pop">
            <div className="clock-pop-top-bar">
              <p className="m-0">You are Currently</p>
              <h3>Clocked Out</h3>
              <h3>Clocked In</h3>
            </div>
            <div className="d-flex p-2">
              <div className="left-side-clock-in-pop">
                <label className="clock-in-label">Clock In Comment:</label>
              </div>
              <div className="right-side-clock-in-pop">
                <textarea />
              </div>
            </div>
            <div className="d-flex clock-pop-img">
              {showIMg && (
                <>
                  <img src={breakRe} alt="Break Return" />
                  <img src={lunchRe} alt="Lunch Return" />
                </>
              )}
              <img src={shiftSt} alt="Shift Start" onClick={getForAttendence} />
            </div>
            <div className="py-2">
              <button className="clock-show-img-btn" onClick={handleShow}>
                Display All Clock In Options
              </button>
            </div>
            <div className="w-75">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th scope="col">In</th>
                    <th scope="col">Out</th>
                    <th scope="col">Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Mark</td>
                    <td>Otto</td>
                    <td>@mdo</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClockPopUp;
