import React, { useState, useEffect, useRef } from "react";
import DataService from "../services/data.service";
import ShiftStart from "../images/ShiftStart.png";
import ShiftEnd from "../images/ShiftEnd.png";
import LunchStart from "../images/LunchGo.png";
import LunchEnd from "../images/LunchIn.png";
import BreakStart from "../images/BreakGo.png";
import BreakEnd from "../images/BreakIn.png";
import { toast } from "react-toastify";
import moment from "moment";

const getShiftKey = (userId, siteId) =>
  userId && siteId ? `shiftState_${userId}_${siteId}` : null;

const ClockPopUp = ({ popupClose }) => {
  const [data, setData] = useState([]);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clockOutData, setClockOutData] = useState([]);
  const [clientSiteId, setClientSiteId] = useState("");

  const [shiftStart, setShiftStart] = useState(true);
  const [breakStart, setBreakStart] = useState(false);
  const [lunchStart, setLunchStart] = useState(false);
  const [shiftEnd, setShiftEnd] = useState(false);
  const [breakEnd, setBreakEnd] = useState(false);
  const [lunchEnd, setLunchEnd] = useState(false);

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const siteId = storedClientData?.testI;

  const locationIntervalRef = useRef(null);

  const breakTimeoutRef = useRef(null);
  const breakNotifiedRef = useRef(false);

  const applyShiftStatus = (status) => {
    if (status === "shiftStarted") {
      setShiftEnd(true);
      setLunchStart(true);
      setBreakStart(true);
      setShiftStart(false);
      setLunchEnd(false);
      setBreakEnd(false);
    } else if (status === "lunchStarted") {
      setShiftEnd(false);
      setLunchStart(false);
      setBreakStart(false);
      setShiftStart(false);
      setLunchEnd(true);
      setBreakEnd(false);
    } else if (status === "breakStarted") {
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

  const saveShiftStatus = (status, opts = {}) => {
    const key = getShiftKey(userId, siteId);
    if (!key) return;

    const payload = {
      status,
      updatedAt: Date.now(),
    };

    if (opts.breakStartAt) {
      payload.breakStartAt = opts.breakStartAt;
    }

    try {
      localStorage.setItem(key, JSON.stringify(payload));
    } catch (err) {
      console.error("Failed to save shift status", err);
    }
  };

  const triggerBreakNotification = () => {
    if (breakNotifiedRef.current) return;
    breakNotifiedRef.current = true;

    toast.warning(
      "You have been on break for more than 10 minutes. Please clock in again."
    );

    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("Break Time Alert", {
          body: "You have been on break for more than 10 minutes. Please clock in again.",
          icon: "/security-guard.png",
        });
      } else if (Notification.permission === "default") {
        Notification.requestPermission().catch(() => { });
      }
    }
  };

  const clearBreakMonitor = () => {
    if (breakTimeoutRef.current) {
      clearTimeout(breakTimeoutRef.current);
      breakTimeoutRef.current = null;
    }
    breakNotifiedRef.current = false;
  };

  const setupBreakMonitor = (breakStartAt) => {
    clearBreakMonitor();
    if (!breakStartAt) return;

    const limitMs = 10 * 60 * 1000;
    const now = Date.now();
    const elapsed = now - breakStartAt;

    if (elapsed >= limitMs) {
      triggerBreakNotification();
    } else {
      const remaining = limitMs - elapsed;
      breakTimeoutRef.current = setTimeout(() => {
        triggerBreakNotification();
      }, remaining);
    }
  };

  const loadShiftStatus = () => {
    const key = getShiftKey(userId, siteId);
    if (!key) {
      applyShiftStatus("shiftEnd");
      clearBreakMonitor();
      return;
    }

    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        applyShiftStatus("shiftEnd");
        clearBreakMonitor();
        return;
      }

      const parsed = JSON.parse(raw);
      const status = parsed?.status || "shiftEnd";
      applyShiftStatus(status);

      if (status === "breakStarted" && parsed.breakStartAt) {
        setupBreakMonitor(parsed.breakStartAt);
      } else {
        clearBreakMonitor();
      }
    } catch (err) {
      console.error("Failed to load shift status", err);
      applyShiftStatus("shiftEnd");
      clearBreakMonitor();
    }
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => { });
    }
  }, []);

  const getForAttendence = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          DataService.getForAttendence(siteId, latitude, longitude)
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
        () => {
          toast.error("Error getting location.");
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
    }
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
          clientSiteId: siteId,
          clockInType: num,
          timezone: timezone,
          latitude,
          longitude,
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

              applyShiftStatus("shiftStarted");
              saveShiftStatus("shiftStarted");
              clearBreakMonitor();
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
          clientSiteId: siteId,
          clockOutType: num,
          outLatitude: latitude,
          outLongitude: longitude,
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
              applyShiftStatus("shiftEnd");
              saveShiftStatus("shiftEnd");
              clearBreakMonitor();
            } else if (num === 2) {
              applyShiftStatus("lunchStarted");
              saveShiftStatus("lunchStarted");
              clearBreakMonitor();
            } else if (num === 3) {
              const breakStartAt = Date.now();
              applyShiftStatus("breakStarted");
              saveShiftStatus("breakStarted", { breakStartAt });
              setupBreakMonitor(breakStartAt);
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

  const getClockInOut = () => {
    DataService.getClockInOut(siteId)
      .then((data) => {
        setClockOutData(data.data.data);
        setClientSiteId(data.data?.clientSiteId);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const checkUserLocation = () => {
    if (!siteId || !userId) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          siteId: siteId,
          latitude,
          longitude,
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
    getClockInOut();
    loadShiftStatus();

    return () => {
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current);
        locationIntervalRef.current = null;
      }
      clearBreakMonitor();
    };
  }, []);

  useEffect(() => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }

    if (shiftEnd) {
      checkUserLocation();
      const interval = setInterval(() => {
        checkUserLocation();
      }, 10 * 60 * 1000);
      locationIntervalRef.current = interval;
    }

    return () => {
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current);
        locationIntervalRef.current = null;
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
            </div>

            <div className="w-100 attendence-time-table">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th scope="col" style={{ fontSize: '13px' }}>In</th>
                    <th scope="col" style={{ fontSize: '13px' }}>Out</th>
                    <th scope="col" style={{ fontSize: '13px' }}>Total Time</th>
                  </tr>
                </thead>
                {clockOutData && clockOutData.length > 0 ? (
                  <tbody>
                    {clockOutData?.slice()?.reverse()?.map((item) => (
                      <tr key={item?.id}>
                        <td style={{ fontSize: '13px' }}>
                          {item?.inDateLocal
                            ? moment(item?.inDateLocal).format(
                              "MMM D, YYYY, h:mm:ss A"
                            )
                            : "-"}
                        </td>
                        <td style={{ fontSize: '13px' }}>
                          {item?.outDateLocal
                            ? moment(item?.outDateLocal).format(
                              "MMM D, YYYY, h:mm:ss A"
                            )
                            : "In Progress"}
                        </td>
                        <td style={{ fontSize: '13px' }}>{item?.hoursBetween}</td>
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
