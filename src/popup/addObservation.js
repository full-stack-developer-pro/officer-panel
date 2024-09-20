import React, { useState, useEffect } from "react";
import DataService from "../services/data.service";

const AddObservation = ({ setObservationPop }) => {
  const [obserVationData, setObserVationData] = useState([]);
  const [selectedObservationType, setSelectedObservationType] = useState("");
  const [comments, setComments] = useState("");

  useEffect(() => {
    getObservations();
  }, []);

  const getObservations = () => {
    DataService.getObservationType()
      .then((data) => {
        setObserVationData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedObservationType || !comments) {
      alert("Please fill all the required fields");
      return;
    }
    
    const data = {
      observationTypeId: selectedObservationType,
      comments: comments,
    };
  
    DataService.addObserVationForm(data)
      .then((response) => {
        console.log("Observation submitted successfully:", response.data);
        setObservationPop(false);
  
        // Reload the page after successful submission
        window.location.reload();
      })
      .catch((error) => {
        console.error("Error submitting observation:", error);
      });
  };
  

  return (
    <>
      <div className="main-popup-sec">
        <div className="inner-main-popup-sec">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Add Observation</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={() => setObservationPop(false)}
          >
            <i className="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <form onSubmit={handleSubmit}>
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
                      <select
                        className="main-select-field pointer mb-2"
                        value={selectedObservationType}
                        onChange={(e) =>
                          setSelectedObservationType(e.target.value)
                        }
                        required
                      >
                        <option value="" disabled>
                          Select observation type
                        </option>
                        {obserVationData && obserVationData.length > 0 ? (
                          obserVationData.map((observation) => (
                            <option
                              key={observation._id}
                              value={observation._id}
                            >
                              {observation.typeName}
                            </option>
                          ))
                        ) : (
                          <option disabled>No options available</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <textarea
                        className="main-textarea-field mb-2 w-100"
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <button
                        type="submit"
                        className="common-border btn-padding"
                      >
                        Submit
                      </button>
                      <button
                        type="button"
                        className="common-border btn-padding"
                        onClick={() => setObservationPop(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddObservation;
