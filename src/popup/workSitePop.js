import React, { useEffect, useState } from "react";
import DataService from "../services/data.service";
import { Link } from "react-router-dom";


const WorkSitePop = ({ setWorkSitePop }) => {
  const [siteData, setSiteData] = useState([]);

  useEffect(() => {
    getAllSites();
  }, []);

  const getAllSites = () => {
    DataService.getSites().then((data) => {
      setSiteData(data?.data?.data);
    });
  };

  return (
    <>
      <div className="main-popup-sec workSite-main-pop">
        <div className="inner-main-popup-sec worksite-inner-sec-pop">
          <div className="top-bar-pop-up">
            <h6 className="heading-color">Option</h6>
          </div>
          <div
            className="cross-icon-sec-pop"
            onClick={(e) => setWorkSitePop(false)}
          >
            <i class="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <h3>Select Option</h3>
            <div className="pop-up-option">
              {siteData && siteData.length > 0
                ? siteData.map((item, index) => (
                    <div key={index} className="workSite-list-pop">
                      <Link to={`/site-details`}>
                        <p>
                          Client : {item?.clientId?.companyName}
                          <br />
                          Site: {item?.siteName}
                        </p>
                      </Link>
                    </div>
                  ))
                : "No data available"}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkSitePop;
