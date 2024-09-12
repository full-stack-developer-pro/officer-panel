import React, { useState, useEffect } from "react";

const AddObservation = ({ setObservationPop }) => {
  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Add Observation</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={(e) => setObservationPop(false)}
          >
            <i class="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <div className="Observation-pop-sec">
              <div className="inner-Observation-pop-sec d-flex ">
                <div className="left-side-observation">
                  <div className="main-label-field text-end">
                    <label className="mb-2">
                      Type of Observation:
                      <span className="required-icon"> * </span>
                    </label>
                    <label className="mb-2">
                      Comments:
                      <span className="required-icon"> * </span>
                    </label>
                  </div>
                </div>
                <div className="right-side-observation">
                  <div>
                    <select className="main-select-field pointer mb-2">
                      <option>option1</option>
                      <option>option1</option>
                      <option>option1</option>
                    </select>
                  </div>
                  <div>
                    <textarea className="main-textarea-field mb-2 w-100" />
                  </div>
                  <div>
                    <button className="common-border btn-padding">Submit</button>
                    <button className="common-border btn-padding">Cancel</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddObservation;
