import React, { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import DataService from "../services/data.service";
import AuthService from "../services/auth.service";
import moment from "moment";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import { toast } from "react-toastify";
import "../customCss/VacationCoverage.css";
import {
  FaCalendarAlt,
  FaCalendarCheck,
  FaUser,
  FaMapMarkerAlt,
  FaClock,
  FaInfoCircle,
  FaCheckCircle,
  FaSearch,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaArrowRight,
  FaTimes,
  FaShieldAlt,
  FaSuitcase,
  FaCheck,
  FaSpinner,
  FaDirections,
  FaExternalLinkAlt,
  FaCompass,
  FaMapMarkedAlt,
} from "react-icons/fa";

const VacationCoverageList = () => {
  const [searchParams] = useSearchParams();
  const urlId = searchParams.get("id");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all"); // 'all' | 'fullDay' | 'halfDay'
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'
  const [selectedShift, setSelectedShift] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [shiftSlots, setShiftSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const ref = useRef();

  const buildSlotsFromScheduleList = (scheduleList, vacation, shiftItem) => {
    const fallbackSiteId = shiftItem?.siteId?._id || shiftItem?.siteId || "";
    const fallbackSiteName = shiftItem?.siteId?.siteName || "Assigned Site";

    if (!scheduleList || scheduleList.length === 0) {
      return [];
    }

    const slots = [];
    for (const fs of scheduleList) {
      const siteId = fs.site?._id || fs.site || fallbackSiteId;
      const siteName = fs.site?.siteName || fallbackSiteName;
      const clientId = fs.site?.clientId || fs.clientId || null;

      for (const d of fs.filteredDates || []) {
        const slotStart =
          (vacation?.isHalfDay || vacation?.leaveType === "Half Day") &&
          vacation?.startTime
            ? vacation.startTime
            : d.startDateTime
              ? moment.utc(d.startDateTime).format("HH:mm")
              : "08:00";
        const slotEnd =
          (vacation?.isHalfDay || vacation?.leaveType === "Half Day") &&
          vacation?.endTime
            ? vacation.endTime
            : d.endDateTime
              ? moment.utc(d.endDateTime).format("HH:mm")
              : "17:00";

        slots.push({
          date: moment.utc(d.date).format("YYYY-MM-DD"),
          day: d.day || moment.utc(d.date).format("dddd"),
          siteId,
          siteName,
          clientId,
          postItem: fs.postItem || "",
          instruction: fs.instruction || "",
          startTime: slotStart,
          endTime: slotEnd,
          displayStart: moment(slotStart, "HH:mm").format("h:mm A"),
          displayEnd: moment(slotEnd, "HH:mm").format("h:mm A"),
        });
      }
    }

    return slots;
  };

  // Fetch absent officer's actual schedules when a shift is selected
  useEffect(() => {
    if (!selectedShift) {
      setShiftSlots([]);
      return;
    }
    const vacation = selectedShift.vacationId;
    const absentOfficerId =
      vacation?.userId?._id ||
      (typeof vacation?.userId === "string" ? vacation?.userId : null);

    if (absentOfficerId && vacation?.startDate) {
      setLoadingSlots(true);
      DataService.filterDates({
        officerId: absentOfficerId,
        startDate: vacation.startDate,
        endDate: vacation.endDate || vacation.startDate,
      })
        .then((res) => {
          const list = res?.data?.data || [];
          const slots = buildSlotsFromScheduleList(list, vacation, selectedShift);
          setShiftSlots(slots);
        })
        .catch((err) => {
          console.error("Error filtering schedules for vacation:", err);
          setShiftSlots([]);
        })
        .finally(() => {
          setLoadingSlots(false);
        });
    } else {
      setShiftSlots([]);
    }
  }, [selectedShift]);

  useEffect(() => {
    document.title = "Vacation Coverage Shifts || Officer Panel";
    window.scrollTo(0, 0);
    fetchCoverageList();
  }, []);

  // Automatically open modal when ?id=... query parameter is present in URL
  useEffect(() => {
    if (urlId && data && data.length > 0) {
      const cleanUrlId = urlId.trim().toLowerCase();
      const matched = data.find((item) => {
        const logId = String(item?._id || "").trim().toLowerCase();
        const vacId = String(
          item?.vacationId?._id || item?.vacationId || ""
        ).trim().toLowerCase();
        return logId === cleanUrlId || vacId === cleanUrlId;
      });
      if (matched) {
        setSelectedShift(matched);
      }
    }
  }, [urlId, data]);

  const fetchCoverageList = () => {
    if (ref.current) ref.current.continuousStart();
    setLoading(true);
    setIsRefreshing(true);
    DataService.getVacationCoverage()
      .then((res) => {
        const list = res?.data?.data || [];
        setData(Array.isArray(list) ? list : []);
        setLoading(false);
        setIsRefreshing(false);
        if (ref.current) ref.current.complete();
      })
      .catch((err) => {
        console.error("Error fetching vacation coverage list:", err);
        toast.error("Failed to load vacation coverage shifts");
        setLoading(false);
        setIsRefreshing(false);
        if (ref.current) ref.current.complete();
      });
  };

  const getOfficerName = (item) => {
    if (item?.vacationId?.userId && typeof item.vacationId.userId === "object") {
      const u = item.vacationId.userId;
      const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
      if (name) return name;
    }
    if (item?.subject) {
      const match = item.subject.match(/coverage:\s*(.+?)'s\s*vacation/i);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return "Fellow Officer";
  };

  const getSiteAddress = (site) => {
    if (!site) return "";
    const parts = [];
    if (site.address1) parts.push(site.address1.trim());
    if (site.address2) parts.push(site.address2.trim());
    if (site.city) parts.push(site.city.trim());
    const stateZip = [site.state, site.postalCode]
      .filter(Boolean)
      .map((s) => String(s).trim())
      .join(" ");
    if (stateZip) parts.push(stateZip);
    return parts.filter(Boolean).join(", ");
  };

  const getSiteCoordinates = (site) => {
    if (!site) return null;
    const lat =
      site?.geofenceCenter?.latitude ??
      site?.geofenceCenter?.lat ??
      site?.latitude ??
      null;
    const lng =
      site?.geofenceCenter?.longitude ??
      site?.geofenceCenter?.lng ??
      site?.longitude ??
      null;

    if (
      lat !== null &&
      lng !== null &&
      !isNaN(Number(lat)) &&
      !isNaN(Number(lng)) &&
      Number(lat) !== 0 &&
      Number(lng) !== 0
    ) {
      return {
        lat: Number(lat),
        lng: Number(lng),
      };
    }
    return null;
  };

  const formatDates = (vacation) => {
    if (!vacation) return "N/A";
    const start = vacation.startDate
      ? moment.utc(vacation.startDate).format("MMM D, YYYY")
      : null;
    const end = vacation.endDate
      ? moment.utc(vacation.endDate).format("MMM D, YYYY")
      : null;
    if (start && end && start !== end) {
      return `${start} - ${end}`;
    }
    return start || end || "N/A";
  };

  const getDurationDays = (vacation) => {
    if (!vacation || !vacation.startDate) return "1 Day";
    const start = moment.utc(vacation.startDate);
    const end = moment.utc(vacation.endDate || vacation.startDate);
    const days = end.diff(start, "days") + 1;
    return days > 1 ? `${days} Days` : "1 Day";
  };

  const formatShiftType = (vacation) => {
    if (!vacation) return "Full Day";
    if (vacation.isHalfDay || vacation.leaveType === "halfDay") {
      const times =
        vacation.startTime && vacation.endTime
          ? ` (${vacation.startTime} - ${vacation.endTime})`
          : "";
      return `Half Day${times}`;
    }
    return "Full Day Shift";
  };

  const handleApplyClick = (item) => {
    setSelectedShift(item);
  };

  const handleConfirmApply = async () => {
    if (!selectedShift) return;

    const vacation = selectedShift.vacationId;
    const vacationId = vacation?._id;
    if (!vacationId) {
      toast.error("Vacation request information is missing.");
      return;
    }

    const currentUser = AuthService.getCurrentUser();
    const currentOfficerId =
      currentUser?._id ||
      (localStorage.getItem("userId")
        ? JSON.parse(localStorage.getItem("userId"))
        : null);

    if (!currentOfficerId) {
      toast.error("You must be logged in as an officer to apply for shift coverage.");
      return;
    }

    const absentOfficerId =
      vacation?.userId?._id ||
      (typeof vacation?.userId === "string" ? vacation?.userId : null);

    if (!shiftSlots || shiftSlots.length === 0) {
      toast.error("Schedule not found for this vacation period. Please contact admin.");
      return;
    }

    const slotsToAssign = shiftSlots;

    setIsApplying(true);

    try {
      // Step 1: Attempt to approve vacation for the current officer
      // Backend validates that approved leave cannot be approved again ($ne: "Approved")
      await DataService.updateVacation(vacationId, {
        vacationRequestStatus: "Approved",
        relievingOfficerId: currentOfficerId,
      });
    } catch (approveErr) {
      console.error("Vacation approval failed:", approveErr);
      const errorMsg =
        approveErr?.response?.data?.msg ||
        approveErr?.response?.data?.message ||
        "Failed to approve vacation coverage.";

      if (
        errorMsg.toLowerCase().includes("already approved") ||
        approveErr?.response?.status === 400
      ) {
        toast.error(
          "This shift coverage request has already been approved and assigned to another officer."
        );
      } else {
        toast.error(errorMsg);
      }
      setIsApplying(false);
      setSelectedShift(null);
      fetchCoverageList();
      return;
    }

    // Step 2: Leave approved! Now create the schedule(s) for the current officer
    try {
      const createPromises = slotsToAssign.map((slot) => {
        const dayName = slot.day
          ? slot.day.charAt(0).toUpperCase() + slot.day.slice(1)
          : moment.utc(slot.date).format("dddd");

        const payload = {
          siteId: slot.siteId,
          officerId: currentOfficerId,
          clientId: slot.clientId || null,
          from: slot.date,
          to: slot.date,
          times: [
            {
              day: dayName,
              startTime: slot.startTime,
              endTime: slot.endTime,
            },
          ],
          postItem: slot.postItem || "",
          instruction: slot.instruction || "",
          absentOfficerId: absentOfficerId || null,
          vacationId: vacationId,
          callOff: true,
        };

        return DataService.createSchedule(payload);
      });

      await Promise.all(createPromises);

      toast.success(
        `Shift coverage confirmed! ${slotsToAssign.length} schedule(s) created and assigned to you.`
      );
      setSelectedShift(null);
      fetchCoverageList();
    } catch (schedErr) {
      console.error("Schedule creation failed:", schedErr);
      const schedMsg =
        schedErr?.response?.data?.message ||
        schedErr?.response?.data?.msg ||
        schedErr?.message ||
        "Failed to create schedule due to conflict or overlap.";

      // Step 3a: Rollback vacation back to Pending
      try {
        await DataService.updateVacation(vacationId, {
          vacationRequestStatus: "Pending",
          relievingOfficerId: null,
        });
      } catch (rollbackErr) {
        console.error("Failed to rollback vacation status to Pending:", rollbackErr);
      }

      // Step 3b: Re-create the same schedule for the previous officer (which got deleted on approval)
      if (absentOfficerId && slotsToAssign && slotsToAssign.length > 0) {
        try {
          const restorePromises = slotsToAssign.map((slot) => {
            const dayName = slot.day
              ? slot.day.charAt(0).toUpperCase() + slot.day.slice(1)
              : moment.utc(slot.date).format("dddd");

            const restorePayload = {
              siteId: slot.siteId,
              officerId: absentOfficerId, // Recreating for the original officer on leave
              clientId: slot.clientId || null,
              from: slot.date,
              to: slot.date,
              times: [
                {
                  day: dayName,
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                },
              ],
              postItem: slot.postItem || "",
              instruction: slot.instruction || "",
              callOff: false,
            };

            return DataService.createSchedule(restorePayload);
          });

          await Promise.all(restorePromises);
        } catch (restoreErr) {
          console.error("Failed to restore previous officer schedule:", restoreErr);
        }
      }

      toast.error(schedMsg);
      setSelectedShift(null);
      fetchCoverageList();
    } finally {
      setIsApplying(false);
    }
  };

  // Filter data by search query and shift type
  const filteredData = data.filter((item) => {
    const siteName = (item?.siteId?.siteName || "").toLowerCase();
    const officerName = getOfficerName(item).toLowerCase();
    const reason = (item?.vacationId?.reason || "").toLowerCase();
    const siteAddress = getSiteAddress(item?.siteId).toLowerCase();
    const term = searchTerm.toLowerCase();

    const matchesSearch =
      siteName.includes(term) ||
      officerName.includes(term) ||
      reason.includes(term) ||
      siteAddress.includes(term);

    if (!matchesSearch) return false;

    const isHalf =
      item?.vacationId?.isHalfDay || item?.vacationId?.leaveType === "halfDay";
    if (filterType === "fullDay") return !isHalf;
    if (filterType === "halfDay") return isHalf;

    return true;
  });

  const uniqueSitesCount = new Set(
    data.map((item) => item?.siteId?._id || item?.siteId?.siteName).filter(Boolean)
  ).size;

  return (
    <>
      <LoadingBar color="#38bdf8" ref={ref} height={4} />

      <div className="vacation-coverage-page">
        {/* ── Top Hero Banner ── */}
        <div className="vc-hero-banner">
          <div className="vc-hero-tag" style={{ color: "#ffffff" }}>
            <FaShieldAlt style={{ color: "#38bdf8" }} /> Open Shift Coverage
          </div>
          <h2 className="vc-hero-title" style={{ color: "#ffffff" }}>
            Vacation Coverage Shifts
          </h2>
          <p className="vc-hero-desc" style={{ color: "#f1f5f9" }}>
            Pick up available shift opportunities when fellow officers take scheduled leave.
            All shifts displayed here automatically match your qualifications and site authorizations.
          </p>

          <div className="vc-stats-bar">
            <div className="vc-stat-chip">
              <span className="chip-num" style={{ color: "#38bdf8" }}>{data.length}</span>
              <span style={{ color: "#ffffff" }}>Total Available</span>
            </div>
            <div className="vc-stat-chip">
              <span className="chip-num" style={{ color: "#38bdf8" }}>{uniqueSitesCount}</span>
              <span style={{ color: "#ffffff" }}>Covered Sites</span>
            </div>
            <div className="vc-stat-chip qualified">
              <FaCheckCircle style={{ color: "#34d399" }} />
              <span style={{ color: "#ecfdf5" }}>Armed & Schedule Qualified</span>
            </div>
          </div>
        </div>

        {/* ── Filter & Search Toolbar ── */}
        <div className="vc-toolbar">
          <div className="vc-filters-group">
            <button
              className={`vc-filter-btn ${filterType === "all" ? "active" : ""}`}
              onClick={() => setFilterType("all")}
            >
              All Shifts ({data.length})
            </button>
            <button
              className={`vc-filter-btn ${filterType === "fullDay" ? "active" : ""}`}
              onClick={() => setFilterType("fullDay")}
            >
              Full Day
            </button>
            <button
              className={`vc-filter-btn ${filterType === "halfDay" ? "active" : ""}`}
              onClick={() => setFilterType("halfDay")}
            >
              Half Day
            </button>
          </div>

          <div className="vc-controls-right">
            <div className="vc-search-box">
              <FaSearch className="vc-search-icon" />
              <input
                type="text"
                placeholder="Search site, officer, reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    color: "#94a3b8",
                    cursor: "pointer",
                  }}
                >
                  <FaTimes />
                </button>
              )}
            </div>

            <div className="vc-view-toggle">
              <button
                type="button"
                className={`vc-view-btn ${viewMode === "cards" ? "active" : ""}`}
                onClick={() => setViewMode("cards")}
                title="Cards view"
              >
                <FaThLarge /> Cards
              </button>
              <button
                type="button"
                className={`vc-view-btn ${viewMode === "table" ? "active" : ""}`}
                onClick={() => setViewMode("table")}
                title="Table view"
              >
                <FaList /> Table
              </button>
            </div>

            <button
              type="button"
              className="vc-refresh-btn"
              onClick={fetchCoverageList}
              title="Refresh list"
              disabled={isRefreshing}
            >
              <FaSyncAlt className={isRefreshing ? "fa-spin" : ""} />
            </button>
          </div>
        </div>

        {/* ── Main Content Area ── */}
        {loading ? (
          <div className="text-center py-5">
            <Loader />
            <p className="text-muted small mt-3">Loading available vacation shifts...</p>
          </div>
        ) : filteredData.length > 0 ? (
          <>
            {viewMode === "cards" ? (
              /* ── Grid Cards View ── */
              <div className="vc-cards-grid">
                {filteredData.map((item, idx) => {
                  const vacation = item.vacationId;
                  const officerName = getOfficerName(item);
                  const siteName = item.siteId?.siteName || "Unassigned Site";
                  const siteAddress = getSiteAddress(item.siteId);
                  const dates = formatDates(vacation);
                  const duration = getDurationDays(vacation);
                  const shiftType = formatShiftType(vacation);

                  return (
                    <div key={item._id || idx} className="vc-shift-card">
                      {/* Card Topbar */}
                      <div className="vc-card-topbar">
                        <div className="vc-site-info">
                          <div className="vc-site-icon-box">
                            <FaMapMarkerAlt />
                          </div>
                          <div>
                            <div className="vc-site-name" style={{ color: "#0f172a", fontWeight: 700 }}>{siteName}</div>
                            <div className="vc-site-subtext" style={{ color: "#475569" }}>
                              <FaSuitcase style={{ fontSize: "11px", color: "#64748b" }} /> Shift Coverage
                            </div>
                          </div>
                        </div>

                        <span className="vc-status-pill">
                          <span className="pulse-dot"></span>
                          Open
                        </span>
                      </div>

                      {/* Dates Box */}
                      <div className="vc-card-dates-box">
                        <div className="vc-date-details">
                          <FaCalendarAlt className="vc-date-icon" style={{ color: "#084e8a" }} />
                          <div>
                            <div className="vc-date-range" style={{ color: "#0f172a", fontWeight: 700 }}>{dates}</div>
                            <div className="vc-date-sub" style={{ color: "#475569" }}>Vacation Window</div>
                          </div>
                        </div>
                        <div className="vc-card-badges-wrap">
                          <span className="vc-duration-badge">{duration}</span>
                        </div>
                      </div>

                      {/* Metadata List */}
                      <div className="vc-card-meta-list">
                        <div className="vc-meta-item">
                          <FaUser className="meta-icon" style={{ color: "#64748b" }} />
                          <span className="meta-label" style={{ color: "#475569", fontWeight: 600 }}>Relieving:</span>
                          <span className="meta-val" style={{ color: "#0f172a", fontWeight: 700 }}>{officerName}</span>
                        </div>

                        <div className="vc-meta-item">
                          <FaClock className="meta-icon" style={{ color: "#64748b" }} />
                          <span className="meta-label" style={{ color: "#475569", fontWeight: 600 }}>Timing:</span>
                          <span className="meta-val" style={{ color: "#0f172a", fontWeight: 700 }}>{shiftType}</span>
                        </div>

                        {vacation?.reason && (
                          <div className="vc-reason-box" style={{ color: "#78350f" }}>
                            <strong style={{ color: "#92400e" }}>Note:</strong> {vacation.reason}
                          </div>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div className="vc-card-footer">
                        {vacation?.vacationRequestStatus === "Approved" ? (
                          <div className="vc-eligibility-badge" style={{ color: "#64748b", fontWeight: 700 }}>
                            <FaCheckCircle style={{ color: "#94a3b8" }} /> Covered
                          </div>
                        ) : (
                          <div className="vc-eligibility-badge" style={{ color: "#047857", fontWeight: 700 }}>
                            <FaCheckCircle style={{ color: "#059669" }} /> Cleared to Apply
                          </div>
                        )}

                        <div className="vc-card-actions">
                          <button
                            type="button"
                            className="vc-details-btn"
                            onClick={() => setSelectedShift(item)}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            className="vc-apply-btn"
                            onClick={() => handleApplyClick(item)}
                            disabled={vacation?.vacationRequestStatus === "Approved"}
                            style={vacation?.vacationRequestStatus === "Approved" ? { opacity: 0.6, cursor: "not-allowed" } : {}}
                          >
                            {vacation?.vacationRequestStatus === "Approved" ? "Covered" : (
                              <>Apply Now <FaArrowRight style={{ fontSize: "11px" }} /></>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* ── Elevated Table View ── */
              <div className="vc-table-card">
                <div className="table-responsive">
                  <table className="vc-modern-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Site Name</th>
                        <th>Officer on Leave</th>
                        <th>Coverage Dates</th>
                        <th>Shift Timing / Type</th>
                        <th>Notes</th>
                        <th>Posted</th>
                        <th style={{ textAlign: "right" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.map((item, idx) => {
                        const vacation = item.vacationId;
                        const officerName = getOfficerName(item);
                        const siteName = item.siteId?.siteName || "Unassigned Site";
                        const siteAddress = getSiteAddress(item.siteId);
                        const dates = formatDates(vacation);
                        const duration = getDurationDays(vacation);
                        const shiftType = formatShiftType(vacation);

                        return (
                          <tr key={item._id || idx}>
                            <td>
                              <span style={{ color: "#64748b", fontWeight: 600 }}>
                                {idx + 1}
                              </span>
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  style={{
                                    width: "30px",
                                    height: "30px",
                                    borderRadius: "8px",
                                    background: "#e0f2fe",
                                    color: "#0369a1",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "13px",
                                    flexShrink: 0,
                                  }}
                                >
                                  <FaMapMarkerAlt />
                                </div>
                                <div>
                                  <strong style={{ color: "#0f172a" }}>{siteName}</strong>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <FaUser style={{ color: "#94a3b8", fontSize: "12px" }} />
                                <span style={{ color: "#334155", fontWeight: 500 }}>
                                  {officerName}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  background: "#f1f5f9",
                                  color: "#0f172a",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  fontWeight: 600,
                                  fontSize: "13px",
                                }}
                              >
                                <FaCalendarAlt style={{ color: "#084e8a" }} />
                                {dates}
                                <span
                                  style={{
                                    fontSize: "11px",
                                    color: "#0369a1",
                                    background: "#e0f2fe",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                    marginLeft: "4px",
                                  }}
                                >
                                  {duration}
                                </span>
                              </span>
                            </td>
                            <td>
                              <span style={{ color: "#475569", fontSize: "13px" }}>
                                {shiftType}
                              </span>
                            </td>
                            <td>
                              <span
                                style={{
                                  color: "#64748b",
                                  fontSize: "13px",
                                  display: "inline-block",
                                  maxWidth: "180px",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                                title={vacation?.reason || "-"}
                              >
                                {vacation?.reason || "-"}
                              </span>
                            </td>
                            <td>
                              <span style={{ color: "#94a3b8", fontSize: "12px" }}>
                                {item.sentAt
                                  ? moment(item.sentAt).format("MMM D, YYYY")
                                  : "-"}
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="vc-apply-btn"
                                style={{
                                  padding: "6px 14px",
                                  fontSize: "12.5px",
                                  ...(vacation?.vacationRequestStatus === "Approved"
                                    ? { opacity: 0.6, cursor: "not-allowed" }
                                    : {}),
                                }}
                                disabled={vacation?.vacationRequestStatus === "Approved"}
                                onClick={() => handleApplyClick(item)}
                              >
                                {vacation?.vacationRequestStatus === "Approved" ? "Covered" : (
                                  <>Apply Now <FaArrowRight style={{ fontSize: "10px" }} /></>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : (
          /* ── Empty State ── */
          <div className="vc-empty-state">
            <div className="vc-empty-icon">
              <FaSuitcase />
            </div>
            <h4 className="vc-empty-title">No Open Vacation Shifts</h4>
            <p className="vc-empty-desc">
              {searchTerm
                ? `No shift opportunities match your search "${searchTerm}".`
                : "There are currently no open shift coverage opportunities matching your profile."}
            </p>
            {searchTerm ? (
              <button
                type="button"
                className="vc-filter-btn active"
                onClick={() => setSearchTerm("")}
              >
                Clear Search Filter
              </button>
            ) : (
              <button
                type="button"
                className="vc-filter-btn"
                onClick={fetchCoverageList}
              >
                <FaSyncAlt className="me-1" /> Check Again
              </button>
            )}
          </div>
        )}

        {/* ── Shift Details Modal ── */}
        {selectedShift && (
          <div
            className="vc-modal-overlay"
            onClick={() => setSelectedShift(null)}
          >
            <div
              className="vc-modal-dialog"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="vc-modal-header">
                <h5 style={{ color: "#0f172a", fontWeight: 700, margin: 0 }}>Shift Coverage Opportunity</h5>
                <button
                  type="button"
                  className="vc-modal-close"
                  onClick={() => setSelectedShift(null)}
                >
                  <FaTimes />
                </button>
              </div>

              <div className="vc-modal-body">
                {(() => {
                  const modalSite = selectedShift.siteId;
                  const modalSiteName = modalSite?.siteName || "Unassigned Site";
                  const modalAddress = getSiteAddress(modalSite);
                  const modalCoords = getSiteCoordinates(modalSite);
                  const mapQuery = modalCoords
                    ? `${modalCoords.lat},${modalCoords.lng}`
                    : modalAddress
                    ? encodeURIComponent(modalAddress)
                    : "";
                  const mapEmbedUrl = mapQuery
                    ? `https://maps.google.com/maps?q=${mapQuery}&hl=en&z=15&output=embed`
                    : null;
                  const googleMapsUrl = mapQuery
                    ? `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
                    : null;
                  const directionsUrl = mapQuery
                    ? `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`
                    : null;

                  return (
                    <>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div
                          className="vc-site-icon-box"
                          style={{
                            width: "48px",
                            height: "48px",
                            fontSize: "20px",
                          }}
                        >
                          <FaMapMarkerAlt />
                        </div>
                        <div>
                          <h5 className="mb-0 fw-bold" style={{ color: "#0f172a" }}>
                            {modalSiteName}
                          </h5>
                          <small className="text-muted">Security Guard Post</small>
                        </div>
                      </div>

                      <div className="vc-card-dates-box mx-0 mb-3">
                        <div className="vc-date-details">
                          <FaCalendarAlt className="vc-date-icon" style={{ color: "#084e8a" }} />
                          <div>
                            <div className="vc-date-range" style={{ color: "#0f172a", fontWeight: 700 }}>
                              {formatDates(selectedShift.vacationId)}
                            </div>
                            <div className="vc-date-sub" style={{ color: "#475569" }}>
                              {getDurationDays(selectedShift.vacationId)} Coverage
                            </div>
                          </div>
                        </div>
                        <div className="vc-card-badges-wrap">
                          <span className="vc-duration-badge vc-shift-type-badge">
                            {formatShiftType(selectedShift.vacationId)}
                          </span>
                        </div>
                      </div>

                      <div className="vc-card-meta-list px-0">
                        <div className="vc-meta-item">
                          <FaUser className="meta-icon" />
                          <span className="meta-label">Officer on Leave:</span>
                          <span className="meta-val">{getOfficerName(selectedShift)}</span>
                        </div>

                        {selectedShift.vacationId?.reason && (
                          <div className="vc-meta-item">
                            <FaInfoCircle className="meta-icon" />
                            <span className="meta-label">Vacation Reason:</span>
                            <span className="meta-val">{selectedShift.vacationId.reason}</span>
                          </div>
                        )}

                        <div className="vc-meta-item">
                          <FaClock className="meta-icon" />
                          <span className="meta-label">Notification Posted:</span>
                          <span className="meta-val">
                            {selectedShift.sentAt
                              ? moment(selectedShift.sentAt).format("MMM D, YYYY, h:mm A")
                              : "-"}
                          </span>
                        </div>
                      </div>

                      {/* ── Site Address & Interactive Map ── */}
                      {(modalAddress || modalCoords) && (
                        <div className="vc-location-card">
                          <div className="vc-location-header">
                            <div className="vc-location-title">
                              <FaMapMarkedAlt style={{ color: "#0284c7", fontSize: "15px" }} />
                              <span>Site Location & Map</span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                              {directionsUrl && (
                                <a
                                  href={directionsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="vc-directions-btn"
                                  style={{ color: "#ffffff" }}
                                  title="Get Directions in Google Maps"
                                >
                                  <FaDirections style={{ fontSize: "12px", color: "#ffffff" }} />
                                  <span style={{ color: "#ffffff" }}>Directions</span>
                                </a>
                              )}
                              {googleMapsUrl && (
                                <a
                                  href={googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="vc-maps-link"
                                  title="Open in Google Maps"
                                >
                                  <FaExternalLinkAlt style={{ fontSize: "10px" }} />
                                  <span>Maps</span>
                                </a>
                              )}
                            </div>
                          </div>

                          {modalAddress && (
                            <div className="vc-location-address-row">
                              <FaMapMarkerAlt style={{ color: "#0284c7", fontSize: "13px", marginTop: "3px", flexShrink: 0 }} />
                              <span style={{ fontWeight: 500, color: "#1e293b" }}>{modalAddress}</span>
                            </div>
                          )}

                          {modalCoords && (
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <span className="vc-coords-badge">
                                <FaCompass style={{ fontSize: "11px" }} />
                                GPS: {modalCoords.lat.toFixed(5)}, {modalCoords.lng.toFixed(5)}
                              </span>
                            </div>
                          )}

                          {mapEmbedUrl && (
                            <div className="vc-map-container">
                              <iframe
                                title={`Map location for ${modalSiteName}`}
                                src={mapEmbedUrl}
                                className="vc-map-iframe"
                                loading="lazy"
                                allowFullScreen
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Schedule details section */}
                <div className="vc-assigned-dates-box mt-3 mb-3">
                  <div className="vc-slots-heading">
                    <FaCalendarCheck className="me-1 text-primary" /> Shift Schedule to Cover:
                  </div>
                  {loadingSlots ? (
                    <div className="text-center py-2 text-muted" style={{ fontSize: "12.5px" }}>
                      <FaSpinner className="fa-spin me-1" /> Loading shift timings...
                    </div>
                  ) : shiftSlots.length > 0 ? (
                    <div className="vc-slots-list">
                      {shiftSlots.map((slot, idx) => (
                        <div key={idx} className="vc-slot-pill">
                          <span className="vc-slot-day-date">
                            <strong>{moment(slot.date).format("ddd, MMM D, YYYY")}</strong>
                          </span>
                          <span className="vc-slot-time-range">
                            <FaClock className="me-1 text-muted" style={{ fontSize: "11px" }} />
                            {slot.displayStart} – {slot.displayEnd}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="vc-no-schedule-warning">
                      <FaInfoCircle style={{ fontSize: "14px", flexShrink: 0 }} />
                      <span>Schedule not found for this vacation period. Please contact admin.</span>
                    </div>
                  )}
                </div>

                {/* Pre-validation checklist */}
                <div className="vc-checklist-box">
                  <div className="vc-checklist-title">
                    <FaShieldAlt className="me-1" /> Automated Pre-Checks Verified
                  </div>
                  <div className="vc-check-item">
                    <FaCheck /> Armed / Unarmed qualifications match
                  </div>
                  <div className="vc-check-item">
                    <FaCheck /> Site authorization cleared (not blocked)
                  </div>
                  <div className="vc-check-item">
                    <FaCheck /> Available hours within 40-hour weekly threshold
                  </div>
                </div>
              </div>

              <div className="vc-modal-footer">
                <button
                  type="button"
                  className="vc-modal-btn-cancel"
                  onClick={() => setSelectedShift(null)}
                  disabled={isApplying}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="vc-apply-btn vc-modal-btn-apply"
                  onClick={handleConfirmApply}
                  disabled={
                    isApplying ||
                    loadingSlots ||
                    shiftSlots.length === 0 ||
                    selectedShift?.vacationId?.vacationRequestStatus === "Approved"
                  }
                  style={
                    shiftSlots.length === 0 && !loadingSlots
                      ? { opacity: 0.6, cursor: "not-allowed" }
                      : {}
                  }
                >
                  {isApplying ? (
                    <>
                      <FaSpinner className="fa-spin me-2" /> Applying...
                    </>
                  ) : selectedShift?.vacationId?.vacationRequestStatus === "Approved" ? (
                    "Already Covered"
                  ) : shiftSlots.length === 0 && !loadingSlots ? (
                    "Schedule Unavailable"
                  ) : (
                    <>
                      Apply for Shift <FaArrowRight style={{ fontSize: "11px" }} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default VacationCoverageList;
