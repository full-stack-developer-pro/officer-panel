import React, { useState, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";

const VacationRequestReview = () => {
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  const [data, setData] = useState([]);
  const [deletePopup, setDeletePopup] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState("");

  useEffect(() => {
    getVacationById();
  }, []);

  useEffect(() => {
    document.title = "Vacation Request Review";
  }, []);

  const formatDate = (date) => {
    return date ? moment(date).format("MMM D, YYYY") : "N/A";
  };

  const formatTimeAMPM = (timeStr) => {
    if (!timeStr) return "N/A";
    if (
      timeStr.includes("AM") ||
      timeStr.includes("PM") ||
      timeStr.includes("am") ||
      timeStr.includes("pm")
    ) {
      return timeStr;
    }
    const parsed = moment(timeStr, ["HH:mm", "H:mm", "HH:mm:ss"]);
    if (parsed.isValid()) {
      return parsed.format("h:mm A");
    }
    return timeStr;
  };

  const getStatusBadgeStyle = (status) => {
    const base = {
      padding: "2px 8px",
      borderRadius: "6px",
      fontSize: "12px",
      color: "#fff",
      display: "inline-block",
    };

    switch ((status || "").toLowerCase()) {
      case "approved":
        return { ...base, background: "#28a745" };
      case "rejected":
        return { ...base, background: "#dc3545" };
      case "pending":
        return { ...base, background: "#fd7e14" };
      default:
        return { ...base, background: "#6c757d" };
    }
  };

  const getVacationById = () => {
    DataService.getVacationById(userId)
      .then((data) => {
        const sorted = (data?.data?.data || []).sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setData(sorted);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  };

  const handleDeleteClick = (id) => {
    setSelectedDeleteId(id);
    setDeletePopup(true);
  };

  const confirmDelete = () => {
    if (!selectedDeleteId) return;

    DataService.deleteVacationRequest(selectedDeleteId)
      .then(() => {
        toast.success("Vacation request deleted successfully");
        setDeletePopup(false);
        setSelectedDeleteId("");
        getVacationById();
      })
      .catch((err) => {
        console.error("Error deleting request:", err);
        toast.error("Failed to delete request");
      });
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing">Vacation Request Review</h2>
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
                  <td className="td-text2">{storedClientData?.tCN}</td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">{storedClientData?.tstN}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="Officer-details-bar">
          <p>Vacation Requests</p>
        </div>

        <div className="truck-out-main-sec">
          {data && data.length > 0 ? (
            data.map((log) => (
              <div className="truck-out-inner-sec" key={log._id}>
                <p>
                  <b>Date Entered: </b>
                  {log.updatedAt
                    ? moment(log.updatedAt).format("MMM D, YYYY")
                    : "N/A"}
                </p>
                <p>
                  <b>Leave Type: </b>
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: (log.isHalfDay || log.leaveType === "Half Day") ? "#000" : "#fff",
                      background: (log.isHalfDay || log.leaveType === "Half Day") ? "#ffc107" : "#084e8a",
                      fontWeight: "bold",
                      display: "inline-block",
                    }}
                  >
                    {(log.isHalfDay || log.leaveType === "Half Day") ? "Half Day" : "Full Day"}
                  </span>
                </p>
                <p>
                  <b>{(log.isHalfDay || log.leaveType === "Half Day") ? "Leave Date: " : "Start Date: "}</b> {formatDate(log.startDate)}
                </p>
                {!(log.isHalfDay || log.leaveType === "Half Day") && (
                  <p>
                    <b>End Date: </b> {formatDate(log.endDate)}
                  </p>
                )}
                {(log.isHalfDay || log.leaveType === "Half Day" || log.startTime) && (
                  <p>
                    <b>Requested Hours: </b>
                    <span style={{ color: "#084e8a", fontWeight: "bold" }}>
                      {formatTimeAMPM(log.startTime)} – {formatTimeAMPM(log.endTime)}
                    </span>
                  </p>
                )}
                <p style={{ whiteSpace: "pre-line" }}>
                  <b>Reason: </b> {log.reason || "N/A"}
                </p>
                <p>
                  <b>Status: </b>{" "}
                  <span style={getStatusBadgeStyle(log.vacationRequestStatus)}>
                    {log.vacationRequestStatus || "N/A"}
                  </span>
                </p>
                {(log.vacationRequestStatus || "").toLowerCase() !==
                  "approved" && (
                    <div className="text-end mt-2">
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteClick(log._id)}
                        style={{
                          background: "#dc3545",
                          border: "none",
                          padding: "5px 10px",
                          color: "#fff",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    </div>
                  )}
              </div>
            ))
          ) : (
            <p>No logs available.</p>
          )}
        </div>
      </div>

      {deletePopup && (
        <div className="main-popup-sec">
          <div className="inner-main-popup-sec">
            <div className="top-bar-pop-up">
              <h6 className="heading-color">Confirm Delete</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={() => setDeletePopup(false)}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="pop-up-content text-center p-3">
              <p>Are you sure you want to delete this vacation request?</p>
              <div className="mt-3">
                <button
                  className="common-border btn-padding me-2"
                  onClick={confirmDelete}
                  style={{ marginRight: "10px" }}
                >
                  Yes, Delete
                </button>
                <button
                  className="common-border btn-padding"
                  onClick={() => setDeletePopup(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VacationRequestReview;
