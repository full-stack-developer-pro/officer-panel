import React, { useState, useRef,useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const VacationRequest = () => {
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    document.title = "Vacation Request";
  },[] );


  const addVacation = (e) => {
    e.preventDefault();
    setBtnloading(true);
  
    if (!startDate) {
      toast.error("Start Date is required.");
      setBtnloading(false);
      return;
    }
  
    if (!endDate) {
      toast.error("End Date is required.");
      setBtnloading(false);
      return;
    }
  
    if (!reason) {
      toast.error("Reason is required.");
      setBtnloading(false);
      return;
    }
  
    const data = {
      Phone: number,
      emailAddress: email,
      startDate: startDate,
      endDate: endDate,
      reason: reason,
      // clientSiteId: storedClientData?.testI,
      userId: userId,
    };
  
    DataService.addVacation(data)
      .then((response) => {
        toast.success("Submitted successfully!");
        // Clear the form fields after submission
        setStartDate("");  // Assuming startDate is a state variable
        setEndDate("");    // Assuming endDate is a state variable
        setReason("");     // Assuming reason is a state variable
        setNumber("");     // Assuming number is a state variable (if needed)
        setEmail("");      // Assuming email is a state variable (if needed)
        setBtnloading(false);
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };
  

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Vacation Request</h2>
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
          <p>Officer and Site</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Phone:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field w-25"
                type="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Email:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field w-25"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Start Date:<span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field w-25"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
          </div>
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                End Date: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec show-arrows">
              <input
                className="main-input-field w-25"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Reason: <span className="required-icon"> * </span>{" "}
              </label>
            </div>
            <div className="right-side-shift-sec  ">
              <input
                className="main-input-field w-25"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="bottom-form-btn">
                <button
                  className="form-btn-submit pointer"
                  onClick={addVacation}
                >
                  {btnloading ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    " submit"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VacationRequest;
