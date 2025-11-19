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
                  <div className="pdfPageOuter w4p1">
                    <div className="pdfW4HeadFlex">
                      <div className="pdfW4HeadL">
                        <h2>
                          <span>Form </span>W-4
                        </h2>
                        <p className="mt-3">
                          Department of the Treasury Internal Revenue Service
                        </p>
                      </div>
                      <div className="pdfW4HeadM">
                        <h4>Employee’s Withholding Certificate</h4>
                        <p>
                          <strong>
                            Complete Form W-4 so that your employer can withhold
                            the correct federal income tax from your pay. Give
                            Form W-4 to your employer.
                            <br />
                            Your withholding is subject to review by the IRS.
                          </strong>
                        </p>
                      </div>
                      <div className="pdfW4HeadR">
                        <p className="border-bottom border-black pb-1 mb-3">
                          OMB No. 1545-0074
                        </p>
                        <h2>2025</h2>
                      </div>
                    </div>
                    <div className="pdfSpacer"></div>
                    <div className="pdfSmallSpacer mt-1"></div>
                    <p className="mt-2 mb-1">
                      <strong>
                        START HERE: Employers must ensure the form instructions
                        are available to employees when completing this form.
                        Employers are liable for failing to comply with the
                        requirements for completing this form. See below and the{" "}
                        <a
                          href="https://www.uscis.gov/i-9"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Instructions
                        </a>
                        .
                      </strong>
                    </p>
                    <p className="mb-1">
                      <strong>ANTI-DISCRIMINATION NOTICE:</strong> All employees
                      can choose which acceptable documentation to present for
                      Form I-9. Employers cannot ask employees for documentation
                      to verify information in <strong>Section 1</strong>, or
                      specify which acceptable documentation employees must
                      present for <strong>Section 2</strong> or Supplement B,
                      Reverification and Rehire. Treating employees differently
                      based on their citizenship, immigration status, or
                      national origin may be illegal.
                    </p>
                    <div className="pdfTableHead">
                      <p>
                        <strong>
                          Section 1. Employee Information and Attestation:
                        </strong>{" "}
                        Employees must complete and sign Section 1 of Form I-9
                        no later than the{" "}
                        <strong>first day of employment</strong>, but not before
                        accepting a job offer.{" "}
                      </p>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s1LastName">Last Name (Family Name)</label>
                        <input
                          type="text"
                          id="s1LastName"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1FirstName">
                          First Name (Given Name){" "}
                        </label>
                        <input
                          type="text"
                          id="s1FirstName"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1MiddleName">
                          Middle Initial (if any)
                        </label>
                        <input
                          type="text"
                          id="s1MiddleName"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1OtherLastName">
                          Other Last Names Used (if any)
                        </label>
                        <input
                          type="text"
                          id="s1OtherLastName"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s1Address">
                          Address (Street Number and Name){" "}
                        </label>
                        <input
                          type="text"
                          id="s1Address"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1AptNumber">Apt. Number (if any) </label>
                        <input
                          type="text"
                          id="s1AptNumber"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1City">City or Town </label>
                        <input type="text" id="s1City" className="pdfInput" />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1State">State </label>
                        <input type="text" id="s1State" className="pdfInput" />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1ZipCode">ZIP Code </label>
                        <input
                          type="text"
                          id="s1ZipCode"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s1Dob">Date of Birth (mm/dd/yyyy) </label>
                        <input type="text" id="s1Dob" className="pdfInput" />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1UsSSN">
                          U.S. Social Security Number{" "}
                        </label>
                        <input type="text" id="s1UsSSN" className="pdfInput" />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1EmailAddress">
                          Employee's Email Address
                        </label>
                        <input
                          type="text"
                          id="s1EmailAddress"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1Telephone">
                          Employee's Telephone Number
                        </label>
                        <input
                          type="text"
                          id="s1Telephone"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner withText">
                        <p>
                          <strong>
                            I am aware that federal law provides for
                            imprisonment and/or fines for false statements, or
                            the use of false documents, in connection with the
                            completion of this form. I attest, under penalty of
                            perjury, that this information, including my
                            selection of the box attesting to my citizenship or
                            immigration status, is true and correct.{" "}
                          </strong>
                        </p>
                      </div>
                      <div className="pdfTableInputInnerTwo">
                        <p>
                          Check one of the following boxes to attest to your
                          citizenship or immigration status (See page 2 and 3 of
                          the instructions.):
                        </p>
                        <input type="radio" name="citizen" id="UsCitizen" />
                        <label className="ms-1 d-inline" for="UsCitizen">
                          1. A citizen of the United States
                        </label>
                        <br />
                        <input type="radio" name="citizen" id="NonCitizen" />
                        <label className="ms-1 d-inline" for="NonCitizen">
                          2. A noncitizen national of the United States (See
                          Instructions.)
                        </label>
                        <div className="d-flex">
                          <div>
                            {" "}
                            <input type="radio" name="citizen" id="LawfulPR" />
                            <label className="ms-1 d-inline" for="LawfulPR">
                              3. A lawful permanent resident (Enter USCIS or
                              A-Number.)
                            </label>
                          </div>
                          <div>
                            <input
                              type="text"
                              id="s1LawfulPR"
                              className="pdfInput ms-2"
                            />
                          </div>
                        </div>
                        <div className="d-flex">
                          <div>
                            {" "}
                            <input type="radio" name="citizen" id="AlienAuth" />
                            <label className="ms-1 d-inline" for="AlienAuth">
                              4. An alien authorized to work until (exp. date,
                              if any)
                            </label>
                          </div>
                          <div>
                            <input
                              type="text"
                              id="s1AlienAuth"
                              className="pdfInput ms-2"
                            />
                          </div>
                        </div>
                        <p className="mt-2">
                          If you check Item Number 4., enter one of these:{" "}
                        </p>
                        <div className="d-flex align-items-stretch gap-1 mt-1">
                          <div className="pdfInputColumn">
                            <label for="s1USCIS">
                              <strong>USCIS A-Number</strong>
                            </label>
                            <input
                              type="text"
                              id="s1USCIS"
                              className="pdfInput"
                            />
                          </div>
                          <p>OR</p>
                          <div className="pdfInputColumn">
                            <label for="s1AdmissionNumber">
                              <strong>Form I-94 Admission Number</strong>
                            </label>
                            <input
                              type="text"
                              id="s1AdmissionNumber"
                              className="pdfInput"
                            />
                          </div>
                          <p>OR</p>
                          <div className="pdfInputColumn">
                            <label for="s1ForeignPassportNumber">
                              <strong>
                                Foreign Passport Number and Country of Issuance
                              </strong>
                            </label>
                            <input
                              type="text"
                              id="s1ForeignPassportNumber"
                              className="pdfInput"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s1SignatureOfEmployee">
                          Signature of Employee{" "}
                        </label>
                        <input
                          type="text"
                          id="s1SignatureOfEmployee"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s1DateToday">
                          Today's Date (mm/dd/yyyy){" "}
                        </label>
                        <input
                          type="text"
                          id="s1DateToday"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="formBottom">
                      <p>
                        If a preparer and/or translator assisted you in
                        completing Section 1, that person MUST complete the{" "}
                        <br />
                        <a
                          href="https://www.uscis.gov/i-9"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Preparer and/or Translator Certification
                        </a>{" "}
                        on Page 3.
                      </p>
                    </div>
                    <div className="pdfTableHead">
                      <p>
                        <strong>
                          Section 2. Employer Review and Verification:
                        </strong>{" "}
                        Employers or their authorized representative must
                        complete and sign Section 2 within three business days
                        after the employee's first day of employment, and must
                        physically examine, or examine consistent with an
                        alternative procedure authorized by the Secretary of
                        DHS, documentation from List A OR a combination of
                        documentation from List B and List C. Enter any
                        additional documentation in the Additional Information
                        box; see Instructions
                      </p>
                    </div>
                    <div className="pdfS2Flex">
                      <div className="pdfS2FlexInner">
                        <div className="pdfS2FlexHead">
                          <p>
                            <strong>List A </strong>
                          </p>
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentOneTitle">
                            <strong>Document Title 1</strong>
                          </label>
                          <input
                            type="text"
                            id="s2DocumentOneTitle"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentOneIssuingAuthority">
                            Issuing Authority
                          </label>
                          <input
                            type="text"
                            id="s2DocumentOneIssuingAuthority"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentOneNumber">
                            Document Number (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentOneNumber"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentOneExpiryDate">
                            Expiration Date (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentOneExpiryDate"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentTwoTitle">
                            <strong>Document Title 2 (if any)</strong>
                          </label>
                          <input
                            type="text"
                            id="s2DocumentTwoTitle"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentTwoIssuingAuthority">
                            Issuing Authority
                          </label>
                          <input
                            type="text"
                            id="s2DocumentTwoIssuingAuthority"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentTwoNumber">
                            Document Number (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentTwoNumber"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentTwoExpiryDate">
                            Expiration Date (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentTwoExpiryDate"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentThreeTitle">
                            <strong>Document Title 3 (if any)</strong>
                          </label>
                          <input
                            type="text"
                            id="s2DocumentThreeTitle"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentThreeIssuingAuthority">
                            Issuing Authority
                          </label>
                          <input
                            type="text"
                            id="s2DocumentThreeIssuingAuthority"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentThreeNumber">
                            Document Number (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentThreeNumber"
                            className="pdfInput"
                          />
                        </div>
                        <div className="pdfS2InputFlex">
                          <label for="s2DocumentThreeExpiryDate">
                            Expiration Date (if any)
                          </label>
                          <input
                            type="text"
                            id="s2DocumentThreeExpiryDate"
                            className="pdfInput"
                          />
                        </div>
                      </div>
                      <div className="pdfS2FlexInner">
                        <div className="d-flex">
                          <div className="w-50 border-end border-black">
                            <div className="pdfS2FlexHead">
                              <p>
                                <strong>List B </strong>
                              </p>
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListBOne"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListBTwo"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListBThree"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListBFour"
                                className="pdfInput pb-1"
                              />
                            </div>
                          </div>
                          <div className="w-50 border-end border-black">
                            <div className="pdfS2FlexHead">
                              <p>
                                <strong>List C </strong>
                              </p>
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListCOne"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListCTwo"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListCThree"
                                className="pdfInput pb-1"
                              />
                            </div>
                            <div className="pdfS2InputFlex">
                              <input
                                type="text"
                                id="s2ListCFour"
                                className="pdfInput pb-1"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="pdfS2FlexHead  border-end border-black">
                          <p>
                            <strong>Additional Information</strong>
                          </p>
                        </div>
                        <textarea
                          type="text"
                          rows={5}
                          id="s2AdditionalInformtaion"
                          className="pdfInput border-end border-black"
                        />
                        <div className="p-1 d-flex align-items-start">
                          <input type="checkbox" name="" id="Dhs" />
                          <label for="Dhs" className="d-inline ms-1">
                            Check here if you used an alternative procedure
                            authorized by DHS to examine documents.
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner w-75">
                        <p>
                          <strong>
                            Certification: I attest, under penalty of perjury,
                            that (1) I have examined the documentation presented
                            by the above-named employee, (2) the above-listed
                            documentation appears to be genuine and to relate to
                            the employee named, and (3) to the best of my
                            knowledge, the employee is authorized to work in the
                            United States.{" "}
                          </strong>
                        </p>
                      </div>
                      <div className="pdfTableInputInner justify-content-end">
                        <label for="s1FirstDayEmployment">
                          First Day of Employment (mm/dd/yyyy):
                        </label>
                        <input
                          type="text"
                          id="s1FirstDayEmployment"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s2AuthorizedName">
                          Last Name, First Name and Title of Employer or
                          Authorized Representative{" "}
                        </label>
                        <input
                          type="text"
                          id="s2AuthorizedName"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s2SignatureOfEmployer">
                          Signature of Employer or Authorized Representative{" "}
                        </label>
                        <input
                          type="text"
                          id="s2SignatureOfEmployer"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s2TodayDate">
                          Today's Date (mm/dd/yyyy)
                        </label>
                        <input
                          type="text"
                          id="s2TodayDate"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <div className="pdfTableInputFlex">
                      <div className="pdfTableInputInner">
                        <label for="s2OrganizationName">
                          Employer's Business or Organization Name
                        </label>
                        <input
                          type="text"
                          id="s2OrganizationName"
                          className="pdfInput"
                        />
                      </div>
                      <div className="pdfTableInputInner">
                        <label for="s2EmployerBusiness">
                          Employer's Business or Organization Address, City or
                          Town, State, ZIP Code
                        </label>
                        <input
                          type="text"
                          id="s2EmployerBusiness"
                          className="pdfInput"
                        />
                      </div>
                    </div>
                    <p className="text-center border-bottom border-black">
                      <strong>
                        For reverification or rehire, complete{" "}
                        <a
                          href="https://www.uscis.gov/i-9"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Supplement B, Reverification and Rehire
                        </a>{" "}
                        on Page 4.
                      </strong>
                    </p>
                    <div className="d-flex gap-3 justify-content-between mt-1">
                      <p>Form I-9 Edition 01/20/25</p>
                      <p>Page 1 of 4 </p>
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
