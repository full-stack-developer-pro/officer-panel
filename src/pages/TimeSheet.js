import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import Loader from "../Common/Loader";
import DataService from "../services/data.service";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import { Button, TextField } from "@mui/material";
import TimeSheetPDF from "../Common/TimeSheetPdf";
import { Modal } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";

const ViewTimeSheet = () => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [timesheetData, setTimesheetData] = useState([]);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // Signature State
  const [signature, setSignature] = useState(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const sigCanvas = useRef({});

  // Edit State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [editFormData, setEditFormData] = useState({
    startTime: null,
    endTime: null,
  });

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
        // Reset signature when new data is fetched
        setSignature(null);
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

  // Signature Handlers
  const clearSignature = () => {
    sigCanvas.current.clear();
    setSignature(null);
  };

  const saveSignature = () => {
    if (sigCanvas.current.isEmpty()) {
      toast.warning("Please sign before saving.");
      return;
    }
    // Using toDataURL() directly to avoid trim_canvas dependency issues
    setSignature(sigCanvas.current.toDataURL("image/png"));
    setShowSignatureModal(false);
  };

  // Edit Handlers
  const handleEditClick = (entry) => {
    setEditingEntry(entry);
    setEditFormData({
      startTime: dayjs(entry.startDateTime),
      endTime: dayjs(entry.endDateTime),
    });
    setShowEditModal(true);
  };

  const handleUpdateEntry = () => {
    if (!editingEntry) return;

    const start = editFormData.startTime;
    const end = editFormData.endTime;

    // Validation
    if (!start || !end) {
      toast.error("Please select both start and end times.");
      return;
    }
    if (end.isBefore(start)) {
      toast.error("End time cannot be before start time.");
      return;
    }

    // Calculate new total hours (simple difference for now)
    const duration = end.diff(start, "hour", true); // float hours

    const updatedData = timesheetData.map((item) => {
      if (item._id === editingEntry._id) {
        return {
          ...item,
          startDateTime: start.toISOString(),
          endDateTime: end.toISOString(),
          totalHours: duration.toFixed(2), // Update total hours based on new times
        };
      }
      return item;
    });

    setTimesheetData(updatedData);
    setShowEditModal(false);
    toast.success("Entry updated locally. (Backend update pending)");
  };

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
          <div className="d-flex justify-content-end mb-3">
            <Button
              variant="contained"
              color="primary"
              onClick={() => setShowSignatureModal(true)}
            >
              {signature ? "Update Signature" : "Sign Timesheet"}
            </Button>
          </div>
          <TimeSheetPDF
            officerData={officer}
            timesheetData={timesheetData}
            startDate={startDate}
            endDate={endDate}
            signature={signature}
            onEdit={handleEditClick}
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
      <Modal
        show={showSignatureModal}
        onHide={() => setShowSignatureModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Sign Timesheet</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "5px",
              width: "100%",
              height: "200px",
            }}
          >
            <SignatureCanvas
              penColor="black"
              canvasProps={{
                width: 460,
                height: 200,
                className: "sigCanvas",
              }}
              ref={sigCanvas}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outlined" color="error" onClick={clearSignature}>
            Clear
          </Button>
          <Button variant="contained" color="primary" onClick={saveSignature}>
            Save Signature
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Entry Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Timesheet Entry</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="mb-3">
              <TimePicker
                label="Start Time"
                value={editFormData.startTime}
                onChange={(newValue) =>
                  setEditFormData({ ...editFormData, startTime: newValue })
                }
                slotProps={{ textField: { fullWidth: true } }}
                timeSteps={{ minutes: 1 }}
              />
            </div>
            <div className="mb-3">
              <TimePicker
                label="End Time"
                value={editFormData.endTime}
                onChange={(newValue) =>
                  setEditFormData({ ...editFormData, endTime: newValue })
                }
                slotProps={{ textField: { fullWidth: true } }}
                timeSteps={{ minutes: 1 }}
              />
            </div>
          </LocalizationProvider>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowEditModal(false)}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateEntry}>
            Update
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ViewTimeSheet;
