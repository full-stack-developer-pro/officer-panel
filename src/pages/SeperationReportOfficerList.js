import React, { useEffect, useState, useRef } from "react";
import DataService from "../services/data.service";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import NotFound from "../images/no-data-found.jpeg";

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
          <div className="tableScroller">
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
