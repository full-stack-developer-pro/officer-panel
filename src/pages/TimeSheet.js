import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Loader from "../Common/Loader";
import DataService from "../services/data.service";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Button } from "@mui/material";
import TimeSheetPDF from "../Common/TimeSheetPdf";
import { Modal } from "react-bootstrap";

const ViewTimeSheet = () => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [timesheetData, setTimesheetData] = useState([]);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const officerId = JSON.parse(localStorage.getItem("userId"));
  const officer = JSON.parse(localStorage.getItem("user") || "{}");

  const handleFetchTimeSheet = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }

    const diff = dayjs(endDate).diff(dayjs(startDate), "day");
    if (diff < 0) {
      toast.error("End date cannot be before start date");
      return;
    }
    if (diff > 15) {
      toast.error("Date range cannot exceed 15 days");
      return;
    }

    setFetchLoading(true);
    const start = dayjs(startDate).format("YYYY-MM-DD");
    const end = dayjs(endDate).format("YYYY-MM-DD");

    try {
      const res = await DataService.getTimeSheet(start, end, officerId);
      if (res?.data?.data?.length > 0) {
        toast.success("Timesheet fetched successfully");
        setTimesheetData(res.data.data);
        setShowPdfModal(true);
      } else {
        toast.error("No data found for this period.");
        setTimesheetData([]);
        setShowPdfModal(false);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch timesheet");
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    document.title = "My Timesheet || Officer Panel";
  }, []);

  return (
    <>
      {(dataLoading || fetchLoading) && <Loader />}

      <div className="timeSheetOuterSec">
        <div className="timeSheetInnerSec">
          <div className="top-bar-pop-up">
            <h3 className="heading-color">
              {officer?.firstName
                ? `${officer?.firstName} ${officer?.lastName || ""}'s Timesheet`
                : "My Timesheet"}
            </h3>
          </div>

          <div className="middle-sec-home">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <div className="row g-3 align-items-end mb-3 mt-1">
                <div className="col-sm-6 col-12">
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={(newValue) => setStartDate(newValue)}
                    disableFuture
                    sx={{ backgroundColor: "#fff" }}
                    format="MM-DD-YYYY"
                    slotProps={{
                      textField: { fullWidth: true, size: "small" },
                    }}
                  />
                </div>

                <div className="col-sm-6 col-12">
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={(newValue) => setEndDate(newValue)}
                    disableFuture
                    sx={{ backgroundColor: "#fff" }}
                    format="MM-DD-YYYY"
                    slotProps={{
                      textField: { fullWidth: true, size: "small" },
                    }}
                  />
                </div>

                <div className="col-12 text-left">
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={fetchLoading}
                    onClick={handleFetchTimeSheet}
                    fullWidth
                    sx={{ textTransform: "capitalize" }}
                  >
                    {fetchLoading ? "Fetching..." : "Fetch Timesheet"}
                  </Button>
                </div>
              </div>
            </LocalizationProvider>
          </div>
        </div>
      </div>

      {/* PDF Modal */}
      <Modal
        show={showPdfModal}
        onHide={() => setShowPdfModal(false)}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {officer?.firstName} {officer?.lastName}'s Timesheet
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <TimeSheetPDF
            officerData={officer}
            timesheetData={timesheetData}
            startDate={startDate}
            endDate={endDate}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => setShowPdfModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ViewTimeSheet;
