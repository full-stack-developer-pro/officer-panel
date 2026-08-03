import React, { useState, useRef, useEffect } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";

const PostOrders = () => {
  // ############################ get local store data ###################################
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const [fileData, setFileData] = useState([]);
  // ###############################################################

  const [data, setData] = useState([]);

  useEffect(() => {
    document.title = "Post Orders";
    getSitesById();
  }, []);

  const getSitesById = () => {
    DataService.getSitesById(storedClientData?.testI)
      .then((data) => {
        setData(data?.data?.data);
        // setAddressOne(data?.data?.data?.address1);
        // setAddressTwo(data?.data?.data?.address2);
        // setCity(data?.data?.data?.city);
        // setProvinceRegion(data?.data?.data?.state);
        // setPostalCode(data?.data?.data?.postalCode);
        // setNumber(data?.data?.data?.phoneNo);
        // setClientContact(data?.data?.data?.clientContact);
        // setClientPhone(data?.data?.data?.clientPhone);
        // setMaintenance(data?.data?.data?.maintenance);
        // setMaintenanceNumber(data?.data?.data?.maintenancePhone);
        // setPolice(data?.data?.data?.policeContact);
        // setPoliceNumber(data?.data?.data?.policePhone);
        // setTowing(data?.data?.data?.towingContact);
        // setTowingNumber(data?.data?.data?.towingPhone);
        // setComment(data?.data?.data?.postOrderComments);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };

  const getImageUrl = (dataObj) => {
    if (!dataObj) return "";
    const rawImg = dataObj?.image || dataObj?.postOrderImage || dataObj?.attachments || dataObj?.file;
    if (!rawImg) return "";
    if (typeof rawImg === "string") return rawImg;
    if (Array.isArray(rawImg) && rawImg.length > 0) {
      const first = rawImg[0];
      return typeof first === "string" ? first : (first?.url || first?.path || "");
    }
    if (typeof rawImg === "object") {
      return rawImg?.url || rawImg?.path || "";
    }
    return "";
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Post Orders</h2>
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
          <p>Address</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.address1 ? <p className="m-0">{data?.address1}</p> : ""}
            {data?.address2 ? <p className="m-0">{data?.address2}</p> : "--"}
            <p className="m-0">
              {data?.city && data?.postalCode && data?.state ? (
                <>
                  {data.city} {data.postalCode} {data.state}
                </>
              ) : (
                "--"
              )}
            </p>
            {data?.phoneNo && (
              <p className="m-0 mt-1">
                <b>Phone: </b>
                {data.phoneNo}
              </p>
            )}
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Client Contact</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.clientContact ? (
              <p className="m-0">{data?.clientContact}</p>
            ) : (
              "--"
            )}

            <b>
              <p className="mb-0">Phone </p>
            </b>
            {data?.clientPhone ? (
              <p className="m-0">{data?.clientPhone}</p>
            ) : (
              "--"
            )}
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Maintenance</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.maintenance ? (
              <p className="m-0">{data?.maintenance}</p>
            ) : (
              "--"
            )}
            <b>
              <p className="mb-0">Phone </p>
            </b>
            {data?.maintenancePhone ? (
              <p className="m-0">{data?.maintenancePhone}</p>
            ) : (
              "--"
            )}
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Police</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.policeContact ? (
              <p className="m-0">{data?.policeContact}</p>
            ) : (
              "--"
            )}

            <b>
              <p className="mb-0">Phone </p>
            </b>
            {data?.policePhone ? (
              <p className="m-0">{data?.policePhone}</p>
            ) : (
              "--"
            )}
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Towing Company</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.towingContact ? (
              <p className="m-0">{data?.towingContact}</p>
            ) : (
              "--"
            )}

            <b>
              <p className="mb-0">Phone </p>
            </b>
            {data?.towingPhone ? (
              <p className="m-0">{data?.towingPhone}</p>
            ) : (
              "--"
            )}
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Comments</p>
        </div>
        <div>
          <div className="Shift-start-sec">
            {data?.postOrderComments ? (
              <p className="m-0">{data?.postOrderComments}</p>
            ) : (
              "--"
            )}
          </div>
        </div>

        {getImageUrl(data) && (
          <>
            <div className="Officer-details-bar">
              <p>Attachment Image</p>
            </div>
            <div>
              <div className="Shift-start-sec text-center">
                <img
                  src={getImageUrl(data)}
                  alt="Post Order Attachment"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "350px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    padding: "4px",
                  }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default PostOrders;
