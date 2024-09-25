import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";

const MonthListSchedulePop = ({ view, setView, shiftAllData }) => {
  const [currentMonth, setCurrentMonth] = useState(moment());
  const [monthDays, setMonthDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    const daysInMonth = currentMonth.daysInMonth();
    const startOfMonth = currentMonth.startOf("month");
    const days = Array.from({ length: daysInMonth }, (_, index) =>
      moment(startOfMonth).add(index, "days").format("YYYY-MM-DD")
    );
    setMonthDays(days);
  }, [currentMonth]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
    setCurrentMonth(moment(date));
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  const goToNextMonth = () => {
    setCurrentMonth((prevDate) => moment(prevDate).add(1, "month"));
  };

  const goToPreviousMonth = () => {
    setCurrentMonth((prevDate) => moment(prevDate).subtract(1, "month"));
  };

  const goToToday = () => {
    setCurrentMonth(moment());
  };

  const getEventsForDate = (date) => {
    const formattedDate = moment(date).format("DD/MM/YYYY");
    return (
      shiftAllData[0]?.dates?.filter((shift) => shift.date === formattedDate) ||
      []
    );
  };

  return (
    <div>
      <div className="main-date-bar-sec">
        <div className="inner-date-bar-sec">
          <div className="left-side-date-bar-sec">
            <button className="date-bar-btn" onClick={goToToday}>
              Today
            </button>
            <button className="date-bar-btn" onClick={goToPreviousMonth}>
              <i className="fas fa-caret-left"></i>
            </button>
            <button className="date-bar-btn" onClick={goToNextMonth}>
              <i className="fas fa-caret-right"></i>
            </button>
            <div className="date-display" onClick={toggleCalendar}>
              <i className="far fa-calendar-alt"></i>
              <span className="show-time-sec">
                {moment(currentMonth)
                  .startOf("month")
                  .format("dddd, MMMM DD, YYYY")}{" "}
                -{" "}
                {moment(currentMonth)
                  .endOf("month")
                  .format("dddd, MMMM DD, YYYY")}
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
        <div className="calendar-column col-mon-first">Date</div>
        <div className="calendar-column col-mon-first">Time</div>
        <div className="calendar-column col-mon-first">Event</div>
      </div>
      <div className="calendar">
        {monthDays.map((date) => {
          const eventsForDate = getEventsForDate(date);
          return (
            <div key={date} className="calendar-row">
              <div className="calendar-column date-column-sec  col-mon-first">
                {moment(date).format("dddd, MMMM Do")}
              </div>
              <div className="calendar-column date-column-sec col-mon-first">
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
              <div className="calendar-column date-column-sec col-mon-first">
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

export default MonthListSchedulePop;
