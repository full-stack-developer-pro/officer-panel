import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";

const WeekListSchedulePop = ({ view, setView }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };
  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  return (
    <>
      <div className="main-date-bar-sec">
        <div className="inner-date-bar-sec">
          <div className="left-side-date-bar-sec">
            {/* <button className="date-bar-btn" onClick={goToToday}> */}
            <button className="date-bar-btn">Today</button>
            <button className="date-bar-btn">
              {/* <button className="date-bar-btn" onClick={goToPreviousDate}> */}
              <i className="fas fa-caret-left"></i>
            </button>
            <button className="date-bar-btn">
              {/* <button className="date-bar-btn" onClick={goToNextDate}> */}
              <i className="fas fa-caret-right"></i>
            </button>
            <div className="date-display">
              <div className="date-display" onClick={toggleCalendar}>
                <i className="far fa-calendar-alt"></i>
                <span className="show-time-sec">
                  {moment(selectedDate).format("dddd, MMMM D, YYYY")}
                </span>
              </div>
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
    
    </>
  );
};

export default WeekListSchedulePop;
