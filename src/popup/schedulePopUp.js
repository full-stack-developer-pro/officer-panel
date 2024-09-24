import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";
import WeekListSchedulePop from "./weekListSchedulePop";
import DataService from "../services/data.service";

const SchedulePopUp = ({ setSchedulePop }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [view, setView] = useState("day");
  const [data, setData] = useState([]);

  const userId = JSON.parse(localStorage.getItem("userId"));

  const [shifts, setShifts] = useState([]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  const goToPreviousDate = () => {
    setSelectedDate((prevDate) => moment(prevDate).subtract(1, "day").toDate());
  };

  const goToNextDate = () => {
    setSelectedDate((prevDate) => moment(prevDate).add(1, "day").toDate());
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  useEffect(() => {
    const fetchShifts = async () => {
      const data = [
        { date: "2024-09-16", shiftStart: "11:00 AM", shiftEnd: "02:00 PM" },
        { date: "2024-09-17", shiftStart: "09:00 AM", shiftEnd: "12:00 PM" },
      ];
      setShifts(data);
    };
    fetchShifts();
  }, []);

  useEffect(() => {
    getScheduleById();
  }, []);

  const getScheduleById = () => {
    DataService.getScheduleById(userId)
      .then((data) => {
        setData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const timeSlots = [
    "12:00 AM",
    "01:00 AM",
    "02:00 AM",
    "03:00 AM",
    "04:00 AM",
    "05:00 AM",
    "06:00 AM",
    "07:00 AM",
    "08:00 AM",
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
    "07:00 PM",
    "08:00 PM",
    "09:00 PM",
    "10:00 PM",
    "11:00 PM",
  ];

  const isWithinShift = (time, shift) => {
    const to24Hour = (timeStr) => {
      const [timePart, period] = timeStr.split(" ");
      let [hours, minutes] = timePart.split(":").map(Number);

      if (period === "PM" && hours !== 12) {
        hours += 12;
      } else if (period === "AM" && hours === 12) {
        hours = 0;
      }

      return hours + minutes / 60;
    };

    const startHour = to24Hour(shift.shiftStart);
    const endHour = to24Hour(shift.shiftEnd);
    const currentHour = to24Hour(time);

    if (endHour < startHour) {
      return currentHour >= startHour || currentHour < endHour;
    }

    return currentHour >= startHour && currentHour <= endHour;
  };

  const filteredShifts = shifts.filter(
    (shift) => shift.date === moment(selectedDate).format("YYYY-MM-DD")
  );

  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec schedule-popUp-inner-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Option</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={() => setSchedulePop(false)}
          >
            <i className="fas fa-times"></i>
          </div>

          <div className="middle-sec-schedulePop-up">
            {view === "day" && (
              <>
                <div className="main-date-bar-sec">
                  <div className="inner-date-bar-sec">
                    <div className="left-side-date-bar-sec">
                      <button className="date-bar-btn" onClick={goToToday}>
                        Today
                      </button>
                      <button
                        className="date-bar-btn"
                        onClick={goToPreviousDate}
                      >
                        <i className="fas fa-caret-left"></i>
                      </button>
                      <button className="date-bar-btn" onClick={goToNextDate}>
                        <i className="fas fa-caret-right"></i>
                      </button>
                      <div className="date-display" onClick={toggleCalendar}>
                        <i className="far fa-calendar-alt"></i>
                        <span className="show-time-sec">
                          {moment(selectedDate).format("dddd, MMMM D, YYYY")}
                        </span>
                      </div>

                      <DatePicker
                        selected={selectedDate}
                        onChange={handleDateChange}
                        dateFormat="MMMM d, yyyy"
                        open={isCalendarOpen}
                        onClickOutside={() => setIsCalendarOpen(false)}
                        className="hidden-datepicker"
                        wrapperClassName="date-picker-wrapper"
                      />
                    </div>

                    <div className="right-side-date-bar-sec">
                      <button
                        className={`date-bar-btn ${
                          view === "day" ? "active" : ""
                        }`}
                        onClick={() => setView("day")}
                      >
                        Day
                      </button>
                      <button
                        className={`date-bar-btn ${
                          view === "week" ? "active" : ""
                        }`}
                        onClick={() => setView("week")}
                      >
                        Week List
                      </button>
                      <button className="date-bar-btn">Month List</button>
                    </div>
                  </div>
                </div>

                <div className="day-pop-top-bar">
                  <span className="show-time-sec">
                    {moment(selectedDate).format("dddd, MMMM D")}
                  </span>
                </div>
                <div className="day-pop-middle-sec">
                  <div className="time-column">
                    {timeSlots.map((time, index) => (
                      <div key={index} className="time-slot">
                        {time}
                      </div>
                    ))}
                  </div>
                  <div className="date-column">
                    {filteredShifts.length > 0 ? (
                      filteredShifts.map((shift, index) => (
                        <div key={index} className="date-row">
                          <div className="shift-blocks">
                            {timeSlots.map((time, i) => (
                              <div
                                key={i}
                                className={`shift-block ${
                                  isWithinShift(time, shift) ? "highlight" : ""
                                }`}
                              >
                                &nbsp;
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div>No shifts available for this day.</div>
                    )}
                  </div>
                </div>
              </>
            )}
            {view === "week" && (
              <WeekListSchedulePop view={view} setView={setView} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SchedulePopUp;
