import React, { useState, useEffect } from "react";
import DataService from "../services/data.service";
import ShiftStart from "../images/ShiftStart.png";
import ShiftEnd from "../images/ShiftEnd.png";
import LunchStart from "../images/LunchGo.png";
import LunchEnd from "../images/LunchIn.png";
import BreakStart from "../images/BreakGo.png";
import BreakEnd from "../images/BreakIn.png";
import { toast } from "react-toastify";
import moment from "moment";

const ClockPopUp = ({ popupClose }) => {
  const [data, setData] = useState([]);
  const [locationInterval, setLocationInterval] = useState(null);
  const [showIMg, setShowIMg] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clockOutData, setClockOutData] = useState([]);
  const [clientSiteId, setClientSiteId] = useState("");

  const [endShift, setEndShift] = useState(false);
  const [startShift, setStartShift] = useState(true);

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const testI = storedClientData?.testI;
  const handleShow = () => {
    setShowIMg(!showIMg);
  };

  const getForAttendence = (e) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          DataService.getForAttendence(
            storedClientData?.testI,
            latitude,
            longitude
          )
            .then((response) => {
              setData(response?.data?.data);
              handleStartSubmit(1);
              localStorage.setItem(
                "attendanceData",
                JSON.stringify(response?.data?.data?.clientId)
              );
            })
            .catch((error) => {
              if (
                error.response &&
                error.response.data &&
                error.response.data.message
              ) {
                toast.error(`${error.response.data.message}`);
              } else {
                toast.error("An error occurred while fetching data.");
              }
            });
        },
        (error) => {
          toast.error("Error getting location.");
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
    }
  };
  const handleFunc = (e) => {
    getForAttendence(e);
  };

  const handleStartSubmit = (num) => {
    setLoading(true);
    setBtnloading(true);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          clientSiteId: storedClientData?.testI,
          clockInType: num,
          timezone: timezone,
          latitude,
          longitude,
          // latitude: 30.7116055,
          // longitude: 76.6939719,
          deviceType: "Desktop",
        };
        DataService.startShift(data)
          .then((res) => {
            if (res?.data?.data) {
              if (num === 1) {
                toast.success("Shift Started successfully!");
              } else if (num === 2) {
                toast.success("Lunch End & Shift Started successfully!");
              } else if (num === 3) {
                toast.success("Break End & Shift Started successfully!");
              }
              setLoading(false);
              setBtnloading(false);
              getClockInOut();
              if (num === 1) {
                setShiftEnd(true);
                setLunchStart(true);
                setBreakStart(true);
                setShiftStart(false);
                setLunchEnd(false);
                setBreakEnd(false);
                localStorage.setItem("shfthn78", "shiftStarted");
              } else if (num === 2) {
                setShiftEnd(true);
                setLunchStart(true);
                setBreakStart(true);
                setShiftStart(false);
                setLunchEnd(false);
                setBreakEnd(false);
                localStorage.setItem("shfthn78", "shiftStarted");
              } else if (num === 3) {
                setShiftEnd(true);
                setLunchStart(true);
                setBreakStart(true);
                setShiftStart(false);
                setLunchEnd(false);
                setBreakEnd(false);
                localStorage.setItem("shfthn78", "shiftStarted");
              }
            } else {
              toast.error(res?.data?.message);
              setBtnloading(false);
            }
          })
          .catch((error) => {
            setLoading(false);
            const resMessage =
              (error.response &&
                error.response.data &&
                error.response.data.message) ||
              error.message ||
              error.toString();
            setBtnloading(false);
            toast.error(resMessage);
          });
      },
      (error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(
          "Unable to retrieve location. Please enable location services."
        );
        console.error("Geolocation error:", error);
      }
    );
  };

  const handleEndSubmit = (num) => {
    setLoading(true);
    setBtnloading(true);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          clientSiteId: storedClientData?.testI,
          clockOutType: num,
          // timezone: timezone,
          outLatitude: latitude,
          outLongitude: longitude,
          // outLatitude: 30.7116055,
          // outLongitude: 76.6939719,
        };
        DataService.endShift(data)
          .then(() => {
            if (num === 1) {
              toast.success("Shift End successfully!");
            } else if (num === 2) {
              toast.success("Lunch Started & Shift Paused successfully!");
            } else if (num === 3) {
              toast.success("Break Started & Shift Paused successfully!");
            }
            setLoading(false);
            setBtnloading(false);
            getClockInOut();
            if (num === 1) {
              setShiftEnd(false);
              setLunchStart(false);
              setBreakStart(false);
              setShiftStart(true);
              setLunchEnd(false);
              setBreakEnd(false);
              localStorage.setItem("shfthn78", "shiftEnd");
            } else if (num === 2) {
              setShiftEnd(false);
              setLunchStart(false);
              setBreakStart(false);
              setShiftStart(false);
              setLunchEnd(true);
              setBreakEnd(false);
              localStorage.setItem("shfthn78", "lunchStarted");
            } else if (num === 3) {
              setShiftEnd(false);
              setLunchStart(false);
              setBreakStart(false);
              setShiftStart(false);
              setLunchEnd(false);
              setBreakEnd(true);
              localStorage.setItem("shfthn78", "breakStarted");
            }
          })
          .catch((error) => {
            setLoading(false);
            const resMessage =
              (error.response &&
                error.response.data &&
                error.response.data.message) ||
              error.message ||
              error.toString();
            setBtnloading(false);
            toast.error(resMessage);
          });
      },
      (error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(
          "Unable to retrieve location. Please enable location services."
        );
        console.error("Geolocation error:", error);
      }
    );
  };

  useEffect(() => {
    const savedShiftState = JSON.parse(localStorage.getItem("shiftState"));

    if (savedShiftState && clientSiteId === testI) {
      setStartShift(savedShiftState.startShift);
      setEndShift(savedShiftState.endShift);
    } else {
      // Default state if no shift data is found
      setStartShift(true);
      setEndShift(false);
    }
  }, [clientSiteId, testI]);
  const shiftButton = () => {
    const shiftName = localStorage?.getItem("shfthn78");
    if (shiftName === "shiftStarted") {
      setShiftEnd(true);
      setLunchStart(true);
      setBreakStart(true);
      setShiftStart(false);
      setLunchEnd(false);
      setBreakEnd(false);
    } else if (shiftName === "lunchStarted") {
      setShiftEnd(false);
      setLunchStart(false);
      setBreakStart(false);
      setShiftStart(false);
      setLunchEnd(true);
      setBreakEnd(false);
    } else if (shiftName === "breakStarted") {
      setShiftEnd(false);
      setLunchStart(false);
      setBreakStart(false);
      setShiftStart(false);
      setLunchEnd(false);
      setBreakEnd(true);
    } else {
      setShiftStart(true);
      setShiftEnd(false);
      setLunchStart(false);
      setLunchEnd(false);
      setBreakStart(false);
      setBreakEnd(false);
    }
  };
  const [shiftStart, setShiftStart] = useState(true);
  const [breakStart, setBreakStart] = useState(false);
  const [lunchStart, setLunchStart] = useState(false);
  const [shiftEnd, setShiftEnd] = useState(false);
  const [breakEnd, setBreakEnd] = useState(false);
  const [lunchEnd, setLunchEnd] = useState(false);

  useEffect(() => {
    getClockInOut();
    shiftButton();
  }, []);

  const getClockInOut = () => {
    DataService.getClockInOut(storedClientData?.testI)
      .then((data) => {
        setClockOutData(data.data.data);
        setClientSiteId(data.data?.clientSiteId);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const checkUserLocation = () => {
    if (!storedClientData?.testI || !userId) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          siteId: storedClientData?.testI,
          latitude,
          longitude,
          // latitude: 30.7116055,
          // longitude: 76.6939719,
        };

        DataService.checkLocation(data)
          .then(() => {
            console.log("✅ Location check successful");
          })
          .catch((error) => {
            console.error("❌ Location check failed:", error);
          });
      },
      (error) => {
        console.error("Geolocation error:", error);
      }
    );
  };
  useEffect(() => {
    if (locationInterval) {
      clearInterval(locationInterval);
      setLocationInterval(null);
    }
    if (shiftEnd) {
      checkUserLocation();
      const interval = setInterval(() => {
        checkUserLocation();
      }, 10 * 60 * 1000);
      setLocationInterval(interval);
    }
    return () => {
      if (locationInterval) {
        clearInterval(locationInterval);
        setLocationInterval(null);
      }
    };
  }, [shiftEnd]);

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
              {shiftStart || lunchEnd || breakEnd ? (
                <h3>Clocked Out</h3>
              ) : shiftEnd || lunchStart || breakStart ? (
                <h3>Clocked In</h3>
              ) : null}
            </div>
            <div className="d-flex p-2">
              <div className="left-side-clock-in-pop">
                <label className="clock-in-label">Clock In Comment:</label>
              </div>
              <div className="right-side-clock-in-pop">
                <textarea className="w-100" />
              </div>
            </div>
            <div className="d-flex clock-pop-img mb-3">
              {shiftStart && (
                <img
                  src={ShiftStart}
                  alt="Shift Start"
                  onClick={() => handleStartSubmit(1)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {shiftEnd && (
                <img
                  src={ShiftEnd}
                  alt="Shift End"
                  onClick={() => handleEndSubmit(1)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {lunchStart && (
                <img
                  src={LunchStart}
                  alt="Lunch Start"
                  onClick={() => handleEndSubmit(2)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {lunchEnd && (
                <img
                  src={LunchEnd}
                  alt="Lunch End"
                  onClick={() => handleStartSubmit(2)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {breakStart && (
                <img
                  src={BreakStart}
                  alt="Break Start"
                  onClick={() => handleEndSubmit(3)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {breakEnd && (
                <img
                  src={BreakEnd}
                  alt="Break End"
                  onClick={() => handleStartSubmit(3)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {/* {showIMg && (
                <>
                  {startShift && (
                    <img
                      src={BreakEnd}
                      alt="Break Return"
                      onClick={() => handleStartSubmit(3)}
                    />
                  )}

                  {endShift && (
                    <button
                      onClick={() => handleEndSubmit(3)}
                      className="start-time-btn"
                    >
                      start break
                    </button>
                  )}

                  {startShift && (
                    <img
                      src={LunchEnd}
                      alt="Lunch Return"
                      onClick={() => handleStartSubmit(2)}
                    />
                  )}

                  {endShift && (
                    <button
                      onClick={() => handleEndSubmit(2)}
                      className="start-time-btn"
                    >
                      start Lunch
                    </button>
                  )}
                </>
              )}

              {startShift && (
                <img
                  src={ShiftStart}
                  alt="Shift Start"
                  onClick={() => handleStartSubmit(1)}
                />
              )}
              {endShift && (
                <button
                  onClick={() => handleEndSubmit(1)}
                  className="start-time-btn"
                >
                  End shift
                </button>
              )} */}
            </div>
            {/* <div className="py-2">
              <button className="clock-show-img-btn" onClick={handleShow}>
                Display All Clock In Options
              </button>
            </div> */}
            <div className="w-75 attendence-time-table">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th scope="col">In</th>
                    <th scope="col">Out</th>
                    <th scope="col">Time(m)</th>
                  </tr>
                </thead>
                {clockOutData && clockOutData.length > 0 ? (
                  <tbody>
                    {clockOutData.map((item) => (
                      <tr key={item?.id}>
                        <td>
                          {moment(item?.inDateLocal).format(
                            "DD/MM/YYYY, HH:mm"
                          )}
                        </td>
                        <td>
                          {moment(item?.outDateLocal).format(
                            "DD/MM/YYYY, HH:mm"
                          )}
                        </td>
                        <td>{item?.minutesBetween}</td>
                      </tr>
                    ))}
                  </tbody>
                ) : (
                  <tbody>
                    <tr>
                      <td colSpan="3" style={{ textAlign: "center" }}>
                        No data found
                      </td>
                    </tr>
                  </tbody>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ClockPopUp;
