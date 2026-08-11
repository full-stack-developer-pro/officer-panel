import React, { useState, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { RadioGroup, FormControlLabel, Radio } from "@mui/material";
import dayjs from "dayjs";

const VacationRequest = () => {
  const [btnloading, setBtnloading] = useState(false);
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [leaveType, setLeaveType] = useState("fullDay"); // "fullDay" | "halfDay"
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    setNumber(storedUserData?.phoneNumber || "");
    setEmail(storedUserData?.emailAddress || "");
    document.title = "Vacation Request";
  }, []);

  const validateForm = () => {
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Enter a valid email.");
      return false;
    }

    if (!startDate) {
      toast.error(leaveType === "halfDay" ? "Leave Date is required." : "Start Date is required.");
      return false;
    }

    if (leaveType === "fullDay") {
      if (!endDate) {
        toast.error("End Date is required.");
        return false;
      }

      if (dayjs(endDate).isBefore(dayjs(startDate), "day")) {
        toast.error("End Date cannot be before Start Date.");
        return false;
      }
    } else {
      if (!startTime) {
        toast.error("Start Time is required.");
        return false;
      }
      if (!endTime) {
        toast.error("End Time is required.");
        return false;
      }
    }

    if (!reason.trim()) {
      toast.error("Reason is required.");
      return false;
    }

    return true;
  };

  const addVacation = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setBtnloading(true);

    const formattedStartDate = dayjs(startDate).format("YYYY-MM-DD");
    const formattedEndDate =
      leaveType === "halfDay"
        ? formattedStartDate
        : dayjs(endDate).format("YYYY-MM-DD");

    const formattedStartTime =
      leaveType === "halfDay" && startTime
        ? dayjs(startTime).format("HH:mm")
        : null;
    const formattedEndTime =
      leaveType === "halfDay" && endTime
        ? dayjs(endTime).format("HH:mm")
        : null;

    const data = {
      Phone: number,
      emailAddress: email,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      leaveType: leaveType === "halfDay" ? "Half Day" : "Full Day",
      isHalfDay: leaveType === "halfDay",
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      reason,
      userId,
    };

    DataService.addVacation(data)
      .then(() => {
        toast.success("Submitted successfully!");
        setStartDate(null);
        setEndDate(null);
        setLeaveType("fullDay");
        setStartTime(null);
        setEndTime(null);
        setReason("");
        setNumber(storedUserData?.phoneNumber || "");
        setEmail(storedUserData?.emailAddress || "");
        setBtnloading(false);
      })
      .catch(() => {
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
          <p>Officer and Site</p>
        </div>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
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

            {/* Leave Type Radio Toggle (MUI RadioGroup) */}
            <div className="inner-shift-start-sec">
              <div className="left-side-shift-sec main-label-field">
                <label>
                  Leave Type:<span className="required-icon"> * </span>
                </label>
              </div>
              <div className="right-side-shift-sec">
                <RadioGroup
                  row
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                >
                  <FormControlLabel
                    value="fullDay"
                    control={<Radio size="small" />}
                    label="Full Day"
                  />
                  <FormControlLabel
                    value="halfDay"
                    control={<Radio size="small" />}
                    label="Half Day / Partial Day"
                  />
                </RadioGroup>
              </div>
            </div>

            {/* Date Selection */}
            <div className="inner-shift-start-sec">
              <div className="left-side-shift-sec main-label-field">
                <label>
                  {leaveType === "halfDay" ? "Leave Date:" : "Start Date:"}
                  <span className="required-icon"> * </span>
                </label>
              </div>
              <div className="right-side-shift-sec">
                <DatePicker
                  value={startDate}
                  onChange={(newValue) => {
                    setStartDate(newValue);
                    if (endDate && dayjs(newValue).isAfter(endDate)) {
                      setEndDate(null);
                    }
                  }}
                  minDate={dayjs()}
                  slotProps={{
                    textField: {
                      className: "main-input-field w-25",
                      size: "small",
                    },
                  }}
                />
              </div>
            </div>

            {leaveType === "fullDay" && (
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    End Date:<span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec show-arrows">
                  <DatePicker
                    value={endDate}
                    onChange={(newValue) => setEndDate(newValue)}
                    minDate={startDate || dayjs()}
                    slotProps={{
                      textField: {
                        className: "main-input-field w-25",
                        size: "small",
                      },
                    }}
                  />
                </div>
              </div>
            )}

            {/* Half Day Time Inputs (MUI TimePicker) */}
            {leaveType === "halfDay" && (
              <>
                <div className="inner-shift-start-sec">
                  <div className="left-side-shift-sec main-label-field">
                    <label>
                      Start Time:<span className="required-icon"> * </span>
                    </label>
                  </div>
                  <div className="right-side-shift-sec">
                    <TimePicker
                      value={startTime}
                      onChange={(newValue) => setStartTime(newValue)}
                      slotProps={{
                        textField: {
                          className: "main-input-field w-25",
                          size: "small",
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="inner-shift-start-sec">
                  <div className="left-side-shift-sec main-label-field">
                    <label>
                      End Time:<span className="required-icon"> * </span>
                    </label>
                  </div>
                  <div className="right-side-shift-sec">
                    <TimePicker
                      value={endTime}
                      onChange={(newValue) => setEndTime(newValue)}
                      slotProps={{
                        textField: {
                          className: "main-input-field w-25",
                          size: "small",
                        },
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="inner-shift-start-sec">
              <div className="left-side-shift-sec main-label-field">
                <label>
                  Reason:<span className="required-icon"> * </span>
                </label>
              </div>
              <div className="right-side-shift-sec">
                <textarea
                  className="main-input-field w-25"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />
                <div className="bottom-form-btn">
                  <button
                    className="form-btn-submit pointer"
                    onClick={addVacation}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      "Submit"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </LocalizationProvider>
      </div>
    </>
  );
};

export default VacationRequest;
