import React, { useEffect, useState, useRef } from "react";
import DataService from "../services/data.service";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import NotFound from "../images/no-data-found.jpeg";
import {
  FaCalendarAlt,
  FaExclamationCircle,
  FaFileContract,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";


const SeperationReportOfficerList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef();
  const navigate = useNavigate();
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    document.title = "My Seperation Reports || Officer Panel";
    window.scrollTo(0, 0);
    fetchReports();
  }, []);

  const fetchReports = () => {
    if (ref.current) ref.current.continuousStart();
    setLoading(true);
    DataService.getSeparationReportsByOfficerId(userId)
      .then((res) => {
        setData(res?.data?.data || []);
        setLoading(false);
        if (ref.current) ref.current.complete();
      })
      .catch((err) => {
        console.error("Error fetching separation reports", err);
        setLoading(false);
        if (ref.current) ref.current.complete();
      });
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div className="officersSec px-3">
        <div className="row align-items-center mb-3 pt-4 px-2">
          <div className="col-sm-6">
            <h3 className="colorHeadThree mb-0">My Seperation Reports</h3>
          </div>
        </div>

        {loading ? (
          <div className="text-center mt-5">
            <Loader />
          </div>
        ) : data.length > 0 ? (
          <>
            {/* Desktop View (Table) */}
            <div className="d-none d-md-block tableScroller">
              <table className="table table-striped table-bordered">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: "nowrap" }}>#</th>
                    <th style={{ whiteSpace: "nowrap" }}>Last Day Worked</th>
                    <th style={{ whiteSpace: "nowrap" }}>Type</th>
                    <th style={{ whiteSpace: "nowrap" }}>Status</th>
                    <th style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((item, i) => (
                    <tr key={i} style={{ verticalAlign: "middle" }}>
                      <td>{i + 1}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {item.lastDayWorked
                          ? moment.utc(item.lastDayWorked).format("MMM D, YYYY")
                          : "-"}
                      </td>
                      <td
                        style={{
                          maxWidth: "300px",
                          whiteSpace: "normal",
                          wordWrap: "break-word",
                        }}
                      >
                        {Array.isArray(item.typeOfSeparation)
                          ? item.typeOfSeparation.join(", ")
                          : item.typeOfSeparation}
                      </td>
                      <td>
                        <span
                          className={`badge ${item.employeeSignature ? "bg-success" : "bg-warning text-dark"}`}
                        >
                          {item.employeeSignature
                            ? "Signed"
                            : "Pending Acknowledgment"}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-primary"
                          style={{ backgroundColor: "#084e8a", border: "none" }}
                          onClick={() =>
                            navigate(
                              `/dashboard/seperation-report/sign/${item._id}`,
                            )
                          }
                        >
                          {item.employeeSignature
                            ? "View Report"
                            : "Sign & Acknowledge"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View (Card List) */}
            <div className="d-block d-md-none">
              {data.map((item, i) => {
                const isSigned = !!item.employeeSignature;
                return (
                  <div
                    key={i}
                    className="card mb-3 border-0 shadow-sm"
                    style={{
                      borderRadius: "12px",
                      overflow: "hidden",
                      borderLeft: isSigned ? "5px solid #2ec4b6" : "5px solid #ff9f1c",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="text-muted fw-bold small">Report #{i + 1}</span>
                        <span
                          className="badge px-3 py-2 rounded-pill d-flex align-items-center gap-1"
                          style={{
                            backgroundColor: isSigned ? "#e6f8f5" : "#fff8eb",
                            color: isSigned ? "#1d7c71" : "#b27100",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          {isSigned ? (
                            <>
                              <FaCheckCircle className="me-1" /> Signed
                            </>
                          ) : (
                            <>
                              <FaExclamationTriangle className="me-1" /> Pending Acknowledgment
                            </>
                          )}
                        </span>
                      </div>

                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <div className="d-flex align-items-start gap-2">
                            <span className="text-muted mt-1" style={{ fontSize: "14px" }}>
                              <FaCalendarAlt />
                            </span>
                            <div>
                              <small className="text-muted d-block" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Last Day Worked</small>
                              <span className="fw-semibold text-dark" style={{ fontSize: "13.5px" }}>
                                {item.lastDayWorked
                                  ? moment.utc(item.lastDayWorked).format("MMM D, YYYY")
                                  : "-"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="col-6">
                          <div className="d-flex align-items-start gap-2">
                            <span className="text-muted mt-1" style={{ fontSize: "14px" }}>
                              <FaExclamationCircle />
                            </span>
                            <div>
                              <small className="text-muted d-block" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Type</small>
                              <span className="fw-semibold text-dark" style={{ fontSize: "13.5px" }}>
                                {Array.isArray(item.typeOfSeparation)
                                  ? item.typeOfSeparation.join(", ")
                                  : item.typeOfSeparation}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="d-grid mt-2">
                        <button
                          className="btn btn-sm text-white fw-bold d-flex align-items-center justify-content-center gap-2 py-2"
                          style={{
                            backgroundColor: isSigned ? "#4a5d6e" : "#084e8a",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "14px",
                            transition: "background-color 0.2s ease",
                          }}
                          onClick={() =>
                            navigate(`/dashboard/seperation-report/sign/${item._id}`)
                          }
                        >
                          <FaFileContract />
                          {isSigned ? "View Report" : "Sign & Acknowledge"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center mt-4">
            <img
              src={NotFound}
              alt="noData"
              className="noData mb-2"
              style={{ width: "200px" }}
            />
            <p className="m-0">No Reports Found.</p>
          </div>
        )}
      </div>
    </>
  );
};

export default SeperationReportOfficerList;
