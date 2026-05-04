import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import { Checkbox, FormControlLabel, FormLabel } from "@mui/material";
import { toast } from "react-toastify";
import DataService from "../services/data.service";
import Spinner from "../sections/Spinner";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";

const Availability = () => {
  const ref = useRef();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = JSON.parse(localStorage.getItem("userId"));

  const [loading, setLoading] = useState(false);
  const [scheduleId, setScheduleId] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);
  const [dayTimes, setDayTimes] = useState({});

  const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  useEffect(() => {
    document.title = "My Availability || Officer Apps";
    window.scrollTo(0, 0);
    fetchRecords();
  }, []);

  const fetchRecords = () => {
    setLoading(true);
    // Mocking API call for the logged-in officer
    setTimeout(() => {
      const dummy = [
        {
          _id: "1",
          officerId: userId,
          days: ["Monday", "Wednesday", "Friday"],
          schedules: {
            Monday: { start: "09:00", end: "17:00" },
            Wednesday: { start: "10:00", end: "18:00" },
            Friday: { start: "08:00", end: "16:00" },
          },
        },
      ];

      if (dummy.length > 0) {
        const item = dummy[0];
        setScheduleId(item._id);
        setSelectedDays(item.days);
        const times = {};
        item.days.forEach((day) => {
          times[day] = {
            start: dayjs(`2024-01-01T${item.schedules[day].start}`),
            end: dayjs(`2024-01-01T${item.schedules[day].end}`),
          };
        });
        setDayTimes(times);
      }
      setLoading(false);
    }, 800);
  };

  const handleDayToggle = (day) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        const newDays = prev.filter((d) => d !== day);
        const newDayTimes = { ...dayTimes };
        delete newDayTimes[day];
        setDayTimes(newDayTimes);
        return newDays;
      } else {
        return [...prev, day];
      }
    });
  };

  const handleTimeChange = (day, type, value) => {
    setDayTimes((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [type]: value,
      },
    }));
  };

  const handleSubmit = () => {
    if (selectedDays.length === 0)
      return toast.error("Please select at least one day");

    for (const day of selectedDays) {
      if (!dayTimes[day]?.start || !dayTimes[day]?.end) {
        return toast.error(`Please set start and end time for ${day}`);
      }
    }

    setLoading(true);
    setTimeout(() => {
      const payload = {
        officerId: userId,
        days: selectedDays,
        schedules: Object.fromEntries(
          Object.entries(dayTimes).map(([day, times]) => [
            day,
            {
              start: dayjs(times.start).format("HH:mm"),
              end: dayjs(times.end).format("HH:mm"),
            },
          ]),
        ),
      };

      console.log("Submitting schedule:", payload);
      toast.success("Availability Saved Successfully!");
      setLoading(false);
    }, 800);
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />

      <div className="p-4">
        <div
          className="card shadow-sm border-0 rounded"
          style={{ background: "#fff", padding: "20px" }}
        >
          <FormLabel
            className="fw-bold mb-3 text-dark"
            style={{ fontSize: "18px" }}
          >
            Select Days & Times
          </FormLabel>

          <div
            className="d-flex justify-content-start mb-4"
            style={{ flexWrap: "wrap", gap: "20px" }}
          >
            {daysOfWeek.map((day) => (
              <FormControlLabel
                key={day}
                control={
                  <Checkbox
                    size="small"
                    checked={selectedDays.includes(day)}
                    onChange={() => handleDayToggle(day)}
                  />
                }
                label={
                  <span
                    style={{
                      fontSize: "14px",
                      whiteSpace: "nowrap",
                      color: "#555",
                    }}
                  >
                    {day}
                  </span>
                }
                sx={{ margin: 0 }}
              />
            ))}
          </div>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div
              className="bg-light rounded border"
              style={{ background: "#f8f9fa", padding: "20px" }}
            >
              {selectedDays.map((day, index) => (
                <div
                  key={index}
                  className={`row align-items-center p-3 mx-0 bg-white rounded border shadow-sm ${index === selectedDays.length - 1 ? "mb-0" : "mb-2"}`}
                >
                  <div
                    className="col-md-2 fw-bold text-dark"
                    style={{ fontSize: "16px" }}
                  >
                    {day}
                  </div>

                  <div className="col-md-5">
                    <TimePicker
                      label="Start"
                      value={dayTimes[day]?.start || null}
                      onChange={(v) => handleTimeChange(day, "start", v)}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: {
                            background: "#fff",
                            "& .MuiInputBase-input": { fontSize: "20px" },
                          },
                        },
                      }}
                    />
                  </div>
                  <div className="col-md-5">
                    <TimePicker
                      label="End"
                      value={dayTimes[day]?.end || null}
                      onChange={(v) => handleTimeChange(day, "end", v)}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: {
                            background: "#fff",
                            "& .MuiInputBase-input": { fontSize: "20px" },
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              ))}

              {selectedDays.length === 0 && (
                <p className="text-center text-muted my-2">
                  Please select days from the checkboxes above to set times.
                </p>
              )}
            </div>
          </LocalizationProvider>

          <div className="mt-4 text-end">
            <button
              className="btn btn-primary px-4 py-2"
              onClick={handleSubmit}
              disabled={loading}
              style={{ fontWeight: "500", fontSize: "15px" }}
            >
              {loading ? <Spinner /> : "Save Availability"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Availability;
