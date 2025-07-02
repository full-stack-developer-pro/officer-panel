import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";
const PolicyManual = () => {
  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################
  const [selectedLogId, setSelectedLogId] = useState(null);
  const [data, setData] = useState([]);
  const [dataById, setDataById] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  useEffect(() => {
    getPolicyManual();
  }, []);

  useEffect(() => {
    document.title = "Policy Manual";
  }, []);

  const handleItemClick = (id) => {
    setSelectedLogId(id);
    getPolicyManualId(id);
  };

  const getPolicyManual = () => {
    DataService.getPolicyManual()
      .then((data) => {
        setData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };
  const getPolicyManualId = (id) => {
    DataService.getPolicyManualById(id)
      .then((data) => {
        setDataById(data?.data?.data);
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
          <h2 className="heading-color-landing ">Policy Manual</h2>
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
          <p>Visitors</p>
        </div>
        <div className="truck-out-main-sec">
          {data && data.length > 0 ? (
            data.map((item, index) => (
              <div
                className="truck-out-inner-sec"
                key={item?._id}
                onClick={() => handleItemClick(item?._id)}
              >
                <p>
                  <b>Category: </b>
                  {item?.categoryName}
                </p>
                <p>
                  <b>Title: </b> {item?.title}
                </p>
              </div>
            ))
          ) : (
            <p>No truck logs available.</p>
          )}
        </div>
      </div>

      {selectedLogId && (
        <div className="main-popup-sec ">
          <div className="inner-main-popup-sec main-pop-menu">
            <div className="top-bar-pop-up">
              <h6 className="heading-color">Details</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={(e) => setSelectedLogId(false)}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="policy-padding-sec">
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    <b>Date :</b>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>
                    {moment(dataById?.createdAt).format("DD/MM/YYYY hh:mm A")}
                  </p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    <b>Category :</b>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.categoryName}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    <b>Subcategory :</b>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.subCategoryName}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    <b>Title :</b>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.title}</p>
                </div>
              </div>
              <div className="inner-sec-pop-truck-log">
                <div className="left-side-pop-truck-log">
                  <label>
                    <b>Details :</b>
                  </label>
                </div>
                <div className="right-side-pop-truck-log">
                  <p>{dataById?.details}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PolicyManual;
