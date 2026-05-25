import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import ShiftStart from "../images/ShiftStart.png";
import ShiftEnd from "../images/ShiftEnd.png";
import LunchStart from "../images/LunchGo.png";
import LunchEnd from "../images/LunchIn.png";
import BreakStart from "../images/BreakGo.png";
import ShiftIcon from "../images/IconShift.png";
import LunchIcon from "../images/IconLunch.png";
import BreakIcon from "../images/IconBreak.png";
import BreakEnd from "../images/BreakIn.png";
import SubmitAppereance from "../images/submitAppereance.png";
import { toast } from "react-toastify";
import moment from "moment";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

const ClockPopUp = ({ popupClose }) => {
  const navigate = useNavigate();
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

  const [sessionToken, setSessionToken] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [siteDetails, setSiteDetails] = useState(null);
  const [loadingSiteDetails, setLoadingSiteDetails] = useState(true);

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const siteId = storedClientData?.testI;

  const locationIntervalRef = useRef(null);

  const breakTimeoutRef = useRef(null);
  const breakNotifiedRef = useRef(false);

  const applyShiftStatus = (status) => {
    if (
      status === "start-shift" ||
      status === "end-lunch" ||
      status === "end-break"
    ) {
      setShiftEnd(true);
      setLunchStart(true);
      setBreakStart(true);
      setShiftStart(false);
      setLunchEnd(false);
      setBreakEnd(false);
    } else if (status === "start-lunch") {
      setShiftEnd(false);
      setLunchStart(false);
      setBreakStart(false);
      setShiftStart(false);
      setLunchEnd(true);
      setBreakEnd(false);
    } else if (status === "start-break") {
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

  const triggerBreakNotification = () => {
    if (breakNotifiedRef.current) return;
    breakNotifiedRef.current = true;

    toast.warning(
      "You have been on break for more than 10 minutes. Please clock in again.",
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

  const fetchSessionStatus = () => {
    if (!userId) return;
    if (!siteId) return;
    DataService.getSessionStatus(userId, siteId)
      .then((res) => {
        if (res.data.success) {
          if (res.data.hasActiveSession && res.data.data) {
            const { sessionToken, lastClockType, shift } = res.data.data;
            setSessionToken(sessionToken);
            applyShiftStatus(lastClockType);

            if (lastClockType === "start-break") {
              const breakStartAt = new Date(shift.updatedAt).getTime();
              setupBreakMonitor(breakStartAt);
            } else {
              clearBreakMonitor();
            }
          } else {
            setSessionToken(null);
            applyShiftStatus("end-shift");
            clearBreakMonitor();
          }
        }
      })
      .catch((err) => {
        console.error("Failed to fetch session status", err);
      });
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => { });
    }
    fetchSessionStatus();
    if (siteId) {
      setLoadingSiteDetails(true);
      DataService.getSitesById(siteId)
        .then((res) => {
          if (res?.data?.success && res.data.data) {
            setSiteDetails(res.data.data);
            if (res.data.data.isMultipleShifts) {
              fetchOfficers();
            }
          }
          setLoadingSiteDetails(false);
        })
        .catch((err) => {
          console.error("Failed to fetch site details", err);
          setLoadingSiteDetails(false);
        });
    } else {
      setLoadingSiteDetails(false);
    }
  }, [siteId]);

  const fetchOfficers = () => {
    if (!siteId) return;
    const localDateTime = moment().format("YYYY-MM-DDTHH:mm:ss");
    DataService.getOfficersBySite(siteId, { dateTime: localDateTime })
      .then((res) => {
        if (res?.data?.success) {
          setOfficers(res.data.data || []);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch officers", err);
      });
  };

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
                JSON.stringify(response?.data?.data?.clientId),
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
        },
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
          sessionToken: sessionToken,
          outgoingOfficerId: selectedOfficer ? selectedOfficer._id : null,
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
              fetchSessionStatus();
              window.dispatchEvent(new Event("session-change"));
            } else {
              toast.error(
                res?.data?.message +
                " | Latitude is " +
                latitude +
                " | Longitude is " +
                longitude,
              );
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

            const lowerMessage = resMessage.toLowerCase();
            if (
              lowerMessage.includes("anti-harassment") ||
              lowerMessage.includes("anti_harassment")
            ) {
              popupClose(false);
              navigate("/dashboard/documents/anti-harassment-policy");
            } else if (
              lowerMessage.includes("handbook") ||
              lowerMessage.includes("hand book")
            ) {
              popupClose(false);
              navigate("/dashboard/documents/hand-book");
            } else if (lowerMessage.includes("disciplinary")) {
              popupClose(false);
              navigate("/dashboard/disciplinary-actions");
            } else if (
              lowerMessage.includes("site memo") ||
              lowerMessage.includes("sitememo")
            ) {
              popupClose(false);
              navigate(`/dashboard/site-memo/${siteId}`);
            } else if (
              lowerMessage.includes("w4") ||
              lowerMessage.includes("w-4")
            ) {
              popupClose(false);
              navigate("/dashboard/documents/w-4");
            } else if (
              lowerMessage.includes("i9") ||
              lowerMessage.includes("i-9")
            ) {
              popupClose(false);
              navigate("/dashboard/documents/i-9");
            } else if (lowerMessage.includes("employee record")) {
              popupClose(false);
              navigate("/dashboard/documents/employee-record");
            } else if (
              lowerMessage.includes("separation") ||
              lowerMessage.includes("seperation")
            ) {
              popupClose(false);
              navigate("/dashboard/seperation-reports");
            }
          });
      },
      (error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(
          "Unable to retrieve location. Please enable location services.",
        );
        console.error("Geolocation error:", error);
      },
    );
  };

  const handleEndSubmit = (num) => {
    setLoading(true);
    setBtnloading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          clientSiteId: siteId,
          clockOutType: num,
          outLatitude: latitude,
          outLongitude: longitude,
          sessionToken: sessionToken,
        };
        DataService.endShift(data)
          .then((res) => {
            if (res?.data?.data) {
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
              fetchSessionStatus();
              window.dispatchEvent(new Event("session-change"));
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
          "Unable to retrieve location. Please enable location services.",
        );
        console.error("Geolocation error:", error);
      },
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
      },
    );
  };

  useEffect(() => {
    getClockInOut();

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
      const interval = setInterval(
        () => {
          checkUserLocation();
        },
        10 * 60 * 1000,
      );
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

            {shiftStart && siteDetails?.isMultipleShifts && officers?.length > 0 && (
              <Autocomplete
                disablePortal
                options={officers}
                getOptionLabel={(option) =>
                  option ? `${option.firstName} ${option.lastName}` : ""
                }
                onChange={(event, newValue) => {
                  setSelectedOfficer(newValue);
                }}
                sx={{ width: "100%", marginBottom: "10px" }}
                size="small"
                renderInput={(params) => (
                  <TextField {...params} label="Outgoing Officer" />
                )}
              />
            )}

            <div className="d-flex clock-pop-img mb-3">
              {shiftStart && !loadingSiteDetails && (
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
              {shiftEnd && (
                <img
                  src={SubmitAppereance}
                  alt="Submit appereance"
                  onClick={() => navigate("/submit-appearance")}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
            </div>

            <div className="w-100 attendence-time-table">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th scope="col" style={{ fontSize: "13px" }}>
                      In
                    </th>
                    <th scope="col" style={{ fontSize: "13px" }}>
                      Out
                    </th>
                    <th scope="col" style={{ fontSize: "13px" }}>
                      Total Time
                    </th>
                  </tr>
                </thead>
                {clockOutData && clockOutData.length > 0 ? (
                  <tbody>
                    {clockOutData
                      ?.slice()
                      ?.reverse()
                      ?.map((item) => (
                        <tr key={item?.id}>
                          <td
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                          >
                            {item?.clockInType && (
                              <img
                                src={
                                  item?.clockInType === 1
                                    ? ShiftIcon
                                    : item?.clockInType === 2
                                      ? LunchIcon
                                      : item?.clockInType === 3
                                        ? BreakIcon
                                        : undefined
                                }
                                className="me-2"
                                alt="Clock In Type Icon"
                              />
                            )}
                            {item?.inDateLocal
                              ? moment
                                .parseZone(item?.inDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")
                              : "-"}
                          </td>
                          <td
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                          >
                            {item?.clockOutType && (
                              <img
                                src={
                                  item?.clockOutType === 1
                                    ? ShiftIcon
                                    : item?.clockOutType === 2
                                      ? LunchIcon
                                      : item?.clockOutType === 3
                                        ? BreakIcon
                                        : undefined
                                }
                                className="me-2"
                                alt="Clock Out Type Icon"
                              />
                            )}
                            {item?.outDateLocal
                              ? moment
                                .parseZone(item?.outDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")
                              : "In Progress"}
                          </td>
                          <td
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                          >
                            {item?.hoursBetween}
                          </td>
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
