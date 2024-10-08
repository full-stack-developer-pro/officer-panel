import React, { useState, useEffect } from "react";
import DataService from "../services/data.service";
import breakRe from "../images/BreakReturn.png";
import lunchRe from "../images/LunchReturn.png";
import shiftSt from "../images/ShiftStart.png";
import { toast } from "react-toastify";

const ClockPopUp = ({ popupClose }) => {
  const [data, setData] = useState([]);
  const [selectedObservationType, setSelectedObservationType] = useState("");
  const [comments, setComments] = useState("");
  const [clockPopUp, setClockPopUp] = useState(true);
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

  // Get the user's current location and pass it to the API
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
              handleStartSubmit(e);
              localStorage.setItem(
                "attendanceData",
                JSON.stringify(response?.data?.data?.clientId)
              );
            })
            .catch((error) => {
              // Show error message in a toast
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
  const handleStartSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    const data = {
      userId: userId,
      clientSiteId: storedClientData?.testI,
    };
    DataService.startShift(data)
      .then(() => {
        toast.success("Start shift successfully!");
        setLoading(false);
        setBtnloading(false);
        getClockInOut();

        if (clientSiteId === testI) {
          setStartShift(false);
          setEndShift(true);
          localStorage.setItem(
            "shiftState",
            JSON.stringify({ startShift: false, endShift: true })
          );
        } else {
          setStartShift(true);
          setEndShift(false);
          localStorage.setItem(
            "shiftState",
            JSON.stringify({ startShift: true, endShift: false })
          );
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
  };

  const handleEndSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    const data = {
      userId: userId,
    };
    DataService.endShift(data)
      .then(() => {
        toast.success("End shift successfully!");
        setLoading(false);
        setBtnloading(false);
        getClockInOut();

        if (clientSiteId === testI) {
          setStartShift(true);
          setEndShift(false);
          localStorage.setItem(
            "shiftState",
            JSON.stringify({ startShift: true, endShift: false })
          );
        } else {
          setStartShift(false);
          setEndShift(true);
          localStorage.setItem(
            "shiftState",
            JSON.stringify({ startShift: false, endShift: true })
          );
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

  // const handleStartSubmit = (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setBtnloading(true);
  //   const data = {
  //     userId: userId,
  //     clientSiteId: storedClientData?.testI,
  //   };
  //   DataService.startShift(data)
  //     .then(() => {
  //       toast.success("start shift successfully!");
  //       setLoading(false);
  //       setBtnloading(false);
  //       getClockInOut();
  //       if (clientSiteId === testI) {
  //         setStartShift(false);
  //         setEndShift(true);
  //       } else {
  //         setStartShift(true);
  //         setEndShift(false);
  //       }
  //       // setStartShift(false);
  //       // setEndShift(true);
  //     })
  //     .catch((error) => {
  //       setLoading(false);
  //       const resMessage =
  //         (error.response &&
  //           error.response.data &&
  //           error.response.data.message) ||
  //         error.message ||
  //         error.toString();
  //       setBtnloading(false);
  //       toast.error(resMessage);
  //     });
  // };
  // const handleEndSubmit = (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setBtnloading(true);
  //   const data = {
  //     userId: userId,
  //   };
  //   DataService.endShift(data)
  //     .then(() => {
  //       toast.success("End shift successfully!");
  //       setLoading(false);
  //       setBtnloading(false);
  //       getClockInOut();
  //       // setStartShift(true);
  //       // setEndShift(false);
  //       if (clientSiteId === testI) {
  //         setStartShift(true);
  //         setEndShift(false);
  //       } else {
  //         setStartShift(false);
  //         setEndShift(true);
  //       }
  //     })
  //     .catch((error) => {
  //       setLoading(false);
  //       const resMessage =
  //         (error.response &&
  //           error.response.data &&
  //           error.response.data.message) ||
  //         error.message ||
  //         error.toString();
  //       setBtnloading(false);
  //       toast.error(resMessage);
  //     });
  // };
  useEffect(() => {
    getClockInOut();
  }, []);

  const getClockInOut = () => {
    DataService.getClockInOut(storedClientData?.testI)
      .then((data) => {
        setClockOutData(data.data.data);
        setClientSiteId(data.data?.clientSiteId);
        console.log(data.data?.clientSiteId);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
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
                <textarea className="w-100" />
              </div>
            </div>
            <div className="d-flex clock-pop-img">
              {showIMg && (
                <>
                  {startShift && (
                    <img
                      src={breakRe}
                      alt="Break Return"
                      onClick={handleStartSubmit}
                    />
                  )}

                  {endShift && (
                    <button
                      onClick={handleEndSubmit}
                      className="start-time-btn"
                    >
                      start break
                    </button>
                  )}

                  {startShift && (
                    <img
                      src={lunchRe}
                      alt="Lunch Return"
                      onClick={handleStartSubmit}
                    />
                  )}

                  {endShift && (
                    <button
                      onClick={handleEndSubmit}
                      className="start-time-btn"
                    >
                      start Lunch
                    </button>
                  )}
                </>
              )}

              {startShift && (
                <img src={shiftSt} alt="Shift Start" onClick={handleFunc} />
              )}
              {endShift && (
                <button onClick={handleEndSubmit} className="start-time-btn">
                  End shift
                </button>
              )}
            </div>
            <div className="py-2">
              <button className="clock-show-img-btn" onClick={handleShow}>
                Display All Clock In Options
              </button>
            </div>
            <div className="w-75 attendence-time-table">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th scope="col">In</th>
                    <th scope="col">Out</th>
                    <th scope="col">Time</th>
                  </tr>
                </thead>
                {clockOutData && clockOutData.length > 0 ? (
                  <tbody>
                    {clockOutData.map((item) => (
                      <tr key={item?.id}>
                        <td>{item?.inDateLocal}</td>
                        <td>{item?.outDateLocal}</td>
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
