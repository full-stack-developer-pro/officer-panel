import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";

const WeekListSchedulePop = ({ view, setView, shiftAllData }) => {
  const [weekStartDate, setWeekStartDate] = useState(moment().startOf("week"));
  const [weekDays, setWeekDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    const startOfWeek = weekStartDate;
    const days = Array.from({ length: 7 }, (_, index) =>
      moment(startOfWeek).add(index, "days").format("YYYY-MM-DD")
    );
    setWeekDays(days);
  }, [weekStartDate]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
    setWeekStartDate(moment(date).startOf("week"));
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  const goToNextWeek = () => {
    setWeekStartDate((prevDate) =>
      moment(prevDate).add(1, "week").startOf("week")
    );
  };

  const goToPreviousWeek = () => {
    setWeekStartDate((prevDate) =>
      moment(prevDate).subtract(1, "week").startOf("week")
    );
  };

  const goToToday = () => {
    setWeekStartDate(moment().startOf("week"));
  };

  const getEventsForDate = (date) => {
    const formattedDate = moment(date).format("DD/MM/YYYY");
    return (
      shiftAllData[0]?.dates?.filter((shift) => shift.date === formattedDate) ||
      []
    );
  };

  const weekEndDate = moment(weekStartDate)
    .add(6, "days")
    .format("MMMM D, YYYY");

  return (
    <div>
      <div className="main-date-bar-sec">
        <div className="inner-date-bar-sec">
          <div className="left-side-date-bar-sec">
            <button className="date-bar-btn" onClick={goToToday}>
              Today
            </button>
            <button className="date-bar-btn" onClick={goToPreviousWeek}>
              <i className="fas fa-caret-left"></i>
            </button>
            <button className="date-bar-btn" onClick={goToNextWeek}>
              <i className="fas fa-caret-right"></i>
            </button>
            <div className="date-display" onClick={toggleCalendar}>
              <i className="far fa-calendar-alt"></i>
              <span className="show-time-sec">
                {`${moment(weekStartDate).format(
                  "MMMM D, YYYY"
                )} - ${weekEndDate}`}
              </span>
            </div>
            {isCalendarOpen && (
              <DatePicker
                selected={selectedDate}
                onChange={handleDateChange}
                open={isCalendarOpen}
                        onClickOutside={() => setIsCalendarOpen(false)}
                        className="hidden-datepicker"
                        wrapperClassName="date-picker-wrapper"
              />
            )}
          </div>
          <div className="right-side-date-bar-sec">
            <button
              className={`date-bar-btn ${view === "day" ? "active" : ""}`}
              onClick={() => setView("day")}
            >
              Day
            </button>
            <button
              className={`date-bar-btn ${view === "week" ? "active" : ""}`}
              onClick={() => setView("week")}
            >
              Week List
            </button>
            <button
              className={`date-bar-btn ${view === "monthly" ? "active" : ""}`}
              onClick={() => setView("monthly")}
            >
              Month List
            </button>
          </div>
        </div>
      </div>
      <div className="calendar-header date-column-sec date-border-bottom">
        <div className="calendar-column">Date</div>
        <div className="calendar-column">Time</div>
        <div className="calendar-column">Event</div>
      </div>
      <div className="calendar">
        {weekDays.map((date) => {
          const eventsForDate = getEventsForDate(date);
          console.log(eventsForDate);
          return (
            <div key={date} className="calendar-row">
              <div className="calendar-column date-column-sec">
                {moment(date).format("dddd, MMMM Do")}
              </div>
              <div className="calendar-column date-column-sec">
                {eventsForDate.length > 0 ? (
                  eventsForDate.map((event, index) => (
                    <div key={index}>
                      {event.startTime} - {event.endTime}
                    </div>
                  ))
                ) : (
                  <div>No shifts scheduled for this day.</div>
                )}
              </div>
              <div className="calendar-column date-column-sec">
                {eventsForDate.length > 0 ? (
                  eventsForDate.map((event, index) => (
                    <div key={index}>{event?.siteName}</div>
                  ))
                ) : (
                  <div>No events</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeekListSchedulePop;
