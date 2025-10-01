import React, { useEffect, useState } from "react";
import Dataservice from "../services/data.service";
import { toast } from "react-toastify";
import Loader from "../Common/Loader";
import { IoClose } from "react-icons/io5";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { FaPlus } from "react-icons/fa6";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import dayjs from "dayjs";
import TopBarMenu from "../Common/topbar";

const TimeSheet = () => {
  const [loading, setLoading] = useState(false);
  const [allTimeSheets, setAllTimeSheets] = useState([]);
  const [addSheetPopUp, setAddSheetPopUp] = useState(false);
  const [comment, setComment] = useState("");
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const wTestI = JSON.parse(localStorage.getItem("wTestI"));
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    document.title = "time sheet";
    getAllTimeSheet();
  }, []);

  const getAllTimeSheet = async () => {
    try {
      setLoading(true);
      const res = await Dataservice.getAllTimeSheet(userId);
      // console.log(res?.data?.data);

      if (res.status === 200) {
        setAllTimeSheets(res?.data?.data);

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
      if (!comment?.trim()) {
        return toast.error("Comment is required!");
      }
      if (!startDateTime) {
        return toast.error("Start date and time is required!");
      }
      if (!endDateTime) {
        return toast.error("End date and time is required!");
      }

      setLoading(true);

      const data = {
        userId,
        clientSiteId: wTestI.testI,
        comment,
        timeDetails: [
          {
            startDateTime: dayjs(startDateTime).toISOString(),
            endDateTime: dayjs(endDateTime).toISOString(),
          },
        ],
      };

      const res = await Dataservice.createTimeSheet(data);

      if (res?.status === 201) {
        setLoading(false);
        setComment("");
        setEndDateTime(null);
        setStartDateTime(null);
        setAddSheetPopUp(false);

        getAllTimeSheet();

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

  const handlePrintTimeSheets = async (
    inComingData,
    fileName = "export.xlsx"
  ) => {
    try {
      const dataToPrint = inComingData?.map((sheet) => ({
        comment: sheet.comment,
        "Site name": sheet.clientSiteId?.siteName,
        "Start date and time": sheet.timeDetails
          .map((time) => time.startDateTime)
          .join(", "),
        "End date and time": sheet.timeDetails
          .map((time) => time.startDateTime)
          .join(", "),
        "Officer Name": `${sheet.userId.firstName}${" "}${
          sheet.userId.lastName
        }`,
        "Phone Number": sheet.userId.phoneNumber,
        Email: sheet.userId.emailAddress,
      }));

      // console.log("dataToPrint", dataToPrint);

      const worksheet = XLSX.utils.json_to_sheet(dataToPrint);

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "TimeSheets");

      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      const fileBlob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
      });

      saveAs(fileBlob, fileName);
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Failed to print time sheets!");
    }
  };

  return (
    <>
      <TopBarMenu />

      <div className="time-sheet-main">
        {addSheetPopUp && (
          <div onClick={() => setAddSheetPopUp(false)} className="outer-popUp">
            <div
              onClick={(e) => e.stopPropagation()}
              className="inner-popUp p-3"
            >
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
                        format="DD-MM-YYYY, HH:mm"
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
                        format="DD-MM-YYYY, HH:mm"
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
              onClick={() =>
                handlePrintTimeSheets(allTimeSheets, "all-time-sheets.xlsx")
              }
              className="btn btn-primary"
              style={{ backgroundColor: "#084e8a" }}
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
        <div className="bgTableScroller">
          <table className="bg">
            <thead>
              <tr>
                <th scope="col">Sr. no</th>
                <th scope="col">Site name</th>
                <th scope="col">Start date and time</th>
                <th scope="col">End date and time</th>
                <th scope="col">Comment</th>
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
                      {dayjs(sheet.timeDetails[0].startDateTime).format(
                        "DD-MM-YYYY, HH:mm"
                      )}
                    </td>

                    <td className="tData">
                      {dayjs(sheet.timeDetails[0].endDateTime).format(
                        "DD-MM-YYYY, HH:mm"
                      )}
                    </td>

                    <td className="tData">{sheet.comment}</td>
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
      </div>
    </>
  );
};

export default TimeSheet;
