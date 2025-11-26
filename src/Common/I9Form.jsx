import React, { useRef, useEffect, useState } from "react";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { coordinatesOfI9 } from '../services/coordinates';
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import seal from "../images/seal.png";

const I9Form = () => {
  const userId = JSON.parse(localStorage.getItem('userId'));
  const signaturePadsRef = useRef([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [originalPdf, setOriginalPdf] = useState(null);

  useEffect(() => {
    loadOriginalPdf();
  }, []);

  const loadOriginalPdf = async () => {
    try {
      const response = await fetch('/i9.pdf');
      const pdfBytes = await response.arrayBuffer();
      setOriginalPdf(pdfBytes);
    } catch (error) {
      console.error('Error loading original PDF:', error);
    }
  };

  useEffect(() => {
    const cleanupFunctions = [];

    signaturePadsRef.current.forEach((canvas) => {
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      let drawing = false;

      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000000';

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
        const clearSignature = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
        clearBtn.addEventListener('click', clearSignature);
        cleanupFunctions.push(() => clearBtn.removeEventListener('click', clearSignature));
      }

      const cleanup = () => {
        canvas.removeEventListener('mousedown', startDrawing);
        canvas.removeEventListener('mousemove', draw);
        canvas.removeEventListener('mouseup', stopDrawing);
        canvas.removeEventListener('mouseout', stopDrawing);
        canvas.removeEventListener('touchstart', startDrawing);
        canvas.removeEventListener('touchmove', draw);
        canvas.removeEventListener('touchend', stopDrawing);
      };

      cleanupFunctions.push(cleanup);
    });

    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }, []);

  const compressPdf = async (pdfBlob) => {
    try {
      console.log('Starting PDF compression...');
      console.log('Original PDF size:', (pdfBlob.size / 1024).toFixed(2), 'KB');

      const pdfDoc = await PDFDocument.load(await pdfBlob.arrayBuffer());

      const compressedPdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 100,
        updateFieldAppearances: false,
        compress: true, 
      });

      const compressedBlob = new Blob([compressedPdfBytes], { type: 'application/pdf' });

      console.log('Compressed PDF size:', (compressedBlob.size / 1024).toFixed(2), 'KB');
      console.log('Size reduction:', ((1 - compressedBlob.size / pdfBlob.size) * 100).toFixed(1) + '%');

      return compressedBlob;
    } catch (error) {
      console.error('Error compressing PDF:', error);
      return pdfBlob;
    }
  };

  const advancedCompressPdf = async (pdfBlob) => {
    try {
      console.log('Starting advanced PDF compression...');
      const originalSize = pdfBlob.size;
      console.log('Original size:', (originalSize / 1024).toFixed(2), 'KB');

      let compressedBlob = pdfBlob;

      compressedBlob = await compressPdf(compressedBlob);

      if (compressedBlob.size > 500 * 1024) { // If larger than 500KB
        console.log('PDF still large, applying additional compression...');

        const pdfDoc = await PDFDocument.load(await compressedBlob.arrayBuffer());
        const furtherCompressedBytes = await pdfDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
          objectsPerTick: 150, 
          updateFieldAppearances: false,
          compress: true,
          forcePDFVersion: '1.4', 
        });

        compressedBlob = new Blob([furtherCompressedBytes], { type: 'application/pdf' });
        console.log('After additional compression:', (compressedBlob.size / 1024).toFixed(2), 'KB');
      }

      const finalSize = compressedBlob.size;
      console.log('Final compression result:');
      console.log('- Original:', (originalSize / 1024).toFixed(2), 'KB');
      console.log('- Compressed:', (finalSize / 1024).toFixed(2), 'KB');
      console.log('- Reduction:', ((1 - finalSize / originalSize) * 100).toFixed(1) + '%');

      return compressedBlob;
    } catch (error) {
      console.error('Error in advanced compression:', error);
      return pdfBlob;
    }
  };

  const uploadPdfToBackend = async (pdfBlob) => {
    try {
      console.log('Uploading PDF to backend...');

      const compressedPdfBlob = await advancedCompressPdf(pdfBlob);

      const formData = new FormData();
      const pdfFile = new File([compressedPdfBlob], 'i9.pdf', {
        type: 'application/pdf'
      });

      formData.append('i9', pdfFile);

      console.log('Upload file size:', (compressedPdfBlob.size / 1024).toFixed(2), 'KB');

      const response = await DataService.uploadDocument(userId, formData);

      if (response.status === 200) {
        console.log('I-9 PDF uploaded successfully:', response.data);
        toast.success('I-9 PDF saved successfully!');
      }
    } catch (error) {
      console.error('Error uploading I-9 PDF:', error);
      toast.error('I-9 PDF generated but upload failed. Please try again.');
    }
  };

  const embedSignature = async (pdfDoc, page, signatureId, coords, pageHeight, signatureScaleFactor = 0.15) => {
    const signatureCanvas = document.getElementById(signatureId);
    if (!signatureCanvas) {
      console.log(`Signature canvas not found: ${signatureId}`);
      return false;
    }

    try {
      const tempCanvas = document.createElement('canvas');
      const scale = 0.3;
      tempCanvas.width = Math.max(signatureCanvas.width * scale, 50);
      tempCanvas.height = Math.max(signatureCanvas.height * scale, 20);
      const tempCtx = tempCanvas.getContext('2d');

      tempCtx.fillStyle = 'white';
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

      tempCtx.imageSmoothingEnabled = true;
      tempCtx.imageSmoothingQuality = 'low';
      tempCtx.drawImage(signatureCanvas, 0, 0, tempCanvas.width, tempCanvas.height);

      const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imageData.data;
      let hasSignature = false;

      for (let i = 0; i < data.length; i += 16) {
        if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) {
          hasSignature = true;
          break;
        }
      }

      if (hasSignature) {
        const dataUrl = tempCanvas.toDataURL('image/jpeg', 0.4);
        const jpegImage = await pdfDoc.embedJpg(dataUrl);

        const x = coords.x;
        const y = pageHeight - coords.y;

        const scaledWidth = tempCanvas.width * signatureScaleFactor;
        const scaledHeight = tempCanvas.height * signatureScaleFactor;

        page.drawImage(jpegImage, {
          x: x,
          y: y - scaledHeight,
          width: scaledWidth,
          height: scaledHeight,
          opacity: 1,
        });

        console.log(`Signature embedded: ${signatureId} (${scaledWidth.toFixed(1)}x${scaledHeight.toFixed(1)})`);
        return true;
      }
      return false;
    } catch (e) {
      console.error(`Failed to embed signature ${signatureId}:`, e);
      return false;
    }
  };

  const fillOriginalPdf = async () => {
    if (!originalPdf) {
      alert('Original I-9 PDF not loaded! Please refresh the page or check your internet connection.');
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

      console.log('Processing Page 1...');
      for (const [fieldId, coords] of Object.entries(coordinatesOfI9.page1)) {
        const input = document.getElementById(fieldId);
        if (!input) {
          console.log(`Input not found: ${fieldId}`);
          continue;
        }

        if (input.type === 'checkbox' || input.type === 'radio') {
          if (input.checked) {
            const x = coords.x;
            const y = pdfHeight - coords.y;
            drawCheckmark(page1, x, y, 8);
          }
          continue;
        }

        let value = input.value || '';
        if (value) {
          const x = coords.x;
          const y = pdfHeight - coords.y;

          if (input.type === 'textarea') {
            const lines = value.split('\n');
            lines.forEach((line, index) => {
              if (line.trim()) {
                page1.drawText(line, {
                  x: x,
                  y: y - (index * 12),
                  size: 10,
                  font: helveticaFont,
                  color: rgb(0, 0, 0),
                  opacity: 1,
                });
              }
            });
          } else {
            page1.drawText(value, {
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

      const page1SignatureIds = ['s1SignatureOfEmployee', 's2SignatureOfEmployer'];
      for (const signatureId of page1SignatureIds) {
        if (coordinatesOfI9.page1[signatureId]) {
          await embedSignature(pdfDoc, page1, signatureId, coordinatesOfI9.page1[signatureId], pdfHeight, 0.2);
        }
      }

      if (pages.length > 2) {
        const page3 = pages[2];
        const { height: page3Height } = page3.getSize();

        console.log('Processing Page 3...');
        for (const [fieldId, coords] of Object.entries(coordinatesOfI9.page3)) {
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

        console.log('Embedding signatures on Page 3...');
        const page3SignatureIds = [
          's3P1SignatureOfPreparer',
          's3P2SignatureOfPreparer',
          's3P3SignatureOfPreparer',
          's3P4SignatureOfPreparer'
        ];

        for (const signatureId of page3SignatureIds) {
          if (coordinatesOfI9.page3[signatureId]) {
            await embedSignature(pdfDoc, page1, signatureId, coordinatesOfI9.page1[signatureId], pdfHeight, 0.2);
          }
        }
      }

      if (pages.length > 3) {
        const page4 = pages[3];
        const { height: page4Height } = page4.getSize();

        console.log('Processing Page 4...');
        for (const [fieldId, coords] of Object.entries(coordinatesOfI9.page4)) {
          const input = document.getElementById(fieldId);
          if (!input) continue;

          if (input.type === 'checkbox') {
            if (input.checked) {
              const x = coords.x;
              const y = page4Height - coords.y;
              drawCheckmark(page4, x, y, 8);
            }
            continue;
          }

          const value = input.value || '';
          if (value) {
            const x = coords.x;
            const y = page4Height - coords.y;

            page4.drawText(value, {
              x: x,
              y: y,
              size: 10,
              font: helveticaFont,
              color: rgb(0, 0, 0),
              opacity: 1,
            });
          }
        }

        console.log('Embedding signatures on Page 4...');
        const page4SignatureIds = [
          's4P1SignatureOfEmployer',
          's4P2SignatureOfEmployer',
          's4P3SignatureOfEmployer'
        ];

        for (const signatureId of page4SignatureIds) {
          if (coordinatesOfI9.page4[signatureId]) {
            await embedSignature(pdfDoc, page1, signatureId, coordinatesOfI9.page1[signatureId], pdfHeight, 0.2);
          }
        }
      }

      console.log('PDF generation completed, saving...');

      const pdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 100,
        updateFieldAppearances: false,
        compress: true,
      });

      const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
      console.log('Generated PDF size:', (pdfBlob.size / 1024).toFixed(2), 'KB');

      const compressedForDownload = await compressPdf(pdfBlob);
      saveAs(compressedForDownload, 'I-9-Filled.pdf');

      uploadPdfToBackend(pdfBlob);

    } catch (error) {
      console.error('Error filling I-9 PDF:', error);
      alert('Error filling I-9 PDF: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const validateAndPrint = async () => {
    if (isGenerating) {
      toast.info('PDF generation in progress...');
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
      <div className="pdfPageOuter i9p1">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1"> Employment Eligibility Verification</h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <p>OMB No.1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <p className="mt-2 mb-1">
          <strong>
            START HERE: Employers must ensure the form instructions are
            available to employees when completing this form. Employers are
            liable for failing to comply with the requirements for completing
            this form. See below and the{" "}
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
          <strong>ANTI-DISCRIMINATION NOTICE:</strong> All employees can choose
          which acceptable documentation to present for Form I-9. Employers
          cannot ask employees for documentation to verify information in{" "}
          <strong>Section 1</strong>, or specify which acceptable documentation
          employees must present for <strong>Section 2</strong> or Supplement B,
          Reverification and Rehire. Treating employees differently based on
          their citizenship, immigration status, or national origin may be
          illegal.
        </p>
        <div className="pdfTableHead">
          <p>
            <strong>Section 1. Employee Information and Attestation:</strong>{" "}
            Employees must complete and sign Section 1 of Form I-9 no later than
            the <strong>first day of employment</strong>, but not before
            accepting a job offer.{" "}
          </p>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1LastName">Last Name (Family Name)</label>
            <input type="text" id="s1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1FirstName">First Name (Given Name) </label>
            <input type="text" id="s1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1MiddleName">Middle Initial (if any)</label>
            <input type="text" id="s1MiddleName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1OtherLastName">Other Last Names Used (if any)</label>
            <input type="text" id="s1OtherLastName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1Address">Address (Street Number and Name) </label>
            <input type="text" id="s1Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1AptNumber">Apt. Number (if any) </label>
            <input type="text" id="s1AptNumber" className="pdfInput" />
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
            <input type="text" id="s1ZipCode" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s1Dob">Date of Birth (mm/dd/yyyy) </label>
            <input type="text" id="s1Dob" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1UsSSN">U.S. Social Security Number </label>
            <input type="text" id="s1UsSSN" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1EmailAddress">Employee's Email Address</label>
            <input type="text" id="s1EmailAddress" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s1Telephone">Employee's Telephone Number</label>
            <input type="text" id="s1Telephone" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner withText">
            <p>
              <strong>
                I am aware that federal law provides for imprisonment and/or
                fines for false statements, or the use of false documents, in
                connection with the completion of this form. I attest, under
                penalty of perjury, that this information, including my
                selection of the box attesting to my citizenship or immigration
                status, is true and correct.{" "}
              </strong>
            </p>
          </div>
          <div className="pdfTableInputInnerTwo">
            <p>
              Check one of the following boxes to attest to your citizenship or
              immigration status (See page 2 and 3 of the instructions.):
            </p>
            <input type="checkbox" name="citizen" id="UsCitizen" />
            <label className="ms-1 d-inline" for="UsCitizen">
              1. A citizen of the United States
            </label>
            <br />
            <input type="checkbox" name="citizen" id="NonCitizen" />
            <label className="ms-1 d-inline" for="NonCitizen">
              2. A noncitizen national of the United States (See Instructions.)
            </label>
            <div className="d-flex">
              <div>
                {" "}
                <input type="checkbox" name="citizen" id="LawfulPR" />
                <label className="ms-1 d-inline" for="LawfulPR">
                  3. A lawful permanent resident (Enter USCIS or A-Number.)
                </label>
              </div>
              <div>
                <input type="text" id="s1LawfulPR" className="pdfInput ms-2" />
              </div>
            </div>
            <div className="d-flex">
              <div>
                {" "}
                <input type="checkbox" name="citizen" id="AlienAuth" />
                <label className="ms-1 d-inline" for="AlienAuth">
                  4. An alien authorized to work until (exp. date, if any)
                </label>
              </div>
              <div>
                <input type="text" id="s1AlienAuth" className="pdfInput ms-2" />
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
                <input type="text" id="s1USCIS" className="pdfInput" />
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
            <label for="s1SignatureOfEmployee">Signature of Employee </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="s1SignatureOfEmployee"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "50px" }}>Clear</button>
            </div>

          </div>
          <div className="pdfTableInputInner">
            <label for="s1DateToday">Today's Date (mm/dd/yyyy) </label>
            <input type="text" id="s1DateToday" className="pdfInput" />
          </div>
        </div>
        <div className="formBottom">
          <p>
            If a preparer and/or translator assisted you in completing Section
            1, that person MUST complete the <br />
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
            <strong>Section 2. Employer Review and Verification:</strong>{" "}
            Employers or their authorized representative must complete and sign
            Section 2 within three business days after the employee's first day
            of employment, and must physically examine, or examine consistent
            with an alternative procedure authorized by the Secretary of DHS,
            documentation from List A OR a combination of documentation from
            List B and List C. Enter any additional documentation in the
            Additional Information box; see Instructions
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
              <input type="text" id="s2DocumentOneTitle" className="pdfInput" />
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
              <label for="s2DocumentOneNumber">Document Number (if any)</label>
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
              <input type="text" id="s2DocumentTwoTitle" className="pdfInput" />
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
              <label for="s2DocumentTwoNumber">Document Number (if any)</label>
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
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner w-75">
            <p>
              <strong>
                Certification: I attest, under penalty of perjury, that (1) I
                have examined the documentation presented by the above-named
                employee, (2) the above-listed documentation appears to be
                genuine and to relate to the employee named, and (3) to the best
                of my knowledge, the employee is authorized to work in the
                United States.{" "}
              </strong>
            </p>
          </div>
          <div className="pdfTableInputInner justify-content-end">
            <label for="s1FirstDayEmployment">
              First Day of Employment (mm/dd/yyyy):
            </label>
            <input type="text" id="s1FirstDayEmployment" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s2AuthorizedName">
              Last Name, First Name and Title of Employer or Authorized
              Representative{" "}
            </label>
            <input type="text" id="s2AuthorizedName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s2SignatureOfEmployer">
              Signature of Employer or Authorized Representative{" "}
            </label>
            {/* <input
              type="text"
              id="s2SignatureOfEmployer"
              className="pdfInput"
            /> */}

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="240"
                height="100"
                id="s2SignatureOfEmployer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "-12px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s2TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s2TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s2OrganizationName">
              Employer's Business or Organization Name
            </label>
            <input type="text" id="s2OrganizationName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s2EmployerBusiness">
              Employer's Business or Organization Address, City or Town, State,
              ZIP Code
            </label>
            <input type="text" id="s2EmployerBusiness" className="pdfInput" />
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

      <div className="pdfPageOuter i9p2">
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <h4 className="text-center">LISTS OF ACCEPTABLE DOCUMENTS</h4>
        <p className="text-center">
          All documents containing an expiration date must be unexpired.{" "}
        </p>
        <p className="text-center">
          * Documents extended by the issuing authority are considered
          unexpired.
        </p>
        <p className="text-center">
          {" "}
          Employees may present one selection from List A or a
        </p>
        <p className="text-center">
          {" "}
          combination of one selection from List B and one selection from List C
        </p>
        <p className="text-center">
          <strong>
            Examples of many of these documents appear in the Handbook for
            Employers (M-274).{" "}
          </strong>
        </p>
        <table className="table table-bordered border-black mt-2 mb-1">
          <thead>
            <tr>
              <th>
                <p className="text-center">
                  <strong>
                    LIST A<br />
                    Documents that Establish Both Identity and Employment
                    Authorization
                  </strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>OR</strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>
                    LIST B<br />
                    Documents that Establish Identity
                  </strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>AND</strong>
                </p>
              </th>
              <th>
                <p className="text-center">
                  <strong>
                    LIST C<br />
                    Documents that Establish Employment Authorization
                  </strong>
                </p>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>
                <ol>
                  <li>U.S. Passport or U.S. Passport Card</li>
                  <li>
                    Permanent Resident Card or Alien Registration Receipt Card
                    (Form I-551)
                  </li>
                  <li>
                    Foreign passport that contains a temporary I-551 stamp or
                    temporary I-551 printed notation on a machine-readable
                    immigrant visa
                  </li>
                  <li>
                    Employment Authorization Document that contains a photograph
                    (Form I-766)
                  </li>

                  <li>
                    For an individual temporarily authorized to work for a
                    specific employer because of his or her status or parole:
                    <br />
                    <p>a. Foreign passport; and</p>
                    <p>
                      b. Form I-94 or Form I-94A that has the following:
                      <ul>
                        <li>The same name as the passport; and</li>
                        <li>
                          An endorsement of the individual's status or parole as
                          long as that period of endorsement has not yet expired
                          and the proposed employment is not in conflict with
                          any restrictions or limitations identified on the
                          form.
                        </li>
                      </ul>
                    </p>
                  </li>

                  <li>
                    Passport from the Federated States of Micronesia (FSM) or
                    the Republic of the Marshall Islands (RMI) with Form I-94 or
                    Form I-94A indicating nonimmigrant admission under the
                    Compact of Free Association Between the United States and
                    the FSM or RMI
                  </li>
                </ol>
              </td>

              <td></td>

              <td>
                <ol>
                  <li>
                    Driver’s license or ID card issued by a State or outlying
                    possession of the U.S. with a photograph or identifying
                    information (name, date of birth, sex, height, eye color,
                    address)
                  </li>
                  <li>
                    ID card issued by federal, state, or local government
                    agencies with a photograph or identifying information (name,
                    DOB, sex, height, eye color, address)
                  </li>
                  <li>School ID card with a photograph</li>
                  <li>Voter’s registration card</li>
                  <li>U.S. Military card or draft record</li>
                  <li>Military dependent’s ID card</li>
                  <li>U.S. Coast Guard Merchant Mariner Card</li>
                  <li>Native American tribal document</li>
                  <li>
                    Driver’s license issued by a Canadian government authority
                  </li>
                </ol>

                <p className="fw-bold mt-3">
                  For persons under age 18 who are unable to present a document
                  listed above:
                </p>

                <ol start="10">
                  <li>School record or report card</li>
                  <li>Clinic, doctor, or hospital record</li>
                  <li>Day-care or nursery school record</li>
                </ol>
              </td>

              <td></td>

              <td>
                <ol>
                  <li>
                    A Social Security Account Number card, unless the card
                    includes one of the following restrictions:
                    <ul style={{ listStyle: "circle" }}>
                      <li>NOT VALID FOR EMPLOYMENT</li>
                      <li>VALID FOR WORK ONLY WITH INS AUTHORIZATION</li>
                      <li>VALID FOR WORK ONLY WITH DHS AUTHORIZATION</li>
                    </ul>
                  </li>

                  <li>
                    Certification of report of birth issued by the Department of
                    State (Forms DS-1350, FS-545, FS-240)
                  </li>

                  <li>
                    Original or certified copy of birth certificate issued by a
                    State, county, municipal authority, or outlying possession
                    of the U.S. bearing an official seal
                  </li>

                  <li>Native American tribal document</li>

                  <li>U.S. Citizen ID Card (Form I-197)</li>

                  <li>
                    Identification Card for Use of Resident Citizen in the
                    United States (Form I-179)
                  </li>

                  <li>
                    Employment authorization document issued by the Department
                    of Homeland Security
                    <br />
                    For examples, see{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/70-evidence-of-employment-authorization-for-certain-categories"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Section 7
                    </a>
                    and{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/130-acceptable-documents-for-verifying-employment-authorization-and-identity/133-list-c-documents-that-establish-employment-authorization"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Section 13
                    </a>{" "}
                    of the M-274 on{" "}
                    <a
                      href="https://www.uscis.gov/i-9-central"
                      target="_blank"
                      rel="noreferrer"
                    >
                      uscis.gov/i-9-central
                    </a>
                    .
                    <br />
                    The Form I-766, Employment Authorization Document, is a List
                    A, Item Number 4. document, not a List C document.
                  </li>
                </ol>
              </td>
            </tr>
          </tbody>
        </table>
        <h4 className="text-center">Acceptable Receipts</h4>
        <p className="text-center">
          May be presented in lieu of a document listed above for a temporary
          period.
          <br />
          For receipt validity dates, see the M-274.{" "}
        </p>
        <table className="table table-bordered border-black mt-2 mb-1">
          <tbody>
            <tr>
              <td>
                <ul>
                  <li>
                    Receipt for a replacement of a lost, stolen, or damaged List
                    A document.
                  </li>
                  <li>
                    {" "}
                    Form I-94 issued to a lawful permanent resident that
                    contains an I-551 stamp and a photograph of the individual.
                  </li>
                  <li>
                    {" "}
                    Form I-94 with “RE” notation or refugee stamp issued to a
                    refugee.
                  </li>
                </ul>
              </td>
              <td>
                <p className="text-center">
                  <strong>OR</strong>
                </p>
              </td>
              <td>
                <p>
                  Receipt for a replacement of a lost, stolen, or damaged List B
                  document.
                </p>
              </td>
              <td>
                {" "}
                <p className="text-center">
                  <strong>AND</strong>
                </p>
              </td>
              <td>
                <p>
                  Receipt for a replacement of a lost, stolen, or damaged List C
                  document.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="border-bottom border-black pb-1">
          *Refer to the Employment Authorization Extensions page on{" "}
          <a
            href="https://www.uscis.gov/i-9-central/form-i-9-acceptable-documents/employment-authorization-extensions"
            target="_blank"
            rel="noreferrer"
          >
            I-9 Central
          </a>{" "}
          for more information.
        </p>
        <div className="d-flex gap-3 justify-content-between mt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 2 of 4 </p>
        </div>
      </div>

      <div className="pdfPageOuter i9p3">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1">
              {" "}
              Supplement A,
              <br />
              Preparer and/or Translator Certification for Section 1
            </h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <h5 className="mb-0">Supplement A</h5>
            <p>OMB No. 1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3LastName">Last Name (Family Name) from Section 1. </label>
            <input type="text" id="s3LastName" className="pdfInput" />
          </div>

          <div className="pdfTableInputInner">
            <label for="s3FirstName">First Name (Given Name) from Section 1.</label>
            <input type="text" id="s3FirstName" className="pdfInput" />
          </div>

          <div className="pdfTableInputInner">
            <label for="s3MiddleName">Middle initial (if any) from Section 1.</label>
            <input type="text" id="s3MiddleName" className="pdfInput" />
          </div>
        </div>
        <p className="mt-1 mb-2">
          <strong>Instructions:</strong> This supplement must be completed by
          any preparer and/or translator who assists an employee in completing
          Section 1 of Form I-9. The preparer and/or translator must enter the
          employee's name in the spaces provided above. Each preparer or
          translator must complete, sign, and date a separate certification
          area. Employers must retain completed supplement sheets with the
          employee's completed Form I-9.{" "}
        </p>
        <p className="mb-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P1SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="s3P1SignatureOfPreparer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "50px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P1Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P1LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P1LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P1FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P1MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P1Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P1Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1City">City or Town</label>
            <input type="text" id="s3P1City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1State">State</label>
            <input type="text" id="s3P1State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P1ZipCode">ZIP Code</label>
            <input type="text" id="s3P1ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P2SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="s3P2SignatureOfPreparer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "50px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P2Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P2LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P2LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P2FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P2MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P2Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P2Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2City">City or Town</label>
            <input type="text" id="s3P2City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2State">State</label>
            <input type="text" id="s3P2State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P2ZipCode">ZIP Code</label>
            <input type="text" id="s3P2ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P3SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="s3P3SignatureOfPreparer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "50px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P3Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P3LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P3LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P3FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P3MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P3Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P3Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3City">City or Town</label>
            <input type="text" id="s3P3City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3State">State</label>
            <input type="text" id="s3P3State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P3ZipCode">ZIP Code</label>
            <input type="text" id="s3P3ZipCode" className="pdfInput" />
          </div>
        </div>
        <p className="my-2">
          <strong>
            I attest, under penalty of perjury, that I have assisted in the
            completion of Section 1 of this form and that to the best of my
            knowledge the information is true and correct.
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s3P4SignatureOfPreparer">
              Signature of Preparer or Translator
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="s3P4SignatureOfPreparer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "50px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s3P4Date" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P4LastNameFamily">Last Name (Family Name)</label>
            <input type="text" id="s3P4LastNameFamily" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4FirstNameGiven">First Name (Given Name) </label>
            <input type="text" id="s3P4FirstNameGiven" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4MiddleInitial">Middle Initial (if any) </label>
            <input type="text" id="s3P4MiddleInitial" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s3P4Address">Address (Street Number and Name)</label>
            <input type="text" id="s3P4Address" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4City">City or Town</label>
            <input type="text" id="s3P4City" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4State">State</label>
            <input type="text" id="s3P4State" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s3P4ZipCode">ZIP Code</label>
            <input type="text" id="s3P4ZipCode" className="pdfInput" />
          </div>
        </div>
        <div className="d-flex gap-3 justify-content-between mt-4 border-top border-black pt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 3 of 4 </p>
        </div>
      </div>

      <div className="pdfPageOuter i9p4">
        <div className="pdfPageHeadFlex">
          <div className="pdfPageHeadL">
            <img src={seal} alt="seal" />
          </div>
          <div className="pdfPageHeadM">
            <h3 className="mb-1">
              {" "}
              Supplement B,
              <br />
              Reverification and Rehire (formerly Section 3)
            </h3>
            <h5 className="mb-0">Department of Homeland Security</h5>
            <h6 className="mb-0 fw-normal">
              U.S. Citizenship and Immigration Services
            </h6>
          </div>
          <div className="pdfPageHeadR">
            <h5 className="mb-0">USCIS</h5>
            <h5 className="mb-0">Form I-9</h5>
            <h5 className="mb-0">Supplement B</h5>
            <p>OMB No. 1615-0047</p>
            <p>Expires 05/31/2027</p>
          </div>
        </div>
        <div className="pdfSpacer"></div>
        <div className="pdfSmallSpacer mt-1"></div>
        <div className="pdfTableInputFlex">
          <div className="pdfTableInputInner">
            <label for="s4LastName">Last Name (Family Name) from Section 1. </label>
            <input type="text" id="s4LastName" className="pdfInput" />
          </div>

          <div className="pdfTableInputInner">
            <label for="s4FirstName">First Name (Given Name) from Section 1.</label>
            <input type="text" id="s4FirstName" className="pdfInput" />
          </div>

          <div className="pdfTableInputInner">
            <label for="s4MiddleName">Middle initial (if any) from Section 1.</label>
            <input type="text" id="s4MiddleName" className="pdfInput" />
          </div>
        </div>
        <p className="mt-1 mb-2">
          <strong>
            Instructions: This supplement replaces Section 3 on the previous
            version of Form I-9. Only use this page if your employee requires
            reverification, is rehired within three years of the date the
            original Form I-9 was completed, or provides proof of a legal name
            change. Enter the employee's name in the fields above. Use a new
            section for each reverification or rehire. Review the Form I-9
            instructions before completing this page. Keep this page as part of
            the employee's Form I-9 record. Additional guidance can be found in
            the
            <br />
            <a
              href="https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274"
              target="_blank"
              rel="noreferrer"
            >
              Handbook for Employers: Guidance for Completing Form I-9 (M-274)
            </a>
          </strong>
        </p>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P1Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P1LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P1FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1MiddleName">Middle Initial</label>
            <input type="text" id="s4P1MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1DocTitle">Document Title</label>
            <input type="text" id="s4P1DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P1DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P1ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P1NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="240"
                height="100"
                id="s4P1SignatureOfEmployer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "-12px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P1TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P1TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P1AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P1AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P1AlternateDhs" />
              <label for="s4P1AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableHead"></div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P2Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P2LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P2FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2MiddleName">Middle Initial</label>
            <input type="text" id="s4P2MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2DocTitle">Document Title</label>
            <input type="text" id="s4P2DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P2DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P2ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P2NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="240"
                height="100"
                id="s4P2SignatureOfEmployer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "-12px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P2TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P2TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P2AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P2AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P2AlternateDhs" />
              <label for="s4P2AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="pdfTableHead"></div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3Date">Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P3Date" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3LastName">Last Name (Family Name)</label>
            <input type="text" id="s4P3LastName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3FirstName">First Name (Given Name) </label>
            <input type="text" id="s4P3FirstName" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3MiddleName">Middle Initial</label>
            <input type="text" id="s4P3MiddleName" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            Reverification: If the employee requires reverification, your
            employee can choose to present any acceptable List A or List C
            documentation to show continued employment authorization. Enter the
            document information in the spaces below.
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3DocTitle">Document Title</label>
            <input type="text" id="s4P3DocTitle" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3DocNumber">Document Number (if any) </label>
            <input type="text" id="s4P3DocNumber" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3ExpirationDate">
              Expiration Date (if any) (mm/dd/yyyy)
            </label>
            <input type="text" id="s4P3ExpirationDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableHead">
          <p>
            <strong>
              I attest, under penalty of perjury, that to the best of my
              knowledge, this employee is authorized to work in the United
              States, and if the employee presented documentation, the
              documentation I examined appears to be genuine and to relate to
              the individual who presented it.
            </strong>
          </p>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3NameOfEmployer">
              Name of Employer or Authorized Representative{" "}
            </label>
            <input type="text" id="s4P3NameOfEmployer" className="pdfInput" />
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3SignatureOfEmployer">
              Signature of Employer or Authorized Representative
            </label>

            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="240"
                height="100"
                id="s4P3SignatureOfEmployer"
              ></canvas>
              <button type="button" className="clear-signature" style={{ top: "-8px", right: "-12px" }}>Clear</button>
            </div>
          </div>
          <div className="pdfTableInputInner">
            <label for="s4P3TodayDate">Today's Date (mm/dd/yyyy)</label>
            <input type="text" id="s4P3TodayDate" className="pdfInput" />
          </div>
        </div>
        <div className="pdfTableInputFlex border-top border-black">
          <div className="pdfTableInputInner">
            <label for="s4P3AdditionalInformation">
              Additional Information (Initial and date each notation.){" "}
            </label>
            <input
              type="text"
              id="s4P3AdditionalInformation"
              className="pdfInput"
            />
          </div>
          <div className="pdfTableInputInner">
            <div className="p-1 d-flex align-items-start">
              <input type="checkbox" name="" id="s4P3AlternateDhs" />
              <label for="s4P3AlternateDhs" className="d-inline ms-1">
                Check here if you used an alternative procedure authorized by
                DHS to examine documents.
              </label>
            </div>
          </div>
        </div>
        <div className="d-flex gap-3 justify-content-between mt-4 border-top border-black pt-1">
          <p>Form I-9 Edition 01/20/25</p>
          <p>Page 4 of 4 </p>
        </div>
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

export default I9Form;
