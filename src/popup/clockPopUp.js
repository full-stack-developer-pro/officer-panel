import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DataService from "../services/data.service";
import socketService from "../services/socket.service";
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

const ClockPopUp = ({ popupClose, siteId: propSiteId }) => {
  const navigate = useNavigate();
  const params = useParams();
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
  const [selectedPost, setSelectedPost] = useState(null);
  const [availablePosts, setAvailablePosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [siteDetails, setSiteDetails] = useState(null);
  const [loadingSiteDetails, setLoadingSiteDetails] = useState(true);
  const [confirmAction, setConfirmAction] = useState(null);
  const [handoverStatus, setHandoverStatus] = useState(null);
  const [officerFetchDone, setOfficerFetchDone] = useState(false);
  const [equipmentAnswers, setEquipmentAnswers] = useState({});

  const siteEquipments = Array.isArray(siteDetails?.equipments)
    ? siteDetails.equipments
    : Array.isArray(siteDetails?.equipment)
    ? siteDetails.equipment
    : [];

  const triggerConfirm = (actionType, subNum) => {
    let title = "";
    let message = "";
    let iconClass = "";
    let themeColor = ""; // 'green' | 'amber' | 'red' | 'blue'
    let confirmBtnText = "";
    let onConfirmAction = null;

    if (actionType === "start-shift") {
      title = "Confirm Shift Start";
      message = "Are you sure you want to START your shift? This will mark you as Clocked In.";
      iconClass = "fas fa-play";
      themeColor = "#10b981"; // emerald green
      confirmBtnText = "Yes, Start Shift";
      onConfirmAction = () => handleStartSubmit(subNum);
    } else if (actionType === "end-shift") {
      title = "Confirm Shift End";
      message = "Are you sure you want to END your shift? This will mark you as Clocked Out.";
      iconClass = "fas fa-power-off";
      themeColor = "#ef4444"; // red
      confirmBtnText = "Yes, End Shift";
      onConfirmAction = () => handleEndSubmit(subNum);
    } else if (actionType === "start-lunch") {
      title = "Start Lunch Break";
      message = "Are you sure you want to start your LUNCH break? Your shift will be paused.";
      iconClass = "fas fa-utensils";
      themeColor = "#f59e0b"; // amber
      confirmBtnText = "Yes, Start Lunch";
      onConfirmAction = () => handleEndSubmit(subNum);
    } else if (actionType === "end-lunch") {
      title = "Resume Shift";
      message = "Are you sure you want to end your LUNCH break and resume your shift?";
      iconClass = "fas fa-sign-in-alt";
      themeColor = "#10b981"; // emerald green
      confirmBtnText = "Yes, Resume Shift";
      onConfirmAction = () => handleStartSubmit(subNum);
    } else if (actionType === "start-break") {
      title = "Start Short Break";
      message = "Are you sure you want to start your BREAK? Your shift will be paused.";
      iconClass = "fas fa-coffee";
      themeColor = "#3b82f6"; // blue
      confirmBtnText = "Yes, Start Break";
      onConfirmAction = () => handleEndSubmit(subNum);
    } else if (actionType === "end-break") {
      title = "Resume Shift";
      message = "Are you sure you want to end your BREAK and resume your shift?";
      iconClass = "fas fa-sign-in-alt";
      themeColor = "#10b981"; // emerald green
      confirmBtnText = "Yes, Resume Shift";
      onConfirmAction = () => handleStartSubmit(subNum);
    }

    setConfirmAction({
      title,
      message,
      iconClass,
      themeColor,
      confirmBtnText,
      onConfirm: () => {
        if (onConfirmAction) onConfirmAction();
        setConfirmAction((prev) => ({ ...prev, isSubmitted: true }));
      }
    });
  };

  const userId = JSON.parse(localStorage.getItem("userId"));

  const getSiteId = () => {
    // 1. Direct prop passed to component
    if (propSiteId) return propSiteId;

    // 2. React Router params (:id or :siteId)
    if (params?.id) return params.id;
    if (params?.siteId) return params.siteId;

    // 3. Extract siteId from current URL pathname
    if (typeof window !== "undefined" && window.location) {
      const pathname = window.location.pathname;
      const siteDetailsMatch = pathname.match(/\/site-details\/([^/]+)/);
      if (siteDetailsMatch && siteDetailsMatch[1]) return siteDetailsMatch[1];

      const siteMemoMatch = pathname.match(/\/site-memo\/([^/]+)/);
      if (siteMemoMatch && siteMemoMatch[1]) return siteMemoMatch[1];

      const hexMatch = pathname.match(/\b[a-fA-F0-9]{24}\b/);
      if (hexMatch && hexMatch[0]) return hexMatch[0];
    }

    // 4. Fallback to localStorage ("wTestI")
    try {
      const rawData = localStorage.getItem("wTestI");
      if (rawData) {
        const parsed = JSON.parse(rawData);
        if (typeof parsed === "string") return parsed;
        if (parsed && typeof parsed === "object") {
          return (
            parsed.testI ||
            parsed._id ||
            parsed.id ||
            parsed.siteId ||
            parsed.clientSiteId ||
            null
          );
        }
      }
    } catch (e) {
      console.error("Error reading wTestI from localStorage:", e);
    }

    return null;
  };

  const siteId = getSiteId();

  useEffect(() => {
    if (siteId) {
      try {
        const rawData = localStorage.getItem("wTestI");
        let parsed = rawData ? JSON.parse(rawData) : null;
        if (!parsed || typeof parsed !== "object" || parsed.testI !== siteId) {
          const updateData =
            typeof parsed === "object" && parsed !== null
              ? { ...parsed, testI: siteId }
              : { testI: siteId };
          localStorage.setItem("wTestI", JSON.stringify(updateData));
        }
      } catch (e) {
        localStorage.setItem("wTestI", JSON.stringify({ testI: siteId }));
      }
    }
  }, [siteId]);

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
    const activeSiteId = getSiteId() || siteId;
    if (!userId) return;
    if (!activeSiteId) return;
    DataService.getSessionStatus(userId, activeSiteId)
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
    const activeSiteId = getSiteId() || siteId;
    if (activeSiteId) {
      setLoadingSiteDetails(true);
      DataService.getSitesById(activeSiteId)
        .then((res) => {
          if (res?.data?.success && res.data.data) {
            setSiteDetails(res.data.data);
            // if (res.data.data.isMultipleShifts) {
            //   fetchOfficers();
            // }
          }
          setLoadingSiteDetails(false);
        })
        .catch((err) => {
          console.error("Failed to fetch site details", err);
          setLoadingSiteDetails(false);
        });

      fetchAvailablePosts(activeSiteId);
    } else {
      setLoadingSiteDetails(false);
      setAvailablePosts([]);
    }
  }, [siteId]);

  const fetchAvailablePosts = (currentSiteId) => {
    const id = currentSiteId || getSiteId() || siteId;
    if (!id) return;
    setLoadingPosts(true);
    DataService.getAvailableSitePosts(id, 30)
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data)) {
          const freshPosts = res.data.data;
          setAvailablePosts(freshPosts);
          setSelectedPost((prevSelected) => {
            if (!prevSelected) return null;
            const prevStr =
              typeof prevSelected === "string"
                ? prevSelected
                : prevSelected.postName || prevSelected.name || prevSelected;
            const stillAvailable = freshPosts.some(
              (p) =>
                String(p).trim().toLowerCase() ===
                String(prevStr).trim().toLowerCase(),
            );
            if (!stillAvailable) {
              toast.warning(
                `Post "${prevStr}" is no longer available. Please select another post.`,
              );
              setOfficers([]);
              setSelectedOfficer(null);
              setOfficerFetchDone(false);
              return null;
            }
            return prevSelected;
          });
        } else {
          setAvailablePosts([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch available site posts:", err);
        setAvailablePosts([]);
      })
      .finally(() => {
        setLoadingPosts(false);
      });
  };

  const fetchOfficers = (postParam) => {
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId) return;
    const localDateTime = moment().format("YYYY-MM-DDTHH:mm:ss");

    const currentPost = postParam !== undefined ? postParam : selectedPost;
    const postValue = currentPost
      ? typeof currentPost === "string"
        ? currentPost
        : currentPost.postName || currentPost.name || currentPost.title || currentPost._id || currentPost
      : null;

    const payload = {
      dateTime: localDateTime,
    };

    if (postValue) {
      payload.post = postValue;
    }

    DataService.getOfficersBySite(activeSiteId, payload)
      .then((res) => {
        setOfficerFetchDone(true);
        if (res?.data?.success) {
          const rawOfficers = res.data.data;
          if (Array.isArray(rawOfficers)) {
            setOfficers(rawOfficers);
            if (rawOfficers.length > 0) {
              setSelectedOfficer(rawOfficers[0]);
            } else {
              setSelectedOfficer(null);
            }
          } else if (rawOfficers && typeof rawOfficers === "object") {
            setOfficers([rawOfficers]);
            setSelectedOfficer(rawOfficers);
          } else {
            setOfficers([]);
            setSelectedOfficer(null);
          }
        } else {
          setOfficers([]);
          setSelectedOfficer(null);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch officers", err);
        setOfficerFetchDone(true);
        setOfficers([]);
        setSelectedOfficer(null);
      });
  };

  const getForAttendence = () => {
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId) {
      toast.error("Site ID missing. Please reload the page or select a site.");
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          DataService.getForAttendence(activeSiteId, latitude, longitude)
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

  const executeStartShiftApi = (startShiftData, num) => {
    const activeSiteId = getSiteId() || siteId;
    setLoading(true);
    setBtnloading(true);

    DataService.startShift(startShiftData)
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
          const errMsg = res?.data?.message || "Failed to start shift";
          toast.error(
            errMsg +
            " | Latitude is " +
            (startShiftData?.latitude || "") +
            " | Longitude is " +
            (startShiftData?.longitude || "")
          );
          setLoading(false);
          setBtnloading(false);

          if (
            errMsg.toLowerCase().includes("already clocked in") ||
            errMsg.toLowerCase().includes("post")
          ) {
            setSelectedPost(null);
            setOfficers([]);
            setSelectedOfficer(null);
            setOfficerFetchDone(false);
            fetchAvailablePosts(activeSiteId);
          }
        }
      })
      .catch((error) => {
        setLoading(false);
        setBtnloading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage);

        const lowerMessage = resMessage.toLowerCase();
        if (
          lowerMessage.includes("already clocked in") ||
          lowerMessage.includes("post")
        ) {
          setSelectedPost(null);
          setOfficers([]);
          setSelectedOfficer(null);
          setOfficerFetchDone(false);
          fetchAvailablePosts(activeSiteId);
        }

        if (
          lowerMessage.includes("zero tolerance") ||
          lowerMessage.includes("zero_tolerance")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/zero-tolerance-policy");
        } else if (
          lowerMessage.includes("anti-harassment") ||
          lowerMessage.includes("anti_harassment")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/anti-harassment-policy");
        } else if (
          lowerMessage.includes("handbook") ||
          lowerMessage.includes("hand book")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/hand-book");
        } else if (lowerMessage.includes("disciplinary")) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/disciplinary-actions");
        } else if (
          lowerMessage.includes("site memo") ||
          lowerMessage.includes("sitememo")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate(`/dashboard/site-memo/${activeSiteId}`);
        } else if (
          lowerMessage.includes("w4") ||
          lowerMessage.includes("w-4")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/w-4");
        } else if (
          lowerMessage.includes("i9") ||
          lowerMessage.includes("i-9")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/i-9");
        } else if (lowerMessage.includes("employee record")) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/documents/employee-record");
        } else if (
          lowerMessage.includes("separation") ||
          lowerMessage.includes("seperation")
        ) {
          if (typeof popupClose === "function") popupClose(false);
          navigate("/dashboard/seperation-reports");
        }
      });
  };

  useEffect(() => {
    const handleHandoverResponse = (res) => {
      if (!res) return;

      const rawId = localStorage.getItem("userId");
      if (!rawId) return;

      let cUserId = rawId;
      try {
        cUserId = JSON.parse(rawId);
      } catch (e) {
        cUserId = rawId;
      }

      const currentIdStr = String(cUserId || "").trim();

      const incomingId = res.incomingOfficerId;
      const incomingIdStr = (
        incomingId && typeof incomingId === "object"
          ? incomingId._id || incomingId.id
          : String(incomingId || "")
      ).trim();

      // Verify response is meant for this Nov officer (if incomingOfficerId provided)
      if (incomingIdStr && incomingIdStr !== currentIdStr) {
        return;
      }

      if (res.accepted) {
        toast.info("Shift Handover Approved! Starting shift...");
        const payloadToSubmit = res.startShiftData;
        const clockInNum = res.clockInType || 1;
        setHandoverStatus(null);

        if (payloadToSubmit) {
          executeStartShiftApi(payloadToSubmit, clockInNum);
        } else {
          setLoading(false);
          setBtnloading(false);
        }
      } else {
        const decName = res.outgoingOfficerName || "Outgoing Officer";
        setHandoverStatus({
          type: "DECLINED",
          decOfficerName: decName,
        });
        setLoading(false);
        setBtnloading(false);
      }
    };

    socketService.onShiftHandoverResponse(handleHandoverResponse);

    const handleSessionChange = () => {
      fetchSessionStatus();
      getClockInOut();
    };
    window.addEventListener("session-change", handleSessionChange);

    return () => {
      socketService.offShiftHandoverResponse(handleHandoverResponse);
      window.removeEventListener("session-change", handleSessionChange);
    };
  }, []);

  const handleStartSubmit = (num) => {
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId) {
      toast.error("Site ID missing. Please reload the page or select a site.");
      setLoading(false);
      setBtnloading(false);
      return;
    }

    const isInitialShiftStart = (shiftStart || num === 1) && num !== 2 && num !== 3;

    if (
      isInitialShiftStart &&
      siteDetails?.isMultipleShifts &&
      siteDetails?.sitePost?.length > 0 &&
      !selectedPost
    ) {
      if (!loadingPosts && availablePosts.length === 0) {
        toast.error("All posts for this site are currently occupied by other officers.");
      } else {
        toast.error("Please select a Post before starting shift.");
      }
      setLoading(false);
      setBtnloading(false);
      return;
    }

    if (
      isInitialShiftStart &&
      siteDetails?.isMultipleShifts &&
      officers?.length > 0 &&
      !selectedOfficer
    ) {
      toast.error("Please select an Outgoing Officer before starting shift.");
      setLoading(false);
      setBtnloading(false);
      return;
    }

    if (isInitialShiftStart && siteEquipments?.length > 0) {
      const unanswered = siteEquipments.filter(
        (item) => equipmentAnswers[item] === undefined || equipmentAnswers[item] === null
      );
      if (unanswered.length > 0) {
        toast.error("Please select Yes or No for all site equipments before starting shift.");
        setLoading(false);
        setBtnloading(false);
        return;
      }
    }

    setLoading(true);
    setBtnloading(true);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const postValue = selectedPost
      ? typeof selectedPost === "string"
        ? selectedPost
        : selectedPost.postName || selectedPost.name || selectedPost.title || selectedPost._id || selectedPost
      : null;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          clientSiteId: activeSiteId,
          clockInType: num,
          timezone: timezone,
          latitude,
          longitude,
          deviceType: "Desktop",
          sessionToken: sessionToken,
          outgoingOfficerId: selectedOfficer ? selectedOfficer._id || selectedOfficer.id : null,
          post: postValue,
          ...(isInitialShiftStart && siteEquipments?.length > 0 ? { equipments: equipmentAnswers } : {}),
        };

        const isHandoverRequired =
          isInitialShiftStart &&
          siteDetails?.isMultipleShifts &&
          siteDetails?.sitePost?.length > 0 &&
          selectedOfficer;

        if (isHandoverRequired) {
          const outgoingId = selectedOfficer._id || selectedOfficer.id;
          const outgoingName = `${selectedOfficer.firstName || ""} ${selectedOfficer.lastName || ""}`.trim() || selectedOfficer.userName || "Outgoing Officer";
          const userObj = JSON.parse(localStorage.getItem("user") || "{}");
          const incomingName = `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || userObj.userName || "Incoming Officer";

          const handoverPayload = {
            incomingOfficerId: userId,
            incomingOfficerName: incomingName,
            outgoingOfficerId: outgoingId,
            outgoingOfficerName: outgoingName,
            siteId: activeSiteId,
            post: postValue,
            clockInType: num,
            startShiftData: data,
          };

          setHandoverStatus({
            type: "WAITING",
            decOfficerName: outgoingName,
            startShiftData: data,
          });

          socketService.requestShiftHandover(handoverPayload);
          return;
        }

        executeStartShiftApi(data, num);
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
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId) {
      toast.error("Site ID missing. Please reload the page or select a site.");
      setLoading(false);
      setBtnloading(false);
      return;
    }
    setLoading(true);
    setBtnloading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          clientSiteId: activeSiteId,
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
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId) return;
    DataService.getClockInOut(activeSiteId)
      .then((data) => {
        setClockOutData(data.data.data);
        setClientSiteId(data.data?.clientSiteId);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const checkUserLocation = () => {
    const activeSiteId = getSiteId() || siteId;
    if (!activeSiteId || !userId) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const data = {
          userId: userId,
          siteId: activeSiteId,
          latitude,
          longitude,
        };

        DataService.checkLocation(data)
          .then(() => {
            // console.log("✅ Location check successful");
          })
          .catch((error) => {
            // console.error("❌ Location check failed:", error);
          });
      },
      (error) => {
        // console.error("Geolocation error:", error);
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

  useEffect(() => {
    if (!btnloading && confirmAction?.isSubmitted) {
      setConfirmAction(null);
    }
  }, [btnloading, confirmAction]);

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

            {shiftStart &&
              siteDetails?.isMultipleShifts &&
              siteDetails?.sitePost?.length > 0 && (
                <Autocomplete
                  disablePortal
                  options={availablePosts}
                  value={selectedPost}
                  loading={loadingPosts}
                  onOpen={() => fetchAvailablePosts()}
                  noOptionsText={
                    loadingPosts
                      ? "Loading available posts..."
                      : "No available posts (all occupied)"
                  }
                  getOptionLabel={(option) => (option ? String(option) : "")}
                  isOptionEqualToValue={(option, value) => option === value}
                  onChange={(event, newValue) => {
                    setSelectedPost(newValue);
                    setOfficers([]);
                    setSelectedOfficer(null);
                    setOfficerFetchDone(false);
                    if (newValue) {
                      fetchOfficers(newValue);
                    }
                  }}
                  sx={{ width: "100%", marginBottom: "10px" }}
                  size="small"
                  renderInput={(params) => (
                    <TextField {...params} label="Select Site Post" required />
                  )}
                />
              )}

            {shiftStart &&
              siteDetails?.isMultipleShifts &&
              siteDetails?.sitePost?.length > 0 &&
              !loadingPosts &&
              availablePosts.length === 0 && (
                <div
                  className="alert alert-warning py-2 px-3 mb-2 text-start"
                  style={{ fontSize: "13px", borderRadius: "8px", width: "100%" }}
                >
                  <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                  All site posts are currently occupied by other officers.
                </div>
              )}

            {shiftStart &&
              siteDetails?.isMultipleShifts &&
              selectedPost &&
              officerFetchDone &&
              (!officers || officers.length === 0) && (
                <div
                  className="alert alert-warning py-2 px-3 mb-2 text-start"
                  style={{ fontSize: "13px", borderRadius: "8px", width: "100%" }}
                >
                  <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                  No active officer shift found for the selected post.
                </div>
              )}

            {shiftStart && siteDetails?.isMultipleShifts && officers?.length > 0 && (
              <Autocomplete
                readOnly
                disablePortal
                options={officers}
                value={selectedOfficer}
                getOptionLabel={(option) =>
                  option ? `${option.firstName} ${option.lastName}` : ""
                }
                isOptionEqualToValue={(option, value) =>
                  option === value ||
                  (option &&
                    value &&
                    (option._id === value._id || option.id === value.id))
                }
                onChange={(event, newValue) => {
                  setSelectedOfficer(newValue);
                }}
                sx={{ width: "100%", marginBottom: "10px" }}
                size="small"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Outgoing Officer"
                    required
                    InputProps={{
                      ...params.InputProps,
                      readOnly: true,
                    }}
                  />
                )}
              />
            )}

            {shiftStart && siteEquipments && siteEquipments.length > 0 && (
              <div
                className="equipment-check-section mb-3 text-start w-100 p-2 border rounded bg-light"
                style={{ fontSize: "13px" }}
              >
                <div
                  className="fw-bold mb-2 pb-1 border-bottom d-flex align-items-center"
                  style={{ color: "#084E8A" }}
                >
                  <i className="fas fa-tools me-2"></i>
                  Site Equipment Checklist <span className="text-danger ms-1">*</span>
                </div>
                {siteEquipments.map((item, idx) => (
                  <div
                    key={idx}
                    className="d-flex align-items-center justify-content-between py-1 border-bottom"
                  >
                    <span className="fw-semibold text-dark me-2">{item}</span>
                    <div className="d-flex align-items-center gap-3">
                      <label
                        className="d-flex align-items-center gap-1 cursor-pointer m-0"
                        style={{ cursor: "pointer" }}
                      >
                        <input
                          type="radio"
                          name={`equipment_${idx}`}
                          checked={equipmentAnswers[item] === true}
                          onChange={() =>
                            setEquipmentAnswers((prev) => ({
                              ...prev,
                              [item]: true,
                            }))
                          }
                        />
                        <span className="text-success fw-bold">Yes</span>
                      </label>
                      <label
                        className="d-flex align-items-center gap-1 cursor-pointer m-0"
                        style={{ cursor: "pointer" }}
                      >
                        <input
                          type="radio"
                          name={`equipment_${idx}`}
                          checked={equipmentAnswers[item] === false}
                          onChange={() =>
                            setEquipmentAnswers((prev) => ({
                              ...prev,
                              [item]: false,
                            }))
                          }
                        />
                        <span className="text-danger fw-bold">No</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="d-flex clock-pop-img mb-3">
              {shiftStart && !loadingSiteDetails && (
                <img
                  src={ShiftStart}
                  alt="Shift Start"
                  onClick={() => triggerConfirm("start-shift", 1)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {shiftEnd && (
                <img
                  src={ShiftEnd}
                  alt="Shift End"
                  onClick={() => triggerConfirm("end-shift", 1)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {lunchStart && (
                <img
                  src={LunchStart}
                  alt="Lunch Start"
                  onClick={() => triggerConfirm("start-lunch", 2)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {lunchEnd && (
                <img
                  src={LunchEnd}
                  alt="Lunch End"
                  onClick={() => triggerConfirm("end-lunch", 2)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {breakStart && (
                <img
                  src={BreakStart}
                  alt="Break Start"
                  onClick={() => triggerConfirm("start-break", 3)}
                  style={{ pointerEvents: btnloading ? "none" : "auto" }}
                />
              )}
              {breakEnd && (
                <img
                  src={BreakEnd}
                  alt="Break End"
                  onClick={() => triggerConfirm("end-break", 3)}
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
                        <tr key={item?._id}>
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

      {confirmAction && (
        <div className="clock-confirm-overlay">
          <div className="clock-confirm-modal">
            <div className="clock-confirm-icon-container" style={{ backgroundColor: `${confirmAction.themeColor}1a` }}>
              <i className={confirmAction.iconClass} style={{ color: confirmAction.themeColor }}></i>
            </div>
            <h3 className="clock-confirm-title">{confirmAction.title}</h3>
            <p className="clock-confirm-message">{confirmAction.message}</p>

            <div className="clock-confirm-time-badge">
              <i className="far fa-clock"></i>
              <span>Action time: {moment().format("h:mm A")}</span>
            </div>

            <div className="clock-confirm-actions">
              <button
                type="button"
                className="clock-confirm-btn-cancel"
                onClick={() => setConfirmAction(null)}
                disabled={btnloading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="clock-confirm-btn-proceed"
                style={{ backgroundColor: confirmAction.themeColor }}
                onClick={confirmAction.onConfirm}
                disabled={btnloading}
              >
                {btnloading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-2"></i>
                    Processing...
                  </>
                ) : (
                  confirmAction.confirmBtnText
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {handoverStatus?.type === "WAITING" && (
        <div className="handover-status-overlay">
          <div className="handover-status-modal">
            <div className="handover-status-spinner">
              <i className="fas fa-circle-notch fa-spin"></i>
            </div>
            <h3 className="handover-status-title">Waiting for Approval</h3>
            <p className="handover-status-message">
              Please wait while <strong>{handoverStatus.decOfficerName}</strong> accepts or rejects your shift handover request.
            </p>
            <div className="handover-pulse-badge mb-3">
              <span className="pulse-dot"></span>
              <span>Waiting for officer response...</span>
            </div>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-pill px-3"
              onClick={() => {
                setHandoverStatus(null);
                setLoading(false);
                setBtnloading(false);
              }}
            >
              Cancel Request
            </button>
          </div>
        </div>
      )}

      {handoverStatus?.type === "DECLINED" && (
        <div className="handover-status-overlay">
          <div className="handover-status-modal">
            <div className="handover-status-icon-declined">
              <i className="fas fa-times-circle"></i>
            </div>
            <h3 className="handover-status-title">Shift Handover Declined</h3>
            <p className="handover-status-message">
              <strong>{handoverStatus.decOfficerName}</strong> did not approve your shift handover. You can contact Admin.
            </p>
            <div className="handover-status-actions">
              <button
                type="button"
                className="handover-btn-ok"
                onClick={() => setHandoverStatus(null)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .handover-status-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100005;
          animation: fadeIn 0.2s ease-out;
        }

        .handover-status-modal {
          background: #ffffff;
          border-radius: 18px;
          padding: 32px 28px;
          width: 90%;
          max-width: 420px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: scaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .handover-status-spinner {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background-color: #eff6ff;
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          margin-bottom: 20px;
        }

        .handover-status-icon-declined {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background-color: #fef2f2;
          color: #ef4444;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 34px;
          margin-bottom: 20px;
        }

        .handover-status-title {
          font-size: 22px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 12px 0;
        }

        .handover-status-message {
          font-size: 15px;
          color: #64748b;
          line-height: 1.55;
          margin: 0 0 24px 0;
        }

        .handover-pulse-badge {
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: #f1f5f9;
          padding: 8px 18px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 500;
          color: #475569;
        }

        .pulse-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: #3b82f6;
          box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
          animation: pulse 1.6s infinite;
        }

        .handover-status-actions {
          width: 100%;
        }

        .handover-btn-ok {
          width: 100%;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          border: none;
          background-color: #1e293b;
          color: #ffffff;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .handover-btn-ok:hover {
          background-color: #0f172a;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
          }
        }

        .clock-confirm-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100000;
          animation: fadeIn 0.2s ease-out;
        }

        .clock-confirm-modal {
          background: #ffffff;
          border-radius: 16px;
          padding: 32px 24px;
          width: 90%;
          max-width: 420px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: scaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .clock-confirm-icon-container {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .clock-confirm-icon-container i {
          font-size: 28px;
        }

        .clock-confirm-title {
          font-size: 22px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 12px 0;
        }

        .clock-confirm-message {
          font-size: 15px;
          color: #64748b;
          line-height: 1.5;
          margin: 0 0 20px 0;
        }

        .clock-confirm-time-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: #f1f5f9;
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 500;
          color: #475569;
          margin-bottom: 24px;
        }

        .clock-confirm-time-badge i {
          font-size: 14px;
          color: #64748b;
        }

        .clock-confirm-actions {
          display: flex;
          gap: 12px;
          width: 100%;
        }

        .clock-confirm-btn-cancel,
        .clock-confirm-btn-proceed {
          flex: 1;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .clock-confirm-btn-cancel {
          background-color: #f1f5f9;
          color: #475569;
        }

        .clock-confirm-btn-cancel:hover {
          background-color: #e2e8f0;
          color: #334155;
        }

        .clock-confirm-btn-proceed {
          color: #ffffff;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .clock-confirm-btn-proceed:hover {
          filter: brightness(0.95);
          transform: translateY(-1px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }

        .clock-confirm-btn-proceed:active {
          transform: translateY(0);
        }

        .clock-confirm-btn-cancel:disabled,
        .clock-confirm-btn-proceed:disabled {
          cursor: not-allowed;
          pointer-events: none;
          opacity: 0.6;
          box-shadow: none;
          transform: none;
        }

        @media (max-width: 480px) {
          .clock-confirm-actions {
            flex-direction: column;
            gap: 10px;
          }
          .clock-confirm-btn-proceed {
            order: 1;
            width: 100%;
          }
          .clock-confirm-btn-cancel {
            order: 2;
            width: 100%;
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </>
  );
};

export default ClockPopUp;
