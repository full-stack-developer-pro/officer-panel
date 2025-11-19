import { useEffect, useRef, useState } from "react";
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
import userImg from "../images/avatar.png";
import "../customCss/customPdf.css";
import seal from "../images/seal.png";
import I9Form from "./I9Form";

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const fullName = (user?.firstName || "") + " " + (user?.lastName || "");
  const userId = JSON.parse(localStorage.getItem("userId"));
  const [logoutPopUpOpen, setLogoutPopUpOpen] = useState(false);
  const [isOfficerSignedDoc, setIsOfficerSignedDoc] = useState(
    user?.isHandbookSigned
  );

  const [activeTab, setActiveTab] = useState("handbook");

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

    pdfDoc.setTitle("Security Base Group, Inc.");
    pdfDoc.setAuthor("Security Base Group, Inc.");
    pdfDoc.setSubject("SBG Handbook");

    return await pdfDoc.save();
  };

  const handleParentAutographEnd = async () => {
    if (!parentAutoGraphRef.current) return;

    if (parentAutoGraphRef.current.isEmpty()) {
      toast.error("Signature is required!");
      return;
    }

    const dataURL = parentAutoGraphRef.current.toDataURL("image/png");
    const blob = await fetch(dataURL).then((res) => res.blob());
    const file = new File([blob], "signature.png", { type: "image/png" });

    setParentAutographData(dataURL);
    setDocumentFile(file);
  };

  const addSignatureToDocument = async (pdfBytes, signatureBytes) => {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const signatureImage = await pdfDoc.embedPng(signatureBytes);

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const pages = pdfDoc.getPages();

    // Signature placements for handbook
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

    // Dates
    const today = moment(new Date()).format("DD-MM-YYYY");

    pages[19].drawText(today, {
      x: 70,
      y: 660,
      size: 12,
      font: timesRomanFont,
    });

    pages[20].drawText(today, {
      x: 120,
      y: 178,
      size: 12,
      font: timesRomanFont,
    });

    return await pdfDoc.save();
  };

  const handleDocSubmit = async (e) => {
    e.preventDefault();
    if (activeTab !== "handbook") {
      toast.info(
        `Submit logic for "${activeTab}" will go here. For now it's just a placeholder.`
      );
      return;
    }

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

  const tabs = [
    { key: "handbook", label: "Handbook" },
    { key: "w4", label: "W-4 Form" },
    { key: "i9", label: "I-9 Form" },
    { key: "record", label: "Employee Record Book" },
  ];

  return (
    <div className="site-details-header">
      {!isOfficerSignedDoc && (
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
                    className={`sign-doc-tab-btn ${
                      activeTab === tab.key ? "active" : ""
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

              {activeTab === "w4" && (
                <>
                  <div className="pdfPageOuter">
                    <div className="row border-bottom border-black g-0">
                      <div className="col-3 border-end border-black">
                        <div>
                          <span>Form</span>{" "}
                          <span className="fs-4 fw-bold">W-4</span>
                        </div>

                        <p style={{ fontSize: "9px" }}>
                          Department of the Treasury Internal Revenue Service
                        </p>
                      </div>

                      <div className="col-7 border-end border-black text-center">
                        <div style={{ fontSize: "18px", fontWeight: 800 }}>
                          Employee’s Withholding Certificate
                        </div>

                        <div style={{ fontSize: "14px", fontWeight: 700 }}>
                          Complete Form W-4 so that your employer can withhold
                          the correct federal income tax from your pay. Give
                          Form W-4 to your employer.
                        </div>

                        <div style={{ fontSize: "12px" }}>
                          Your withholding is subject to review by the IRS.
                        </div>
                      </div>

                      <div className="col-2 p-0">
                        <div
                          className="border-bottom border-black p-1"
                          style={{ fontSize: "12px" }}
                        >
                          OMB No. 1545-0074
                        </div>

                        <span className="p-1 fs-4 fw-bold">2025</span>
                      </div>
                    </div>

                    <div className="row border-bottom border-black g-0">
                      <div className="col-2 border-end border-black">
                        Step 1: Enter Personal Information
                      </div>

                      <div className="col-10 p-0 border">
                        <div className="col">
                          <div className="row g-0">
                            <div className="col-9 border-end border-black">
                              <div className="row border-bottom border-black g-0">
                                <div
                                  className="col border-end border-black"
                                  style={{ padding: "2px" }}
                                >
                                  <label htmlFor="">
                                    (a) First name and middle initial
                                  </label>

                                  <input className="pdfInput" type="text" />
                                </div>

                                <div className="col" style={{ padding: "2px" }}>
                                  <label htmlFor="">Last name</label>

                                  <input className="pdfInput" type="text" />
                                </div>
                              </div>

                              <div
                                className="col border-bottom border-black"
                                style={{ padding: "2px" }}
                              >
                                <label htmlFor="">Address</label>

                                <input className="pdfInput" type="text" />
                              </div>

                              <div className="col" style={{ padding: "2px" }}>
                                <label htmlFor="">
                                  City or town, state, and ZIP code
                                </label>

                                <input className="pdfInput" type="text" />
                              </div>
                            </div>

                            <div className="col-3 d-flex flex-column p-0">
                              <div style={{ padding: "2px" }}>
                                <label htmlFor="social-security-number">
                                  (b) Social security number
                                </label>
                                <input
                                  type="text"
                                  id="social-security-number"
                                  className="pdfInput"
                                />
                              </div>

                              <div
                                className="border-top border-black"
                                style={{ fontSize: "11px", padding: "2px" }}
                              >
                                <strong>
                                  Does your name match the name on your social
                                  security card?{" "}
                                </strong>{" "}
                                If not, to ensure you get credit for your
                                earnings, contact SSA at 800-772-1213 or go to{" "}
                                <a
                                  href="https://www.ssa.gov/"
                                  className="text-black text-decoration-none"
                                >
                                  www.ssa.gov.
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          className="col d-flex gap-2 border-top border-black"
                          style={{ padding: "2px" }}
                        >
                          <div style={{ fontSize: "12px" }}>(C)</div>

                          <div>
                            <div className="d-flex gap-1">
                              <input type="checkbox" name="" id="" />
                              <label htmlFor="">
                                <strong>Single</strong> or{" "}
                                <strong> Married filing separately</strong>
                              </label>
                            </div>

                            <div className="d-flex  gap-1">
                              <input type="checkbox" name="" id="" />

                              <label htmlFor="">
                                <strong>Married filing jointly spouse</strong>{" "}
                                or <strong>Qualifying surviving spouse</strong>
                              </label>
                            </div>

                            <div className="d-flex gap-1">
                              <input type="checkbox" name="" id="" />
                              <label htmlFor="">
                                <strong>Head of household</strong> (Check only
                                if you’re unmarried and pay more than half the
                                costs of keeping up a home for yourself and a
                                qualifying individual.)
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      className="row border-bottom border-black g-0"
                      style={{ fontSize: "12px" }}
                    >
                      <div>
                        <strong> TIP:</strong> Consider using the estimator at
                        www.irs.gov/W4App to determine the most accurate
                        withholding for the rest of the year if: you are
                        completing this form after the beginning of the year;
                        expect to work only part of the year; or have changes
                        during the year in your marital status, number of jobs
                        for you (and/or your spouse if married filing jointly),
                        dependents, other income (not from jobs), deductions, or
                        credits. Have your most recent pay stub(s) from this
                        year available when using the estimator. At the
                        beginning of next year, use the estimator again to
                        recheck your withholding.
                      </div>

                      <div className="mt-2">
                        <strong>
                          Complete Steps 2–4 ONLY if they apply to you;
                          otherwise, skip to Step 5.
                        </strong>{" "}
                        See page 2 for more information on each step, who can
                        claim exemption from withholding, and when to use the
                        estimator at{" "}
                        <a href="https://www.irs.gov/W4App">
                          www.irs.gov/W4App
                        </a>
                      </div>
                    </div>

                    <div
                      className="row g-0 border-bottom border-black"
                      style={{ fontSize: "12px" }}
                    >
                      <div className="row g-0">
                        <div className="col-2">
                          <strong>Step 2: Multiple Jobs or Spouse Works</strong>
                        </div>

                        <div className="col-10">
                          <div>
                            Complete this step if you (1) hold more than one job
                            at a time, or (2) are married filing jointly and
                            your spouse also works. The correct amount of
                            withholding depends on income earned from all of
                            these jobs.
                          </div>

                          <div>
                            Do <strong>only one</strong> of the following.
                          </div>

                          <ol type="a">
                            <li style={{ border: 0, margin: 0 }}>
                              Use the estimator at www.irs.gov/W4App for the
                              most accurate withholding for this step (and Steps
                              3–4). If you or your spouse have self-employment
                              income, use this option;<strong> or</strong>
                            </li>

                            <li style={{ border: 0, margin: 0 }}>
                              Use the Multiple Jobs Worksheet on page 3 and
                              enter the result in Step 4(c) below;
                              <strong> or</strong>
                            </li>

                            <li style={{ border: 0, margin: 0 }}>
                              (c) If there are only two jobs total, you may
                              check this box. Do the same on Form W-4 for the
                              other job. This option is generally more accurate
                              than (b) if pay at the lower paying job is more
                              than half of the pay at the higher paying job.
                              Otherwise, (b) is more accurate . . . . . . . . .
                              . . . . . . . . .
                            </li>
                          </ol>
                        </div>
                      </div>

                      <div style={{ marginTop: 0 }}>
                        <strong>
                          Complete Steps 3–4(b) on Form W-4 for only ONE of
                          these jobs.
                        </strong>{" "}
                        Leave those steps blank for the other jobs. (Your
                        withholding will be most accurate if you complete Steps
                        3–4(b) on the Form W-4 for the highest paying job.)
                      </div>
                    </div>

                    <div
                      className="row g-0 border-bottom border-black"
                      style={{ fontSize: "12px" }}
                    >
                      <div className="row g-0">
                        <div className="col-2">
                          <strong>
                            Step 3: Claim Dependent and Other Credits
                          </strong>
                        </div>

                        <div className="col-10">
                          <div>
                            If your total income will be $200,000 or less
                            ($400,000 or less if married filing jointly):
                          </div>

                          <p className="d-flex align-items-center justify-content-between">
                            Multiply the number of qualifying children under age
                            17 by $2,000:
                            <input
                              type="text"
                              className="pdfInput"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </p>

                          <p className="d-flex align-items-center justify-content-between">
                            Multiply the number of other dependents by $500:
                            <input
                              type="text"
                              className="pdfInput mt-1"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </p>

                          <p className="d-flex align-items-center justify-content-between">
                            Add the amounts above for qualifying children and
                            other dependents. You may add to this the amount of
                            any other credits. Enter the total here:
                            <input
                              type="text"
                              className="pdfInput mt-1"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </p>
                        </div>

                        {/* <div className="col-2 border-start border-black">
                          <div className="row">
                            <div className="col-4 border-end border-black">
                              3
                            </div>

                            <div className="col-8">

                            </div>
                          </div>
                        </div> */}
                      </div>
                    </div>

                    <div
                      className="row g-0 border-bottom border-black"
                      style={{ fontSize: "12px" }}
                    >
                      <div className="row g-0">
                        <div className="col-2">
                          <strong>Step 4 (optional): Other Adjustments</strong>
                        </div>

                        <div className="col-10 pb-1">
                          <div className="d-flex align-items-center justify-content-between">
                            <p>
                              <strong>
                                {" "}
                                (a) Other income (not from jobs).
                              </strong>{" "}
                              If you want tax withheld for other income you
                              expect this year that won’t have withholding,
                              enter the amount of other income here. This may
                              include interest, dividends, and retirement
                              income:{" "}
                            </p>
                            <input
                              type="text"
                              className="pdfInput"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>
                              <strong> (b) Deductions.</strong>If you expect to
                              claim deductions other than the standard deduction
                              and want to reduce your withholding, use the
                              Deductions Worksheet on page 3 and enter the
                              result here{" "}
                            </p>
                            <input
                              type="text"
                              className="pdfInput"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </div>

                          <div className="d-flex align-items-center justify-content-between">
                            <p>
                              <strong> (c) Extra withholding.</strong> Enter any
                              additional tax you want withheld each{" "}
                              <strong>pay period:</strong>
                            </p>
                            <input
                              type="text"
                              className="pdfInput"
                              style={{ maxWidth: "110px", marginLeft: "5px" }}
                            />
                          </div>
                        </div>

                        {/* <div className="col-2 border-start border-black">
                          <div className="row">
                            <div className="col-4 border-end border-black">
                              3
                            </div>

                            <div className="col-8">

                            </div>
                          </div>
                        </div> */}
                      </div>
                    </div>

                    <div
                      className="row g-0 border-bottom border-black"
                      style={{ fontSize: "12px" }}
                    >
                      <div className="row g-0">
                        <div className="col-2">
                          <strong>Step 5: Sign Here</strong>
                        </div>

                        <div className="col-10">
                          <p className="fs-10">
                            {" "}
                            Under penalties of perjury, I declare that this
                            certificate, to the best of my knowledge and belief,
                            is true, correct, and complete.
                          </p>
                        </div>

                        <div className="row g-0 gap-2 justify-content-between">
                          <div className="col-9 mr-2 border-top border-black">
                            <textarea
                              className="pdfInput"
                              name=""
                              id=""
                            ></textarea>

                            <label htmlFor="">
                              <strong> Employee’s signature </strong> (This form
                              is not valid unless you sign it.)
                            </label>
                          </div>

                          <div className="col-2 border-top border-black">
                            <textarea
                              className="pdfInput"
                              name=""
                              id=""
                            ></textarea>

                            <label htmlFor="">
                              <strong> Date</strong>
                            </label>
                          </div>
                        </div>

                        {/* <div className="col-2 border-start border-black">
                          <div className="row">
                            <div className="col-4 border-end border-black">
                              3
                            </div>

                            <div className="col-8">

                            </div>
                          </div>
                        </div> */}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "i9" && <I9Form />}

              {activeTab === "record" && (
                <div className="doc-sign-preview-div">
                  {/* PLACE YOUR EMPLOYEE RECORD BOOK HTML/CSS "PDF page" HERE */}
                  <div className="doc-section-placeholder">
                    <h4>Employee Record Book</h4>
                    <p>
                      This is the Employee Record Book section. Replace this
                      block with your Record Book HTML/CSS layout.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <CgMenuRound
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="munu-icon"
      />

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
