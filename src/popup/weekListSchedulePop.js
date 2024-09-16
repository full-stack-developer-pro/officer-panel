import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";

const events = [
  { date: "2024-09-15", time: "10:00 AM", event: "Meeting" },
  { date: "2024-09-17", time: "01:00 PM", event: "Conference" },
  { date: "2024-09-18", time: "03:00 PM", event: "Workshop" },
  // Add more events as needed
];

const WeekListSchedulePop = ({ view, setView }) => {
  const [weekStartDate, setWeekStartDate] = useState(moment().startOf('week'));
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    setWeekStartDate(moment().startOf('week'));
  }, []);

  useEffect(() => {
    // Update weekDays when weekStartDate changes
    const startOfWeek = weekStartDate;
    const days = Array.from({ length: 7 }, (_, index) =>
      moment(startOfWeek).add(index, "days").format("YYYY-MM-DD")
    );
    setWeekDays(days);
  }, [weekStartDate]);

  const [weekDays, setWeekDays] = useState([]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  const goToNextWeek = () => {
    setWeekStartDate(prevDate => moment(prevDate).add(1, 'week').startOf('week'));
  };

  const goToPreviousWeek = () => {
    setWeekStartDate(prevDate => moment(prevDate).subtract(1, 'week').startOf('week'));
  };

  const goToToday = () => {
    setWeekStartDate(moment().startOf('week'));
  };

  const getEventsForDate = (date) => {
    return events.filter((event) => event.date === date);
  };

  const weekEndDate = moment(weekStartDate).add(6, 'days').format("MMMM D, YYYY");

  return (
    <>
      <div className="main-date-bar-sec">
        <div className="inner-date-bar-sec">
          <div className="left-side-date-bar-sec">
            <button className="date-bar-btn" onClick={goToToday}>Today</button>
            <button className="date-bar-btn" onClick={goToPreviousWeek}>
              <i className="fas fa-caret-left"></i>
            </button>
            <button className="date-bar-btn" onClick={goToNextWeek}>
              <i className="fas fa-caret-right"></i>
            </button>
            <div className="date-display" onClick={toggleCalendar}>
              <i className="far fa-calendar-alt"></i>
              <span className="show-time-sec">
                {`${moment(weekStartDate).format("MMMM D, YYYY")} - ${weekEndDate}`}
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
            <button className="date-bar-btn">Month List</button>
          </div>
        </div>
      </div>

      <div className="calendar-header date-column-sec date-border-bottom">
        <div className="calendar-column">Date</div>
        <div className="calendar-column">Time</div>
        <div className="calendar-column">Event</div>
      </div>
      <div className="calendar">
        {weekDays.map((date) => (
          <div key={date} className="calendar-row">
            <div className="calendar-column date-column-sec">
              {moment(date).format("dddd, MMMM Do")}
            </div>
            <div className="calendar-column date-column-sec">
              {getEventsForDate(date).length > 0 ? (
                getEventsForDate(date).map((event, index) => (
                  <div key={index}>{event.time}</div>
                ))
              ) : (
                <div>No events</div>
              )}
            </div>
            <div className="calendar-column date-column-sec">
              {getEventsForDate(date).length > 0 ? (
                getEventsForDate(date).map((event, index) => (
                  <div key={index}>{event.event}</div>
                ))
              ) : (
                <div>No events</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default WeekListSchedulePop;
