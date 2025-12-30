import React, { useRef, useEffect, useState } from "react";
import { FaTriangleExclamation } from "react-icons/fa6";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { coordinatesOfW4 } from '../services/coordinates';
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const W4Form = () => {
  const userId = JSON.parse(localStorage.getItem('userId'));
  const signaturePadsRef = useRef([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [originalPdf, setOriginalPdf] = useState(null);

  useEffect(() => {
    loadOriginalPdf();
  }, []);

  const loadOriginalPdf = async () => {
    try {
      const response = await fetch('/w4.pdf');
      const pdfBytes = await response.arrayBuffer();
      setOriginalPdf(pdfBytes);
    } catch (error) {
      console.error('Error loading original PDF:', error);
    }
  };

  useEffect(() => {
    signaturePadsRef.current.forEach((canvas) => {
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      let drawing = false;

      const startDrawing = (e) => {
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(getX(e), getY(e));
      };

      const draw = (e) => {
        if (!drawing) return;
        ctx.lineTo(getX(e), getY(e));
        ctx.stroke();
      };

      const stopDrawing = () => {
        drawing = false;
      };

      const getX = (e) =>
        e.offsetX ||
        (e.touches?.[0].clientX - canvas.getBoundingClientRect().left);

      const getY = (e) =>
        e.offsetY ||
        (e.touches?.[0].clientY - canvas.getBoundingClientRect().top);

      canvas.addEventListener('mousedown', startDrawing);
      canvas.addEventListener('mousemove', draw);
      canvas.addEventListener('mouseup', stopDrawing);
      canvas.addEventListener('mouseout', stopDrawing);

      canvas.addEventListener('touchstart', startDrawing);
      canvas.addEventListener('touchmove', draw);
      canvas.addEventListener('touchend', stopDrawing);

      const clearBtn = canvas.parentElement?.querySelector('.clear-signature');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
      }
    });
  }, []);

  const uploadPdfToBackend = async (pdfBlob) => {
    try {
      const formData = new FormData();

      const pdfFile = new File([pdfBlob], 'w4.pdf', {
        type: 'application/pdf'
      });

      formData.append('w4', pdfFile);

      const response = await DataService.uploadDocument(userId, formData);

      if (response.status === 200) {
        console.log('PDF uploaded successfully:', response.data);
        toast.success('PDF saved successfully!');
      }
    } catch (error) {
      console.error('Error uploading PDF:', error);
      toast.error('PDF generated but upload failed. Please try again.');
    }
  };

  const fillOriginalPdf = async () => {
    if (!originalPdf) {
      alert('Original PDF not loaded! Please refresh the page or check your internet connection.');
      return;
    }

    setIsGenerating(true);

    try {
      const pdfDoc = await PDFDocument.load(originalPdf);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      const drawCheckmark = (page, x, y, size = 8) => {
        const checkmarkSize = size;
        page.drawLine({
          start: { x: x, y: y + checkmarkSize / 3 },
          end: { x: x + checkmarkSize / 3, y: y },
          thickness: 1.5,
          color: rgb(0, 0, 0),
        });
        page.drawLine({
          start: { x: x + checkmarkSize / 3, y: y },
          end: { x: x + checkmarkSize, y: y + checkmarkSize },
          thickness: 1.5,
          color: rgb(0, 0, 0),
        });
      };

      const page1 = pages[0];
      const { width: pdfWidth, height: pdfHeight } = page1.getSize();

      for (const [fieldId, coords] of Object.entries(coordinatesOfW4.page1)) {
        const input = document.getElementById(fieldId);
        if (!input) continue;

        let value = '';
        let isBold = false;
        let fontSize = 10;

        if (input.type === 'checkbox') {
          if (input.checked) {
            const x = coords.x;
            const y = pdfHeight - coords.y;
            drawCheckmark(page1, x, y, 8);
            continue;
          }
        } else if (input.type === 'textarea') {
          value = input.value || '';
          if (value) {
            const lines = value.split('\n');
            const x = coords.x;
            let y = pdfHeight - coords.y;

            lines.forEach((line, index) => {
              if (line.trim()) {
                page1.drawText(line, {
                  x: x,
                  y: y - (index * 12),
                  size: fontSize,
                  font: isBold ? helveticaBoldFont : helveticaFont,
                  color: rgb(0, 0, 0),
                  opacity: 1,
                });
              }
            });
            continue;
          }
        } else {
          value = input.value || '';
        }

        if (value) {
          const x = coords.x;
          const y = pdfHeight - coords.y;

          page1.drawText(value, {
            x: x,
            y: y,
            size: fontSize,
            font: isBold ? helveticaBoldFont : helveticaFont,
            color: rgb(0, 0, 0),
            opacity: 1,
          });
        }
      }

      if (pages.length > 2) {
        const page3 = pages[2];
        const { height: page3Height } = page3.getSize();

        for (const [fieldId, coords] of Object.entries(coordinatesOfW4.page3)) {
          const input = document.getElementById(fieldId);
          if (!input) continue;

          const value = input.value || '';
          if (value) {
            const x = coords.x;
            const y = page3Height - coords.y;

            page3.drawText(value, {
              x: x,
              y: y,
              size: 10,
              font: helveticaFont,
              color: rgb(0, 0, 0),
              opacity: 1,
            });
          }
        }
      }

      const signatureScaleFactor = 0.3;
      const signatureCanvas = document.getElementById('employeeSignature');
      if (signatureCanvas) {
        try {
          const ctx = signatureCanvas.getContext('2d');
          const imageData = ctx.getImageData(0, 0, signatureCanvas.width, signatureCanvas.height);
          const hasSignature = imageData.data.some(channel => channel !== 0);

          if (hasSignature) {
            const dataUrl = signatureCanvas.toDataURL('image/png');
            const pngImage = await pdfDoc.embedPng(dataUrl);

            const coords = coordinatesOfW4.page1.employeeSignature;
            const x = coords.x;
            const y = pdfHeight - coords.y;

            const originalWidth = signatureCanvas.width;
            const originalHeight = signatureCanvas.height;
            const scaledWidth = originalWidth * signatureScaleFactor;
            const scaledHeight = originalHeight * signatureScaleFactor;

            page1.drawImage(pngImage, {
              x: x,
              y: y - scaledHeight,
              width: scaledWidth,
              height: scaledHeight,
              opacity: 1,
            });
          }
        } catch (e) {
          console.warn('Failed to embed signature:', e);
        }
      }

      const pdfBytes = await pdfDoc.save();
      saveAs(new Blob([pdfBytes], { type: 'application/pdf' }), 'W-4-Filled.pdf');

      uploadPdfToBackend(new Blob([pdfBytes], { type: 'application/pdf' }), 'w4');
    } catch (error) {
      console.error('Error filling PDF:', error);
      alert('Error filling PDF: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const validateForm = () => {
    const requiredFields = [
      { id: 'firstName', label: 'First name and middle initial' },
      { id: 'lastName', label: 'Last name' },
      { id: 'socialSecurityNumber', label: 'Social security number' },
      { id: 'address', label: 'Address' },
      { id: 'cityStateZip', label: 'City or town, state, and ZIP code' },
      { id: 'signatureDate', label: 'Date' },
    ];

    let isValid = true;
    let firstErrorField = null;

    requiredFields.forEach((field) => {
      const input = document.getElementById(field.id);
      if (input) {
        if (!input.value.trim()) {
          isValid = false;
          input.style.border = '2px solid red';
          input.style.backgroundColor = '#ffe6e6';
          if (!firstErrorField) firstErrorField = input;
        } else {
          input.style.border = '';
          input.style.backgroundColor = '';
        }
      }
    });

    const signatureId = 'employeeSignature';
    const signatureCanvas = document.getElementById(signatureId);
    if (signatureCanvas) {
      const ctx = signatureCanvas.getContext('2d');
      const canvasWidth = signatureCanvas.width;
      const canvasHeight = signatureCanvas.height;
      const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
      const data = imageData.data;
      let hasSignature = false;

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 0) {
          hasSignature = true;
          break;
        }
      }

      if (!hasSignature) {
        isValid = false;
        signatureCanvas.style.border = '2px solid red';
        if (!firstErrorField) firstErrorField = signatureCanvas;
      } else {
        signatureCanvas.style.border = '';
      }
    }

    if (!isValid) {
      toast.error('Please fill in all required fields (highlighted in red).');
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstErrorField.focus();
      }
    }

    return isValid;
  };

  const validateAndPrint = async () => {
    if (isGenerating) return;

    if (!validateForm()) {
      return;
    }

    const printButton = document.querySelector('.btn-primary');
    if (printButton) {
      const originalText = printButton.textContent;
      printButton.textContent = 'Generating PDF...';
      printButton.disabled = true;

      try {
        await fillOriginalPdf();
      } catch (error) {
        console.error('PDF generation failed:', error);
        alert('Failed to generate PDF. Please try again.');
      } finally {
        printButton.textContent = originalText;
        printButton.disabled = false;
      }
    } else {
      await fillOriginalPdf();
    }
  };

  const addSignatureRef = (el) => {
    if (el && !signaturePadsRef.current.includes(el)) {
      signaturePadsRef.current.push(el);
    }
  };
  return (
    <>
      {/* <style jsx>{`
        .signature-wrapper {
          display: inline-block;
          position: relative;
          margin-bottom: 10px;
        }
        .signature-pad {
          border: 1px solid #000;
          background: #fff;
          cursor: crosshair;
        }
        .clear-signature {
          position: absolute;
          top: -5px;
          right: -5px;
          font-size: 10px;
          outline: none;
          border: none;
          color: #fff;
          background: rgb(194, 61, 38);
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style> */}


      <div className="pdfPageOuter">
        <div
          style={{ paddingRight: "0px" }}
          className="row border-bottom border-black g-0"
        >
          <div className="col-3 border-end border-black">
            <div>
              <span>Form</span> <span className="fs-4 fw-bold">W-4</span>
            </div>

            <p style={{ fontSize: "9px" }}>
              Department of the Treasury Internal Revenue Service
            </p>
          </div>

          <div className="col-7 border-end border-black text-center">
            <div style={{ fontSize: "18px", fontWeight: 800 }}>
              Employee's Withholding Certificate
            </div>

            <div style={{ fontSize: "14px", fontWeight: 700 }}>
              Complete Form W-4 so that your employer can withhold the correct
              federal income tax from your pay. Give Form W-4 to your employer.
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

        <div
          style={{ paddingRight: "0px" }}
          className="row border-bottom border-black g-0"
        >
          <div className="col-2 border-end border-black">
            Step 1: Enter Personal Information
          </div>

          <div className="col-10 p-0 border">
            <div className="col">
              <div style={{ paddingRight: "0px" }} className="row g-0">
                <div className="col-9 border-end border-black">
                  <div
                    style={{ paddingRight: "0px" }}
                    className="row border-bottom border-black g-0"
                  >
                    <div
                      className="col border-end border-black"
                      style={{ padding: "2px" }}
                    >
                      <label htmlFor="firstName">
                        (a) First name and middle initial
                      </label>

                      <input id="firstName" className="pdfInput" type="text" />
                    </div>

                    <div className="col" style={{ padding: "2px" }}>
                      <label htmlFor="lastName">Last name</label>

                      <input id="lastName" className="pdfInput" type="text" />
                    </div>
                  </div>

                  <div
                    className="col border-bottom border-black"
                    style={{ padding: "2px" }}
                  >
                    <label htmlFor="address">Address</label>

                    <input id="address" className="pdfInput" type="text" />
                  </div>

                  <div className="col" style={{ padding: "2px" }}>
                    <label htmlFor="cityStateZip">
                      City or town, state, and ZIP code
                    </label>

                    <input
                      id="cityStateZip"
                      className="pdfInput"
                      type="text"
                    />
                  </div>
                </div>

                <div className="col-3 d-flex flex-column p-0">
                  <div style={{ padding: "2px" }}>
                    <label htmlFor="socialSecurityNumber">
                      (b) Social security number
                    </label>
                    <input
                      type="text"
                      id="socialSecurityNumber"
                      className="pdfInput"
                    />
                  </div>

                  <div
                    className="border-top border-black"
                    style={{ fontSize: "11px", padding: "2px" }}
                  >
                    <strong>
                      Does your name match the name on your social security
                      card?{" "}
                    </strong>{" "}
                    If not, to ensure you get credit for your earnings, contact
                    SSA at 800-772-1213 or go to{" "}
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
                  <input type="checkbox" id="single" name="filingStatus" />
                  <label htmlFor="single">
                    <strong>Single</strong> or{" "}
                    <strong> Married filing separately</strong>
                  </label>
                </div>

                <div className="d-flex  gap-1">
                  <input type="checkbox" id="marriedJointly" name="filingStatus" />

                  <label htmlFor="marriedJointly">
                    <strong>Married filing jointly spouse</strong> or{" "}
                    <strong>Qualifying surviving spouse</strong>
                  </label>
                </div>

                <div className="d-flex gap-1">
                  <input type="checkbox" id="headOfHousehold" name="filingStatus" />
                  <label htmlFor="headOfHousehold">
                    <strong>Head of household</strong> (Check only if you're
                    unmarried and pay more than half the costs of keeping up a
                    home for yourself and a qualifying individual.)
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="row border-bottom border-black g-0"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div>
            <strong> TIP:</strong> Consider using the estimator at
            www.irs.gov/W4App to determine the most accurate withholding for the
            rest of the year if: you are completing this form after the
            beginning of the year; expect to work only part of the year; or have
            changes during the year in your marital status, number of jobs for
            you (and/or your spouse if married filing jointly), dependents,
            other income (not from jobs), deductions, or credits. Have your most
            recent pay stub(s) from this year available when using the
            estimator. At the beginning of next year, use the estimator again to
            recheck your withholding.
          </div>

          <div className="mt-2">
            <strong>
              Complete Steps 2-4 ONLY if they apply to you; otherwise, skip to
              Step 5.
            </strong>{" "}
            See page 2 for more information on each step, who can claim
            exemption from withholding, and when to use the estimator at{" "}
            <a href="https://www.irs.gov/W4App">www.irs.gov/W4App</a>
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div style={{ paddingRight: "0px" }} className="row g-0">
            <div className="col-2">
              <strong>Step 2: Multiple Jobs or Spouse Works</strong>
            </div>

            <div className="col-10">
              <div>
                Complete this step if you (1) hold more than one job at a time,
                or (2) are married filing jointly and your spouse also works.
                The correct amount of withholding depends on income earned from
                all of these jobs.
              </div>

              <div>
                Do <strong>only one</strong> of the following.
              </div>

              <ol type="a">
                <li style={{ border: 0, margin: 0 }}>
                  Use the estimator at www.irs.gov/W4App for the most accurate
                  withholding for this step (and Steps 3-4). If you or your
                  spouse have self-employment income, use this option;
                  <strong> or</strong>
                </li>

                <li style={{ border: 0, margin: 0 }}>
                  Use the Multiple Jobs Worksheet on page 3 and enter the result
                  in Step 4(c) below;
                  <strong> or</strong>
                </li>

                <li
                  className="d-flex align-items-center gap-2"
                  style={{ border: 0, margin: 0 }}
                >
                  <label htmlFor="twoJobs">
                    (c) If there are only two jobs total, you may check this
                    box. Do the same on Form W-4 for the other job. This option
                    is generally more accurate than (b) if pay at the lower
                    paying job is more than half of the pay at the higher paying
                    job. Otherwise, (b) is more accurate{" "}
                  </label>

                  <input type="checkbox" id="twoJobs" />
                </li>
              </ol>
            </div>
          </div>

          <div style={{ marginTop: 0 }}>
            <strong>
              Complete Steps 3-4(b) on Form W-4 for only ONE of these jobs.
            </strong>{" "}
            Leave those steps blank for the other jobs. (Your withholding will
            be most accurate if you complete Steps 3-4(b) on the Form W-4 for
            the highest paying job.)
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div style={{ paddingRight: "0px" }} className="row g-0">
            <div className="col-2">
              <strong>Step 3: Claim Dependent and Other Credits</strong>
            </div>

            <div className="col-10">
              <div>
                If your total income will be $200,000 or less ($400,000 or less
                if married filing jointly):
              </div>

              <p className="d-flex align-items-center justify-content-between">
                Multiply the number of qualifying children under age 17 by
                $2,000:
                <input
                  type="text"
                  id="qualifyingChildren"
                  className="pdfInput"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </p>

              <p className="d-flex align-items-center justify-content-between">
                Multiply the number of other dependents by $500:
                <input
                  type="text"
                  id="otherDependents"
                  className="pdfInput mt-1"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </p>

              <p className="d-flex align-items-center justify-content-between">
                Add the amounts above for qualifying children and other
                dependents. You may add to this the amount of any other credits.
                Enter the total here:
                <input
                  type="text"
                  id="totalCredits"
                  className="pdfInput mt-1"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </p>
            </div>
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div style={{ paddingRight: "0px" }} className="row g-0">
            <div className="col-2">
              <strong>Step 4 (optional): Other Adjustments</strong>
            </div>

            <div className="col-10 pb-1">
              <div className="d-flex align-items-center justify-content-between">
                <p>
                  <strong> (a) Other income (not from jobs).</strong> If you
                  want tax withheld for other income you expect this year that
                  won't have withholding, enter the amount of other income here.
                  This may include interest, dividends, and retirement income:{" "}
                </p>
                <input
                  type="text"
                  id="otherIncome"
                  className="pdfInput"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </div>

              <div className="d-flex align-items-center justify-content-between">
                <p>
                  <strong> (b) Deductions.</strong>If you expect to claim
                  deductions other than the standard deduction and want to
                  reduce your withholding, use the Deductions Worksheet on page
                  3 and enter the result here{" "}
                </p>
                <input
                  type="text"
                  id="deductions"
                  className="pdfInput"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </div>

              <div className="d-flex align-items-center justify-content-between">
                <p>
                  <strong> (c) Extra withholding.</strong> Enter any additional
                  tax you want withheld each <strong>pay period:</strong>
                </p>
                <input
                  type="text"
                  id="extraWithholding"
                  className="pdfInput"
                  style={{ maxWidth: "110px", marginLeft: "5px" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div style={{ paddingRight: "0px" }} className="row g-0">
            <div className="col-1 border-end border-black">
              <strong>Step 5: Sign Here</strong>
            </div>

            <div className="col-11">
              <p className="fs-10">
                {" "}
                Under penalties of perjury, I declare that this certificate, to
                the best of my knowledge and belief, is true, correct, and
                complete.
              </p>

              <div
                style={{ paddingRight: "0px" }}
                className="row g-0 gap-2 justify-content-between"
              >
                <div className="col-9" style={{ padding: "2px" }}>
                  {/* <textarea
                    id="employeeSignature"
                    className="pdfInput"
                    name=""
                  ></textarea> */}

                  <div className="signature-wrapper">
                    <canvas
                      ref={addSignatureRef}
                      className="signature-pad"
                      width="300"
                      height="100"
                      id="employeeSignature"
                    ></canvas>
                    <button type="button" className="clear-signature">Clear</button>
                  </div>

                  <label htmlFor="employeeSignature">
                    <strong> Employee's signature </strong> (This form is not
                    valid unless you sign it.)
                  </label>
                </div>

                <div className="col-2">
                  <input
                    type="text"
                    id="signatureDate"
                    name=""
                    className="pdfInput"
                  />

                  <label htmlFor="signatureDate">
                    <strong> Date</strong>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ fontSize: "12px", paddingRight: "0px" }}
        >
          <div style={{ paddingRight: "0px" }} className="row g-0">
            <div
              className="col-1 border-end border-black"
              style={{ fontSize: "11px" }}
            >
              <strong>Employers Only</strong>
            </div>

            <div className="col-11" style={{ padding: "0px" }}>
              <div style={{ paddingRight: "0px" }} className="row g-0">
                <div
                  className="col-6 border-end border-black"
                  style={{ padding: "2px" }}
                >
                  <label htmlFor="employerNameAddress">
                    Employer's name and address
                  </label>

                  <textarea
                    id="employerNameAddress"
                    className="pdfInput"
                    name=""
                  ></textarea>
                </div>

                <div
                  className="col-3 border-end border-black"
                  style={{ padding: "2px" }}
                >
                  <label htmlFor="employmentDate">
                    First date of employment
                  </label>

                  <input
                    type="text"
                    id="employmentDate"
                    name=""
                    className="pdfInput"
                  />
                </div>

                <div className="col-3" style={{ padding: "2px" }}>
                  <label htmlFor="employerEin">
                    Employer identification number (EIN)
                  </label>

                  <input
                    type="text"
                    id="employerEin"
                    name=""
                    className="pdfInput"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row" style={{ padding: "0px" }}>
          <div className="col-7">
            <p>
              <strong>
                For Privacy Act and Paperwork Reduction Act Notice, see page 3.
              </strong>
            </p>
          </div>

          <div className="col-2">
            <p>Cat. No. 10220Q</p>
          </div>

          <div className="col-3 d-flex justify-content-end">
            <p>
              Form <strong>W-4</strong> (2025)
            </p>
          </div>
        </div>
      </div>

      <div className="pdfPageOuter">
        <div className="d-flex justify-content-between border-bottom border-black">
          <p>Form W-4 (2025)</p>

          <p>
            Page <strong>2</strong>
          </p>
        </div>

        <div style={{ paddingRight: "0px" }} className="row g-0 gap-4 mt-1">
          <div className="col">
            <div>
              <h5>General Instructions</h5>

              <p>
                Section references are to the Internal Revenue Code unless
                otherwise noted.
              </p>
            </div>

            <div>
              <h5>Future Developments</h5>

              <p>
                Future developments. For the latest information about
                developments related to Form W-4 and its instructions, such as
                legislation enacted after they were published, go to
                www.irs.gov/FormW4.
              </p>
            </div>

            <div>
              <h5>Purpose of Form</h5>

              <div>
                <p>
                  Complete Form W-4 so that your employer can withhold the
                  correct federal income tax from your pay. If too little is
                  withheld, you will generally owe tax when you file your tax
                  return and may owe a penalty. If too much is withheld, you
                  will generally be due a refund. Complete a new Form W-4 when
                  changes to your personal or financial situation would change
                  the entries on the form. For more information on withholding
                  and when you must furnish a new Form W-4, see Pub. 505, Tax
                  Withholding and Estimated Tax.
                </p>

                <p>
                  <strong> Exemption from withholding.</strong> You may claim
                  exemption from withholding for 2025 if you meet both of the
                  following conditions: you had no federal income tax liability
                  in 2024 <strong>and</strong> you expect to have no federal
                  income tax liability in 2025. You had no federal income tax
                  liability in 2024 if (1) your total tax on line 24 on your
                  2024 Form 1040 or 1040-SR is zero (or less than the sum of
                  lines 27, 28, and 29), or (2) you were not required to file a
                  return because your income was below the filing threshold for
                  your correct filing status. If you claim exemption, you will
                  have no income tax withheld from your paycheck and may owe
                  taxes and penalties when you file your 2025 tax return. To
                  claim exemption from withholding, certify that you meet both
                  of the conditions above by writing "Exempt" on Form W-4 in the
                  space below Step 4(c). Then, complete Steps 1(a), 1(b), and 5.
                  Do not complete any other steps. You will need to submit a new
                  Form W-4 by February 17, 2026.
                </p>

                <p>
                  <strong> Your privacy.</strong> Steps 2(c) and 4(a) ask for
                  information regarding income you received from sources other
                  than the job associated with this Form W-4. If you have
                  concerns with providing the information asked for in Step
                  2(c), you may choose Step 2(b) as an alternative; if you have
                  concerns with providing the information asked for in Step
                  4(a), you may enter an additional amount you want withheld per
                  pay period in Step 4(c) as an alternative.
                </p>

                <p>
                  <strong> When to use the estimator. </strong> Consider using
                  the estimator at{" "}
                  <a href="https://www.irs.gov/W4App">www.irs.gov/W4App</a> if
                  you:
                </p>

                <p>
                  1. Are submitting this form after the beginning of the year;
                </p>

                <p>2. Expect to work only part of the year;</p>

                <p>
                  3. Have changes during the year in your marital status, number
                  of jobs for you (and/or your spouse if married filing
                  jointly), or number of dependents, or changes in your
                  deductions or credits;
                </p>

                <p>
                  4. Receive dividends, capital gains, social security, bonuses,
                  or business income, or are subject to the Additional Medicare
                  Tax or Net Investment Income Tax; or
                </p>

                <p>
                  5. Prefer the most accurate withholding for multiple job
                  situations.
                </p>

                <p>
                  <strong>TIP:</strong> Have your most recent pay stub(s) from
                  this year available when using the estimator to account for
                  federal income tax that has already been withheld this year.
                  At the beginning of next year, use the estimator again to
                  recheck your withholding.
                </p>

                <p>
                  <strong>Self-employment.</strong> Generally, you will owe both
                  income and self-employment taxes on any self-employment income
                  you receive separate from the wages you receive as an
                  employee. If you want to pay these taxes through withholding
                  from your wages, use the estimator at{" "}
                  <a href="https://www.irs.gov/W4App">www.irs.gov/W4App</a> to
                  figure the amount to have withheld.
                </p>
              </div>
            </div>
          </div>

          <div className="col">
            <p>
              <strong>Nonresident alien.</strong> If you're a nonresident alien,
              see Notice 1392, Supplemental Form W-4 Instructions for
              Nonresident Aliens, before completing this form.
            </p>

            <div>
              <h5>Specific Instructions</h5>

              <p>
                <strong>Step 1(c).</strong> Check your anticipated filing
                status. This will determine the standard deduction and tax rates
                used to compute your withholding.
              </p>

              <p>
                <strong> Step 2.</strong> Use this step if you (1) have more
                than one job at the same time, or (2) are married filing jointly
                and you and your spouse both work. Submit a separate Form W-4
                for each job.
              </p>

              <p>
                Option <strong>(a) </strong> most accurately calculates the
                additional tax you need to have withheld, while option{" "}
                <strong>(b) </strong> does so with a little less accuracy.
              </p>

              <p>
                Instead, if you (and your spouse) have a total of only two jobs,
                you may check the box in option <strong>(c) </strong>. The box
                must also be checked on the Form W-4 for the other job. If the
                box is checked, the standard deduction and tax brackets will be
                cut in half for each job to calculate withholding. This option
                is accurate for jobs with similar pay; otherwise, more tax than
                necessary may be withheld, and this extra amount will be larger
                the greater the difference in pay is between the two jobs.
              </p>

              <div className="d-flex align-items-center gap-1 mb-2">
                <div>
                  <FaTriangleExclamation style={{ fontSize: "70px" }} />
                </div>

                <p>
                  <strong>Multiple jobs. </strong> Complete Steps 3 through 4(b)
                  on only one Form W-4. Withholding will be most accurate if you
                  do this on the Form W-4 for the highest paying job.
                </p>
              </div>

              <p>
                <strong> Step 3.</strong> This step provides instructions for
                determining the amount of the child tax credit and the credit
                for other dependents that you may be able to claim when you file
                your tax return. To qualify for the child tax credit, the child
                must be under age 17 as of December 31, must be your dependent
                who generally lives with you for more than half the year, and
                must have the required social security number. You may be able
                to claim a credit for other dependents for whom a child tax
                credit can't be claimed, such as an older child or a qualifying
                relative. For additional eligibility requirements for these
                credits, see Pub. 501, Dependents, Standard Deduction, and
                Filing Information. You can also include{" "}
                <strong>other tax credits</strong> for which you are eligible in
                this step, such as the foreign tax credit and the education tax
                credits. To do so, add an estimate of the amount for the year to
                your credits for dependents and enter the total amount in Step
                3. Including these credits will increase your paycheck and
                reduce the amount of any refund you may receive when you file
                your tax return.
              </p>

              <p>
                <strong> Step 4 (optional).</strong>
              </p>

              <p>
                <strong>Step 4(a).</strong> Enter in this step the total of your
                other estimated income for the year, if any. You shouldn't
                include income from any jobs or self-employment. If you complete
                Step 4(a), you likely won't have to make estimated tax payments
                for that income. If you prefer to pay estimated tax rather than
                having tax on other income withheld from your paycheck, see Form
                1040-ES, Estimated Tax for Individuals.
              </p>

              <p>
                <strong>Step 4(b).</strong> Enter in this step the amount from
                the Deductions Worksheet, line 5, if you expect to claim
                deductions other than the basic standard deduction on your 2025
                tax return and want to reduce your withholding to account for
                these deductions. This includes both itemized deductions and
                other deductions such as for student loan interest and IRAs.
              </p>

              <p>
                <strong>Step 4(c).</strong> Enter in this step any additional
                tax you want withheld from your pay{" "}
                <strong>each pay period,</strong> including any amounts from the
                Multiple Jobs Worksheet, line 4. Entering an amount here will
                reduce your paycheck and will either increase your refund or
                reduce any amount of tax that you owe.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pdfPageOuter">
        <div className="d-flex justify-content-between border-bottom border-black">
          <p>Form W-4 (2025)</p>

          <p>
            Page <strong>3</strong>
          </p>
        </div>

        <div
          className="row g-0 border-bottom border-black"
          style={{ padding: "2px 0" }}
        >
          <div className="col-11 d-flex align-items-center justify-content-center">
            <strong>Step 2(b)—Multiple Jobs Worksheet</strong> &nbsp;(Keep for
            your records.)
          </div>

          <p className="col-1 text-end">
            <img style={{ height: "35px" }} src="/pencil-svgrepo.svg" alt="" />
          </p>
        </div>

        <p>
          If you choose the option in Step 2(b) on Form W-4, complete this
          worksheet (which calculates the total extra tax for all jobs) on{" "}
          <strong>only ONE</strong> Form W-4. Withholding will be most accurate
          if you complete the worksheet and enter the result on the Form W-4 for
          the highest paying job. To be accurate, submit a new Form W-4 for all
          other jobs if you have not updated your withholding since 2019.
        </p>

        <p className="my-2">
          <strong>Note:</strong> If more than one job has annual wages of more
          than $120,000 or there are more than three jobs, see Pub. 505 for
          additional tables; or, you can use the online withholding estimator at{" "}
          <a href="https://www.irs.gov/W4App">https://www.irs.gov/W4App</a>
        </p>

        <div style={{ paddingRight: "0px" }} className="row">
          <p className="col-10">
            <strong>1. Two jobs.</strong> If you have two jobs or you're married
            filing jointly and you and your spouse each have one job, find the
            amount from the appropriate table on page 4. Using the "Higher
            Paying Job" row and the "Lower Paying Job" column, find the value at
            the intersection of the two household salaries and enter that value
            on line 1. Then, <strong>skip</strong> to line 3
          </p>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line1">
              <strong>1</strong>
            </label>

            <input type="text" id="line1" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>2. Three jobs.</strong> Three jobs. If you and/or your
              spouse have three jobs at the same time, complete lines 2a, 2b,
              and 2c below. Otherwise, skip to line 3.
            </p>
          </div>

          <div className="col-2"></div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p className="ms-3">
              <strong>(a.)</strong> a Find the amount from the appropriate table
              on page 4 using the annual wages from the highest paying job in
              the "Higher Paying Job" row and the annual wages for your next
              highest paying job in the "Lower Paying Job" column. Find the
              value at the intersection of the two household salaries and enter
              that value on line 2a
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line2a">
              <strong>2a</strong>
            </label>

            <input type="text" id="line2a" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p className="ms-3">
              <strong>(b.)</strong> Add the annual wages of the two highest
              paying jobs from line 2a together and use the total as the wages
              in the "Higher Paying Job" row and use the annual wages for your
              third job in the "Lower Paying Job" column to find the amount from
              the appropriate table on page 4 and enter this amount on line 2b
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line2b">
              <strong>2b</strong>
            </label>

            <input type="text" id="line2b" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p className="ms-3">
              <strong>(c.)</strong>Add the amounts from lines 2a and 2b and
              enter the result on line 2c
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line2c">
              <strong>2c</strong>
            </label>

            <input type="text" id="line2c" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>3.</strong> Enter the number of pay periods per year for
              the highest paying job. For example, if that job pays weekly,
              enter 52; if it pays every other week, enter 26; if it pays
              monthly, enter 12, etc.
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line3">
              <strong>3</strong>
            </label>

            <input type="text" id="line3" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>4. Divide</strong> the annual amount on line 1 or line 2c
              by the number of pay periods on line 3. Enter this amount here and
              in <strong>Step 4(c)</strong> of Form W-4 for the highest paying
              job (along with any other additional amount you want withheld)
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="line4">
              <strong>4</strong>
            </label>

            <input type="text" id="line4" className="pdfInput" />
          </div>
        </div>

        <div
          className="row g-0 border-bottom border-top border-black"
          style={{ padding: "2px 0" }}
        >
          <div className="col-11 d-flex align-items-center justify-content-center">
            <strong>Step 4(b)—Deductions Worksheet</strong> &nbsp;(Keep for your
            records.)
          </div>

          <p className="col-1 text-end">
            <img style={{ height: "35px" }} src="/pencil-svgrepo.svg" alt="" />
          </p>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>1.</strong> Enter an estimate of your 2025 itemized
              deductions (from Schedule A (Form 1040)). Such deductions may
              include qualifying home mortgage interest, charitable
              contributions, state and local taxes (up to $10,000), and medical
              expenses in excess of 7.5% of your income
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="deductionsLine1">
              <strong>1</strong>
            </label>

            <input type="text" id="deductionsLine1" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <div className="d-flex align-items-center gap-2">
              <div>
                <p>
                  <strong>2. Enter</strong>
                </p>
              </div>

              <div>
                <ul style={{ margin: 0 }}>
                  <li>
                    $30,000 if you're married filling jointly or a qualifying
                    surviving spouse
                  </li>
                  <li>$22,500 if you're head of household</li>
                  <li>$15,000 if you're single or married filing separately</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="deductionsLine2">
              <strong>2</strong>
            </label>
            <input type="text" id="deductionsLine2" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>3.</strong> If line 1 is greater than line 2, subtract
              line 2 from line 1 and enter the result here. If line 2 is greater
              than line 1, enter "-0-"
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="deductionsLine3">
              <strong>3</strong>
            </label>

            <input type="text" id="deductionsLine3" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row">
          <div className="col-10">
            <p>
              <strong>4.</strong> Enter an estimate of your student loan
              interest, deductible IRA contributions, and certain other
              adjustments (from Part II of Schedule 1 (Form 1040)). See Pub. 505
              for more information
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="deductionsLine4">
              <strong>4</strong>
            </label>

            <input type="text" id="deductionsLine4" className="pdfInput" />
          </div>
        </div>

        <div
          style={{ paddingRight: "0px", paddingBottom: "2px" }}
          className="row g-0 border-bottom border-black"
        >
          <div className="col-10">
            <p>
              <strong>5. Add</strong> lines 3 and 4. Enter the result here and
              in <strong>Step 4(b)</strong> of Form W-4
            </p>
          </div>

          <div className="col-2 d-flex align-items-center gap-1">
            <label htmlFor="deductionsLine5">
              <strong>5</strong>
            </label>

            <input type="text" id="deductionsLine5" className="pdfInput" />
          </div>
        </div>

        <div style={{ paddingRight: "0px" }} className="row g-0 gap-4 mt-1">
          <p className="col">
            <strong>Privacy Act and Paperwork Reduction Act Notice.</strong> We
            ask for the information on this form to carry out the Internal
            Revenue laws of the United States. Internal Revenue Code sections
            3402(f)(2) and 6109 and their regulations require you to provide
            this information; your employer uses it to determine your federal
            income tax withholding. Failure to provide a properly completed form
            will result in your being treated as a single person with no other
            entries on the form; providing fraudulent information may subject
            you to penalties. Routine uses of this information include giving it
            to the Department of Justice for civil and criminal litigation; to
            cities, states, the District of Columbia, and U.S. commonwealths and
            territories for use in administering their tax laws; and to the
            Department of Health and Human Services for use in the National
            Directory of New Hires. We may also disclose this information to
            other countries under a tax treaty, to federal and state agencies to
            enforce federal nontax criminal laws, or to federal law enforcement
            and intelligence agencies to combat terrorism.
          </p>

          <div className="col">
            <p>
              You are not required to provide the information requested on a
              form that is subject to the Paperwork Reduction Act unless the
              form displays a valid OMB control number. Books or records
              relating to a form or its instructions must be retained as long as
              their contents may become material in the administration of any
              Internal Revenue law. Generally, tax returns and return
              information are confidential, as required by Code section 6103.
            </p>

            <p className="mt-1">
              The average time and expenses required to complete and file this
              form will vary depending on individual circumstances. For
              estimated averages, see the instructions for your income tax
              return.
            </p>

            <p className="mt-1">
              If you have suggestions for making this form simpler, we would be
              happy to hear from you. See the instructions for your income tax
              return.
            </p>
          </div>
        </div>
      </div>

      <div className="pdfPageOuter" style={{ padding: 0 }}>
        <img
          src="/W-4-page-4.jpg"
          style={{ width: "100%", height: "100%" }}
          alt=""
        />
      </div>

      <div className="container mt-3 mb-3">
        <div className="row justify-content-center">
          <div className="col-auto">
            {/* <button
              type="button"
              className="btn btn-secondary me-2"
              onClick={fillDummyData}
            >
              Fill Dummy Data
            </button> */}
            <button
              type="button"
              className="btn btn-primary"
              onClick={validateAndPrint}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating PDF...' : 'Generate PDF'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default W4Form;