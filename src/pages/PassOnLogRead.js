import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";
const PassOnLogRead = () => {
  const fileInputRef = useRef(null);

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
    getPassOnLogWrite();
  }, []);

  useEffect(() => {
    document.title = "Pass On Log Read ";
  }, []);

  const getPassOnLogWrite = () => {
    DataService.getPassOnLogWrite(userId)
      .then((data) => {
        setData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Truck In data:", error);
      });
  };

  const handleItemClick = (id) => {
    setSelectedLogId(id);
    getPassOnLogWriteById(id);
  };

  const getPassOnLogWriteById = (id) => {
    DataService.getPassOnLogWriteById(id)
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
          <h2 className="heading-color-landing ">Pass On Log</h2>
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
          <p>Log Entries</p>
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
                  <b>Date:</b> {new Date(item?.createdAt).toLocaleString()}
                </p>
                <p>
                  <b>Post/Shift: :</b> {item?.postShift || "N/A"}
                </p>
                <p>
                  <b>Note:</b> {item?.note || "N/A"}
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
              <h6 className="heading-color">POL Entry Details</h6>
            </div>
            <div
              className="cross-icon-sec-pop"
              onClick={(e) => setSelectedLogId(false)}
            >
              <i className="fas fa-times"></i>
            </div>
            <div className="inner-sec-pass-on-log">
              <p>
                <b>Date: </b>
              </p>
              <p className="label-para">
                {moment(dataById?.createdAt).format("DD/MM/YYYY h:mm A")}
              </p>
              <p>
                <b>Post/Shift: </b>
              </p>
              <p className="label-para">{dataById?.postShift}</p>
              <p>
                <b>Entered By: </b>
              </p>
              <p className="label-para">{dataById?.postShift}</p>
              <p>
                <b>Note: </b>
              </p>
              <p className="label-para">{dataById?.note}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PassOnLogRead;
