import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment-timezone";
import DataService from "../services/data.service";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { toast } from "react-toastify";
import Loader from "../Common/Loader";
import { Switch, FormControlLabel, Box, Typography } from "@mui/material";
const localizer = momentLocalizer(moment);

const ViewSchedule = () => {
  const [dataLoading, setDataLoading] = useState(false);
  const [view, setView] = useState("week");
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState();
  const userId = JSON.parse(localStorage.getItem("userId"));
  const [scheduled, setScheduled] = useState([]);
  const [checked, setChecked] = useState(false);

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

  const getAllSchedule = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getScheduleById(userId);
      if (response?.data?.data) {
        setScheduled(response.data.data);
      } else {
        toast.warn("No schedule data found.");
      }
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      console.error("Error fetching schedule:", error);
      toast.error("Failed to load schedule. Please try again.");
    }
  };

  useEffect(() => {
    getAllSchedule();
  }, [userId]);

  useEffect(() => {
    const formattedEvents = scheduled?.flatMap((item) =>
      item.dates.map((dateItem) => {
        const rawStart = dateItem.startDateTime.replace(/Z$/, "");
        const rawEnd = dateItem.endDateTime.replace(/Z$/, "");

        const start = new Date(rawStart);
        const end = new Date(rawEnd);

        return {
          title: `Officer: ${item?.officerId?.firstName} | Site: ${item?.siteId?.siteName}`,
          start,
          end,
          allDay: false,
          resourceId: item._id,
        };
      }),
    );

    setEvents(formattedEvents);
  }, [scheduled]);

  const handleEventClick = (event) => {
    const schedule = scheduled?.find((s) => s?._id === event?.resourceId);
    setSelectedEvent({ ...event, schedule });
  };

  return (
    <>
      {dataLoading && <Loader />}
      <div className="top-bar-pop-up">
        <h3 className="heading-color">Schedule</h3>
      </div>

      <div className="middle-sec-home">
        <Calendar
          localizer={localizer}
          step={30}
          events={events}
          startAccessor="start"
          endAccessor="end"
          defaultView="week"
          showMultiDayTimes={true}
          defaultDate={new Date()}
          style={{ height: 755 }}
          view={view}
          date={date}
          onNavigate={(newDate) => setDate(newDate)}
          onView={(newView) => setView(newView)}
          views={["month", "week", "day", "agenda"]}
          onSelectEvent={(event) => handleEventClick(event)}
        />
      </div>

      {selectedEvent && (
        <div className="popupOuter">
          <div className="popupInner">
            <i
              className="fas fa-times"
              onClick={() => {
                setSelectedEvent(null);
                setChecked(false);
              }}
            />
            <div className="popupHeader">
              <h3>SECURITY BASE GROUP, INC. WORK SCHEDULE</h3>
            </div>
            <h5 className="ms-lg-2 mt-4 mb-2 ms-0">Client Details:</h5>
            <div className="popClientFlex">
              <div className="popClientInner">
                <h4>
                  <strong>Name: </strong>
                  <span>
                    {selectedEvent.schedule?.siteId?.clientId?.companyName}
                  </span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Address: </strong>
                  <span>{selectedEvent.schedule?.siteId?.address1}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Phone #: </strong>
                  <span>
                    {selectedEvent.schedule?.siteId?.clientId?.phoneNumber}
                  </span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>City: </strong>
                  <span>{selectedEvent.schedule?.siteId?.city}</span>
                  <strong>Zip: </strong>
                  <span>{selectedEvent.schedule?.siteId?.postalCode}</span>
                </h4>
              </div>
            </div>
            <h5 className="ms-lg-2 mt-4 mb-2 ms-0">Officer Details:</h5>
            <div className="popClientFlex">
              <div className="popClientInner">
                <h4>
                  <strong>Name: </strong>
                  <span>{selectedEvent.schedule?.officerId?.firstName}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Address: </strong>
                  <span>{selectedEvent.schedule?.officerId?.address1}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Phone #: </strong>
                  <span>{selectedEvent.schedule?.officerId?.phoneNumber}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>City: </strong>
                  <span>{selectedEvent.schedule?.officerId?.emailAddress}</span>
                </h4>
              </div>
            </div>

            <div className="popTable">
              <Box
                display="flex"
                alignItems="center"
                justifyContent="end"
                gap={1}
              >
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: !checked ? "bold" : "normal",
                    color: !checked ? "primary.main" : "text.secondary",
                    fontSize: 14,
                  }}
                >
                  Single Day
                </Typography>
                <Switch
                  checked={checked}
                  onChange={handleChange}
                  inputProps={{ "aria-label": "slot switch" }}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "#fff",
                      transform: "translateX(20px)",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "#1976d2",
                    },
                    "& .MuiSwitch-thumb": {
                      boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                    },
                    "& .MuiSwitch-track": {
                      borderRadius: 20,
                    },
                  }}
                />

                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: checked ? "bold" : "normal",
                    color: checked ? "primary.main" : "text.secondary",
                    fontSize: 14,
                  }}
                >
                  Full Week
                </Typography>
              </Box>
              {checked && (
                <table className="table table-bordered mb-0">
                  <thead>
                    <tr>
                      <th>Officer</th>
                      <th>Monday</th>
                      <th>Tuesday</th>
                      <th>Wednesday</th>
                      <th>Thursday</th>
                      <th>Friday</th>
                      <th>Saturday</th>
                      <th>Sunday</th>
                      <th>Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{selectedEvent.schedule?.officerId?.firstName}</td>
                      {[
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                      ].map((day) => {
                        const dayData = selectedEvent.schedule?.dates?.find(
                          (d) => d.day === day,
                        );
                        if (dayData) {
                          return (
                            <td key={day}>
                              <p>
                                {moment(
                                  dayData.startDateTime.replace(/Z$/, ""),
                                ).format("h:mm A")}
                              </p>
                              <p>
                                {moment(
                                  dayData.endDateTime.replace(/Z$/, ""),
                                ).format("h:mm A")}
                              </p>
                            </td>
                          );
                        }
                        return <td key={day}>-</td>;
                      })}
                      <td>
                        {selectedEvent.schedule?.dates
                          ?.reduce((acc, d) => {
                            const diff = moment(d.endDateTime).diff(
                              moment(d.startDateTime),
                              "hours",
                              true,
                            );
                            return acc + diff;
                          }, 0)
                          .toFixed(1)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {!checked && (
                <table className="table table-bordered mb-0">
                  <thead>
                    <tr>
                      <th>Officer</th>
                      <th>Monday</th>
                      <th>Tuesday</th>
                      <th>Wednesday</th>
                      <th>Thursday</th>
                      <th>Friday</th>
                      <th>Saturday</th>
                      <th>Sunday</th>
                      <th>Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{selectedEvent.schedule?.officerId?.firstName}</td>
                      {[
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                      ].map((day) => {
                        const dayData = selectedEvent.schedule?.dates?.find(
                          (d) =>
                            d.day === day &&
                            moment(d.startDateTime).isSame(
                              selectedEvent.start,
                              "day",
                            ),
                        );
                        if (dayData) {
                          return (
                            <td key={day}>
                              <p>
                                {moment(
                                  dayData.startDateTime.replace(/Z$/, ""),
                                ).format("h:mm A")}
                              </p>
                              <p>
                                {moment(
                                  dayData.endDateTime.replace(/Z$/, ""),
                                ).format("h:mm A")}
                              </p>
                            </td>
                          );
                        }
                        return <td key={day}>-</td>;
                      })}
                      <td>
                        {moment(selectedEvent.end)
                          .diff(moment(selectedEvent.start), "hours", true)
                          .toFixed(1)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>

            <div className="popupFooter d-flex justify-content-end">
              <button
                className="btn btn-danger"
                onClick={() => {
                  setSelectedEvent(null);
                  setChecked(false);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ViewSchedule;
