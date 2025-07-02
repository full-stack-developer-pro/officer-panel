import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment-timezone";
import DataService from "../services/data.service";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { toast } from "react-toastify";
import Loader from "../Common/Loader";
const localizer = momentLocalizer(moment);

const ViewSchedule = () => {
  const [dataLoading, setDataLoading] = useState(false);
  const [view, setView] = useState("week");
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState();
  const userId = JSON.parse(localStorage.getItem("userId"));
  const [scheduled, setScheduled] = useState([]);

  const getAllSchedule = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getScheduleById(userId);
      if (response?.data?.data) {
        console.log(response.data.data);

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

        console.log("Event start:", start.toString());

        return {
          title: `Officer: ${item?.officerId?.firstName} | Site: ${item?.siteId?.siteName}`,
          start,
          end,
          allDay: false,
          resourceId: item._id,
        };
      })
    );

    setEvents(formattedEvents);
    console.log(formattedEvents);
  }, [scheduled]);

  const handleEventClick = (event) => {
    setSelectedEvent(event);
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
              onClick={() => setSelectedEvent(null)}
            />

            <div className="popupHeader">
              <h3>Shift Details</h3>
            </div>

            <div className="popupBody py-4">
              <h5 className="text-center mb-3 fw-bold">
                {selectedEvent.title}
              </h5>

              <table className="table table-bordered mb-0">
                <tbody>
                  <tr>
                    <td>
                      {" "}
                      <h6 className="mb-0">
                        Shift Start: {moment(selectedEvent.start).format("LLL")}
                      </h6>
                    </td>
                    <td className="text-end">
                      <h6 className="mb-0">
                        Shift End: {moment(selectedEvent.end).format("LLL")}
                      </h6>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="popupFooter d-flex justify-content-end">
              <button
                className="btn btn-danger"
                onClick={() => setSelectedEvent(null)}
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
