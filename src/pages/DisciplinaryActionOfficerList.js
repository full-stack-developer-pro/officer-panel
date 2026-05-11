import React, { useEffect, useState, useRef } from "react";
import DataService from "../services/data.service";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import NotFound from "../images/no-data-found.jpeg";

const DisciplinaryActionOfficerList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef();
  const navigate = useNavigate();
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    document.title = "My Disciplinary Actions || Officer Panel";
    window.scrollTo(0, 0);
    fetchActions();
  }, []);

  const fetchActions = () => {
    if (ref.current) ref.current.continuousStart();
    setLoading(true);
    DataService.getDisciplinaryActionsByOfficerId(userId)
      .then((res) => {
        setData(res?.data?.data || []);
        setLoading(false);
        if (ref.current) ref.current.complete();
      })
      .catch((err) => {
        console.error("Error fetching disciplinary actions", err);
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
            <h3 className="colorHeadThree mb-0">
              My Disciplinary Action Reports
            </h3>
          </div>
        </div>

        {loading ? (
          <div className="text-center mt-5">
            <Loader />
          </div>
        ) : data.length > 0 ? (
          <div className="tableScroller">
            <table className="table table-striped table-bordered">
              <thead style={{ whiteSpace: "nowrap" }}>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Date of Incident</th>
                  <th scope="col">Offense Level</th>
                  <th scope="col">Supervisor</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-center">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody style={{ whiteSpace: "nowrap" }}>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td>
                      <p className="tData">{i + 1}</p>
                    </td>
                    <td>
                      <p className="tData">
                        {item.incidentDate
                          ? moment.utc(item.incidentDate).format("MMM D, YYYY")
                          : "-"}
                      </p>
                    </td>
                    <td>
                      <p className="tData">
                        {Array.isArray(item.offenseLevel)
                          ? item.offenseLevel.join(", ")
                          : item.offenseLevel}
                      </p>
                    </td>
                    <td>
                      <p className="tData">{item.supervisorName}</p>
                    </td>
                    <td>
                      <span
                        className={`badge ${item.employeeSignature?.name ? "bg-success" : "bg-warning text-dark"}`}
                      >
                        {item.employeeSignature?.name
                          ? "Signed"
                          : "Pending Acknowledgment"}
                      </span>
                    </td>
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-primary"
                        style={{
                          backgroundColor: "#084e8a",
                          color: "#ffffff",
                          border: "none",
                          padding: "5px 15px",
                          borderRadius: "5px",
                        }}
                        onClick={() =>
                          navigate(
                            `/dashboard/disciplinary-action/sign/${item._id}`,
                          )
                        }
                      >
                        {item.employeeSignature?.name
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
            <img src={NotFound} alt="noData" className="noData mb-2" />
            <p className="m-0">No Reports Found.</p>
          </div>
        )}
      </div>
    </>
  );
};

export default DisciplinaryActionOfficerList;
