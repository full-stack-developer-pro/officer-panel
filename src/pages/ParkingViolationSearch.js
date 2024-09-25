import React, { useState, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const ParkingViolationSearch = () => {
  const [maintenanceTypeData, setMaintenanceTypeData] = useState([]);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [maintenanceType, setMaintenanceType] = useState("");
  const [filterData, setFilterData] = useState([]);
  const [selectItem, setSelectItem] = useState("");
  const [lpValue, setLpValue] = useState("");
  const [searchPerformed, setSearchPerformed] = useState(false); // Add this state

  const handleSelectEmailClient = (event) => {
    setSelectItem(event.target.value);
  };

  useEffect(() => {
    document.title = "Parking Violation Search";
  },[] );

  useEffect(() => {
    getMaintenanceTypes();
  }, []);

  const getMaintenanceTypes = () => {
    DataService.getParkingViolationType()
      .then((data) => {
        setMaintenanceTypeData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const addMaintenanceRequest = (e) => {
    e.preventDefault();
    setBtnloading(true);
    if (!maintenanceType) {
      toast.error("Violation Type is required.");
      setBtnloading(false);
      return;
    }
    const data = {
      parkingViolationTypeId: maintenanceType,
      licensePlateNumber: lpValue,
      clientSiteId: storedClientData?.testI,
      licensePlateComparison: selectItem,
      // userId: userId,
    };
    DataService.serachFilter(data)
      .then((response) => {
        setFilterData(response?.data);
        setBtnloading(false);
        setSearchPerformed(true); // Set searchPerformed to true after successful search
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  const handleClearAll = () => {
    setMaintenanceType("");
    setLpValue("");
    setSelectItem("");
    setFilterData([]); // Clear the search data when the form is cleared
    setSearchPerformed(false); // Reset the searchPerformed state
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Parking Violation Search</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
            <table className="officer-detail-table">
              <tbody>
                <tr>
                  <td className="td-text">Officer :</td>
                  <td className="td-text2">
                    {storedUserData?.firstName} {storedUserData?.lastName}
                  </td>
                </tr>
                <tr>
                  <td className="td-text">Client :</td>
                  <td className="td-text2">{storedClientData?.tCN} </td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">{storedClientData?.tstN} </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Maintenance Request</p>
        </div>

        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                Violation Type: <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2"
                value={maintenanceType}
                onChange={(e) => setMaintenanceType(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select Parking Violation
                </option>
                {maintenanceTypeData && maintenanceTypeData.length > 0 ? (
                  maintenanceTypeData.map((item) => (
                    <option key={item?._id} value={item?._id}>
                      {item?.typeName}
                    </option>
                  ))
                ) : (
                  <option disabled>No options available</option>
                )}
              </select>
            </div>
          </div>
        </div>

        <div className="observation-sec-officer">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>
                LP#: : <span className="required-icon"> * </span>
              </label>
            </div>
            <div className="right-side-shift-sec">
              <select
                className="main-select-field pointer mb-2 slect-width-lp"
                value={selectItem}
                onChange={handleSelectEmailClient}
              >
                <option value="">Select</option>
                <option value="is_equal_to">is equal to</option>
                <option value="starts_with">starts with</option>
                <option value="contain">contains</option>
              </select>
              <input
                type="text"
                className="main-input-field slect-width-input-lp"
                value={lpValue}
                onChange={(e) => setLpValue(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="inner-shift-start-sec">
          <div className="left-side-shift-sec main-label-field"></div>
          <div className="right-side-shift-sec">
            <div className="bottom-form-btn">
              <button
                className="form-btn-submit pointer"
                onClick={addMaintenanceRequest}
                disabled={btnloading}
              >
                {btnloading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  " submit"
                )}
              </button>
              <button
                className="form-btn-submit pointer"
                onClick={handleClearAll}
              >
                Clear Form
              </button>
            </div>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Parking Violations</p>
        </div>
      </div>
      <div className="truck-out-main-sec">
        {searchPerformed ? ( // Show results only after search is performed
          filterData && filterData.length > 0 ? (
            filterData.map((item, index) => (
              <div className="truck-out-inner-sec" key={index}>
                <p>
                  <b>Date:</b> {new Date(item.createdAt).toLocaleString()}
                </p>
                <p>
                  <b>LP:</b> {item?.licensePlateNumber || "N/A"}
                </p>
                <p>
                  <b>VIN:</b> {item?.vin || "N/A"}
                </p>
              </div>
            ))
          ) : (
            <p>No data Found.</p>
          )
        ) : (
          ""
        )}
      </div>
    </>
  );
};

export default ParkingViolationSearch;
