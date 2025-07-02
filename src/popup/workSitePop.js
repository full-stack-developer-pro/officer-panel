import React, { useEffect, useState } from "react";
import DataService from "../services/data.service";
import { Link, useNavigate } from "react-router-dom";

const WorkSitePop = ({ setWorkSitePop }) => {
  const [siteData, setSiteData] = useState([]);
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    getAllSites();
  }, []);

  // const getAllSites = () => {
  //   DataService.getOfficersById(userId).then((data) => {
  //     setSiteData(data?.data?.data);
  //   });
  // };
  const getAllSites = () => {
    DataService.getOfficersById(userId)
      .then((response) => {
        if (response?.data?.success) {
          setSiteData(response.data.data.assignSiteIds);
        } else {
          console.error(response.data.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching officer data:", error);
      });
  };
  const handleItemClick = (item) => {
    const selectedItem = {
      testI: item._id,
      tstN: item.siteName,
      tCN: item.clientId?.companyName,
    };
    localStorage.setItem("wTestI", JSON.stringify(selectedItem));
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
            <i className="fas fa-times"></i>
          </div>
          <div className="pop-up-content">
            <h3>Select Option</h3>
            <div className="pop-up-option">
              {/* {siteData && siteData.length > 0
                ? siteData.map((item, index) => (
                    <div
                      key={index}
                      className="workSite-list-pop"
                      onClick={() => handleItemClick(item)}
                    >
                      <Link to={`/site-details`}>
                        <p>
                          Client : {item?.clientId?.companyName}
                          <br />
                          Site: {item?.siteName}
                        </p>
                      </Link>
                    </div>
                  ))
                : "No data available"} */}
              {siteData && siteData.length > 0
                ? siteData.map((item) => (
                    <div
                      key={item._id}
                      className="workSite-list-pop"
                      onClick={handleItemClick(item)}
                    >
                      <Link to={`/dashboard/site-details/${item._id}`}>
                        <p>
                          Client: {item.clientId?.companyName || "N/A"}
                          <br />
                          Site: {item.siteName}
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
