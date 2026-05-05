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
    DataService.getAvailabilityScheduleByOfficeId(userId)
      .then((response) => {
        let data =
          response?.data?.schedule ||
          response?.data?.schedules ||
          response?.data?.data ||
          response?.data;

        if (Array.isArray(data)) {
          data = data.length > 0 ? data[0] : null;
        }

        if (data && data.schedules) {
          setScheduleId(data._id);

          const apiDays = data.days && data.days.length > 0 ? data.days : [];
          const scheduleDays = Object.keys(data.schedules);
          const finalDays = apiDays.length > 0 ? apiDays : scheduleDays;

          setSelectedDays(finalDays);

          const times = {};
          scheduleDays.forEach((day) => {
            const sched = data.schedules[day];
            if (sched && sched.start && sched.end) {
              times[day] = {
                start: dayjs(`2024-01-01T${sched.start}`),
                end: dayjs(`2024-01-01T${sched.end}`),
              };
            }
          });
          setDayTimes(times);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.log("Failed to fetch availability:", error);
        setLoading(false);
      });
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
    const payload = {
      officeId: userId,
      type: "Linked",
      officerName: `${user?.firstName} ${user?.lastName}`,
      email: user?.emailAddress,
      phone: user?.phoneNumber,
      city: user?.city || "N/A",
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

    const apiCall = scheduleId
      ? DataService.updateAvailabilitySchedule(scheduleId, payload)
      : DataService.addAvailabilitySchedule(payload);

    apiCall
      .then((res) => {
        toast.success(
          `Availability ${scheduleId ? "Updated" : "Saved"} Successfully!`,
        );
        const savedData = res?.data?.schedule || res?.data?.data || res?.data;
        if (!scheduleId && savedData?._id) {
          setScheduleId(savedData._id);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.log("Failed to save availability:", error);
        toast.error("Failed to save availability");
        setLoading(false);
      });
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
              {loading ? (
                <Spinner />
              ) : scheduleId ? (
                "Update Availability"
              ) : (
                "Save Availability"
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Availability;
