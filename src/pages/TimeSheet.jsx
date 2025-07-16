import React, { useEffect, useState } from "react";
import Dataservice from "./../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";
import Loader from "../Common/Loader";
import { IoClose } from "react-icons/io5";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { FaPlus } from "react-icons/fa6";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";

const TimeSheet = () => {
  const [loading, setLoading] = useState(false);
  const [allTimeSheets, setAllTimeSheets] = useState([]);
  const [detailsPopUpOpen, setDetailsPopUpOpen] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [addSheetPopUp, setAddSheetPopUp] = useState(false);
  const [comment, setComment] = useState("");
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [clientSiteId, setClientSiteId] = useState(null);
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    document.title = "time sheet";
    getAllTimeSheet();
  }, []);

  const getAllTimeSheet = async () => {
    try {
      setLoading(true);
      const res = await Dataservice.getAllTimeSheet();
      console.log(res?.data?.data);

      if (res.status === 200) {
        setAllTimeSheets(res?.data?.data);

        if (res.data.data.length > 0) {
          setClientSiteId(res.data.data[0].clientSiteId._id);
        }

        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Fetched all sheets successfully!"
      );
    }
  };

  const handleAddTimeSheet = async () => {
    try {
      if (comment === "") {
        return toast.error("Comment is required!");
      }
      if (startDateTime === "" || startDateTime == (undefined || null)) {
        return toast.error("Start date and time is required!");
      }
      if (startDateTime === "" || endDateTime == (undefined || null)) {
        return toast.error("End date and time is required!");
      }

      setLoading(true);

      const data = {
        userId: userId,
        clientSiteId: clientSiteId,
        comment: comment,
        timeDetails: [
          {
            startDateTime: dayjs(startDateTime).format("YYYY-MM-DD HH:mm a"),
            endDateTime: dayjs(endDateTime).format("YYYY-MM-DD HH:mm a"),
          },
        ],
      };

      const res = await Dataservice.createTimeSheet(data);

      if (res?.status === 201) {
        setLoading(false);
        setComment("");
        setEndDateTime(null);
        setSelectedOfficer(null);
        getAllTimeSheet();

        setAddSheetPopUp(false);

        toast.success(res?.data?.message || "Time sheet added successfully!");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to add time sheet!"
      );
    }
  };

  return (
    <div className="time-sheet-main">
      {detailsPopUpOpen && (
        <div onClick={() => setDetailsPopUpOpen(false)} className="outer-popUp">
          <div onClick={(e) => e.stopPropagation()} className="inner-popUp">
            <div className="popup-top">
              <h5>Sheet details</h5>

              <IoClose onClick={() => setDetailsPopUpOpen(false)} />
            </div>

            <div className="details-middle">
              <div className="details-middle-inner">
                <div className="border-bottom">
                  <span className="popUp-key"> Officer name:</span>{" "}
                  <span className="popUp-value">
                    {selectedOfficer.userId.firstName}{" "}
                    {selectedOfficer.userId.lastName}
                  </span>
                </div>

                <div className="border-bottom">
                  <span className="popUp-key">Email address: </span>
                  <span className="popUp-value">
                    {selectedOfficer.userId.emailAddress}
                  </span>
                </div>

                <div className="border-bottom">
                  <span className="popUp-key">Phone no:</span>{" "}
                  <span className="popUp-value">
                    {selectedOfficer.userId.phoneNumber}
                  </span>
                </div>

                <div className="border-bottom">
                  <span className="popUp-key">Shift name:</span>{" "}
                  <span className="popUp-value">
                    {selectedOfficer.clientSiteId.siteName}
                  </span>
                </div>

                <div className="border-bottom">
                  <span className="popUp-key">Acceptance comment:</span>{" "}
                  <span className="popUp-value">{selectedOfficer.comment}</span>
                </div>

                <div className="border-bottom">
                  <span className="popUp-key"> Shift date:</span>{" "}
                  <span className="popUp-value">
                    {moment(
                      selectedOfficer.timeDetails[0].startDateTime
                    ).format("DD/MM/YYY")}{" "}
                    -{" "}
                    {moment(selectedOfficer.timeDetails[0].endDateTime).format(
                      "DD/MM/YYY"
                    )}
                  </span>
                </div>

                <div style={{ border: "none" }}>
                  <span className="popUp-key"> Shift time:</span>{" "}
                  <span className="popUp-value">
                    {moment(
                      selectedOfficer.timeDetails[0].startDateTime
                    ).format("hh:mm a")}{" "}
                    -{" "}
                    {moment(selectedOfficer.timeDetails[0].endDateTime).format(
                      "hh:mm a"
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {addSheetPopUp && (
        <div onClick={() => setAddSheetPopUp(false)} className="outer-popUp">
          <div onClick={(e) => e.stopPropagation()} className="inner-popUp p-3">
            <div className="popup-top">
              <h5>Add a time sheet</h5>

              <IoClose
                style={{ cursor: "pointer" }}
                className="fs-4 text-danger"
                onClick={() => setAddSheetPopUp(false)}
              />
            </div>

            <div className="details-middle">
              <div className="details-middle-inner">
                <TextField
                  id="accept-comment"
                  label="Leave a comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  variant="outlined"
                  size="small"
                  style={{ width: "100%" }}
                />

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={startDateTime}
                      onChange={(dateTime) => setStartDateTime(dateTime)}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          size: "small",
                          sx: {
                            fontSize: "0.875rem",
                            "& .MuiInputBase-input": {
                              padding: "8px 10px",
                            },
                          },
                        },
                      }}
                      label="Start date and time"
                    />
                  </DemoContainer>
                </LocalizationProvider>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={endDateTime}
                      onChange={(dateTime) => setEndDateTime(dateTime)}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          size: "small",
                          sx: {
                            fontSize: "0.875rem",
                            "& .MuiInputBase-input": {
                              padding: "8px 10px",
                            },
                          },
                        },
                      }}
                      label="End date and time"
                    />
                  </DemoContainer>
                </LocalizationProvider>

                <Button
                  className="mt-2"
                  onClick={handleAddTimeSheet}
                  variant="contained"
                >
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="sheet-top py-2 align-items-center">
        <h4>Time Sheet</h4>

        <div className="d-flex gap-2">
          <button
            className="btn btn-primary"
            style={{ "background-color": "#084e8a" }}
          >
            Print all
          </button>

          <button
            onClick={() => {
              setAddSheetPopUp(true);
            }}
            className="btn btn-success d-flex align-items-center gap-1"
          >
            <FaPlus />
            Add time sheet
          </button>
        </div>
      </div>

      <table className="bg">
        <thead>
          <tr>
            <th scope="col">Sr. no</th>
            <th scope="col">Site name</th>
            <th scope="col">Start date - End date</th>
            <th scope="col">Start time - End time</th>
            <th scope="col">Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr className="">
              <Loader />
            </tr>
          ) : allTimeSheets && allTimeSheets.length > 0 ? (
            allTimeSheets.map((sheet, idx) => (
              <tr
                className={`${idx % 2 !== 0 ? "odd-table-bg" : ""}`}
                key={sheet._id}
              >
                <td className="tData">
                  <div className="tData">{idx + 1}</div>
                </td>
                <td className="tData"> {sheet?.clientSiteId?.siteName}</td>
                <td className="tData">
                  {moment(sheet.timeDetails[0].StartDateTime).format(
                    "DD-MM-YYYY"
                  )}
                  {" To "}
                  {moment(sheet.timeDetails[0].endDateTime).format(
                    "DD-MM-YYYY"
                  )}
                </td>
                <td className="tData">
                  {moment(sheet.timeDetails[0].StartDateTime).format("hh:mm a")}
                  {" To "}
                  {moment(sheet.timeDetails[0].endDateTime).format("hh:mm a")}
                </td>
              </tr>
            ))
          ) : (
            <tr style={{ textAlign: "center" }} colSpan={4}>
              No data found
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TimeSheet;
