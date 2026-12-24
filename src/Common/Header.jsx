import { useEffect, useState } from "react";
import DataService from "../services/data.service";
import { CgMenuRound } from "react-icons/cg";
import { IoChevronDownOutline } from "react-icons/io5";
import LogoutPopUp from "../popup/LogoutPopUp";
// import Checkbox from "@mui/material/Checkbox";
// import SignatureCanvas from "react-signature-canvas";
// import Dataservice from "../services/data.service";
// import ReplayIcon from "@mui/icons-material/Replay";
// import fontkit from "@pdf-lib/fontkit";
// import { toast } from "react-toastify";
// import seal from "../images/seal.png";
// import I9Form from "./I9Form";
// import W4Form from "./W4Form";
// import EmployeeRecord from "./EmployeeRecord";
import Button from "@mui/material/Button";
import moment from "moment";
import { PDFDocument, StandardFonts } from "pdf-lib";
import userImg from "../images/avatar.png";
import "../customCss/customPdf.css";
import { useUser } from "../contexts/UserContext";
import {
  Menu,
  MenuItem,
  Box,
  Typography,
  Avatar,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, unreadChatCount } = useUser();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [orgName, setOrgName] = useState("");
  const openMenu = Boolean(anchorEl);

  useEffect(() => {
    const org = user?.organizationId;
    if (!org) {
      setOrgName("");
      return;
    }
    if (typeof org === "object" && org?.firstName) {
      setOrgName(org.firstName);
      return;
    }
    const orgId = typeof org === "object" ? org?._id : org;
    if (!orgId) return;

    let active = true;
    DataService.getOfficersById(orgId)
      .then((res) => {
        if (!active) return;
        const name = res?.data?.data?.firstName || res?.data?.data?.companyName || "";
        setOrgName(name);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.organizationId]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("wTestI");
    localStorage.removeItem("lastScan");
    toast.success("Logged out successfully!");
    navigate("/");
  };
  // const [isOfficerSignedDoc, setIsOfficerSignedDoc] = useState(
  //   user?.isHandbookSigned
  // );

  // const [activeTab, setActiveTab] = useState("handbook");

  // const parentAutoGraphRef = useRef(null);
  // const [parentAutographData, setParentAutographData] = useState(null);
  // const [docCheckBox, setDocCheckBox] = useState(false);
  // const [policyCheckbox, setPolicyCheckbox] = useState(false);
  // const [documentFile, setDocumentFile] = useState(null);
  // const [loading, setLoading] = useState(false);
  // const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  // const [prefilledPdfBytes, setPrefilledPdfBytes] = useState(null);

  // useEffect(() => {
  //   const loadAndPrefillPdf = async () => {
  //     try {
  //       const pdfResponse = await fetch("/sign-document.pdf");
  //       if (!pdfResponse.ok) {
  //         throw new Error("Failed to fetch PDF");
  //       }
  //       const pdfBytes = await pdfResponse.arrayBuffer();

  //       const prefilledBytes = await prefillUserDetails(pdfBytes);
  //       setPrefilledPdfBytes(prefilledBytes);

  //       const blob = new Blob([prefilledBytes], { type: "application/pdf" });
  //       setPdfPreviewUrl(URL.createObjectURL(blob));
  //     } catch (error) {
  //       console.error("Error loading PDF:", error);
  //       toast.error("Failed to load document template");
  //     }
  //   };

  //   loadAndPrefillPdf();
  // }, []);

  // const prefillUserDetails = async (pdfBytes) => {
  //   const pdfDoc = await PDFDocument.load(pdfBytes);
  //   pdfDoc.registerFontkit(fontkit);

  //   const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  //   const pages = pdfDoc.getPages();

  //   pages[18].drawText(fullName || "", {
  //     x: 190,
  //     y: 420,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   pages[19].drawText(fullName || "", {
  //     x: 160,
  //     y: 95,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   pages[20].drawText(fullName || "", {
  //     x: 120,
  //     y: 625,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   pages[20].drawText(fullName || "", {
  //     x: 100,
  //     y: 270,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   pdfDoc.setTitle("Security Base Group, Inc.");
  //   pdfDoc.setAuthor("Security Base Group, Inc.");
  //   pdfDoc.setSubject("SBG Handbook");

  //   return await pdfDoc.save();
  // };

  // const handleParentAutographEnd = async () => {
  //   if (!parentAutoGraphRef.current) return;

  //   if (parentAutoGraphRef.current.isEmpty()) {
  //     toast.error("Signature is required!");
  //     return;
  //   }

  //   const dataURL = parentAutoGraphRef.current.toDataURL("image/png");
  //   const blob = await fetch(dataURL).then((res) => res.blob());
  //   const file = new File([blob], "signature.png", { type: "image/png" });

  //   setParentAutographData(dataURL);
  //   setDocumentFile(file);
  // };

  // const addSignatureToDocument = async (pdfBytes, signatureBytes) => {
  //   const pdfDoc = await PDFDocument.load(pdfBytes);
  //   const signatureImage = await pdfDoc.embedPng(signatureBytes);

  //   const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  //   const pages = pdfDoc.getPages();

  //   // Signature placements for handbook
  //   pages[18].drawImage(signatureImage, {
  //     x: 190,
  //     y: 380,
  //     width: 50,
  //     height: 20,
  //   });

  //   pages[20].drawImage(signatureImage, {
  //     x: 90,
  //     y: 230,
  //     width: 50,
  //     height: 20,
  //   });

  //   // Dates
  //   const today = moment(new Date()).format("DD-MM-YYYY");

  //   pages[19].drawText(today, {
  //     x: 70,
  //     y: 660,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   pages[20].drawText(today, {
  //     x: 120,
  //     y: 178,
  //     size: 12,
  //     font: timesRomanFont,
  //   });

  //   return await pdfDoc.save();
  // };

  // const handleDocSubmit = async (e) => {
  //   e.preventDefault();
  //   if (activeTab !== "handbook") {
  //     toast.info(
  //       `Submit logic for "${activeTab}" will go here. For now it's just a placeholder.`
  //     );
  //     return;
  //   }

  //   if (!docCheckBox) return toast.error("Please accept terms and conditions!");
  //   if (!policyCheckbox) return toast.error("Please accept policies!");
  //   if (!documentFile) return toast.error("Signature is required!");

  //   setLoading(true);
  //   try {
  //     const signatureBytes = await documentFile.arrayBuffer();

  //     const formData = new FormData();
  //     formData.append("isHandbookSigned", true);
  //     formData.append("officerSignDate", moment().format("DD-MM-YYYY"));
  //     formData.append("officerSign", parentAutoGraphRef.current.toDataURL());

  //     const res = await Dataservice.updateOfficerById(userId, formData);
  //     if (res.status !== 200) {
  //       throw new Error(res?.data?.message || "Failed to update signature");
  //     }

  //     const updatedUser = res.data.data;
  //     localStorage.setItem("user", JSON.stringify(updatedUser));
  //     setIsOfficerSignedDoc(true);

  //     toast.success(res.data.message || "Document signed successfully!");

  //     const modifiedPdf = await addSignatureToDocument(
  //       prefilledPdfBytes,
  //       signatureBytes
  //     );
  //     const blobUrl = URL.createObjectURL(
  //       new Blob([modifiedPdf], { type: "application/pdf" })
  //     );
  //     window.open(blobUrl, "_blank");
  //     setLoading(false);
  //   } catch (err) {
  //     console.error("Error:", err);
  //     setLoading(false);
  //     toast.error(`Failed to sign document: ${err.message || err}`);
  //   }
  // };

  // const handleResetSignature = () => {
  //   if (parentAutoGraphRef.current) {
  //     parentAutoGraphRef.current.clear();
  //     setDocumentFile(null);
  //     setParentAutographData(null);
  //   }
  // };

  //
  // const handleGeneratePdfFromStorage = async () => {
  //   try {
  //     const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  //     const signatureDataURL = storedUser.officerSign;
  //     if (!signatureDataURL) {
  //       return toast.error("No stored signature found — please sign first.");
  //     }
  //     const signatureBytes = dataURLToUint8Array(signatureDataURL);
  //     let unsignedPdfBytes = prefilledPdfBytes;
  //     if (!unsignedPdfBytes) {
  //       const pdfResp = await fetch("/sign-document.pdf");
  //       if (!pdfResp.ok) throw new Error("Failed to fetch blank PDF");
  //       unsignedPdfBytes = await pdfResp.arrayBuffer();
  //     }
  //     const signedPdfBytes = await addSignatureToDocument(
  //       unsignedPdfBytes,
  //       signatureBytes
  //     );
  //     const url = URL.createObjectURL(
  //       new Blob([signedPdfBytes], { type: "application/pdf" })
  //     );
  //     window.open(url, "_blank");
  //   } catch (err) {
  //     console.error(err);
  //     toast.error(`Could not generate PDF: ${err.message || err}`);
  //   }
  // };

  // const dataURLToUint8Array = (dataURL) => {
  //   const base64 = dataURL.split(",")[1];
  //   const binary = atob(base64);
  //   const len = binary.length;
  //   const bytes = new Uint8Array(len);
  //   for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  //   return bytes;
  // };

  // const tabs = [
  //   { key: "handbook", label: "Handbook" },
  //   { key: "w4", label: "W-4 Form" },
  //   { key: "i9", label: "I-9 Form" },
  //   { key: "record", label: "Employee Record Book" },
  // ];

  return (
    <div className="site-details-header">
      {/* {!isOfficerSignedDoc && (
        <div className="signed-doc-pop-outer">
          <div className="signed-doc-pop-inner">
            <span
              className="signedPopCloser"
              onClick={() => setIsOfficerSignedDoc(true)}
            >
              <i className="fas fa-times" />
            </span>
            <div className="signed_scroller">
              <div className="sign-doc-header">
                <p className="text-center">Please Sign the Documents</p>
              </div>
              <div className="sign-doc-tabs">
                {tabs.map((tab) => (
                  <Button
                    key={tab.key}
                    variant={activeTab === tab.key ? "contained" : "outlined"}
                    type="button"
                    sx={{ textTransform: "none" }}
                    className={`sign-doc-tab-btn ${activeTab === tab.key ? "active" : ""
                      }`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>

              {activeTab === "handbook" && (
                <>
                  <div className="doc-sign-preview-div">
                    <iframe
                      src={`${pdfPreviewUrl}#&navpanes=0&scrollbar=0`}
                      width="100%"
                      height="600px"
                      style={{ border: "none" }}
                      title="pdf"
                    ></iframe>
                  </div>

                  <form onSubmit={handleDocSubmit}>
                    <div className="sign-doc-bottem">
                      <div className="mt-2">
                        <Checkbox
                          checked={docCheckBox}
                          onChange={(e) => setDocCheckBox(e.target.checked)}
                          id="accept-terms-doc"
                          sx={{ py: 0 }}
                        />
                        <label htmlFor="accept-terms-doc">
                          By checking you accept the <b>terms</b> &{" "}
                          <b>conditions</b>
                        </label>
                        <br />
                        <Checkbox
                          checked={policyCheckbox}
                          onChange={(e) => setPolicyCheckbox(e.target.checked)}
                          id="accept-terms-policy"
                        />
                        <label htmlFor="accept-terms-policy">
                          By checking you have read all the <b>policies</b>
                        </label>
                      </div>

                      <div className="signature-outer-div">
                        <ReplayIcon
                          onClick={handleResetSignature}
                          className="reaset-icon"
                        />
                        <div className="sign-doc-signature-div">
                          <SignatureCanvas
                            penColor="black"
                            canvasProps={{
                              width: 250,
                              height: 78,
                            }}
                            ref={parentAutoGraphRef}
                            onEnd={handleParentAutographEnd}
                          />

                          <p style={{ textAlign: "right" }}>
                            Officer signature
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="sign-doc-btn-div">
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        className="sign-doc-btn"
                      >
                        Submit
                      </Button>
                    </div>
                  </form>
                </>
              )}

              {activeTab === "w4" && <W4Form />}

              {activeTab === "i9" && <I9Form />}

              {activeTab === "record" && (
                <div className="doc-sign-preview-div">
                  <EmployeeRecord />
                </div>
              )}
            </div>
          </div>
        </div>
      )} */}

      <CgMenuRound
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="munu-icon"
      />

      {!user?.organizationId && user?.handbook && user?.handbook !== null && (
        <Button
          onClick={() => window.open(`${user?.handbook?.path}`, "_blank")}
          variant="contained"
          className="sign-doc-btn"
          sx={{ width: "200px", textTransform: "capitalize" }}
        >
          View Signed Handbook
        </Button>
      )}

      {user?.organizationId && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#e0f2fe",
            color: "#084e8a",
            border: "1px solid #bae6fd",
            padding: "6px 14px",
            borderRadius: "20px",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <i className="fas fa-building" style={{ fontSize: "12px" }} />
          <span>{orgName || "Organization"}</span>
        </div>
      )}

      <div className="d-flex align-items-center gap-3">
        <div
          className="position-relative"
          onClick={() => navigate("/dashboard/chat")}
          style={{ cursor: "pointer" }}
          title="Live Chat"
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#084e8a",
              boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
            }}
          >
            <i className="far fa-comments" style={{ fontSize: "16px" }} />
          </div>
          {unreadChatCount > 0 && (
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success"
              style={{ fontSize: "10px", padding: "3px 6px" }}
            >
              {unreadChatCount}
            </span>
          )}
        </div>

        <div
          onClick={handleClick}
          className="security-guard-logout-div"
          style={{ cursor: "pointer" }}
        >
        <div className="logout-img-div">
          <img style={{ zIndex: 10 }} src={userImg} alt="officerimage" />
        </div>

        <div>
          <span style={{ color: "#fff" }}>{user?.firstName || "Officer"}</span>
        </div>

        <IoChevronDownOutline />
      </div>
      </div>

      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleClose}
        onClick={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: "visible",
            filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
            mt: 1.5,
            padding: "10px",
            minWidth: "200px",
            "& .MuiMenu-list": {
              padding: 0, // 👈 remove ul padding
            },
            "& .MuiAvatar-root": {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            "&:before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: "background.paper",
              transform: "translateY(-50%) rotate(45deg)",
              zIndex: 0,
            },
          },
        }}
      >
        <Box sx={{ padding: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{ color: "#084e8a", fontWeight: "bold" }}
          >
            securitybasegroup
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "text.secondary", fontSize: "12px" }}
          >
            {user?.emailAddress}
          </Typography>
        </Box>

        <Divider sx={{ my: 1, backgroundColor: "#084e8a" }} />

        <Button
          onClick={handleLogout}
          variant="contained"
          color="error"
          sx={{ width: "100%", py: 0.5 }}
        >
          Logout
        </Button>
      </Menu>
    </div>
  );
};

export default Header;
