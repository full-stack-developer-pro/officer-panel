import React, { useState, useEffect } from "react";
import WorkSitePop from "./workSitePop";

const OfficerPop = ({ setOfficerPopUp }) => {
  const [workSitePop, setWorkSitePop] = useState(false);

  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Option</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={(e) => setOfficerPopUp(false)}
          >
            <i class="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <h3>Select Option</h3>
            <div className="pop-up-option">
              <button className="option-btn-popup heading-color">
                View Schedule
              </button>
              <button
                className="option-btn-popup heading-color"
                onClick={(e) => setWorkSitePop(true)}
              >
                Select Work Site
              </button>
            </div>
          </div>
        </div>
      </div>
      {workSitePop && <WorkSitePop setWorkSitePop={setWorkSitePop} />}
    </>
  );
};

export default OfficerPop;
