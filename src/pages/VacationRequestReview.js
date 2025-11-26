import React, { useState, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import moment from "moment";

const VacationRequestReview = () => {
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  const [data, setData] = useState([]);

  useEffect(() => {
    getVacationById();
  }, []);

  useEffect(() => {
    document.title = "Vacation Request Review";
  }, []);

  const formatDate = (date) => {
    return date ? moment(date).format("MM/DD/YYYY hh:mm:ss A") : "N/A";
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
                    ? moment(log.updatedAt).format("MM/DD/YYYY hh:mm:ss A")
                    : "N/A"}
                </p>
                <p>
                  <b>Start Date: </b> {formatDate(log.startDate)}
                </p>
                <p>
                  <b>End Date: </b> {formatDate(log.endDate)}
                </p>
                <p style={{ whiteSpace: "pre-line" }}>
                  <b>Reason: </b> {log.reason || "N/A"}
                </p>
                <p>
                  <b>Status: </b>{" "}
                  <span style={getStatusBadgeStyle(log.vacationRequestStatus)}>
                    {log.vacationRequestStatus || "N/A"}
                  </span>
                </p>
              </div>
            ))
          ) : (
            <p>No logs available.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default VacationRequestReview;
