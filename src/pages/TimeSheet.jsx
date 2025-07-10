import React, { useEffect, useState } from "react";
import Dataservice from "./../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";
import Loader from "../Common/Loader";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

const TimeSheet = () => {
  const [loading, setLoading] = useState(false);
  const [allTimeSheets, setAllTimeSheets] = useState([]);
  const [detailsPopUpOpen, setDetailsPopUpOpen] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [rejectPopUpOpen, setRejectPopUpOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [sheetToUpdate, setSheetToUpdate] = useState(null);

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

        setLoading(false);
        // toast.success(res?.data?.message || "Fetched all sheets successfully!");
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

  const handleReject = async () => {
    try {
      console.log("Rejected");
      setDetailsPopUpOpen(false);

      if (rejectPopUpOpen && comment.trim() === "") {
        return toast.error("Comment is required!");
      }
      setLoading(true);

      console.log("comment", comment);
      console.log(sheetToUpdate);

      const data = { comment: comment };
      const res = await Dataservice.updateTimeSheetById(
        sheetToUpdate._id,
        data
      );
      console.log(res);

      if (res.status === 200) {
        // setAcceptPopUpOpen(false);
        setDetailsPopUpOpen(false);
        setRejectPopUpOpen(false);
        getAllTimeSheet();
        toast.success(res.data.message || "Sheet updated successfully!");
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update sheet!"
      );
    }
  };

  // const handleReject = () => {
  //   try {
  //     setLoading(true);
  //     console.log("Rejected");

  //     setLoading(false);
  //   } catch (error) {
  //     setLoading(false);
  //     console.log(error);
  //   }
  // };

  // updateTimeSheetById;

  return (
    <div className="time-sheet-main">
      {detailsPopUpOpen && (
        <div onClick={() => setDetailsPopUpOpen(false)} className="outer-popUp">
          <div onClick={(e) => e.stopPropagation()} className="inner-popUp">
            <div className="popup-top">
              <h5>Sheet details</h5>

              <CloseIcon
                style={{ cursor: "pointer", color: "red" }}
                onClick={() => setDetailsPopUpOpen(false)}
              />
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

      {rejectPopUpOpen && (
        <div onClick={() => setRejectPopUpOpen(false)} className="outer-popUp">
          <div onClick={(e) => e.stopPropagation()} className="inner-popUp">
            <div className="popup-top">
              <h5>Write a comment for rejecting sheet</h5>

              <CloseIcon
                style={{ cursor: "pointer", color: "red" }}
                onClick={() => setRejectPopUpOpen(false)}
              />
            </div>

            <div className="details-middle">
              <div className="details-middle-inner">
                <div
                  style={{ border: "none", border: 0 }}
                  className="comment-div"
                >
                  <TextField
                    // error
                    id="accept-comment"
                    label="Leave a comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    variant="outlined"
                    size="small"
                    InputProps={{ style: { height: 40 } }}
                  />
                  <Button onClick={handleReject} variant="contained">
                    Submit
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <h4>Time Sheet</h4>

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
                <td className="tData action-div">
                  <div
                    onClick={() => {
                      setDetailsPopUpOpen(true);
                      setSelectedOfficer(sheet);
                    }}
                    className="action-icon-open"
                  >
                    <OpenInNewIcon /> Details
                  </div>

                  {/* {!sheet?.comment && ( */}
                  <>
                    <div
                      onClick={() => {
                        setSheetToUpdate(sheet);
                      }}
                      className="action-icon-accept"
                    >
                      <TaskAltIcon /> Accept
                    </div>

                    <div
                      onClick={() => {
                        setSheetToUpdate(sheet);
                        setRejectPopUpOpen(true);
                      }}
                      className="action-icon-reject"
                    >
                      <HighlightOffIcon /> Reject
                    </div>
                  </>
                  {/* )} */}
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
