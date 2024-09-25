import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";

const PostOrders = () => {
  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);

  // ###############################################################

  useEffect(() => {
    document.title = "Post Orders";
  },[] );

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Post Orders</h2>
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
          <p>Address</p>
        </div>
        <div>
          <div className="Shift-start-sec">--</div>
        </div>
        <div className="Officer-details-bar">
          <p>Client Contact</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            --
            <p className="mb-0">Phone </p>
            --
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Maintenance</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            --
            <p className="mb-0">Phone </p>
            --
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Police</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            --
            <p className="mb-0">Phone </p>
            --
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Towing Company</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            --
            <p className="mb-0">Phone </p>
            --
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Comments</p>
        </div>
        <div>
          <div className="Shift-start-sec">--</div>
        </div>
      </div>
    </>
  );
};

export default PostOrders;
