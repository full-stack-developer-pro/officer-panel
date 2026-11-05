import React, { useState, useRef, useEffect } from "react";
import { Modal } from "react-bootstrap";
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

  const getAttachmentType = (url) => {
    if (!url) return "other";
    const lower = url.toLowerCase();
    if (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(lower)) return "image";
    if (/\.pdf(\?.*)?$/i.test(lower)) return "pdf";
    if (/\.(doc|docx)(\?.*)?$/i.test(lower)) return "doc";
    return "image"; // default fallback for cloud urls without extension
  };

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const attachmentUrl = getImageUrl(data);
  const attachmentType = getAttachmentType(attachmentUrl);
  const fileName = attachmentUrl ? attachmentUrl.split("/").pop().split("?")[0] : "Attached File";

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

        {attachmentUrl && (
          <>
            <div className="Officer-details-bar">
              <p>Attachment</p>
            </div>
            <div>
              <div className="Shift-start-sec text-center">
                <div
                  className="p-3 border rounded bg-light d-flex align-items-center justify-content-between gap-3 mx-auto"
                  style={{ maxWidth: "500px" }}
                >
                  <div className="d-flex align-items-center gap-3 overflow-hidden">
                    {attachmentType === "image" && (
                      <img
                        src={attachmentUrl}
                        alt="Preview"
                        style={{
                          width: "50px",
                          height: "50px",
                          objectFit: "cover",
                          borderRadius: "6px",
                          border: "1px solid #ddd",
                        }}
                      />
                    )}
                    {attachmentType === "pdf" && (
                      <div
                        className="d-flex align-items-center justify-content-center bg-danger text-white rounded"
                        style={{ width: "50px", height: "50px", fontSize: "22px" }}
                      >
                        <i className="fas fa-file-pdf"></i>
                      </div>
                    )}
                    {attachmentType === "doc" && (
                      <div
                        className="d-flex align-items-center justify-content-center bg-primary text-white rounded"
                        style={{ width: "50px", height: "50px", fontSize: "22px" }}
                      >
                        <i className="fas fa-file-word"></i>
                      </div>
                    )}
                    {attachmentType === "other" && (
                      <div
                        className="d-flex align-items-center justify-content-center bg-secondary text-white rounded"
                        style={{ width: "50px", height: "50px", fontSize: "22px" }}
                      >
                        <i className="fas fa-file-alt"></i>
                      </div>
                    )}

                    <div className="text-start overflow-hidden">
                      <div
                        className="fw-bold text-dark text-truncate"
                        style={{ fontSize: "14px" }}
                      >
                        {fileName}
                      </div>
                      <span
                        className="badge bg-secondary text-uppercase"
                        style={{ fontSize: "10px" }}
                      >
                        {attachmentType}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm text-white d-flex align-items-center gap-1 text-nowrap"
                    onClick={() => setShowPreviewModal(true)}
                    style={{
                      backgroundColor: "#d9251c",
                      borderColor: "#d9251c",
                      borderRadius: "6px",
                      padding: "6px 14px",
                    }}
                  >
                    <i className="fas fa-eye"></i> Preview
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Preview Modal for Officers */}
      {showPreviewModal && (
        <Modal
          show={showPreviewModal}
          onHide={() => setShowPreviewModal(false)}
          size="lg"
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title style={{ fontSize: "16px", color: "#d9251c" }}>
              <i className="fas fa-search me-2"></i> Attachment Preview: {fileName}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ minHeight: "350px", backgroundColor: "#f8fafc" }}>
            {attachmentType === "image" && (
              <div className="text-center p-2">
                <img
                  src={attachmentUrl}
                  alt="Full Attachment Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "550px",
                    borderRadius: "8px",
                    objectFit: "contain",
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}

            {attachmentType === "pdf" && (
              <div>
                <iframe
                  src={attachmentUrl}
                  title="PDF Preview"
                  width="100%"
                  height="500px"
                  style={{ border: "1px solid #ddd", borderRadius: "8px" }}
                />
                <div className="text-center mt-2">
                  <a
                    href={attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm text-white"
                    style={{ backgroundColor: "#d9251c", borderColor: "#d9251c" }}
                  >
                    <i className="fas fa-external-link-alt me-1"></i> Open PDF in New Tab
                  </a>
                </div>
              </div>
            )}

            {attachmentType === "doc" && (
              <div className="text-center p-3">
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(attachmentUrl)}&embedded=true`}
                  title="Document Preview"
                  width="100%"
                  height="480px"
                  style={{ border: "1px solid #ddd", borderRadius: "8px" }}
                />
                <div className="mt-2">
                  <a
                    href={attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm text-white"
                    style={{ backgroundColor: "#d9251c", borderColor: "#d9251c" }}
                    download
                  >
                    <i className="fas fa-download me-1"></i> Download Document
                  </a>
                </div>
              </div>
            )}

            {attachmentType === "other" && (
              <div className="text-center p-4">
                <p className="text-muted">No direct preview available for this file type.</p>
                <a
                  href={attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm text-white"
                  style={{ backgroundColor: "#d9251c", borderColor: "#d9251c" }}
                >
                  <i className="fas fa-download me-1"></i> Download / View File
                </a>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setShowPreviewModal(false)}
            >
              Close
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </>
  );
};

export default PostOrders;
