import React from "react";

const SchedulePopUp = () => {



  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Option</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            // onClick={(e) => setOfficerPopUp(false)}
          >
            <i class="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <h3>Select Option</h3>
          </div>
        </div>
      </div>
    </>
  );
};

export default SchedulePopUp;
