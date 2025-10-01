import React, { useEffect, useRef, useState } from "react";
import { CgMenuRound } from "react-icons/cg";
import { IoChevronDownOutline } from "react-icons/io5";
import LogoutPopUp from "../popup/LogoutPopUp";
import Checkbox from "@mui/material/Checkbox";
import SignatureCanvas from "react-signature-canvas";
import Button from "@mui/material/Button";
import { toast } from "react-toastify";
import moment from "moment";
import { PDFDocument, StandardFonts } from "pdf-lib";
import Dataservice from "../services/data.service";
import ReplayIcon from "@mui/icons-material/Replay";
import fontkit from "@pdf-lib/fontkit";

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const userImg =
    "data:image/png;base64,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";

  const user = JSON.parse(localStorage.getItem("user"));
  const fullName = user?.firstName + " " + user?.lastName;
  const userId = JSON.parse(localStorage.getItem("userId"));
  const [logoutPopUpOpen, setLogoutPopUpOpen] = useState(false);
  const [isOfficerSignedDoc, setIsOfficerSignedDoc] = useState(
    user?.isHandbookSigned
  );
  const parentAutoGraphRef = useRef(null);
  const [parentAutographData, setParentAutographData] = useState(null);
  const [docCheckBox, setDocCheckBox] = useState(false);
  const [policyCheckbox, setPolicyCheckbox] = useState(false);
  const [documentFile, setDocumentFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [prefilledPdfBytes, setPrefilledPdfBytes] = useState(null);

  useEffect(() => {
    const loadAndPrefillPdf = async () => {
      try {
        const pdfResponse = await fetch("/sign-document.pdf");
        if (!pdfResponse.ok) {
          throw new Error("Failed to fetch PDF");
        }
        const pdfBytes = await pdfResponse.arrayBuffer();

        const prefilledBytes = await prefillUserDetails(pdfBytes);
        setPrefilledPdfBytes(prefilledBytes);

        const blob = new Blob([prefilledBytes], { type: "application/pdf" });
        setPdfPreviewUrl(URL.createObjectURL(blob));
      } catch (error) {
        console.error("Error loading PDF:", error);
        toast.error("Failed to load document template");
      }
    };

    loadAndPrefillPdf();
  }, []);

  const prefillUserDetails = async (pdfBytes) => {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const pages = pdfDoc.getPages();

    pages[18].drawText(fullName || "", {
      x: 190,
      y: 420,
      size: 12,
      font: timesRomanFont,
    });

    pages[19].drawText(fullName || "", {
      x: 160,
      y: 95,
      size: 12,
      font: timesRomanFont,
    });

    pages[20].drawText(fullName || "", {
      x: 120,
      y: 625,
      size: 12,
      font: timesRomanFont,
    });

    pages[20].drawText(fullName || "", {
      x: 100,
      y: 270,
      size: 12,
      font: timesRomanFont,
    });
    pdfDoc.setTitle("Security Base Group, Inc.");
    pdfDoc.setAuthor("Security Base Group, Inc.");
    pdfDoc.setSubject("SBG Handbook");

    return await pdfDoc.save();
  };

  const handleParentAutographEnd = async () => {
    if (parentAutoGraphRef.current.isEmpty()) {
      toast.error("Signature is required!");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = parentAutoGraphRef.current.getCanvas().width;
    canvas.height = parentAutoGraphRef.current.getCanvas().height;
    const context = canvas.getContext("2d");

    context.fillStyle = "transparent";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(parentAutoGraphRef.current.getCanvas(), 0, 0);

    const dataURL = canvas.toDataURL("image/png");
    const blob = await fetch(dataURL).then((res) => res.blob());
    const file = new File([blob], "signature.png", { type: "image/png" });

    setDocumentFile.url = parentAutoGraphRef.current.toDataURL();
    setDocumentFile(file);
  };

  const addSignatureToDocument = async (pdfBytes, signatureBytes) => {
    console.log(pdfBytes, signatureBytes);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const signatureImage = await pdfDoc.embedPng(signatureBytes);

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

    const pages = pdfDoc.getPages();

    pages[18].drawImage(signatureImage, {
      x: 190,
      y: 380,
      width: 50,
      height: 20,
    });

    pages[20].drawImage(signatureImage, {
      x: 90,
      y: 230,
      width: 50,
      height: 20,
    });

    pages[19].drawText(moment(new Date()).format("DD-MM-YYYY"), {
      x: 70,
      y: 660,
      size: 12,
      font: timesRomanFont,
    });

    pages[20].drawText(moment(new Date()).format("DD-MM-YYYY"), {
      x: 120,
      y: 178,
      size: 12,
      font: timesRomanFont,
    });

    return await pdfDoc.save();
  };

  const handleDocSubmit = async (e) => {
    e.preventDefault();

    if (!docCheckBox) return toast.error("Please accept terms and conditions!");
    if (!policyCheckbox) return toast.error("Please accept policies!");
    if (!documentFile) return toast.error("Signature is required!");
    setLoading(true);
    try {
      const signatureBytes = await documentFile.arrayBuffer();
      const formData = new FormData();
      formData.append("isHandbookSigned", true);
      formData.append("officerSignDate", moment().format("DD-MM-YYYY"));
      formData.append("officerSign", parentAutoGraphRef.current.toDataURL());
      const res = await Dataservice.updateOfficerById(userId, formData);
      if (res.status !== 200) {
        throw new Error(res?.data?.message || "Failed to update signature");
      }
      const updatedUser = res.data.data;
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setIsOfficerSignedDoc(true);
      toast.success(res.data.message || "Document signed successfully!");
      const modifiedPdf = await addSignatureToDocument(
        prefilledPdfBytes,
        signatureBytes
      );
      const blobUrl = URL.createObjectURL(
        new Blob([modifiedPdf], { type: "application/pdf" })
      );
      window.open(blobUrl, "_blank");
      setLoading(false);
    } catch (err) {
      console.error("Error:", err);
      setLoading(false);
      toast.error(`Failed to sign document: ${err.message || err}`);
    }
  };

  const handleResetSignature = () => {
    if (parentAutoGraphRef.current) {
      parentAutoGraphRef.current.clear();
      setDocumentFile(null);
      setParentAutographData(null);
    }
  };
  const handleGeneratePdfFromStorage = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const signatureDataURL = storedUser.officerSign;
      if (!signatureDataURL) {
        return toast.error("No stored signature found — please sign first.");
      }
      const signatureBytes = dataURLToUint8Array(signatureDataURL);
      let unsignedPdfBytes = prefilledPdfBytes;
      if (!unsignedPdfBytes) {
        const pdfResp = await fetch("/sign-document.pdf");
        if (!pdfResp.ok) throw new Error("Failed to fetch blank PDF");
        unsignedPdfBytes = await pdfResp.arrayBuffer();
      }
      const signedPdfBytes = await addSignatureToDocument(
        unsignedPdfBytes,
        signatureBytes
      );
      const url = URL.createObjectURL(
        new Blob([signedPdfBytes], { type: "application/pdf" })
      );
      window.open(url, "_blank");
    } catch (err) {
      console.error(err);
      toast.error(`Could not generate PDF: ${err.message || err}`);
    }
  };
  const dataURLToUint8Array = (dataURL) => {
    const base64 = dataURL.split(",")[1];
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  return (
    <div className="site-details-header">
      {!isOfficerSignedDoc && (
        <div className="signed-doc-pop-outer">
          <div className="signed-doc-pop-inner">
            <div className="sign-doc-header">
              <p>Sign the document</p>

              <span onClick={() => setIsOfficerSignedDoc(true)}>
                <i className="fas fa-times" />
              </span>
            </div>

            <div className="doc-sign-preview-div">
              <iframe
                src={`${pdfPreviewUrl}#&navpanes=0&scrollbar=0`}
                width="100%"
                height="600px"
                style={{ border: "none" }}
                title="pdf"
              ></iframe>
            </div>

            <form onSubmit={(e) => handleDocSubmit(e)}>
              <div className="sign-doc-bottem">
                <div className="mt-2">
                  <Checkbox
                    checked={docCheckBox}
                    onChange={(e) => setDocCheckBox(e.target.checked)}
                    id="accept-terms-doc"
                    sx={{ py: 0 }}
                  />
                  <label htmlFor="accept-terms-doc">
                    By checking you accept the <b>terms</b> & <b>conditions</b>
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

                    <p style={{ textAlign: "right" }}>Officer signature</p>
                  </div>
                </div>
              </div>

              <div className="sign-doc-btn-div">
                <Button
                  onClick={(e) => handleDocSubmit(e)}
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  className="sign-doc-btn"
                >
                  Submit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CgMenuRound
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="munu-icon"
      />

      {/* <div className="bread-crumb-div">
        <FaHome /> <Breadcrumb />
      </div> */}
      <div className="d-flex align-items-center justify-content-end g-3">
        {user?.isHandbookSigned && (
          <Button
            onClick={handleGeneratePdfFromStorage}
            type="submit"
            variant="contained"
            disabled={loading}
            className="sign-doc-btn"
            sx={{ width: "200px", textTransform: "capitalize" }}
          >
            View Signed Handbook
          </Button>
        )}
        <div
          onClick={() => {
            setLogoutPopUpOpen(!logoutPopUpOpen);
          }}
          className="security-guard-logout-div ms-3"
        >
          <div className="logout-img-div">
            <img style={{ zIndex: 10 }} src={userImg} alt="officerimage" />
          </div>

          <div>{user?.firstName || "Officer"}</div>

          <IoChevronDownOutline />

          {logoutPopUpOpen && <LogoutPopUp userImg={userImg} />}
        </div>
      </div>
    </div>
  );
};

export default Header;
