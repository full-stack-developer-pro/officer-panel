import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import moment from "moment";

const VacationRequestReview = () => {
  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################
  const [data, setData] = useState([]);

  useEffect(() => {
    getVacationById();
  }, []);

  useEffect(() => {
    document.title = "Vacation Request Review";
  },[] );

  const getVacationById = () => {
    DataService.getVacationById(userId)
      .then((data) => {
        setData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Vacation Request Review</h2>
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
                  <td className="td-text2">{storedClientData?.tCN} </td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">{storedClientData?.tstN} </td>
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
            data.map((log, index) => (
              <div className="truck-out-inner-sec" key={log._id}>
                <p>
                  <b>Date Entered: </b>
                  {moment(log.updatedAt).format("DD/MM/YYYY hh:mm A")}
                </p>
                <p>
                  <b>Start Date: </b>
                  {moment(log.startDate).format("DD/MM/YYYY")}
                </p>
                <p>
                  <b>End Date: </b>
                  {moment(log.endDate).format("DD/MM/YYYY")}
                </p>
                <p>
                  <b>Reason: </b> {log?.reason || "N/A"}
                </p>
                <p>
                  <b>Status: </b> {log?.vacationRequestStatus || "N/A"}
                </p>
              </div>
            ))
          ) : (
            <p>No truck logs available.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default VacationRequestReview;
