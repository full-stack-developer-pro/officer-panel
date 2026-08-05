import React, { useRef, useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import logo from "../images/logo.png";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { saveAs } from "file-saver";
import * as pdfjsLib from "pdfjs-dist";
import { coordinatesOfEmployeeRecord } from "../services/coordinates";
import { toast } from "react-toastify";
import DataService from "../services/data.service";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js`;

const EmployeeRecord = () => {
  const userId = JSON.parse(localStorage.getItem("userId"));
  const signaturePadsRef = useRef([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [originalPdf, setOriginalPdf] = useState(null);

  useEffect(() => {
    loadOriginalPdf();
  }, []);

  const loadOriginalPdf = async () => {
    try {
      const response = await fetch("/Employee Record Book.pdf");
      const pdfBytes = await response.arrayBuffer();
      setOriginalPdf(pdfBytes);
    } catch (error) {
      console.error("Error loading original PDF:", error);
    }
  };

  useEffect(() => {
    signaturePadsRef.current.forEach((canvas) => {
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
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
        e.touches?.[0].clientX - canvas.getBoundingClientRect().left;

      const getY = (e) =>
        e.offsetY ||
        e.touches?.[0].clientY - canvas.getBoundingClientRect().top;

      canvas.addEventListener("mousedown", startDrawing);
      canvas.addEventListener("mousemove", draw);
      canvas.addEventListener("mouseup", stopDrawing);
      canvas.addEventListener("mouseout", stopDrawing);

      canvas.addEventListener("touchstart", startDrawing);
      canvas.addEventListener("touchmove", draw);
      canvas.addEventListener("touchend", stopDrawing);

      const clearBtn = canvas.parentElement?.querySelector(".clear-signature");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
      }
    });
  }, []);

  const uploadPdfToBackend = async (pdfBlob) => {
    try {
      const formData = new FormData();

      const pdfFile = new File([pdfBlob], "employee-record.pdf", {
        type: "application/pdf",
      });

      formData.append("employeeRecord", pdfFile);

      const response = await DataService.uploadDocument(userId, formData);
      if (response.status === 200) {
        toast.success("PDF saved successfully!");
      }
    } catch (error) {
      console.error("Error uploading PDF:", error);
      toast.error("PDF generated but upload failed. Please try again.");
    }
  };

  const fillOriginalPdf = async () => {
    if (!originalPdf) {
      toast.error(
        "Original PDF not loaded! Please refresh the page or check your internet connection.",
      );
      return;
    }

    setIsGenerating(true);

    try {
      const pdfDoc = await PDFDocument.load(originalPdf);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBoldFont = await pdfDoc.embedFont(
        StandardFonts.HelveticaBold,
      );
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

      const drawFilledCircle = (page, x, y, size = 6) => {
        page.drawCircle({
          x: x + size / 2,
          y: y + size / 2,
          size: size / 2 - 1,
          color: rgb(0, 0, 0),
        });
      };

      for (const [pageKey, pageCoords] of Object.entries(
        coordinatesOfEmployeeRecord,
      )) {
        const pageNumber = parseInt(pageKey.replace("page", "")) - 1;
        if (pageNumber >= pages.length) continue;

        const pdfPage = pages[pageNumber];
        const { width: pdfWidth, height: pdfHeight } = pdfPage.getSize();

        for (const [fieldId, coords] of Object.entries(pageCoords)) {
          const input = document.getElementById(fieldId);
          if (!input) continue;

          let value = "";
          let isBold = false;
          let fontSize = 10;

          if (input.type === "radio") {
            if (input.checked) {
              if (pageNumber === 1) {
                if (
                  fieldId === "employeeTypeFullTime" ||
                  fieldId === "employeeTypePartTime" ||
                  fieldId === "drivingCompanyVehicleYes" ||
                  fieldId === "drivingCompanyVehicleNo" ||
                  fieldId === "dmvPullProgramYes" ||
                  fieldId === "dmvPullProgramNo"
                ) {
                  const x = coords.x;
                  const y = pdfHeight - coords.y;
                  drawFilledCircle(pdfPage, x, y, 6);
                  continue;
                }
              } else if (pageNumber === 8) {
                if (
                  fieldId === "p9ResultPositive" ||
                  fieldId === "p9ResultNegative"
                ) {
                  const x = coords.x;
                  const y = pdfHeight - coords.y;
                  drawCheckmark(pdfPage, x, y, 8);
                  continue;
                }
              } else if (pageNumber === 14) {
                let textValue = "";
                if (input.id.toLowerCase().includes("yes")) {
                  textValue = "Yes";
                } else if (input.id.toLowerCase().includes("no")) {
                  textValue = "No";
                }

                if (textValue) {
                  const x = coords.x;
                  const y = pdfHeight - coords.y;

                  pdfPage.drawText(textValue, {
                    x: x,
                    y: y,
                    size: fontSize,
                    font: helveticaFont,
                    color: rgb(0, 0, 0),
                  });
                }
                continue;
              } else {
                if (
                  input.value === "yes" ||
                  input.id.toLowerCase().includes("yes")
                ) {
                  value = "Yes";
                } else if (
                  input.value === "no" ||
                  input.id.toLowerCase().includes("no")
                ) {
                  value = "No";
                } else {
                  value = "X";
                }
              }
            }
          } else if (input.type === "checkbox") {
            if (input.checked) {
              const x = coords.x;
              const y = pdfHeight - coords.y;
              drawCheckmark(pdfPage, x, y, 8);
              continue;
            }
          } else {
            value = input.value || "";
          }

          if (value) {
            const x = coords.x;
            const y = pdfHeight - coords.y;

            pdfPage.drawText(value, {
              x: x,
              y: y,
              size: fontSize,
              font: isBold ? helveticaBoldFont : helveticaFont,
              color: rgb(0, 0, 0),
            });
          }
        }
      }

      const signatureScaleFactor = 0.2;

      for (const [pageKey, pageCoords] of Object.entries(
        coordinatesOfEmployeeRecord,
      )) {
        const pageNumber = parseInt(pageKey.replace("page", "")) - 1;
        if (pageNumber >= pages.length) continue;

        const pdfPage = pages[pageNumber];
        const { width: pdfWidth, height: pdfHeight } = pdfPage.getSize();

        for (const [fieldId, coords] of Object.entries(pageCoords)) {
          const canvas = document.getElementById(fieldId);
          if (!canvas || !canvas.classList.contains("signature-pad")) {
            continue;
          }

          try {
            const ctx = canvas.getContext("2d");
            const imageData = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            );
            const hasSignature = imageData.data.some(
              (channel) => channel !== 0,
            );

            if (!hasSignature) {
              continue;
            }

            const dataUrl = canvas.toDataURL("image/png");
            const pngImage = await pdfDoc.embedPng(dataUrl);

            const x = coords.x;
            const y = pdfHeight - coords.y;

            const originalWidth = canvas.width;
            const originalHeight = canvas.height;
            const scaledWidth = originalWidth * signatureScaleFactor;
            const scaledHeight = originalHeight * signatureScaleFactor;

            pdfPage.drawImage(pngImage, {
              x: x,
              y: y,
              width: scaledWidth,
              height: scaledHeight,
            });
          } catch (e) {
            console.warn(`Failed to embed signature ${fieldId}:`, e);
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      saveAs(
        new Blob([pdfBytes], { type: "application/pdf" }),
        "Employee Record Book Filled.pdf",
      );

      uploadPdfToBackend(
        new Blob([pdfBytes], { type: "application/pdf" }),
        "employeeRecord",
      );
    } catch (error) {
      console.error("Error filling PDF:", error);
      alert("Error filling PDF: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const validateForm = () => {
    const requiredFields = [
      { id: "name", label: "Name" },
      { id: "dayPhone", label: "Day Phone" },
      { id: "address", label: "Address" },
      { id: "birthDate", label: "Birth Date" },
      { id: "socialSecurity", label: "Social Security #" },
      { id: "guardCard", label: "Guard Card #" },
      { id: "driverId", label: "Driver License/ ID #" },
      { id: "p3Initial1", label: "Initial 1" },
      { id: "p3Initial2", label: "Initial 2" },
      { id: "p3Initial3", label: "Initial 3" },
      { id: "p3Initial4", label: "Initial 4" },
      { id: "p3Initial5", label: "Initial 5" },
      { id: "p3Initial6", label: "Initial 6" },
      { id: "p3Initial7", label: "Initial 7" },
      { id: "p3Initial8", label: "Initial 8" },
      { id: "p3Initial9", label: "Initial 9" },
      { id: "p3Initial10", label: "Initial 10" },
      { id: "p3Initial11", label: "Initial 11" },
      { id: "p3Initial12", label: "Initial 12" },
      { id: "p3Initial13", label: "Initial 13" },
      { id: "p3Initial14", label: "Initial 14" },
      { id: "p3Initial15", label: "Initial 15" },
      { id: "p3Initial16", label: "Initial 16" },
      { id: "p4Initial17", label: "Initial 17" },
      { id: "p4Initial18", label: "Initial 18" },
      { id: "p4Initial19", label: "Initial 19" },
      { id: "p4Initial20", label: "Initial 20" },
      { id: "p4Initial20a", label: "Initial 20a" },
      { id: "p4Initial20b", label: "Initial 20b" },
      { id: "p4Initial20c", label: "Initial 20c" },
      { id: "p4Initial21", label: "Initial 21" },
      { id: "p4Initial22", label: "Initial 22" },
      { id: "p4Initiala1", label: "Initial a1" },
      { id: "p4Initiala2", label: "Initial a2" },
      { id: "p4Initiala3", label: "Initial a3" },
      { id: "p4Initiala4", label: "Initial a4" },
      { id: "p4Initiala5", label: "Initial a5" },
      { id: "p5Initiala6", label: "Initial a6" },
      { id: "p5Initiala7", label: "Initial a7" },
      { id: "p5Initiala8", label: "Initial a8" },
      { id: "p5Initiala9", label: "Initial a9" },
      { id: "p5Initiala10", label: "Initial a10" },
      { id: "p5Initiala11", label: "Initial a11" },
      { id: "p5Initiala12", label: "Initial a12" },
      { id: "p5Initiala13", label: "Initial a13" },
      { id: "p5Initiala14", label: "Initial a14" },
      { id: "p5Initiala15", label: "Initial a15" },
      { id: "p5Initialb1", label: "Initial b1" },
      { id: "p5Initialb2", label: "Initial b2" },
      { id: "p5Initialb3", label: "Initial b3" },
      { id: "p5Initialb4", label: "Initial b4" },
      { id: "p6EmployeeDate", label: "Date" },
      { id: "p6EmployeeDateRes", label: "Date" },
      { id: "p6RestName", label: "Name" },
      { id: "p6RestNameTwo", label: "Name" },
      { id: "p7AtWillName", label: "Name" },
      { id: "p7EmployeeDateAtWill", label: "Date" },
      { id: "p9DrugTestDate", label: "Date" },
      { id: "p9DrugTestPrintName", label: "Print Name" },
      { id: "p10DrugFreeDate", label: "Date" },
      { id: "p10DrugFreePrintName", label: "Print Employee Name" },
      { id: "p11TelephonePolicyInitials", label: "Initials" },
      { id: "p11TelephonePolicyName", label: "Name" },
      { id: "p11TelephoneDate", label: "Date" },
      { id: "p11ReportInjuryName", label: "Name" },
      { id: "p11ReportInjuryDate", label: "Date" },
      { id: "p13HarassPrintName", label: "Print Name" },
      { id: "p13HarassDate", label: "Date" },
      { id: "p14ProbName", label: "Name" },
      { id: "p14ProbDate", label: "Date" },
      { id: "p15PreMedName", label: "Name" },
      { id: "p15PreMedDate", label: "Date" },
      { id: "p17PreAuthorize", label: "Name" },
      { id: "p17PreEmployeeDate", label: "Date" },
      { id: "p18PayrollName", label: "Name" },
      { id: "p18EmployeeDatePayroll", label: "Date" },
      { id: "p20Initial1", label: "Initial 1" },
      { id: "p20Initial2", label: "Initial 2" },
      { id: "p20Initial3", label: "Initial 3" },
      { id: "p20Initial4", label: "Initial 4" },
      { id: "p20Initial5", label: "Initial 5" },
      { id: "p20Initial7", label: "Initial 7" },
      { id: "p20Initial8", label: "Initial 8" },
      { id: "p20Initial9", label: "Initial 9" },
      { id: "p20Initial10", label: "Initial 10" },
      { id: "p20Initial11", label: "Initial 11" },
      { id: "p20Initial12", label: "Initial 12" },
      { id: "p20Initial13", label: "Initial 13" },
      { id: "p20Initial14", label: "Initial 14" },
      { id: "p20Initial15", label: "Initial 15" },
      { id: "p20Initial16", label: "Initial 16" },
      { id: "p20Initial17", label: "Initial 17" },
      { id: "p20Initial18", label: "Initial 18" },
      { id: "p20Initial19", label: "Initial 19" },
      { id: "p20Initial20", label: "Initial 20" },
      { id: "p20Initial21", label: "Initial 21" },
      { id: "p20Initial22", label: "Initial 22" },
      { id: "p22DisciplinaryName", label: "Name" },
      { id: "p22EmployeeDateDisciplinary", label: "Date" },
      { id: "p22ConfEmployeeName", label: "Employee Name" },
      { id: "p22Initial1", label: "Initial 1" },
      { id: "p22Initial11", label: "Initial 1.1" },
      { id: "p23Initial12", label: "Initial 1.2" },
      { id: "p23Initial13", label: "Initial 1.3" },
      { id: "p23Initial2", label: "Initial 2" },
      { id: "p23Initial21", label: "Initial 2.1" },
      { id: "p23Initial3", label: "Initial 3" },
      { id: "p23Initial31", label: "Initial 3.1" },
      { id: "p23Initial32", label: "Initial 3.2" },
      { id: "p23Initial33", label: "Initial 3.3" },
      { id: "p23Initial34", label: "Initial 3.4" },
      { id: "p23ConfidentialityName", label: "Name" },
      { id: "p23EmployeeDateConfidentiality", label: "Date" },
      { id: "p26MediationName", label: "Name" },
      { id: "p26EmployeeDateMediation", label: "Date" },
      { id: "p27OutsideName", label: "Name" },
      { id: "p27EmployeeDateOutside", label: "Date" },
      { id: "p27EmployeeDateOnDuty", label: "Date" },
      { id: "p28UniformName", label: "Name" },
      { id: "p28UniformDate", label: "Date" },
      { id: "p28UniformEmployeeName", label: "Employee Name" },
      { id: "p28UniformReadName", label: "Name" },
      { id: "p28EmployeeDateUniform", label: "Date" },
      { id: "p29PromAgreeName", label: "Name" },
      // { id: 'p29PromDate', label: 'Date' },
      { id: "p29IssuedDate", label: "Issued Date" },
      { id: "p30IllegalDate", label: "Date" },
      { id: "p31Initial1", label: "Initial 1" },
      { id: "p31Initial2", label: "Initial 2" },
      { id: "p31Initial3", label: "Initial 3" },
      { id: "p31Initial4", label: "Initial 4" },
      { id: "p31Initial5", label: "Initial 5" },
      { id: "p31Initial6", label: "Initial 6" },
      { id: "p31Initial7", label: "Initial 7" },
      { id: "p32Initial1", label: "Initial 1" },
    ];

    let isValid = true;
    let firstErrorField = null;

    requiredFields.forEach((field) => {
      const input = document.getElementById(field.id);
      if (input) {
        if (!input.value.trim()) {
          isValid = false;
          input.style.setProperty("border", "2px solid red", "important");
          input.style.setProperty("background-color", "#ffe6e6", "important");
          if (!firstErrorField) firstErrorField = input;
        } else {
          input.style.removeProperty("border");
          input.style.removeProperty("background-color");
        }
      }
    });

    const signatureIds = [
      "p6EmployeeSignature",
      "p6RestitutionEmployeeSignature",
      "p7EmployeeSignature",
      "p9DrugTestSignature",
      "p10EmployeeSignature",
      "p11EmployeeSignature",
      "p11ReportInjurySignature",
      "p13ReportInjurySignature",
      "p14Signature",
      "p17EmployeeSignature",
      "p18EmployeeSignature",
      "p22EmployeeSignature",
      "p23EmployeeSignature",
      "p26EmployeeSignature",
      "p27EmployeeSignature",
      "p27OnDutyEmployeeSignature",
      "p28EmployeeSignature",
      "p29TopSignature",
      "p29BottomSignature",
      "p30EmployeeSignature",
    ];

    signatureIds.forEach((signatureId) => {
      const signatureCanvas = document.getElementById(signatureId);
      if (signatureCanvas) {
        const ctx = signatureCanvas.getContext("2d");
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
          signatureCanvas.style.setProperty(
            "border",
            "2px solid red",
            "important",
          );
          // Signatures usually don't get background color to avoid obscuring the grid or helper text if present,
          // matching I9/W4 pattern which usually only updates border for canvas.
          if (!firstErrorField) firstErrorField = signatureCanvas;
        } else {
          signatureCanvas.style.removeProperty("border");
        }
      }
    });

    if (!isValid) {
      toast.error("Please fill in all required fields (highlighted in red).");
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: "smooth", block: "center" });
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

    const printButton = document.querySelector(".btn-primary");
    if (printButton) {
      const originalText = printButton.textContent;
      printButton.textContent = "Generating PDF";
      printButton.disabled = true;

      try {
        await fillOriginalPdf();
      } catch (error) {
        console.error("PDF generation failed:", error);
        alert("Failed to generate PDF. Please try again.");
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

  /*
  // --- TEST PREFILL (COMPLETE) ---
  const prefillTestData = () => {
    const fill = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value;
    };
    const check = (id, checked = true) => {
      const el = document.getElementById(id);
      if (el) el.checked = checked;
    };
    const D    = "06/15/2026";
    const NAME = "John Smith";
    const INI  = "JS";

    // Page 1 & 2 - Personal Info
    fill("name",            "John A. Smith");
    fill("addressLine2",    "Apt 4B");
    fill("address",         "1234 Elm Street, Los Angeles, CA 90001");
    fill("dayPhone",        "555-123-4567");
    fill("eveningPhone",    "555-987-6543");
    fill("birthDate",       "01/15/1990");
    fill("socialSecurity",  "123-45-6789");
    fill("guardCard",       "GC-789456");
    fill("guardExpiration", "12/31/2027");
    fill("driverId",        "D1234567");
    fill("driverExpiration","05/01/2028");
    fill("cpr",             "CPR-Certified");
    fill("firstAid",        "First Aid-Certified");
    fill("otherTrainingOne",      "Crowd Control");
    fill("otherTrainingOneDate",  D);
    fill("otherTrainingTwo",      "De-escalation");
    fill("otherTrainingTwoDate",  D);
    check("employeeTypeFullTime");
    check("drivingCompanyVehicleNo");
    check("dmvPullProgramNo");
    fill("branchOfficeUse",        "LA-01");
    fill("classificationOfficeUse","Guard");
    fill("computerOfficerUse",     "SBG-1234");
    fill("dateOfficerUse",         D);
    fill("dateOfHireOfficeUse",    D);
    fill("employeeOfficeUse",      "EMP-0042");
    fill("primaryJobOfficeUse",    "Security Officer");
    fill("startingWageOfficer",    "18.50");
    fill("superVisorOfficerUse",   "Jane Supervisor");
    fill("p34Total",               "8");

    // Page 3 - Initials
    for (let i = 1; i <= 16; i++) fill(`p3Initial${i}`, INI);

    // Page 4 - Initials
    ["p4Initial17","p4Initial18","p4Initial19","p4Initial20","p4Initial20a",
     "p4Initial20b","p4Initial20c","p4Initial21","p4Initial22",
     "p4Initiala1","p4Initiala2","p4Initiala3","p4Initiala4","p4Initiala5"]
      .forEach(id => fill(id, INI));

    // Page 5 - Initials
    ["p5Initiala6","p5Initiala7","p5Initiala8","p5Initiala9","p5Initiala10",
     "p5Initiala11","p5Initiala12","p5Initiala13","p5Initiala14","p5Initiala15",
     "p5Initialb1","p5Initialb2","p5Initialb3","p5Initialb4"]
      .forEach(id => fill(id, INI));

    // Page 6 - Restitution & Restaurant
    fill("p6EmployeeDate",    D);
    fill("p6EmployeeDateRes", D);
    fill("p6RestName",        NAME);
    fill("p6RestNameTwo",     NAME);
    fill("p6WitnessDateRes",  D);

    // Page 7 - At-Will
    fill("p7AtWillName",         NAME);
    fill("p7EmployeeDateAtWill", D);
    fill("p7WitnessDateAtWill",  D);

    // Page 8 - Emergency Contact
    fill("p8EmerEmployeeName",    NAME);
    fill("p8EmerEmployeeAddress", "1234 Elm Street");
    fill("p8EmerEmployeeCity",    "Los Angeles");
    fill("p8EmerEmployeeState",   "CA");
    fill("p8EmerEmployeeZip",     "90001");
    fill("p8EmerEmployeePhone",   "555-123-4567");
    fill("p8NotifyName",          "Mary Smith");
    fill("p8NotifyAddress",       "5678 Oak Avenue");
    fill("p8NotifyCity",          "Pasadena");
    fill("p8NotifyState",         "CA");
    fill("p8NotifyZip",           "91101");
    fill("p8NotifyPhoneHome",     "626-555-1234");
    fill("p8NotifyPhoneWork",     "626-555-5678");
    fill("p8NotifyAlterName",     "Bob Smith");
    fill("p8NotifyAlterAddress",  "9012 Pine Road");
    fill("p8NotifyAlterCity",     "Glendale");
    fill("p8NotifyAlterState",    "CA");
    fill("p8NotifyAlterZip",      "91201");
    fill("p8NotifyAlterPhoneHome","818-555-2222");
    fill("p8NotifyAlterPhoneWork","818-555-3333");

    // Page 9 - Drug Test
    fill("p9DrugTestDate",          D);
    fill("p9DrugTestPrintName",     NAME);
    fill("p9DrugTestSocialSecurity","123-45-6789");
    fill("p9DrugTestCost",          "45.00");
    fill("p9DrugTestWitness",       "Jane Doe");
    check("p9ResultNegative");

    // Page 10 - Drug Free
    fill("p10DrugFreeDate",       D);
    fill("p10DrugFreeDateTwo",    D);
    fill("p10DrugFreePrintName",  NAME);
    fill("p10DrugFreeBranchName", "Downtown Branch");

    // Page 11 - Telephone / Injury
    fill("p11TelephonePolicyInitials", INI);
    fill("p11TelephonePolicyName",     NAME);
    fill("p11TelephoneDate",           D);
    fill("p11ReportInjuryName",        NAME);
    fill("p11ReportInjuryDate",        D);

    // Page 13 - Harassment
    fill("p13HarassPrintName", NAME);
    fill("p13HarassDate",      D);
    fill("p13HarassBranch",    "Los Angeles");

    // Page 14 - Probation
    fill("p14ProbName", NAME);
    fill("p14ProbDate", D);

    // Page 15 - Pre-Employment Medical
    fill("p15PreMedName",         NAME);
    fill("p15PreMedSSN",          "123-45-6789");
    fill("p15PreMedJobTitle",     "Security Officer");
    fill("p15PreMedWorkLocation", "Downtown Plaza");
    fill("p15PreMedDate",         D);
    fill("p15PrePostponed",       "N/A");
    fill("p15PreExplain",         "None");
    ["Accidents","Allergy","Ankles","Arthritis","Asthma","BackInjury",
     "BackTrouble","BloodPressure","Breath","BrokenBones","ChestPain",
     "Colds","ColorBlind","Cough","Diabetes","Dizzy","Epilepsy","EyeLoss",
     "HeadAche","Head","HearLoss","HeartAttack","Hepatitis","Hernia",
     "Indigestion","KidneyTrouble","KneeInjury","Nervous","Operations",
     "PainfulKnee","PainfulPassage","PainfulShoulder","PoundingHeart",
     "SkinRashes","SportsInjury","Tuber","Ulcers","Varicose",
     "VehicularAccident","Vomiting"]
      .forEach(c => check(`p15Pre${c}No`));

    // Page 16 - Medical History
    fill("p16PreAlcohal",        "None");
    fill("p16PreAnyMedical",     "None");
    fill("p16PreCompensation",   "None");
    fill("p16PreMedications",    "None");
    fill("p16PrePersonalInjury", "None");
    fill("p16PreWalking",        "Normal");
    check("p16PreFireExtinguisherNo");

    // Page 17 - Pre-Authorization
    fill("p17PreAuthorize",            NAME);
    fill("p17PreEmployeeDate",         D);
    fill("p17PreNameAndAddress",       "Dr. Jane Doe, 123 Medical Blvd, LA");
    fill("p17PreLastPhysicalExam",     "01/2024");
    fill("p17PreAffectHealth",         "None");
    fill("p17PreEmploymentPermission", "N/A");
    fill("p17PrePension",              "N/A");

    // Page 18 - Payroll / On-Call
    fill("p18PayrollName",         NAME);
    fill("p18EmployeeDatePayroll", D);
    fill("p18WitnessDatePayroll",  D);
    fill("p18OnCallName",          NAME);
    fill("p18OnCallDate",          D);

    // Page 20 - Initials
    for (let i = 1; i <= 22; i++) fill(`p20Initial${i}`, INI);

    // Page 22 - Disciplinary
    fill("p22DisciplinaryName",         NAME);
    fill("p22EmployeeDateDisciplinary", D);
    fill("p22WitnessDateDisciplinary",  D);
    fill("p22ConfEmployeeName",         NAME);
    fill("p22ConfDayName",              "Monday");
    fill("p22ConfDate",                 "15");
    fill("p22ConfYear",                 "2026");
    ["p22Initial1","p22Initial11"].forEach(id => fill(id, INI));

    // Page 23 - Confidentiality
    ["p23Initial12","p23Initial13","p23Initial2","p23Initial21","p23Initial3",
     "p23Initial31","p23Initial32","p23Initial33","p23Initial34"]
      .forEach(id => fill(id, INI));
    fill("p23ConfidentialityName",         NAME);
    fill("p23EmployeeDateConfidentiality", D);
    fill("p23WitnessDateConfidentiality",  D);

    // Page 26 - Mediation
    fill("p26MediationName",         NAME);
    fill("p26EmployeeDateMediation", D);
    fill("p26WitnessDateMediation",  D);

    // Page 27 - Outside Employment / On-Duty
    fill("p27OutsideName",         NAME);
    fill("p27EmployeeDateOutside", D);
    fill("p27WitnessDateOutside",  D);
    fill("p27OnDutyLocation",      "Downtown Plaza");
    fill("p27OnDutyDayName",       "Monday");
    fill("p27OnDutyDate",          "15");
    fill("p27OnDutyYear",          "2026");
    fill("p27EmployeeDateOnDuty",  D);
    fill("p27WitnessDateOnDuty",   D);

    // Page 28 - Uniform Appearance
    fill("p28UniformName",         NAME);
    fill("p28UniformDate",         D);
    fill("p28UniformDivision",     "Security");
    fill("p28UniformSecurity",     "Downtown Division");
    fill("p28UniformEmployeeName", NAME);
    fill("p28UniformReadName",     NAME);
    fill("p28EmployeeDateUniform", D);
    fill("p28WitnessDateUniform",  D);

    // Page 29 - Equipment Issuance
    fill("p29EmpName",     NAME);
    fill("p29EmpAddress",  "1234 Elm Street");
    fill("p29EmpCity",     "Los Angeles");
    fill("p29EmpState",    "CA");
    fill("p29EmpZip",      "90001");
    fill("p29EmpPosition", "Security Officer");
    fill("p29EmpSite",     "Downtown Plaza");
    fill("p29EmpDate",     D);
    check("p29CatUniformApparel");
    check("p29CatDutyGear");
    check("p29CatCommEquip");
    const equipData = [
      ["Uniform Apparel","Uniform Shirt","Short sleeve, navy blue","Navy/L","New","1","45.00"],
      ["Duty Gear","Belt & Holster","Leather duty belt","Black/OS","New","1","120.00"],
      ["Communication","Radio","Motorola XT","Black/OS","New","1","250.00"],
    ];
    for (let i = 1; i <= 8; i++) {
      const d = equipData[i-1] || [];
      fill(`p29ItemCat${i}`,        d[0] || "");
      fill(`p29ItemName${i}`,       d[1] || "");
      fill(`p29ItemDesc${i}`,       d[2] || "");
      fill(`p29ItemColor${i}`,      d[3] || "");
      fill(`p29ItemCond${i}`,       d[4] || "");
      fill(`p29ItemQty${i}`,        d[5] || "");
      fill(`p29ItemValue${i}`,      d[6] || "");
      fill(`p29ItemDateIssued${i}`, d[0] ? D : "");
      fill(`p29ItemInitial${i}`,    d[0] ? INI : "");
    }
    fill("p29EmpRespInitial", INI);

    // Page 30 - Return of Property & Illegal Detention
    fill("p30ReturnInitial",    INI);
    fill("p30FailureInitial",   INI);
    fill("p30DeductionInitial", INI);
    fill("p30EmpSignDate",      D);
    fill("p30SupSignDate",      D);
    fill("p30IllegalDate",      D);
    fill("p30IllegalWitness",   "Jane Doe");

    // Page 31 - Report Characteristics
    for (let i = 1; i <= 7; i++) fill(`p31Initial${i}`, INI);

    // Page 32 - Report Structure
    fill("p32Initial1", INI);

    // Page 35 - Daily Activity Report
    fill("p35DailyReportDate",       D);
    fill("p35DailyReportClient",     "Security Base Group");
    fill("p35DailyReportShiftFrom",  "07:00");
    fill("p35DailyReportShiftTo",    "15:00");
    fill("p35DailyReportSupervisor", "Jane Supervisor");
    fill("p35DailyReportDispatcher", "Tom Dispatch");
    fill("p35DailyReportOffice",     "LA-01");
    fill("p35OfficerNamePrint",      NAME);
    fill("p35SignedBy",              NAME);
    fill("p35EquipmentReceived",     "Radio, Flashlight");
    fill("p35CheckoutSupervisor",    "Jane Supervisor");
    fill("p35CheckoutDispatcher",    "Tom Dispatch");
    fill("p35CheckoutOffice",        "LA-01");
    check("p35InstructionsYes1"); check("p35LightsYes1");
    check("p35FireDoorsYes1");    check("p35FireHazardsYes1");
    check("p35SafetyHazardsYes1");check("p35GuardShackYes2");
    check("p35LaundryYes2");      check("p35NoiseYes2");
    check("p35EquipmentYes2");    check("p35DefectiveYes3");
    check("p35KeyYes3");          check("p35ParkingYes3");
    check("p35PropertyYes3");
    const times = ["07:00","07:30","08:00","08:30","09:00","09:30",
                   "10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00"];
    const descs = [
      "Commenced patrol of perimeter",
      "Checked all entry points - secure",
      "Assisted visitor at main gate",
      "Completed foot patrol - south wing",
      "Monitored CCTV - no incidents",
      "Completed foot patrol - north wing",
      "Lunch break",
      "Resumed patrol - east wing",
      "Checked parking lot - all clear",
      "Responded to noise complaint - resolved",
      "Completed foot patrol - west wing",
      "End-of-shift report preparation",
      "Shift handover to relief officer",
    ];
    times.forEach((t, i) => {
      fill(`p35ActivityTime${i+1}`, t);
      if (descs[i]) fill(`p35ActivityDescription${i+1}`, descs[i]);
    });

    // Page 36 - Incident Report
    fill("p36IncidentClientName",        "Downtown Plaza");
    fill("p36IncidentClientLocation",    "1234 Main Street, Los Angeles, CA");
    fill("p36IncidentLocationSpecific",  "South Parking Lot");
    fill("p36IncidentType",              "Suspicious Vehicle");
    fill("p36IncidentOccurredDateTime",  D + " 10:45");
    fill("p36IncidentReportedDateTime",  D + " 10:50");
    fill("p36ActionTaken",
      "Officer observed a vehicle parked in restricted area. " +
      "Dark blue Toyota Camry, CA plate 7ABC123. Owner not located. " +
      "Property management notified. Tow truck called at 11:05.");
    fill("p36InvolvedFirstName1",   "Michael");
    fill("p36InvolvedMiddleName1",  "J.");
    fill("p36InvolvedLastName1",    "Johnson");
    fill("p36InvolvedBusAddress1",  "456 Commerce Blvd, LA");
    fill("p36InvolvedPhone1",       "310-555-9900");
    fill("p36InvolvedResAddress1",  "789 Sunset Drive, LA");
    fill("p36InvolvedBusPhone1",    "310-555-0011");
    fill("p36InvolvedFirstName2",   "Sarah");
    fill("p36InvolvedMiddleName2",  "K.");
    fill("p36InvolvedLastName2",    "Davis");
    fill("p36InvolvedBusAddress2",  "321 Industry Way, LA");
    fill("p36InvolvedBusPhone2",    "213-555-7788");
    fill("p36PoliceNotifiedTime",   "11:00");
    fill("p36PoliceArrivedTime",    "11:20");
    fill("p36PoliceRoutedName",     "LAPD");
    fill("p36PoliceRoutedDate",     D);
    fill("p36PoliceComments",       "Officers responded, case #2026-5541");
    fill("p36SupervisorNotifiedTime","10:52");
    fill("p36SupervisorArrivedTime", "11:05");
    fill("p36SupervisorRoutedName",  "Jane Supervisor");
    fill("p36SupervisorRoutedDate",  D);
    fill("p36SupervisorComments",    "Supervisor on-site, approved tow");
    fill("p36AmbulanceRoutedName",  "N/A");
    fill("p36AmbulanceRoutedDate",  "N/A");
    fill("p36AmbulanceComments",    "Not required");
    fill("p36FireRoutedName",       "N/A");
    fill("p36FireRoutedDate",       "N/A");
    fill("p36FireComments",         "Not required");
    fill("p36OtherRoutedName",      "N/A");
    fill("p36OtherRoutedDate",      "N/A");
    fill("p36OtherComments",        "N/A");

    alert("All fields prefilled successfully!");
  };
  // --- END TEST PREFILL ---
  */

  return (
    <div className="container d-flex align-items-center justify-content-center flex-column p-3 wholeSec">
      <style
        dangerouslySetInnerHTML={{
          __html: `
@import url("https://fonts.googleapis.com/css2?family=PT+Serif:ital,wght@0,400;0,700;1,400;1,700&display=swap");
body { font-family: "PT Serif", serif; background: #eaeaea; }
* { color: #000; }
a { word-break: break-all; }
input, textarea { outline: none; }
.pageSec { width: 794px; min-height: 1123px; height: fit-content; border: 1px solid black; margin-bottom: 20px; padding: 80px 50px; position: relative; background: #fff; }
.pageHead { font-size: 32px; font-weight: 600; text-align: center; }
.pageFoot { position: absolute; bottom: 30px; right: 5%; font-weight: 500; }
.pageFlex { height: 100%; min-height: 1123px; width: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.pageFlex img { border: 1px solid black; padding: 30px 30px 0px 30px; margin-bottom: 50px; }
.pageFlex h1 { font-weight: 500; }
.pageNo { list-style: none; margin: 0; padding: 0; }
.pageNo li { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.pageNo li p { margin: 0; }
.ico { list-style: square; }
.ico li { margin-bottom: 10px; }
.pageUl { list-style: decimal !important; }
.pageUl li { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; list-style: decimal inside; }
.incident-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
.incident-table td, .incident-table th { border: 1px solid black; padding: 4px; background-color: #fff; font-size: 12px; }
.incident-table th { background-color: #dfddddff; }
.incident-header { font-size: 18px; font-weight: bold; margin-top: 20px; }
.incident-details { background-color: #eef2f7; padding: 10px; border: 1px solid #b3c6e7; }
.signature { margin-top: 20px; font-weight: bold; text-align: left; }
.b_input { outline: none; border: none; border-bottom: 1px solid #000; flex: 1; }
.preTable { width: 100%; border-collapse: collapse; }
.preTable td, .preTable th { border: 1px solid black; padding: 4px; background-color: #fff; font-size: 11px; }
.preTableTwo { width: 100%; border-collapse: collapse; }
.preTableTwo td, .preTableTwo th { border: 1px solid black; padding: 4px; background-color: #fff; font-size: 12px; }
@media screen and (max-width: 767px) { a { word-break: break-all; } .pageSec { width: 794px; min-height: 1123px; height: fit-content; border: 1px solid black; margin: 0px auto 20px auto; padding: 80px 50px; position: relative; background: #fff; zoom: calc(100vw / 820); } .pageHead { font-size: 32px; font-weight: 600; text-align: center; } }
.signature-wrapper { display: inline-block; position: relative; margin-bottom: 10px; }
.signature-pad { border: 1px solid #000; background: #fff; cursor: url("https://cdn-icons-png.flaticon.com/16/1828/1828911.png") 0 16, auto; touch-action: none; }
.clear-signature { position: absolute; top: -5px; right: -5px; font-size: 10px; outline: none; border: none; color: #fff; background: rgb(194, 61, 38); }
.signature-label { margin-top: 5px; font-weight: bold; }
@media print { body { margin: 0; } .no-print, .Rtag { display: none; } .pageSec { width: 794px; min-height: fit-content; height: fit-content; border: none; margin-bottom: 20px; padding: 80px 50px; position: relative; background: #fff; } .pageFoot { display: none; } .btn-primary { display: none; } .clear-signature { display: none; } }
@media all { .pageSec { box-sizing: border-box; } input.b_input, textarea { border-bottom: 1px solid #000 !important; background: white !important; color: black !important; } .signature-pad { border: 1px solid #000 !important; background: white !important; } }
@media print { .no-print { display: none !important; } }
      `,
        }}
      />

      <p className="fw-bold text-danger text-center Rtag">
        *All fields are required. Please review your details carefully before
        submitting.
      </p>

      <div className="pageSec p1">
        <div className="pageFlex">
          <img
            src={logo}
            style={{ objectFit: "contain", objectPosition: "center" }}
            alt="SBG Handbook"
          />
          <p className="mb-1">Security Base Group, Inc.</p>
          <h1>Employee Record Book</h1>
          <p className="mb-1">Security Guard</p>
        </div>
      </div>

      <div className="pageSec p2">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">EMPLOYEE RECORD</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Name:
              <input className="b_input" id="name" />
            </p>
            <p className="l_input">
              Address:
              <input className="b_input" id="address" />
            </p>
            <p className="l_input">
              <input className="b_input" id="addressLine2" />
            </p>
            <p className="l_input">
              Social Security #:
              <input className="b_input" id="socialSecurity" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Day Phone:
              <input className="b_input" id="dayPhone" />
            </p>

            <p className="l_input">
              Evening Phone:
              <input className="b_input" id="eveningPhone" />
            </p>
            <p className="l_input">
              Birth Date:
              <input className="b_input" id="birthDate" />
            </p>
          </div>
        </div>
        <h5 className="text-center mb-3">LICENSE & TRAINING INFORMATION</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Guard Card #:
              <input className="b_input" id="guardCard" />
            </p>
            <p className="l_input">
              Driver License/ ID #:
              <input className="b_input" id="driverId" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Expiration Date:
              <input className="b_input" id="guardExpiration" />
            </p>
            <p className="l_input">
              Expiration Date:
              <input className="b_input" id="driverExpiration" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              First Aid:
              <input className="b_input" id="firstAid" />
              CPR:
              <input className="b_input" id="cpr" />
            </p>
          </div>
        </div>
        <p>
          <u>OTHER TRAINING:</u>
        </p>
        <div className="row">
          <div className="col-sm-3">
            <p className="l_input">
              1:
              <input className="b_input w-100" id="otherTrainingOne" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              Date:
              <input className="b_input w-100" id="otherTrainingOneDate" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              2:
              <input className="b_input w-100" id="otherTrainingTwo" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              Date:
              <input className="b_input w-100" id="otherTrainingTwoDate" />
            </p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 border border-dark p-2">
          FOR OFFICE USE ONLY
        </h5>
        <div className="row">
          <div className="col-sm-3">
            <h6>â—‹ NEW</h6>
          </div>
          <div className="col-sm-3">
            <h6>â—‹ REHIRE</h6>
          </div>
          <div className="col-sm-3">
            <h6>â—‹ ADDRESS CHANGE</h6>
          </div>
          <div className="col-sm-3">
            <h6>â—‹ UPDATE</h6>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              EMPLOYEE #<input className="b_input" id="employeeOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              BRANCH:
              <input className="b_input" id="branchOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              COMPUTER OPR. INITIALS:
              <input className="b_input" id="computerOfficerUse" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              Date of Hire:
              <input className="b_input" id="dateOfHireOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Classification:
              <input className="b_input" id="classificationOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Supervisor (Division):
              <input className="b_input" id="superVisorOfficerUse" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              Primary Job Site:
              <input className="b_input" id="primaryJobOfficeUse" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-5">
            <p className="l_input mb-0">Employee Type:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="employeeTypeFullTime">Full time</label>{" "}
              <input
                type="radio"
                name="employeeType"
                id="employeeTypeFullTime"
              />
            </p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="employeeTypePartTime">Part time</label>{" "}
              <input
                type="radio"
                name="employeeType"
                id="employeeTypePartTime"
              />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-5">
            <p className="l_input mb-0">Driving Company Vehicle:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="drivingCompanyVehicleYes">Yes</label>{" "}
              <input
                type="radio"
                name="drivingCompanyVehicle"
                id="drivingCompanyVehicleYes"
              />
            </p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="drivingCompanyVehicleNo">No</label>{" "}
              <input
                type="radio"
                name="drivingCompanyVehicle"
                id="drivingCompanyVehicleNo"
              />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-5">
            <p className="l_input mb-0">DMV Pull Program Complete:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="dmvPullProgramYes">Yes</label>{" "}
              <input
                type="radio"
                name="dmvPullProgram"
                id="dmvPullProgramYes"
              />
            </p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0 d-flex align-items-center gap-1">
              <label htmlFor="dmvPullProgramNo">No</label>{" "}
              <input type="radio" name="dmvPullProgram" id="dmvPullProgramNo" />
            </p>
          </div>
        </div>

        <div className="row mt-3">
          <div className="col-sm-12">
            <p className="l_input">
              Starting Wage $
              <input className="b_input" id="startingWageOfficer" />
              Date
              <input className="b_input" id="dateOfficerUse" />
            </p>
          </div>
        </div>
        <p className="pageFoot">2</p>
      </div>

      <div className="pageSec p3">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">GENERAL ORDERS</h5>
        <h5 className="mb-3">Please Initial Next to each Item:</h5>
        <p className="mb-0">
          1. I will conduct myself in a manner which reflects highly upon
          Security Base Group, Inc. and myself.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial1" />
        </p>

        <p className="mb-0">
          2. I will use tact and courtesy in every contact with a Client's
          employees and guests. I will not lean against walls or counters or sit
          while on duty, unless otherwise instructed.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial2" />
        </p>

        <p className="mb-0">
          3. I will not smoke or chew gum while standing at post.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial3" />
        </p>

        <p className="mb-0">
          4. I will not fraternize or make idle conversation with a Client's
          employees or guests. I will conduct myself in a business-like manner
          at all times while on duty.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial4" />
        </p>

        <p className="mb-0">
          5. I will report any misconduct by other Security Officers which might
          be detrimental to Security Base Group, Inc. or the Client.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial5" />
        </p>

        <p className="mb-0">
          6. I will not discuss pay, hours, position or complain to the Client
          or his employees. I will ONLY discuss these matters with my Post
          Sergeant, Post Commander or Staff Representative of Security Base
          Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial6" />
        </p>

        <p className="mb-0">
          7. I will only wear my uniform and badges while on duty or traveling
          directly from home to work and work to home.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial7" />
        </p>

        <p className="mb-0">
          8. I will not use or possess intoxicating beverages or illegal drugs
          while on duty, nor will I use them immediately before reporting for
          duty.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial8" />
        </p>

        <p className="mb-0">
          9. I understand I am not a Police Officer and I am prohibited from
          performing regular police work. My primary responsibilities are to
          OBSERVE and REPORT.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial9" />
        </p>

        <p className="mb-0">
          10. I will not have any personal visitors while on duty. Furthermore,
          I will not allow my friends or relatives on post unless authorized by
          a Staff Representative of Security Base Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial10" />
        </p>

        <p className="mb-0">
          11. I will not borrow from or loan money to other Security Officers or
          Client employees.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial11" />
        </p>

        <p className="mb-0">
          12. I am not authorized to accept tips or gifts for services rendered
          while on duty.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial12" />
        </p>

        <p className="mb-0">
          13. I will not read while on duty, except official post instructions,
          orders or regulations.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial13" />
        </p>

        <p className="mb-0">
          14. I will{" "}
          <span style={{ fontSize: "130%" }}>
            <b>
              <u>not sleep on duty</u>
            </b>
          </span>{" "}
          and will quit my post only when properly relieved.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial14" />
        </p>

        <p className="mb-0">
          15. I will pass on to my relief all information and instructions
          received during my tour of duty.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial15" />
        </p>

        <p className="mb-0">
          16. I will request instructions from my Post Sergeant or Post
          Commander in any situation not covered by these General Orders.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input" id="p3Initial16" />
        </p>

        <p className="pageFoot">3</p>
      </div>

      <div className="pageSec p4">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="mb-0">
          17. No telephone calls shall be made from the Client's facility or
          premises except for those directly related to my duties. I expressly
          agree that Security Base Group, Inc. may deduct from my wages the
          costs of all unauthorized telephone calls made by me. Personal cell
          phones or ear pieces are not to be used for personal calls.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial17" />
        </p>

        <p className="mb-0">
          18. I will not allow any unauthorized entry to the post while on duty.
          Unauthorized access would be anyone without valid company badge or
          homeowner identification. A current employee/homeowner must authorize
          and escort any person without I.D. I will follow post commands with
          regards to visitors.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial18" />
        </p>

        <p className="mb-0">
          19. All security officers must have their company identification on
          their person at all times while on duty. Lost identification cards
          will be replaced for a $5.00 charge.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial19" />
        </p>

        <p className="mb-0">
          20. Security Officers will appear on duty with a neat haircut. Males'
          hair must not touch the upper part of the collar and females' hair
          must be worn in a conservative manner. No earrings on males!
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial20" />
        </p>

        <p className="mb-0">
          Moustaches will be neatly trimmed, not to extend below the parallel of
          the lower lip. Handlebar mustaches or goatees are not allowed. Beards
          are not allowed, except with written permission from the Operations
          Manager and/or approved by the Client.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial20a" />
        </p>

        <p className="mb-0">
          Jewelry: A watch and one ring per hand are allowed for men. A watch,
          ring and stud earrings are allowed for women. (No other visible body
          piercings are allowed).
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial20b" />
        </p>

        <p className="mb-0">
          Only white t-shirts are allowed to be worn under uniforms.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial20c" />
        </p>

        <p className="mb-0">
          21. All Security Officers must have a valid Guard Card on their person
          while on duty as a Security Officer for Security Base Group, Inc. Any
          Security Officer who does not have a valid Guard Card will be
          suspended and/or terminated.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initial21" />
        </p>

        <p className="mb-0">
          22. Failure to attend scheduled meetings with Security Base Group,
          Inc. personnel will result in disciplinary action including suspension
          and/or termination.
        </p>
        <p className="l_input fw-bold">
          Initial <input className="b_input" id="p4Initial22" />
        </p>

        <p>
          Furthermore, for your guidance, grounds for disciplinary action and/or
          dismissal include, but are not limited to, the following:
        </p>

        <p className="mb-0">
          1. Destruction, damage, theft, unauthorized removal or use of Security
          Base Group., Client's or fellow employees' property or merchandise,
          including scrap.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initiala1" />
        </p>

        <p className="mb-0">
          2. Inefficient or careless performance of job responsibilities or
          inability to perform duties satisfactorily.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initiala2" />
        </p>

        <p className="mb-0">
          3. Failure to promptly report an on-the-job injury or accident
          involving an employee, customer, visitor, equipment or property to a
          Security Base Group, Inc. Supervisor or Dispatcher.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initiala3" />
        </p>

        <p className="mb-0">
          4. Negligence that results in injury to personnel, visitor or Client.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initiala4" />
        </p>

        <p className="mb-0">
          5. Falsification of records in the transaction of OFFICIAL business.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p4Initiala5" />
        </p>

        <p className="pageFoot">4</p>
      </div>

      <div className="pageSec p5">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="mb-0">
          6. Unauthorized signing or altering of another employee's time sheet
          or recording the time of another employee (as well as allowing the
          same to be done to your time sheet).
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala6" />
        </p>

        <p className="mb-0">
          7. Irregular attendance: Tardiness, unreported or excessive absence,
          failure to request and obtain an approved leave of absence or an
          extension in a timely manner.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala7" />
        </p>

        <p className="mb-0">
          8. Insubordination, including refusal or failure to perform assigned
          work.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala8" />
        </p>

        <p className="mb-0">
          9. Gambling on Security Base Group, Inc. and/or Client facilities.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala9" />
        </p>

        <p className="mb-0">
          10. Fighting or provoking a fight at Security Base, Inc. and/or Client
          facilities or interfering with others in the performance of their
          jobs.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala10" />
        </p>

        <p className="mb-0">
          11. Making malicious, false or derogatory statements that may damage
          the integrity or reputation of Security Base Group, Inc., its clients,
          or employees.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala11" />
        </p>

        <p className="mb-0">12.Abuse of break times and lunch periods.</p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala12" />
        </p>

        <p className="mb-0">
          13. Possession, display or use of explosives, firearms, BB guns,
          pellet guns, batons, mace, handcuffs, sap (blackjack) knives, clubs,
          slingshot, nun-chucks, dirk, dagger or any other dangerous weapons
          considered to be illegal by definition of the California Penal Code,
          while on duty or at any Client and/or Security Base Group, Inc.
          facility.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala13" />
        </p>

        <p className="mb-0">
          14. Leaving the work place without prior authorization. (Abandoning
          post).
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initiala14" />
        </p>

        <p className="mb-0">15. I will not sleep on duty.</p>
        <p className="l_input fw-bold">
          Initial <input className="b_input" id="p5Initiala15" />
        </p>

        <p className="mb-0">
          <b>
            I understand that violation of any of the above regulations may
            result in disciplinary action, suspension from work or
            dismissal{" "}
          </b>{" "}
          from employment with Security Base Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initialb1" />
        </p>

        <p className="mb-0">
          I understand that all equipment issued or passed on to me during my
          shift is my responsibility. I expressly agree that Security Base
          Group, Inc. may deduct from my wages the costs of all destruction,
          damage or theft that occurs to equipment which I am responsible for. I
          also expressly authorize Security Base Group, Inc. to deduct for any
          wages that cannot be billed to the Client as a result of my failure to
          perform documented clock rounds as required by post guidelines.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initialb2" />
        </p>

        <p className="mb-0">
          I understand that my pay is determined by the client's pay scale (if
          permanently assigned to a client account), rover pay scale (if
          assigned and comply with rover agreement) or it will be at State
          minimum wage/hour if neither applies.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initialb3" />
        </p>

        <p className="mb-0">
          I understand that if I am excluded from my post or I am not working at
          a post I will call the scheduling department within three (3) days for
          reassignment. Furthermore, if I refuse work or do not accept work
          offered within a period of one week, then I understand I can be
          terminated for refusing to accept work.
        </p>
        <p className="l_input fw-bold mb-0">
          Initial <input className="b_input mb-0" id="p5Initialb4" />
        </p>

        <p className="pageFoot">5</p>
      </div>

      <div className="pageSec p6">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>
          I have read and fully understand Security Base Group, Inc.'s General
          Orders as stated above. I also agree to adhere to the above General
          Orders at all times.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p6EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input fw-bold mb-0">
              Date <input className="b_input mb-0" id="p6EmployeeDate" />
            </p>
          </div>
        </div>
        <p className="pageFoot">6</p>

        <div className="p7">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h5 className="text-center mb-3">Restitution agreement</h5>
          <p className="l_input">
            I, <input className="b_input mb-0" id="p6RestName" /> agree to pay
            restitution for any charges or fees (i.e. telephone charges, lost or
            damaged uniform items and/or failure to return uniforms issued)
            incurred during my employment with Security Base Group, Inc.
            <br />
            If the charges or fees are discovered after my departure from the
            company (either by voluntary resignation or termination), Security
            Base Group, Inc. is to notify me by mail at my last known address of
            the charges or fees. If I fail to respond to the correspondence
            within two (2) weeks, Security Base Group, Inc. shall have the right
            to pursue all legal recourse. If Security Base Group, Inc. is forced
            to pursue collection of restitution by legal means, I will be
            subject to payment of all appropriate court costs and attorneys'
            fees as a result thereof and surrender the right to reclaim any
            deposits from Security Base Group, Inc.
          </p>
          <p className="l_input">
            I, <input className="b_input mb-0" id="p6RestNameTwo" /> , have read
            and understand the restitution policy.
          </p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p6RestitutionEmployeeSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p6RestitutionWitnessSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Witness Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input">
                <input className="b_input mb-0" id="p6EmployeeDateRes" />
                <br />
                Date
              </p>
            </div>
            <div className="col-sm-6">
              <p className="l_input">
                <input className="b_input mb-0" id="p6WitnessDateRes" />
                <br />
                Date
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pageSec p7">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">AT-WILL EMPLOYMENT</h5>
        <p className="l_input">
          Employees of Security Base Group, Inc. are at-will employees. Your
          employment may be terminated with or without cause, at any time by
          either you or <br />
          Security Base Group, Inc. Terms and conditions of employment with
          Security Base Group, Inc. may be modified at the sole discretion of
          Security Base Group, Inc. Such modifications must be in writing to
          have any effect.
        </p>
        <p className="l_input">
          Other than the Chairman of the Board or the President of Security Base
          Group, Inc., no one has the authority to make any agreement for
          employment other than for employment at-will or to make any agreement
          limiting Security Base Group, Inc.â€™s discretion to modify the Terms
          and Conditions of employment; any such agreement must be made in
          writing. No implied contract concerning any employment-related
          decision or Term or Condition of employment can be established by any
          other statement, conduct, policy or practice.
        </p>
        <p className="l_input">
          Examples of the types of terms and conditions of employment which are
          the sole discretion of Security Base Group, Inc. include, but are not
          limited to: promotion, demotion, transfers, hiring decisions,
          compensation, benefits, qualifications, discipline, layoff or recall,
          rules, hours and schedules, work assignments, job duties and
          responsibilities, production standards, subcontracting, reduction,
          cessation or expansion of operations, sale, relocation, merger,
          consolidation of operations, determinations concerning the use of
          equipment, methods or facilities or any other terms and conditions
          that Security Base Group , Inc. may determine to be necessary for the
          safe, efficient and economical operation of its business.
        </p>
        <p className="l_input">
          I, <input className="b_input mb-0" id="p7AtWillName" /> , have read
          and understand the At-Will Employment policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p7EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p7WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p7EmployeeDateAtWill" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p7WitnessDateAtWill" />
              <br />
              Date
            </p>
          </div>
        </div>
        <p className="pageFoot">7</p>
      </div>

      <div className="pageSec p8">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">EMERGENCY CONTACT FORM</h5>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">
              Employee Name:{" "}
              <input className="b_input mb-0" id="p8EmerEmployeeName" />
            </p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">
              Phone: <input className="b_input mb-0" id="p8EmerEmployeePhone" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">
              Address:{" "}
              <input className="b_input mb-0" id="p8EmerEmployeeAddress" />
            </p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">
              City: <input className="b_input mb-0" id="p8EmerEmployeeCity" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">
              State: <input className="b_input mb-0" id="p8EmerEmployeeState" />
            </p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">
              Zip: <input className="b_input mb-0" id="p8EmerEmployeeZip" />
            </p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 fw-bold">
          IN CASE OF EMERGENCY, PLEASE NOTIFY:
        </h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              1. Name: <input className="b_input mb-0" id="p8NotifyName" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Phone(home):{" "}
              <input className="b_input mb-0" id="p8NotifyPhoneHome" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Address: <input className="b_input mb-0" id="p8NotifyAddress" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Phone (work):{" "}
              <input className="b_input mb-0" id="p8NotifyPhoneWork" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              City: <input className="b_input mb-0" id="p8NotifyCity" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              State: <input className="b_input mb-0" id="p8NotifyState" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Zip: <input className="b_input mb-0" id="p8NotifyZip" />
            </p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 fw-bold">
          ALTERNATIVE IF ABOVE PERSON IS UNAVAILABLE:
        </h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              2. Name: <input className="b_input mb-0" id="p8NotifyAlterName" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Phone(home):{" "}
              <input className="b_input mb-0" id="p8NotifyAlterPhoneHome" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Address:{" "}
              <input className="b_input mb-0" id="p8NotifyAlterAddress" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Phone (work):{" "}
              <input className="b_input mb-0" id="p8NotifyAlterPhoneWork" />
            </p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              City: <input className="b_input mb-0" id="p8NotifyAlterCity" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              State: <input className="b_input mb-0" id="p8NotifyAlterState" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Zip: <input className="b_input mb-0" id="p8NotifyAlterZip" />
            </p>
          </div>
        </div>
        <p>
          Note: It is the employee's responsibility to make sure that
          information regarding any disability or medical condition that would
          influence medical treatment given to you in an emergency is
          communicated to care-givers. Because you may not be able to do so
          personally, you should consider an alternative mechanism such as
          wearing a medical identification bracelet.
        </p>
        <p className="pageFoot">8</p>
      </div>

      <div className="pageSec p9">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">DRUG TESTING NOTIFICATION</h5>
        <p>
          Security Base Group , Inc. mandates drug tests as a condition for
          hire. Applicants are advised that this drug test will be administered
          at our facility after the interview.
        </p>
        <p>
          Security Base Group, Inc. may use the <b>"ORAL METHOD"</b> to screen
          candidates. This is a very simple process that uses an applicator to
          sponge saliva from the mouth. The test is completed within 15 minutes.
        </p>
        <p>
          In the event your screening test is positive, applicants are given the
          option to go to a certified lab clinic to be retested. The lab will
          conduct a urine sample test. The retest will be at the applicantâ€™s
          expense, currently ${" "}
          <input type="text" className="b_input" id="p9DrugTestCost" /> and
          applicants are required to go to the clinic the same day.
        </p>
        <p>
          Applicants also have the option not to go to the clinic and are free
          to leave from this orientation session. However, applicants will not
          be hired or processed without a certified drug test.
        </p>
        <p>
          Our company also requires drug testing For-Cause. Any employee
          suspected of being under the influence of alcohol or drugs are subject
          to an oral or a urine test administered with no advance notice,
          on-site.
        </p>
        <h5 className="mb-3 fw-bold">
          <u>ACKNOWLEDGMENT</u>
        </h5>
        <p>
          I acknowledge that I have read and understand the drug test policy and
          authorize Security Base Group, Inc. to conduct the â€œOral Screenâ€
          exam.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p9DrugTestSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p9DrugTestDate" />
              <br />
              Date :
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p9DrugTestPrintName" />
              <br />
              Print Name :
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p9DrugTestSocialSecurity" />
              <br />
              Social Security #
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p9DrugTestWitness" />
              <br />
              Witness
            </p>
          </div>
        </div>
        <hr />
        <div className="row">
          <div className="col-sm-3">
            <p>Results:</p>
          </div>
          <div className="col-sm-3">
            <input
              type="radio"
              name="result"
              id="p9ResultPositive"
              value="positive"
            />
            <label className="ms-1" htmlFor="p9ResultPositive">
              Positive
            </label>{" "}
            <br />
            <input
              type="radio"
              name="result"
              id="p9ResultNegative"
              value="negative"
            />
            <label className="ms-1" htmlFor="p9ResultNegative">
              Negative
            </label>{" "}
            <br />
          </div>
        </div>
        <p className="pageFoot">9</p>
      </div>

      <div className="pageSec p10">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">DRUG FREE WORKPLACE POLICY</h5>
        <p>
          Security Base Group, Inc. is a drug-free workplace. The nature of our
          business requires that all employees be in a condition to perform
          their jobs safely and efficiently, free from any impairment caused by
          alcohol and drugs.
        </p>
        <p>
          We maintain a zero-tolerance policy against the use of alcohol and
          drugs by employees during work hours or on any company property
          (including property maintained by clients of Security Base Group, Inc.
          or in company vehicles). Alcohol- or drug-use is absolutely prohibited
          during work hours. The term "use" includes consuming, possessing,
          selling, concealing, agreeing or arranging to buy or sell, or
          reporting for duty under the influence of alcohol or drugs to any
          degree.
        </p>
        <p>
          It is our policy to conduct a drug and alcohol-screening test upon
          offer of employment.
        </p>
        <p>
          Any applicants who test positive for illegal or non-prescribed drugs
          or alcohol will not be offered employment. Additionally, we maintain
          the right to conduct drug and alcohol testing throughout the
          employment period on the basis of reasonable suspicion and as part of
          our post-accident investigation process.
        </p>
        <p>
          Any employee who is suspected of violating our Drug-Free Workplace
          Policy will be subject to immediate suspension, pending investigation.
          Employees found to be in violation of this policy or who refuse to
          consent to drug/alcohol testing upon request by the Supervisor, will
          be terminated.
        </p>
        <p>
          By signing below, you acknowledge that you have read and understand
          the Company's Drug-Free Workplace Policy and that you agree to all
          requirements of this policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p10EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p10DrugFreeDate" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p10DrugFreePrintName" />
              <br />
              Print Employee Name
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p10DrugFreeBranchName" />
              <br />
              Branch Name
            </p>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p10WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p10DrugFreeDateTwo" />
              <br />
              Date
            </p>
          </div>
        </div>
        <p className="pageFoot">10</p>
      </div>

      <div className="pageSec p11">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">TELEPHONE USE POLICY</h5>
        <h5 className="mb-1 fw-bold">UNAUTHORIZED TELEPHONE USE:</h5>
        <p>
          When on duty, aside from business use for benefit of Security Base
          Group, the use of the clientâ€™s telephone for any reason other than
          an emergency is strictly prohibited. All business phones are
          computerized to keep a status of the date and time all calls are made
          from each telephone. Unauthorized use of telephones will result in
          restitution of time spent making the calls and costs charged by the
          telephone service provider, and may result in immediate termination.
        </p>
        <p className="l_input">
          Initials:{" "}
          <input className="b_input mb-0" id="p11TelephonePolicyInitials" />
        </p>
        <p className="l_input">
          I <input className="b_input mb-0" id="p11TelephonePolicyName" />, have
          read and understand the Telephone Use Policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p11EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p11TelephoneDate" />
              <br />
              Date
            </p>
          </div>
        </div>

        <div className="p13">
          <h5 className="text-center mb-3 fw-bold">
            AGREEMENT TO REPORT INJURIES
          </h5>
          <p className="l_input">
            I <input className="b_input mb-0" id="p11ReportInjuryName" />
            hereby acknowledge that I will <b>immediately</b> report any and all
            injuries suffered on the job to a{" "}
            <b>Security Base Group, Inc. Supervisor.</b>
          </p>
          <div className="row">
            <div className="col-sm-12">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p11ReportInjurySignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-12">
              <p className="l_input">
                <input className="b_input mb-0" id="p11ReportInjuryDate" />
                <br />
                Date
              </p>
            </div>
          </div>
        </div>
        <p className="pageFoot">11</p>
      </div>

      <div className="pageSec p12">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">
          HARASSMENT AND DISCRIMINATION POLICY
        </h5>
        <h5 className="mt-3 fw-bold">POLICY</h5>
        <p>
          All employees have the right to a work environment free from
          discrimination or harassment because of race, color, religion, sex,
          age, national origin, handicap, disability, marital status, veteran
          status, or any other category protected by law. It is the policy of
          Security Base Group, Inc. to ensure that no employee or applicant for
          employment is discriminated against during recruitment, hiring,
          training or promotion because of any category protected by law,
          provided that the employee or applicant is qualified and meets the
          physical requirements established by Security Base Group, Inc. for the
          job. It is also the policy of Security Base Group, Inc. to provide a
          workplace free of unlawful or improper harassment of employees by
          other employees, supervisors, managers, customers, vendors or anyone
          doing business with or for Security Base Group, Inc. Harassment is
          considered an act of misconduct and may subject an individual to
          disciplinary action, up to and including termination. All supervisors
          and managers are responsible for implementing and monitoring
          compliance with this policy.
        </p>
        <h5 className="mt-3 fw-bold">PROVISIONS</h5>
        <p>
          Harassment is defined as unwelcome or unsolicited verbal, physical or
          sexual conduct where submission is an explicit or implicit condition
          of employment, where submission or rejection of such conduct is used
          as the basis for making employment decisions or which has the purpose
          or effect of substantially interfering with an employee's job
          performance, or which creates an intimidating, hostile or offensive
          working environment.
        </p>
        <p>
          Some examples of behavior that may be considered harassment, depending
          upon the facts and circumstances, include but are not limited to the
          following:
        </p>
        <p>
          <b>Verbal harassment:</b> e.g. derogatory or vulgar comments or jokes
          regarding race, sex, religion, ethical heritage, age, physical
          appearance, threats of physical harm, distribution of written or
          graphic material having such effects.
        </p>
        <p>
          <b>Physical harassment:</b> e.g. hitting, pushing, touching, looking,
          staring, grazing, leaning or other physical contact, threats or such
          action, blocking or impeding movement.
        </p>
        <p>
          <b>Sexual harassment:</b> e.g. unwelcome or unsolicited sexual
          advances, demands for sexual favors, touching, verbal or physical
          conduct of a sexual nature, display of offensive material; leering, or
          making sexual gestures.
        </p>
        <p className="pageFoot">12</p>
      </div>

      <div className="pageSec p13">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="mt-3 fw-bold">PROCEDURE</h5>
        <p>
          Employees who feel they may have been harassed should promptly notify
          their supervisor, a member of their branch management, or the Director
          of Human Resources. Describe the facts of the incident(s) and the
          name(s) of the individual(s) involved.
        </p>
        <p>
          Supervisors who become aware of any such harassment, whether it
          involves employee-to-employee, supervisor-to-employee, or
          vendor/customer-to-employee conduct, must promptly report the matter
          to the Director of Human Resources. If supervisors observe such
          harassment, they should take immediate action to stop it, then report
          it.
        </p>
        <p>
          Human Resources will conduct a prompt and thorough investigation of
          all such claims and take appropriate action. There shall be no
          retaliation or discrimination against a complainant who in good faith
          notifies Security Base Group, Inc. management of any harassment. To
          the extent possible, all complaints and related information will
          remain confidential except to those individuals who need the
          information to investigate, evaluate or take action in response to the
          complaint.
        </p>
        <h5 className="mt-3 fw-bold">
          ACKNOWLEDGMENT OF POLICY ON HARASSMENT & DISCRIMINATION
        </h5>
        <p>
          I hereby acknowledge that I have received a copy of Security Base
          Group, Inc.'s policy on Employment Discrimination and Harassment and I
          agree to comply with all aspects of the policy. I will not create, nor
          will I participate in any form of harassment in the workplace. If I
          should become the victim of harassment, I will immediately report the
          incident to my supervisor, a member of branch management, or human
          resources. If I am a supervisor or a manager, I understand that I am
          responsible for taking prompt and effective action as soon as I know
          or suspect harassment is taking place, including reporting to Human
          Resources.
        </p>
        <p>
          I understand that sexual harassment is against the law and that anyone
          who engages in sexual harassment will be subject to disciplinary
          action up to and including termination of employment in addition to
          criminal prosecution.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p13HarassBranch" />
              <br />
              Branch Location
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p13HarassPrintName" />
              <br />
              Print Name
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p13HarassDate" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p13ReportInjurySignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
        </div>
        <p className="pageFoot">13</p>
      </div>

      <div className="pageSec p14">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="fw-bold text-center mb-3">PROBATIONARY EMPLOYMENT</h5>
        <p className="l_input">
          I <input className="b_input mb-0" id="p14ProbName" />, acknowledge
          that my first 90 days of employment with{" "}
          <b>Security Base Group, Inc.</b> is classified as probationary.
        </p>
        <p>
          During the first 90 days, my employment can be terminated at any time
          at my employer's discretion. Termination may be with or without cause.
        </p>
        <p>
          At the end of the first 90 days, I will be classified as a permanent
          employee.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p14Signature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p14ProbDate" />
              <br />
              Date
            </p>
          </div>
        </div>
        <p className="pageFoot">14</p>
      </div>

      <div className="pageSec p15">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="fw-bold text-center mb-3">
          PRE-EMPLOYMENT MEDICAL HISTORY
        </h5>

        <div className="row g-0 mb-4">
          <div className="col-sm-6">
            <p className="l_input">
              NAME
              <br />
              <input type="text" className="b_input mb-0" id="p15PreMedName" />
            </p>
          </div>

          <div className="col-sm-3">
            <p className="l_input">
              SOCIAL SECURITY #
              <br />
              <input type="text" className="b_input mb-0" id="p15PreMedSSN" />
            </p>
          </div>

          <div className="col-sm-3">
            <p className="l_input">
              DATE
              <br />
              <input type="text" className="b_input mb-0" id="p15PreMedDate" />
            </p>
          </div>
        </div>

        <div className="row g-0 mb-4">
          <div className="col-sm-8">
            <p className="l_input">
              YOUR JOB TITLE
              <br />
              <input
                type="text"
                className="b_input mb-0"
                id="p15PreMedJobTitle"
              />
            </p>
          </div>

          <div className="col-sm-4">
            <p className="l_input">
              WORK LOCATION
              <br />
              <input
                type="text"
                className="b_input mb-0"
                id="p15PreMedWorkLocation"
              />
            </p>
          </div>
        </div>

        <div className="text-center mb-4 fs-10">
          Have you ever had any of the following? (Check "YES" or "NO" for every
          item.)
        </div>

        <div className="row">
          <div className="col-sm-6">
            <table className="table table-bordered preTable">
              <tbody>
                <tr>
                  <td colSpan="1"></td>
                  <td colSpan="3"></td>
                  <td colSpan="1" className="text-center">
                    YES
                  </td>
                  <td colSpan="1" className="text-center">
                    NO
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    1
                  </td>
                  <td colSpan="3">Head Injury</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHead"
                      id="p15PreHeadYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHead"
                      id="p15PreHeadNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    2
                  </td>
                  <td colSpan="3">Epilepsy, Fits or Convulsions</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preEpilepsy"
                      id="p15PreEpilepsyYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preEpilepsy"
                      id="p15PreEpilepsyNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    3
                  </td>
                  <td colSpan="3">Ear Trouble or Loss of Hearing</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHearLoss"
                      id="p15PreHearLossYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHearLoss"
                      id="p15PreHearLossNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    4
                  </td>
                  <td colSpan="3">Headaches, Fainting Spells</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHeadAche"
                      id="p15PreHeadAcheYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHeadAche"
                      id="p15PreHeadAcheNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    5
                  </td>
                  <td colSpan="3">Dizzy Spells</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preDizzy"
                      id="p15PreDizzyYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preDizzy"
                      id="p15PreDizzyNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    6
                  </td>
                  <td colSpan="3">Eye Trouble or Loss of Vision</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preEyeLoss"
                      id="p15PreEyeLossYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preEyeLoss"
                      id="p15PreEyeLossNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    7
                  </td>
                  <td colSpan="3">Color Blindness</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preColorBlind"
                      id="p15PreColorBlindYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preColorBlind"
                      id="p15PreColorBlindNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    8
                  </td>
                  <td colSpan="3">Nervous Breakdown</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preNervous"
                      id="p15PreNervousYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preNervous"
                      id="p15PreNervousNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    9
                  </td>
                  <td colSpan="3">Frequent Colds or Sore Throat</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preColds"
                      id="p15PreColdsYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preColds"
                      id="p15PreColdsNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    10
                  </td>
                  <td colSpan="3">Persistent Cough</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preCough"
                      id="p15PreCoughYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preCough"
                      id="p15PreCoughNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    11
                  </td>
                  <td colSpan="3">Tuberculosis</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preTuber"
                      id="p15PreTuberYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preTuber"
                      id="p15PreTuberNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    12
                  </td>
                  <td colSpan="3">Hepatitis</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHepatitis"
                      id="p15PreHepatitisYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHepatitis"
                      id="p15PreHepatitisNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    13
                  </td>
                  <td colSpan="3">Coughing or Vomiting Blood</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVomiting"
                      id="p15PreVomitingYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVomiting"
                      id="p15PreVomitingNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    14
                  </td>
                  <td colSpan="3">Shortness of Breath</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBreath"
                      id="p15PreBreathYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBreath"
                      id="p15PreBreathNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    15
                  </td>
                  <td colSpan="3">Pain or Pressure in Chest</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preChestPain"
                      id="p15PreChestPainYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preChestPain"
                      id="p15PreChestPainNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    16
                  </td>
                  <td colSpan="3">Indigestion, Heartburn, or Abdominal Pain</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preIndigestion"
                      id="p15PreIndigestionYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preIndigestion"
                      id="p15PreIndigestionNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    17
                  </td>
                  <td colSpan="3">Pounding Heart or Irregular Heartbeat</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePoundingHeart"
                      id="p15PrePoundingHeartYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePoundingHeart"
                      id="p15PrePoundingHeartNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    18
                  </td>
                  <td colSpan="3">High Blood Pressure</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBloodPressure"
                      id="p15PreBloodPressureYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBloodPressure"
                      id="p15PreBloodPressureNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    19
                  </td>
                  <td colSpan="3">Heart Trouble or Heart Attack</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHeartAttack"
                      id="p15PreHeartAttackYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHeartAttack"
                      id="p15PreHeartAttackNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    20
                  </td>
                  <td colSpan="3">Diabetes</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preDiabetes"
                      id="p15PreDiabetesYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preDiabetes"
                      id="p15PreDiabetesNo"
                      value="no"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="col-sm-6">
            <table className="table table-bordered preTable">
              <tbody>
                <tr>
                  <td colSpan="1"></td>
                  <td colSpan="3"></td>
                  <td colSpan="1" className="text-center">
                    YES
                  </td>
                  <td colSpan="1" className="text-center">
                    NO
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    21
                  </td>
                  <td colSpan="3">Stomach Ulcers</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preUlcers"
                      id="p15PreUlcersYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preUlcers"
                      id="p15PreUlcersNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    22
                  </td>
                  <td colSpan="3">Arthritis</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preArthritis"
                      id="p15PreArthritisYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preArthritis"
                      id="p15PreArthritisNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    23
                  </td>
                  <td colSpan="3">Back Trouble</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBackTrouble"
                      id="p15PreBackTroubleYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBackTrouble"
                      id="p15PreBackTroubleNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    24
                  </td>
                  <td colSpan="3">Back/ Neck Injury</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBackInjury"
                      id="p15PreBackInjuryYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBackInjury"
                      id="p15PreBackInjuryNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    25
                  </td>
                  <td colSpan="3">Difficulty with Feet, Legs or Ankles</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAnkles"
                      id="p15PreAnklesYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAnkles"
                      id="p15PreAnklesNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    26
                  </td>
                  <td colSpan="3">Painful or Trick Knee</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulKnee"
                      id="p15PrePainfulKneeYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulKnee"
                      id="p15PrePainfulKneeNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    27
                  </td>
                  <td colSpan="3">Painful or Trick Shoulder</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulShoulder"
                      id="p15PrePainfulShoulderYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulShoulder"
                      id="p15PrePainfulShoulderNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    28
                  </td>
                  <td colSpan="3">Knee Injury</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preKneeInjury"
                      id="p15PreKneeInjuryYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preKneeInjury"
                      id="p15PreKneeInjuryNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    29
                  </td>
                  <td colSpan="3">Varicose Veins in Legs</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVaricose"
                      id="p15PreVaricoseYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVaricose"
                      id="p15PreVaricoseNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    30
                  </td>
                  <td colSpan="3">Broken Bones</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBrokenBones"
                      id="p15PreBrokenBonesYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preBrokenBones"
                      id="p15PreBrokenBonesNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    31
                  </td>
                  <td colSpan="3">Kidney or Bladder Trouble</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preKidneyTrouble"
                      id="p15PreKidneyTroubleYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preKidneyTrouble"
                      id="p15PreKidneyTroubleNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    32
                  </td>
                  <td colSpan="3">Painful Passage of Urine</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulPassage"
                      id="p15PrePainfulPassageYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="prePainfulPassage"
                      id="p15PrePainfulPassageNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    33
                  </td>
                  <td colSpan="3">Hernia or Corrected Hernia</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHernia"
                      id="p15PreHerniaYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preHernia"
                      id="p15PreHerniaNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    34
                  </td>
                  <td colSpan="3">Persistent or Recurrent Skin Rashes</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preSkinRashes"
                      id="p15PreSkinRashesYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preSkinRashes"
                      id="p15PreSkinRashesNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    35
                  </td>
                  <td colSpan="3">
                    Asthma, Hay Fever, Hives, or Drug Reactions
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAsthma"
                      id="p15PreAsthmaYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAsthma"
                      id="p15PreAsthmaNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    36
                  </td>
                  <td colSpan="3">Allergy</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAllergy"
                      id="p15PreAllergyYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAllergy"
                      id="p15PreAllergyNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    37
                  </td>
                  <td colSpan="3">Accidents</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAccidents"
                      id="p15PreAccidentsYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preAccidents"
                      id="p15PreAccidentsNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    38
                  </td>
                  <td colSpan="3">Injury from Sports</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preSportsInjury"
                      id="p15PreSportsInjuryYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preSportsInjury"
                      id="p15PreSportsInjuryNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    39
                  </td>
                  <td colSpan="3">Any Operations</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preOperations"
                      id="p15PreOperationsYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preOperations"
                      id="p15PreOperationsNo"
                      value="no"
                    />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">
                    40
                  </td>
                  <td colSpan="3">Injury from Vehicular Accident</td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVehicularAccident"
                      id="p15PreVehicularAccidentYes"
                      value="yes"
                    />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input
                      type="radio"
                      name="preVehicularAccident"
                      id="p15PreVehicularAccidentNo"
                      value="no"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <p>
          If you checked "Yes" to any of the above, explain in the following
          space:
        </p>
        <textarea
          className="w-100"
          id="p15PreExplain"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you postponed or declined an operation by a medical doctor? If
          so, please explain:
        </p>
        <textarea
          className="w-100"
          id="p15PrePostponed"
          rows="4"
          cols="50"
        ></textarea>
        <p className="pageFoot">15</p>
      </div>

      <div className="pageSec p16">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>What medications, if any, are you currently taking?</p>
        <textarea
          className="w-100"
          id="p16PreMedications"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you received any medical treatment within the past five years?
          (Give date, name of doctor and treatment)
        </p>
        <textarea
          className="w-100"
          id="p16PreAnyMedical"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you ever seen any doctor regarding treatment for the use of
          alcohol or non-prescription narcotics? If so, please explain:
        </p>
        <textarea
          className="w-100"
          id="p16PreAlcohal"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you ever filed a personal injury claim? If so, please explain:
        </p>
        <textarea
          className="w-100"
          id="p16PrePersonalInjury"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you ever filed a worker's compensation claim? If so, please
          explain:
        </p>
        <textarea
          className="w-100"
          id="p16PreCompensation"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          In the event of an emergency, do you believe that you would be able to
          carry a 50lb fire extinguisher up two flights of stairs?
        </p>
        <div className="d-flex align-items-center">
          <input
            type="radio"
            name="preFireExtinguisher"
            id="p16PreFireExtinguisherYes"
            value="yes"
          />
          <label className="ms-1" htmlFor="p16PreFireExtinguisherYes">
            Yes
          </label>{" "}
          /{" "}
          <input
            type="radio"
            name="preFireExtinguisher"
            id="p16PreFireExtinguisherNo"
            value="no"
          />
          <label className="ms-1" htmlFor="p16PreFireExtinguisherNo">
            No
          </label>
        </div>
        <p>
          Do you have any conditions which would prevent you from continuously
          walking, standing or sitting for long periods of time?
        </p>
        <textarea
          className="w-100"
          id="p16PreWalking"
          rows="4"
          cols="50"
        ></textarea>
        <p className="pageFoot">16</p>
      </div>

      <div className="pageSec p17">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>
          Have you ever received a pension or other payment from the government
          or a private source for physical and/or mental disability? If so,
          please explain:
        </p>
        <textarea
          className="w-100"
          id="p17PrePension"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Have you ever been denied or rejected for employment due to poor
          health? If so, please explain:
        </p>
        <textarea
          className="w-100"
          id="p17PreEmploymentPermission"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Are you aware of any circumstances not indicated above that might
          affect your health? If so, please explain:
        </p>
        <textarea
          className="w-100"
          id="p17PreAffectHealth"
          rows="4"
          cols="50"
        ></textarea>
        <p>
          Please provide the date, name of doctor and place of your last
          physical exam:
        </p>
        <textarea
          className="w-100"
          id="p17PreLastPhysicalExam"
          rows="4"
          cols="50"
        ></textarea>
        <p>Please provide the name and address of your personal physician:</p>
        <textarea
          className="w-100"
          id="p17PreNameAndAddress"
          rows="4"
          cols="50"
        ></textarea>
        <p className="l_input">
          I, <input className="b_input mb-0" id="p17PreAuthorize" /> , hereby
          authorize Security Base Group or its agents to make whatever inquiries
          are necessary to verify any of the above facts. I understand that any
          false statement, misrepresentations, or omissions of facts on this
          application are cause for refusal of employment, or termination of
          employment if discovered after employment.
        </p>
        <div className="signature-wrapper">
          <canvas
            ref={addSignatureRef}
            className="signature-pad"
            width="300"
            height="100"
            id="p17EmployeeSignature"
          ></canvas>
          <button type="button" className="clear-signature">
            Clear
          </button>
          <div className="signature-label">Employee Signature</div>
        </div>
        <p className="l_input">
          <input className="b_input mb-0" id="p17PreEmployeeDate" />
          <br />
          Date
        </p>
        <p className="pageFoot">17</p>
      </div>

      <div className="pageSec p18">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center fw-bold mb-3">PAYROLL POLICY</h5>
        <p>
          All employees must submit their time sheet hours on the 1st and 16th
          day of each month to receive payment on time. It is the employeesâ€™
          responsibility to ensure that Security Base Group Inc. receives time
          sheets in a timely fashion and that they are appropriately completed.
          Employees may fax their time sheets to the Payroll Department at{" "}
          <a href="tel:3238070731"> (323) 807-0731</a>.
        </p>
        <p>
          Pay periods run from 00:00 hours on the 1st of the month to 23:59
          hours on the 15th of the month. The second pay period runs from 00:00
          hours on the 16th of the month to 23:59 hours on the last day of the
          month.
        </p>
        <p>
          Payroll checks are mailed on the 5th and the 20th day of each month.
          Depending on your geographic location, please allow at least three to
          five (3-5) business days for receipt of your payroll checks to
          accommodate our postal service. If payday falls on a Saturday or
          Sunday, then the check will be mailed on the subsequent Monday.
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p18PayrollName" /> , have read
          and understand the payroll policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p18EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p18WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p18EmployeeDatePayroll" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p18WitnessDatePayroll" />
              <br />
              Date
            </p>
          </div>
        </div>

        <div>
          <h5 className="text-center fw-bold mb-3">ON-CALL AGREEMENT</h5>
          <p>
            In case of an emergency, security guards may be called on to respond
            to their worksite. Employees may be asked to come in to work at any
            time on short notice.
          </p>
          <p className="l_input my-4">
            I, <input className="b_input mb-0" id="p18OnCallName" /> , hereby
            acknowledge that in addition to my regularly scheduled hours, I will
            be on-call for additional work as needed by Security Base Group,
            Inc.
          </p>
          <div className="row">
            <div className="col-sm-12">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p18Signature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-12">
              <p className="l_input">
                <input className="b_input mb-0" id="p18OnCallDate" />
                <br />
                Date
              </p>
            </div>
          </div>
        </div>

        <p className="pageFoot">18</p>
      </div>

      <div className="pageSec p19">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center fw-bold mb-3">DISCIPLINARY POLICY</h5>
        <p>
          <b>
            1. <u>TARDINESS</u>
          </b>{" "}
          â€“ Defined as an employee's failure to sign in for duty or the
          employee's failure to accept the duties of his post at the start of
          his or her shift or within the allowed ten minute grace period.
          <br />
          <b>
            <u>Ensuing Disciplinary Action</u>
          </b>{" "}
          â€“ If an employee is tardy on more than three (3) occasions within a
          thirty (30) day period, he or she will be subject to TERMINATION.
        </p>
        <p>
          <b>
            2. <u>EXCESSIVE ABSENTEEISM</u>
          </b>{" "}
          â€“ Defined as more than two (2) call-offs within a thirty (30) day
          period without a doctor's letter. <br />
          <b>
            <u>Ensuing Disciplinary Action</u>
          </b>{" "}
          â€“ Excessive absenteeism will subject an employee to TERMINATION.
        </p>
        <p>
          <b>
            3. <u>CALL-OFFS</u>
          </b>{" "}
          â€“ Defined as notifying the Security Base Group, Inc. Field
          Supervisors, <b>NO LESS THAN FOUR (4) HOURS PRIOR TO THE SHIFT</b>, of
          your inability to report to work in a case of an emergency only. A
          call-off must be done by the employee personally and will not be
          accepted by a friend or relative. Security Base Group, Inc. members
          and/or Supervisors are not authorized to accept a call-off from anyone
          other than the employee themselves, unless a legitimate emergency
          exists. <br />
          <b>
            <u>Ensuing Disciplinary Action</u>
          </b>{" "}
          â€“ Failure to make an appropriate call-off to a supervisor will
          subject an employee to <b>TERMINATION</b>.
        </p>
        <p>
          <b>
            4. <u>NO-SHOW</u>
          </b>{" "}
          â€“ (Also called a NO-CALL NO-SHOW) Defined as an employee's failure
          to report for assigned duties and failure to notify a Security Base
          Group, Inc. Supervisor of the employee's inability to report. <br />
          <b>
            <u>Ensuing Disciplinary Action</u>
          </b>{" "}
          â€“ Failure to report to an assignment will subject an employee to{" "}
          <b>TERMINATION</b>.
        </p>
        <p>
          <b>
            5. <u>EMERGENCIES</u>
          </b>{" "}
          â€“ Defined as unavoidable, unplanned, last-minute situations
          requiring your immediate attention and absence from your post.
          Emergencies are to be handled personally by a Security Base Group Inc.
          Supervisor on a priority basis upon notification of the emergency
          situation. <br />
          <b>
            <u>Ensuing Disciplinary Action</u>
          </b>{" "}
          â€“ All emergencies will be handled on a case-by-case basis. Every
          effort will be made to assist an employee during a legitimate
          emergency situation.
        </p>
        <p>
          <b>6. </b>As a necessary part of managing Security Base Group, Inc.'s
          business, guidelines for employees' conduct are established to
          maintain a high standard of performance.
        </p>
        <p>
          The rules set forth below are intended to provide employees with fair
          notice of what is expected of them. It is not possible, however, to
          provide an exhaustive list of all types of impermissible conduct and
          performances. Therefore, employees should be aware that conduct not
          specifically listed below, but which adversely affects or is otherwise
          detrimental to the interests of Security Base Group, Inc., other
          employees, or its clients, may also result in disciplinary action.
        </p>
        <p className="pageFoot">19</p>
      </div>

      <div className="pageSec p20">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>
          Employees may be subjected to disciplinary action, including
          termination, for poor job performance, including but not limited to:
        </p>
        <p className="mb-0">
          <b>Please Initial Next to each Item: </b>
        </p>
        <ul>
          <li>
            <p className="mb-0">
              Excessive absence or tardiness. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial1" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Sleeping while on duty. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial2" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Watching television or reading material other than that required
              in the performance of your duty. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial3" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Reporting for work under the influence of alcohol or drugs;
              consuming alcohol or drugs while at work. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial4" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Refusal to comply with the instructions of authorized Supervisors.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial5" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Falsifying company or Client records. <b>Initial </b>
              {/* <input className="b_input mb-0" id="p20Initial6" /> */}
            </p>
          </li>
          <li>
            <p className="mb-0">
              Fraternization with Client representatives or employees of the
              Client. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial7" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Discourtesy to Client representatives, Client's employees,
              Client's visitors or customers of Client's customers.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial8" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Accepting gifts or gratuities from Client's employees.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial9" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Endangering the health or safety of another person.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial10" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Wearing an improper, incomplete or unclean uniform.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial11" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Allowing friends or relatives to visit the job site.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial12" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Returning to the job site or visiting any other Security Base
              Group, Inc. job site when off duty. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial13" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Taking any animal, reptile or bird to the job site.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial14" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Failure to enforce Client's rules on Client's premises.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial15" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Unauthorized use of Client's materials or equipment, including
              typewriters, telephones, copy machines, fax, computers, etc.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial16" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Damage to Client's property. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial17" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Theft (including taking without proper authorization).{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial18" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Permitting another person to commit theft from the company or
              Client. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial19" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Carrying an unauthorized weapon of any type: pistol, club, gas,
              knife, etc. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial20" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Giving false testimony. <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial21" />
            </p>
          </li>
          <li>
            <p className="mb-0">
              Failure to report as scheduled without notifying your Supervisor.{" "}
              <b>Initial </b>
              <input className="b_input mb-0" id="p20Initial22" />
            </p>
          </li>
        </ul>
        <p className="pageFoot">20</p>
      </div>

      <div className="pageSec p21">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="fw-bold text-center">
          SECURITY OFFICER DISCIPLINARY PROCEDURES
        </h4>
        <h5 className="text-center fw-bold mb-3">
          <u>LEVEL ONE OFFENSE</u>
        </h5>
        <table className="table table-bordered preTableTwo mb-0">
          <tbody>
            <tr>
              <td>VIOLENT ACTS</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>DRINKING/DRUGS ON POST</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>THEFT</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>FALSIFYING TIMECARDS</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>DAMAGING PROPERTY</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Suspension or Termination</td>
            </tr>
            <tr>
              <td>INSUBORDINATION/ DISOBEDIENCE</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Written Warning and/or Suspension</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Written Warning and/or Suspension and/or Termination</td>
            </tr>
            <tr>
              <td>NO CALL/NO SHOW</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>IMPROPER CALL-OFF</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Written Warning</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Suspension or Termination</td>
            </tr>
            <tr>
              <td></td>
              <td>
                3<sup>rd</sup> Offense
              </td>
              <td>Suspension or Termination</td>
            </tr>
            <tr>
              <td>SUBSTANDARD WORK</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Written Warning and/or Suspension and/or Termination</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Suspension and/or Termination</td>
            </tr>
            <tr>
              <td>SLEEPING ON POST</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Written Warning and/or Suspension and/or Termination</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>TARDINESS</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Verbal Counseling</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Written Warning</td>
            </tr>
            <tr>
              <td></td>
              <td>
                3<sup>rd</sup> Offense
              </td>
              <td>3 Day Suspension</td>
            </tr>
            <tr>
              <td></td>
              <td>
                4<sup>th</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>ABANDONED POST</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
          </tbody>
        </table>
        <div className="row">
          <div className="col-sm-6">
            <p>
              <b>INFRACTION</b>
            </p>
          </div>
          <div className="col-sm-6">
            <p>
              <b>DISCIPLINE</b>
            </p>
          </div>
        </div>
        <h5 className="text-center fw-bold my-4">
          <u>LEVEL TWO OFFENSES</u>
        </h5>
        <table className="table table-bordered preTableTwo mb-0">
          <tbody>
            <tr>
              <td>
                USE OF UNAUTHORIZED WRITTEN, AUDIO OR VISUAL MATERIAL ON POST
              </td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Verbal Counseling</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Written Warning</td>
            </tr>
            <tr>
              <td></td>
              <td>
                3<sup>rd</sup> Offense
              </td>
              <td>Termination</td>
            </tr>
            <tr>
              <td>FRATERNIZING WITH EMPLOYEES</td>
              <td>
                1<sup>st</sup> Offense
              </td>
              <td>Written Warning</td>
            </tr>
            <tr>
              <td></td>
              <td>
                2<sup>nd</sup> Offense
              </td>
              <td>Reassign to Another Account</td>
            </tr>
          </tbody>
        </table>
        <div className="row">
          <div className="col-sm-6">
            <p>
              <b>INFRACTION</b>
            </p>
          </div>
          <div className="col-sm-6">
            <p>
              <b>DISCIPLINE</b>
            </p>
          </div>
        </div>
        <div className="row mt-3">
          <div className="col-sm-2">
            <p>
              <b>NOTE:</b>
            </p>
          </div>
          <div className="col-sm-10">
            <p>
              Offenses committed within the same category (level) are counted
              together for purposes of determining level of discipline (i.e.: if
              you have already committed a 1st offense for Improper call-off and
              are then a No call/no show, that is your second offense within
              Level Two and the corresponding discipline will be for a second
              offense).
            </p>
          </div>
        </div>
        <p className="pageFoot">21</p>
      </div>

      <div className="pageSec p22">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>
          Offenses not mentioned shall be dealt with on a case-by-case basis.
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p22DisciplinaryName" /> , have
          read and understand the disciplinary policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p22EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p22WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input
                className="b_input mb-0"
                id="p22EmployeeDateDisciplinary"
              />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p22WitnessDateDisciplinary" />
              <br />
              Date
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-center fw-bold">CONFIDENTIALITY AGREEMENT</h4>
          <p className="l_input">
            This Agreement is entered into this{" "}
            <input className="b_input mb-0" id="p22ConfDayName" /> day of{" "}
            <input className="b_input mb-0" id="p22ConfDate" /> , 20{" "}
            <input className="b_input mb-0" id="p22ConfYear" /> , by and between
            Security Base Group, INC. ("Employer") and{" "}
            <input className="b_input mb-0" id="p22ConfEmployeeName" />{" "}
            ("Employee"), with reference to the following:
          </p>
          <p className="my-2">
            Employee has applied for employment with Employer;
          </p>
          <p className="my-2">
            Employee agrees and understands that Employer has certain
            confidential information regarding its operations that Employer
            wishes to keep confidential;
          </p>
          <p className="my-2">
            Employee agrees, as a condition of employment, to keep confidential
            all such confidential information that is made available to Employee
            during his/her employment with Employer.
          </p>
          <p className="my-2">
            NOW THEREFORE, Employer and Employee agree as follows:
          </p>
          <p className="my-2">
            <b>Please Initial Next to each Item </b>
          </p>
          <p className="my-2">
            <b>
              1
              <em>
                {" "}
                Restrictions on Use of Trade Secrets and Proprietary Information
              </em>{" "}
              Initial
            </b>{" "}
            <input className="b_input mb-0" id="p22Initial1" />
          </p>
          <p className="my-2">
            1.1 During the term of employment under this agreement, Employee
            will have access to and become acquainted with various proprietary
            information of Employer, including: Employer policies and
            procedures, developments, software programs, technical data,
            customer and supplier lists, compilations of information, records,
            specifications, and other matters constituting trade secrets as
            defined under California Civil Code Section 3426.1, all of which are
            owned by Employer and regularly used in the operation of Employer's
            business. Employee may also have access to the confidential
            information of third parties that has been provided to Employer
            subject to a Confidential Disclosure Agreement. The information
            described in this section constitutes "Proprietary Information".{" "}
            <b>Initial</b> <input className="b_input mb-0" id="p22Initial11" />
          </p>
          <p className="my-2">
            1.2 All Proprietary Information and all files, records, documents,
            client and customer information, equipment, computer files, computer
            records, computer programs, and similar items relating to the
            business of Employer, whether they are prepared by Employee or come
            into Employee's possession in any way and whether or not they
            contain or constitute trade secrets owned by Employer, are and shall
            remain the exclusive property of Employer and shall not be removed
            from the premises of Employer, or reproduced or distributed in any
            manner, under any circumstances whatsoever without the prior written
            consent of Employer. <b>Initial</b>{" "}
            <input className="b_input mb-0" id="p23Initial12" />
          </p>
        </div>

        <p className="pageFoot">22</p>
      </div>

      <div className="pageSec p23">
        <h2 className="pageHead">Security Base Group, Inc.</h2>

        <p className="my-2">
          1.3 Employee promises and agrees that he or she shall not misuse,
          misappropriate, or disclose any Proprietary Information or trade
          secrets described herein, directly or indirectly, or use them in any
          way, either during the term of this agreement or at any time
          thereafter, except as required in the course of his or her employment.{" "}
          <b>Initial</b> <input className="b_input mb-0" id="p23Initial13" />
        </p>
        <p className="my-2">
          <b>
            2<em> Unfair Competition After Termination of Employment</em>{" "}
            Initial
          </b>{" "}
          <input className="b_input mb-0" id="p23Initial2" />
        </p>
        <p className="my-2">
          2.1 Employee acknowledges and agrees that the sale or unauthorized use
          or disclosure of any of Employer's trade secrets, confidential
          information or Proprietary Information obtained by Employee during his
          or her employment with Employer, constitutes unfair competition.
          Employee promises and agrees not to engage in any unfair competition
          with Employer, either during the term of this agreement or at any time
          thereafter. <b>Initial</b>{" "}
          <input className="b_input mb-0" id="p23Initial21" />
        </p>
        <p className="my-2">
          <b>
            3
            <em>
              {" "}
              Soliciting Customers and Employees After Termination of Employment
            </em>{" "}
            Initial
          </b>{" "}
          <input className="b_input mb-0" id="p23Initial3" />
        </p>
        <p className="my-2">
          3.1 In the event of termination from Employer, Employee agrees to
          deliver promptly to Employer all equipment, notebooks, documents,
          memoranda, reports, files, samples, books, correspondence, lists,
          written or graphic records and the like, relating to Employer's
          business, which are or have been in his or her possession or under his
          or her control. <b>Initial</b>{" "}
          <input className="b_input mb-0" id="p23Initial31" />
        </p>
        <p className="my-2">
          3.2 Employee acknowledges and agrees that the names and addresses of
          Employer's customers constitute trade secrets of Employer and that the
          sale or unauthorized use or disclosure of any of Employer's trade
          secrets obtained by Employee during his or her employment with
          Employer constitute unfair competition. Employee further acknowledges
          that Employer's employees are a valuable asset in the operation of
          Employer's business. Employee promises and agrees not to engage in any
          unfair competition with Employer. <b>Initial</b>{" "}
          <input className="b_input mb-0" id="p23Initial32" />
        </p>
        <p className="my-2">
          3.3 For a period of one year immediately following the termination of
          his or her employment with Employer, Employee shall not directly or
          indirectly make known to any person, firm or corporation the names or
          addresses of any of the customers of Employer or any other information
          pertaining to them or call on, solicit, take away, or attempt to call
          on, solicit, or take away any of the customers of Employer on whom
          Employee called or with whom Employee became acquainted during his or
          her employment with Employer, either for himself or herself or for any
          other person, firm, or corporation. <b>Initial</b>{" "}
          <input className="b_input mb-0" id="p23Initial33" />
        </p>
        <p className="my-2">
          3.4 For a period of one year immediately following the termination of
          his or her employment with Employer, Employee shall not directly or
          indirectly solicit, hire, recruit, or encourage any other employee of
          Employer to leave the Employer or work for any person or entity that
          is in competition with Employer. <b>Initial</b>{" "}
          <input className="b_input mb-0" id="p23Initial34" />
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p23ConfidentialityName" /> ,
          have read and understand the confidentiality agreement.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p23EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p23WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input
                className="b_input mb-0"
                id="p23EmployeeDateConfidentiality"
              />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input
                className="b_input mb-0"
                id="p23WitnessDateConfidentiality"
              />
              <br />
              Date
            </p>
          </div>
        </div>
        <p className="pageFoot">23</p>
      </div>

      <div className="pageSec p24">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="text-center fw-bold">MEDIATION/ARBITRATION AGREEMENT</h4>
        <p className="text-center my-2">
          <b>Mediation of Disputes</b>
        </p>
        <p className="my-2">
          Before invoking the arbitration procedure set forth below, Employee
          and Security Base Group, Inc. (the "Company") shall first participate
          in mediation of any dispute arising under this Agreement.
        </p>
        <p className="my-2">
          The cost of mediation shall be borne by Employee and the Company
          equally.
        </p>
        <p className="my-2">
          Employee and the Company shall send to the mediation a person who has
          authority to bind the party. If a subsequent dispute involves third
          parties, such as insurers or subcontractors, they shall also be asked
          to participate in the mediation.
        </p>
        <p className="my-2">
          If Employee and the Company have participated in the mediation and
          either is dissatisfied with the outcome, that party may invoke the
          arbitration procedure set forth below.
        </p>
        <p className="text-center">
          <b>Arbitration of Disputes</b>
        </p>
        <p className="my-2">
          If Employee and the Company are unable to resolve a dispute relating
          to this Agreement through mediation, they shall submit any such
          dispute (whether based on contract, tort, or statutory duty or
          prohibition, including any prohibition against discrimination or
          harassment) to arbitration, in accordance with [California Code of
          Civil Procedure Â§Â§1280 through 1294.2. Either Employee or the
          Company may enforce the award of the arbitrator under Code of Civil
          Procedure Â§1285. Employee and the Company understand that they are
          waiving their rights to a jury trial.
        </p>
        <p className="my-2">
          <u>Claims Covered By This Agreement.</u>This Agreement applies to all
          claims of any nature whatsoever that Employee and the Company may have
          against each other (collectively referred to as the "Claims"). The
          Claims covered by this Agreement include, but are not limited to: (1)
          all Claims relating to Employee's application for employment,
          employment, or separation from employment; (2) all Claims of
          discrimination, harassment, or retaliation based on age, sex, race,
          color, religion, national origin, disability, veteran status, or other
          legally protected classification; (3) all Claims of wrongful or
          retaliatory discharge; infliction of emotional distress; negligent
          hiring, retention, or supervision; defamation; invasion of privacy;
          fraud; conversion; and all breach of covenant of good faith and fair
          dealing; (4) all tort Claims, including negligence, negligence per se,
          or gross negligence (including Claims for personal or bodily injury,
          whether or not sustained on the job); (5) all contract Claims; (6)
        </p>

        <p className="my-2">
          all Claims relating to unpaid wages, overtime, commissions, bonuses,
          severance, vacation pay, sick pay, paid time off, or other
          compensation; (7) all Claims relating to the administration of or to
          the payment, denial, or discontinuation of benefits under any employee
          welfare or benefit plan maintained, sponsored, administered, or
          facilitated by Security Base Group , Inc.; (8) all Claims for
          violation of any law, statute, regulation or ordinance; and (9) all
          Claims arising out of or relating to this Agreement or any other
          Agreement between Employee and the Company.
        </p>

        <p className="pageFoot my-2">24</p>
      </div>

      <div className="pageSec p25">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="my-2">
          <u>Claims Not Covered By Agreement.</u> Excluded from this Agreement
          are (1) administrative claims by Employee for unemployment
          compensation benefits and claims within the jurisdiction of the
          Workers' Compensation Appeals Board of California (except that this
          Agreement does apply to Claims for job-related injuries against an
          entity that is not my Employer and to Claims for an injury to or the
          death of Employee that are not within the jurisdiction of the Workers'
          Compensation Appeals Board of California; (2) all Claims for
          injunctive or other equitable relief; and (3) any criminal complaint
          or related criminal proceeding.
        </p>
        <p className="my-2">
          The party demanding arbitration shall submit a written claim to the
          other party, setting out the basis of the claim and proposing the name
          of an arbitrator. The responding party shall have thirty (30) days in
          which to respond to this demand in a written answer. If this response
          is not timely made, or if the responding party agrees with the person
          proposed as the arbitrator, then the person named by the demanding
          party shall serve as the arbitrator. If the responding party submits a
          written answer rejecting the proposed arbitrator then, unless Employee
          and the Company agree on an arbitrator, either party may apply to the
          superior court for the appointment of an arbitrator. The superior
          court shall propose five names. Employee or the Company may, within
          five days after receipt of the proposed names, strike two (2) names
          from the list. Thereafter, the court shall appoint as arbitrator a
          person whose name has not been struck from the list. The arbitrator
          shall have the power to enter a default award if a party fails to
          participate in the arbitration.
        </p>
        <p className="my-2">
          No one who has ever had any business, financial, family, or social
          relationship with either Employee or the Company shall serve as an
          arbitrator unless the related party informs the other party of the
          relationship and the other party consents in writing to the use of
          that arbitrator.
        </p>
        <p className="my-2">
          The arbitration shall take place in Los Angeles, California, at a time
          and place selected by the arbitrator. The arbitrator shall be
          empowered to establish a schedule for the proceedings which will
          further the interests of justice.
        </p>
        <p className="my-2">
          Each party shall be entitled to discovery of essential documents and
          witnesses, as determined by the arbitrator. The arbitrator may resolve
          any dispute over discovery as they would be resolved in civil
          litigation.
        </p>
        <p className="my-2">
          The arbitrator shall have the powers provided in California Code of
          Civil Procedure Â§Â§1282.2-1284.2.
        </p>
        <p className="my-2">
          The arbitrator shall also have the following powers:
        </p>
        <ol type="a">
          <li>
            To issue subpoenas for the attendance of witnesses and subpoenas
            duces tecum for the production of books, records, documents, and
            other evidence;
          </li>
          <li>To order depositions to be used as evidence;</li>
          <li>
            Subject to the limitations on discovery enumerated above, to enforce
            the rights, remedies, procedures, duties, liabilities, and
            obligations of discovery as if the arbitration were a civil action
            before a California superior court;
          </li>
          <li>To conduct a hearing on the arbitrable issues;</li>
          <li>To administer oaths to parties and witnesses.</li>
        </ol>
        <p className="pageFoot">25</p>
      </div>

      <div className="pageSec p26">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="my-2">
          Security Base Group, Inc. shall pay the arbitrator's expenses and
          fees, all meeting room charges, and any other expenses that would not
          have been incurred if the case were litigated in the judicial forum
          having jurisdiction over it. Unless otherwise ordered by the
          arbitrator, each party shall pay its own attorney fees, witness fees,
          and other expenses incurred by the party for his or her own benefit.
        </p>
        <p className="my-2">
          The arbitrator may award the prevailing party his or her expenses and
          fees of arbitration, including reasonable attorney fees and witness
          fees, in such proportion as the arbitrator decides.
        </p>
        <p className="my-2">
          By signing below, I agree to all of the terms and conditions described
          in this document. I also acknowledge and agree that I have executed
          this Acknowledgment voluntarily.
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p26MediationName" /> , have
          read and understand the Mediation/Arbitration agreement.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p26EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p26EmployerSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employer Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p26EmployeeDateMediation" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p26WitnessDateMediation" />
              <br />
              Date
            </p>
          </div>
        </div>

        <h4 className="text-center fw-bold">OUTSIDE EMPLOYMENT POLICY</h4>

        <p className="my-2">
          The nature of Security Base Group, Inc.'s ("the Company") business
          requires the complete commitment of part-time and full-time Employees.
          An Employee needs rest and recuperative time in order to return to
          work and to safely and competently perform his or her job.
          Accordingly, outside jobs are discouraged.
        </p>
        <p className="my-2">
          Any Employee who desires to have a job in addition to his or her job
          with the Company will first discuss the appropriateness of that job
          with his or her supervisor.
        </p>
        <p className="my-2">
          The Employee agrees to provide the Company in writing, before
          commencing any outside job, a detailed description of the work to be
          performed and the hours of the proposed work. The Employee agrees that
          he or she will not work in any other job without first providing the
          above information.
        </p>

        <p className="pageFoot">26</p>
      </div>

      <div className="pageSec p27">
        <h2 className="pageHead">Security Base Group, Inc.</h2>

        <p className="my-2">
          The Employee agrees that he or she will not engage in any other job
          which has the effect of interfering with his or her ability to safely
          and competently perform his or her job duties to the Company. In
          addition, the employee agrees that he or she will not engage in any
          outside job which is in direct conflict with the essential business of
          the Company, where the outside job would result in the material and
          substantial disruption of the Company's business.
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p27OutsideName" /> , have read
          and understand the Outside Employment Policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p27EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p27EmployerSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employer Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p27EmployeeDateOutside" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p27WitnessDateOutside" />
              <br />
              Date
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-center fw-bold">
            ON-DUTY MEAL BREAKS AND REST PERIOD AGREEMENT
          </h4>
          <p className="my-2">
            Based upon the nature of our work, I understand that nearly all of
            our job sites prevent security officers from being relieved of all
            duty during the meal period. Most posts consist of a four (4) to
            eight (8) hour shift with no â€œoff the clockâ€ lunch break. I
            understand that I am not to leave the site for lunch breaks, and I
            will be paid for all time worked during this â€œon-duty meal
            breakâ€. None of our sites provide an offsite meal break. Therefore,
            I understand that I should plan to bring my own meal.
          </p>
          <p className="my-2">
            I have read and understand the above and agree to the on-duty meal
            break requirements. I understand that I am paid for all hours worked
            as a security officer including the meal break unless otherwise
            instructed. If I leave the site for any reason, I will not be paid
            for this time.
          </p>
          <p className="my-2">
            I understand that either I or Security Base Group, Inc. may revoke
            this agreement at any time by providing written notice of this
            decision to do so. This agreement will remain in effect until I
            exercise or Security Base Group, Inc. exercises the option to revoke
            it.
          </p>
          <p className="my-2">
            I also understand that I am required to take a ten-minute rest
            period every â€œfour hoursâ€ of work or major portion of four hours
            of work. I further understand that the rest period should be taken
            as close to the middle of each work period as possible.
          </p>
          <p className="l_input my-4">
            I acknowledge that I have read this agreement, understand it, and
            freely and voluntarily enter into it this{" "}
            <input className="b_input mb-0" id="p27OnDutyDayName" /> day of{" "}
            <input className="b_input mb-0" id="p27OnDutyDate" /> , 20{" "}
            <input className="b_input mb-0" id="p27OnDutyYear" /> , at{" "}
            <input className="b_input mb-0" id="p27OnDutyLocation" /> ,
            California.
          </p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p27OnDutyEmployeeSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="p27OnDutyWitnessSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
                <div className="signature-label">Witness Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input">
                <input className="b_input mb-0" id="p27EmployeeDateOnDuty" />
                <br />
                Date
              </p>
            </div>
            <div className="col-sm-6">
              <p className="l_input">
                <input className="b_input mb-0" id="p27WitnessDateOnDuty" />
                <br />
                Date
              </p>
            </div>
          </div>
        </div>

        <p className="pageFoot">27</p>
      </div>

      <div className="pageSec p28">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="text-center fw-bold">UNIFORM POLICY/UNIFORM DEPOSIT</h4>
        <p className="l_input my-2">
          Name: <input className="b_input mb-0" id="p28UniformName" />
        </p>
        <p className="l_input my-2">
          Date: <input className="b_input mb-0" id="p28UniformDate" />
        </p>
        <p className="l_input my-2">
          Social Security #:{" "}
          <input className="b_input mb-0" id="p28UniformSecurity" />
        </p>
        <p className="l_input my-2">
          Division: <input className="b_input mb-0" id="p28UniformDivision" />
        </p>
        <p className="l_input my-2">
          In consideration of the advance payment made by Security Base Group,
          Inc. for employee uniforms, the undersigned,{" "}
          <input className="b_input mb-0" id="p28UniformEmployeeName" />{" "}
          (Employee), promises to pay Security Base Group, Inc. a deposit in the
          sum of $200.00. The deposit shall be payable by a payroll deduction at
          the rate of fifty dollars ($50.00) per payday commencing with the next
          payday and continuing until the entire balance has been satisfied.
        </p>
        <p>
          Upon termination of my employment, I agree to return all uniforms
          issued within five (5) calendar days. The amount deposited will be
          refunded to me within thirty (30) calendar days by Security Base
          Group, Inc. In the event that any required or issued uniform item{" "}
          <b>is not returned, returned unwashed or is damaged,</b> I will be
          liable for the cost(s) thereof and such costs will be deducted from my
          deposit refund.
        </p>
        <p>
          If uniforms are not returned, Security Base Group, Inc. is authorized
          to enforce collection proceedings necessary to retrieve the full value
          of the uniforms.
        </p>
        <p>
          I acknowledge that deposits will be refunded only upon Security Base
          Group, Inc.'s receipt of an employee's uniform.
        </p>
        <p>
          This note shall be construed and enforced according to the laws of the
          State of California.
        </p>
        <p>
          If payment of the indebtedness evidenced by this note, or any part
          thereof, shall not be made when due, the employee hereby authorizes
          and empowers any attorney or any court of record within the United
          States of America to appear for the employee in any court, or before
          any clerk thereof, and waive the issue and service of process and
          confess judgment against the employee in favor of Security Base Group,
          Inc. for the amount then due thereon, the costs of suit, reasonable
          attorney's fees and reasonable related expenses, hereby waiving and
          releasing all rights of exemption, appeal, and stay of execution.
        </p>
        <p>
          Security Base Group, Inc. provides you with all required uniform items
          except for black shoes. It is your responsibility to provide clean,
          polished black shoes. Black tennis shoes or any shoe other than a
          polished, black dress shoe is strictly prohibited. Failure to wear the
          proper shoe-wear and uniform will result in disciplinary action.
        </p>
        <p className="l_input my-4">
          I, <input className="b_input mb-0" id="p28UniformReadName" /> , have
          read and understand the Uniform Policy, Promissory Note, and Uniform
          Deposit.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p28EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p28WitnessSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p28EmployeeDateUniform" />
              <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p28WitnessDateUniform" />
              <br />
              Date
            </p>
          </div>
        </div>
        <p className="pageFoot">28</p>
      </div>

      <div className="pageSec p29">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4
          className="text-center fw-bold"
          style={{ textTransform: "uppercase" }}
        >
          Uniform &amp; Equipment Issuance, Responsibility &amp; Return
          Agreement
        </h4>
        <p className="my-2" style={{ fontSize: "0.85rem" }}>
          THIS AGREEMENT APPLIES TO ALL UNIFORMS, EQUIPMENT, AND COMPANY
          PROPERTY ISSUED. Items issued may vary based on assignment, position,
          and client requirements.
        </p>

        <p className="fw-bold mb-1">Employee Information</p>
        <div className="row mb-1">
          <div className="col-sm-5">
            <p className="l_input">
              Name: <input className="b_input mb-0" id="p29EmpName" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Address: <input className="b_input mb-0" id="p29EmpAddress" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              City: <input className="b_input mb-0" id="p29EmpCity" />
            </p>
          </div>
        </div>
        <div className="row mb-1">
          <div className="col-sm-3">
            <p className="l_input">
              State: <input className="b_input mb-0" id="p29EmpState" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              Zip Code: <input className="b_input mb-0" id="p29EmpZip" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Position: <input className="b_input mb-0" id="p29EmpPosition" />
            </p>
          </div>
        </div>
        <div className="row mb-2">
          <div className="col-sm-6">
            <p className="l_input">
              Site/Assignment:{" "}
              <input className="b_input mb-0" id="p29EmpSite" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Date: <input className="b_input mb-0" id="p29EmpDate" />
            </p>
          </div>
        </div>

        <p className="fw-bold mb-1">
          Equipment Categories (Check all that apply)
        </p>
        <div className="row mb-2">
          <div className="col-sm-6">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatUniformApparel"
              />
              <label
                className="form-check-label"
                htmlFor="p29CatUniformApparel"
              >
                Uniform Apparel
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatCommEquip"
              />
              <label className="form-check-label" htmlFor="p29CatCommEquip">
                Communication Equipment
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatVehicle"
              />
              <label className="form-check-label" htmlFor="p29CatVehicle">
                Vehicle &amp; Patrol Equipment
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatSafety"
              />
              <label className="form-check-label" htmlFor="p29CatSafety">
                Safety Equipment
              </label>
            </div>
            <div className="form-check d-flex align-items-center gap-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatMisc"
              />
              <label className="form-check-label" htmlFor="p29CatMisc">
                Miscellaneous/Other:
              </label>
              <input
                className="b_input mb-0"
                id="p29CatMiscOther"
                style={{ flex: 1 }}
              />
            </div>
          </div>
          <div className="col-sm-6">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatDutyGear"
              />
              <label className="form-check-label" htmlFor="p29CatDutyGear">
                Duty Gear
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatSiteEquip"
              />
              <label className="form-check-label" htmlFor="p29CatSiteEquip">
                Site-Specific Equipment
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatKeys"
              />
              <label className="form-check-label" htmlFor="p29CatKeys">
                Keys &amp; Access Devices
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="p29CatAdmin"
              />
              <label className="form-check-label" htmlFor="p29CatAdmin">
                Administrative Items
              </label>
            </div>
          </div>
        </div>

        <p className="fw-bold mb-1">Issued Items &amp; Equipment Details</p>
        <table className="table table-bordered" style={{ fontSize: "0.8rem" }}>
          <thead>
            <tr>
              <th>Category</th>
              <th>Item</th>
              <th>Description</th>
              <th>Color/Size</th>
              <th>Condition</th>
              <th>Qty</th>
              <th>Replacement Value ($)</th>
              <th>Date Issued</th>
              <th>Employee Initial</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
              <tr key={row}>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemCat${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemName${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemDesc${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemColor${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemCond${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemQty${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemValue${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemDateIssued${row}`}
                  />
                </td>
                <td>
                  <input
                    className="w-100 mb-0"
                    style={{ border: 0 }}
                    id={`p29ItemInitial${row}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="fw-bold mb-1">Employee Responsibility</p>
        <p style={{ fontSize: "0.85rem" }}>
          I acknowledge that all items listed are property of Security Base
          Group Inc. I accept full responsibility for care, proper use, and
          safekeeping. I am responsible for any loss, theft, or damage beyond
          normal wear and tear.
        </p>
        <p className="l_input">
          <b>Employee Initial:</b>{" "}
          <input
            className="b_input mb-0"
            id="p29EmpRespInitial"
            style={{ width: "100px" }}
          />
        </p>

        <p className="pageFoot">29</p>
      </div>

      <div className="pageSec p30">
        <h2 className="pageHead">Security Base Group, Inc.</h2>

        {/* Return of Property */}
        <p className="fw-bold mb-1">Return of Property</p>
        <p style={{ fontSize: "0.9rem" }}>
          All items must be returned within five (5) calendar days upon
          termination or request. Items must be returned in acceptable
          condition.
        </p>
        <p className="l_input">
          <b>Employee Initial:</b>{" "}
          <input
            className="b_input mb-0"
            id="p30ReturnInitial"
            style={{ width: "100px" }}
          />
        </p>

        {/* Failure to Report / Failure to Return */}
        <p className="fw-bold mb-1">Failure to Report / Failure to Return</p>
        <p style={{ fontSize: "0.9rem" }}>
          If I receive company property and fail to report to the assigned
          duties or fail to return items, I remain financially responsible for
          replacement costs.
        </p>
        <p className="l_input">
          <b>Employee Initial:</b>{" "}
          <input
            className="b_input mb-0"
            id="p30FailureInitial"
            style={{ width: "100px" }}
          />
        </p>

        {/* Authorization for Deduction */}
        <p className="fw-bold mb-1">Authorization for Deduction</p>
        <p style={{ fontSize: "0.9rem" }}>
          I voluntarily authorize deduction of replacement costs for unreturned
          items from my final paycheck to the extent permitted by California
          law. This will not reduce wages below minimum wage.
        </p>
        <p className="l_input">
          <b>Employee Initial:</b>{" "}
          <input
            className="b_input mb-0"
            id="p30DeductionInitial"
            style={{ width: "100px" }}
          />
        </p>

        <p className="fw-bold mb-2">Signatures:</p>
        <div className="row mb-3">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p30EmpSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
            <p className="l_input mt-2">
              Date: <input className="b_input mb-0" id="p30EmpSignDate" />
            </p>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p30SupSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Supervisor Signature</div>
            </div>
            <p className="l_input mt-2">
              Date: <input className="b_input mb-0" id="p30SupSignDate" />
            </p>
          </div>
        </div>

        <hr />

        <h4 className="text-center fw-bold">Illegal Detention</h4>
        <p className="my-2">
          If you work in our Retail environments, Please take note of the
          following:
        </p>
        <p className="my-2 fs-6">DO NOT ATTEMPT TO DETAIN A SHOPLIFTER.</p>
        <p className="my-2">
          In your Post Orders it specifically states that you are not there to
          intervene with shoplifters. Should you decide to detain somebody, you
          will be terminated immediately. In addition, Security Base Group, Inc.
          is indemnified from ANY act you commit related to detention, and you
          agree to accept all liability resulting from violating this policy.
        </p>
        <p>
          I AGREE TO ASSUME ALL RISKS OF LOSS OR DAMAGE AS A RESULT OF DETENTION
          AND WAIVE MY RIGHT OF RECOVERY AGAINST SECURITY BASE GROUP, INC. FOR
          ANY SUCH LOSS OR DAMAGE HOWEVER CAUSED.
        </p>
        <div className="row my-4">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="p30EmployeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">
                Clear
              </button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p30IllegalDate" /> <br />
              Date
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              <input className="b_input mb-0" id="p30IllegalWitness" /> <br />
              Witness
            </p>
          </div>
        </div>
        <p className="pageFoot">30</p>
      </div>

      <div className="pageSec p31">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="text-center fw-bold">
          CHARACTERISTICS OF A GOOD REPORT
        </h4>
        <p className="my-2">
          The majority of reports officers complete are preliminary
          investigations of crimes. A successful follow-up investigation depends
          in part on field officers' ability to write detailed, complete and
          accurate reports.
        </p>
        <p className="my-2">Characteristics of a Good Report Include:</p>
        <p className="my-2">
          <b>Please Initial Next to each Item </b>
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>ACCURATE:</u>
        </p>
        <p className="my-2">
          Accuracy in a police report is absolutely essential. The facts of the
          incident must be reported correctly and exactly as they happened. An
          inaccurate report can hinder an investigation and result in a failure
          to apprehend the perpetrator, or worse, cause an innocent person to be
          arrested. Inaccurate reports give defense attorneys grounds for
          impeaching your testimony and those of other witnesses.{" "}
          <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial1" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>CLEAR:</u>
        </p>
        <p className="my-2">
          The report should be written in a clear and logical manner, leaving no
          doubt in the reader's mind. Avoid unfamiliar words and complex
          sentence structure. Assume that the report will be read by jurors.{" "}
          <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial2" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>COMPLETE:</u>
        </p>
        <p className="my-2">
          The report should include <b>who, what, where, when, why,</b> and{" "}
          <b>how</b> as best as possible to assist follow up investigators.
          Suspect descriptions are very important. Crime reports must include
          the "who, what, where, why, when, and how" of the crime and the
          evidence. <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial3" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>CONCISE:</u>
        </p>
        <p className="my-2">
          The report should be as short as possible while including all
          necessary information, but does not leave out important and/or related
          facts or information for the sake of keeping the report short.{" "}
          <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial4" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>CHRONOLOGICAL:</u>
        </p>
        <p className="my-2">
          There are two chronological orders, (1) the order of the incident and
          (2) the order of the officer's investigation. Your report should
          detail what you did, in chronological order of your investigation.
          Chronological order is important when others review your report to
          make sure you have complied with search and seizure rules and other
          laws at each step in your investigation. Additionally, several months
          or years later when you are called to testify, your report will
          refresh your memory as to how you did your investigation.{" "}
          <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial5" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>FACTUAL:</u>
        </p>
        <p className="my-2">
          A fact is something that can be verified according to an established
          standard of evaluation. All opinions and conclusions must be supported
          by and be based on the facts and labeled as opinions. <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial6" />
        </p>
        <p className="mb-0 fw-bold my-2">
          <u>OBJECTIVE:</u>
        </p>
        <p className="my-2">
          Remember there are two sides to every story. Reports must not be
          swayed by the author's emotions, prejudices or personal opinions.{" "}
          <b>Initial </b>
          <input className="b_input mb-0" id="p31Initial7" />
        </p>
        <p className="pageFoot">31</p>
      </div>

      <div className="pageSec p32">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="mb-0 fw-bold">
          <u>REPORT STRUCTURE::</u>
        </p>
        <p>
          Just as uniform suspect descriptions are important for accuracy and
          quick broadcast to other officers, a uniform, structured crime or
          incident report is easier for the reader to follow, understand, and
          find information from. <br /> <b>Initial </b>
          <input className="b_input mb-0" id="p32Initial1" />
        </p>
        <p className="mt-4">
          <b>PARTS OF A REPORT:</b>
        </p>
        <ul>
          <li>
            <b>FACE PAGE AND PERSONS INVOLVED:</b> Identifies the incident
            location (jurisdiction), time, and persons involved. Most agencies
            and organizations have pre-printed face page forms. It is important
            that all victims and witnesses are listed accurately and completely
            to save valuable time in the follow-up investigation. Obtain home,
            work, and cell phone numbers of all parties if possible.
          </li>
          <li>
            <b>EVIDENCE:</b> List all evidence related to the incident.
          </li>
          <li>
            <b>PROPERTY INVOLVED:</b> List all property involved; stolen,
            recovered, damaged, etc.
          </li>
          <li>
            <b>SUSPECT AND VEHICLE DESCRIPTIONS:</b> List all suspects and
            vehicles. If you have multiple witnesses, you may create a
            description based on each person's description, by gathering details
            from the witnesses; however, be sure to indicate that in the
            description and include each witness's own description (facts) in
            your narrative.
          </li>
          <li>
            <b>NARRATIVE:</b> This is where you write about your investigation
            in chronological order.
          </li>
        </ul>

        <p className="my-2">
          NOTE: Most agencies use "narrative" sheets for evidence, property, and
          suspects, with each section labeled.
        </p>

        <p className="fw-bold mb-0">
          <u>SUSPECT DESCRIPTIONS:</u>
        </p>
        <p>
          Suspect descriptions are very important to solving a case. Also, it is
          important that suspect descriptions are uniform and follow a set
          framework. Complete suspect descriptions can be quickly communicated
          to other officers because the officers expect the descriptions to
          follow a set order. With practice, the framework becomes natural.
          Another benefit to familiarization with the framework is that if you
          follow it, you will remember to get each detail from your victims and
          witnesses. It is also important if the witness has seen the suspect
          before, and if the suspect may be injured, because this will assist
          the authorities in finding them.
        </p>

        <p className="my-3">
          The basic structure is: <b>SUSPECT- CLOTHING- VEHICLE-WEAPONS</b>
        </p>

        <p className="fw-bold mb-0">
          <u>SUSPECT:</u>
        </p>
        <ul>
          <li>Race</li>
          <li>Age</li>
          <li>Height</li>
          <li>Weight</li>
          <li>Build (thin, fat, chunky, muscular, etc.)</li>
          <li>Hair (color, style and length)</li>
          <li>Eyes (color and size, or eye wear)</li>
          <li>
            Mustache or Beard (thin, bushy, patchy, goatee, 2-days growth etc.)
          </li>
          <li>Complexion (dark, light, acne)</li>
          <li>Voice (speech pattern, accents and language spoken)</li>
          <li>
            Tattoos, Scars, Marks, Deformities, and oddities (teeth, nose,
            limps, etc.)
          </li>
        </ul>
        <p className="pageFoot">32</p>
      </div>

      <div className="pageSec p33">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="fw-bold mb-0">
          <u>CLOTHING:</u>
        </p>
        <p>
          Describe from top to bottom, inside and out. Clothing color is
          important for officers. The styles and types of material are equally
          important.
        </p>
        <h6 className="my-2">
          <u>VEHICLE THEFT LAWS:</u>
        </h6>
        <ol className="pageUl">
          <li>
            <p className="m-0">1. Auto Theft (A)</p>
            <p className="m-0">CPC 487.3, CVC 10851</p>
          </li>
          <li>
            <p className="m-0">2. Joy Riding</p>
            <p className="m-0">CPC 499 (B)</p>
          </li>
          <li>
            <p className="m-0">3. Vehicle Tampering</p>
            <p className="m-0">CVC 10852</p>
          </li>
        </ol>
        <h6>
          <u>TRAFFIC LAWS</u>
        </h6>
        <ol className="pageUl">
          <li>
            <p className="m-0">1. Hit and Run Misdemeanor</p>
            <p className="m-0">CVC 20002 (A)</p>
          </li>
          <li>
            <p className="m-0">2. Hit and Run Felony</p>
            <p className="m-0">CVC 20001 (A)</p>
          </li>
        </ol>
        <h6>
          <u>ASSAULT AND BATTERY LAWS</u>
        </h6>
        <ol className="pageUl">
          <li>
            <p className="m-0">1. Assault</p>
            <p className="m-0">CPC 240</p>
          </li>
          <li>
            <p className="m-0">2. Battery</p>
            <p className="m-0">CPC 242</p>
          </li>
          <li>
            <p className="m-0">3. Assault with Deadly Weapon</p>
            <p className="m-0">CPC 245</p>
          </li>
          <li>
            <p className="m-0">4. Concealed Firearm in Public</p>
            <p className="m-0">CPC 12025 (A)</p>
          </li>
          <li>
            <p className="m-0">5. Loaded Firearm in Public</p>
            <p className="m-0">CPC 12031 (A)</p>
          </li>
          <li>
            <p className="m-0">6. Brandishing Weapon</p>
            <p className="m-0">CPC 417</p>
          </li>
          <li>
            <p className="m-0">7. Displaying Replica Firearm</p>
            <p className="m-0">CPC 417.2</p>
          </li>
          <li>
            <p className="m-0">8. Shooting at Inhabited Building</p>
            <p className="m-0">CPC 246</p>
          </li>
          <li>
            <p className="m-0">9. Negligent Discharge Concealable</p>
            <p className="m-0">CPC 246.3</p>
          </li>
          <li>
            <p className="m-0">
              10. Minor Possessing Concealable Firearm or Live Ammunition
            </p>
            <p className="m-0">CPC 12101</p>
          </li>
        </ol>
        <h6>
          <u>DRUGS AND CONTROLLED SUBSTANCES</u>
        </h6>
        <ol className="pageUl">
          <li>
            <p className="m-0">
              1. Possession of Controlled Substance (cocaine, heroin)
            </p>
            <p className="m-0">H & S 11350 (A)</p>
          </li>
          <li>
            <p className="m-0">
              2. Possession of Controlled Substance (amphetamine)
            </p>
            <p className="m-0">H & S 11377 (A)</p>
          </li>
          <li>
            <p className="m-0">3. Possession of Marijuana</p>
            <p className="m-0">H & S 11357</p>
          </li>
          <li>
            <p className="m-0">a. Less than one ounce</p>
            <p className="m-0">H & S 11357 (B)</p>
          </li>
          <li>
            <p className="m-0">4. Under the Influence of Drugs</p>
            <p className="m-0">H & S 11550 (B)</p>
          </li>
          <li>
            <p className="m-0">
              5. Possession or Under the Influence of Toluene
            </p>
            <p className="m-0">CPC 381</p>
          </li>
          <li>
            <p className="m-0">6. Possession of Paraphernalia</p>
            <p className="m-0">H & S 11364</p>
          </li>
          <li>
            <p className="m-0">7. Possession of Hypodermic Syringe</p>
            <p className="m-0">B & P 4149</p>
          </li>
        </ol>
        <p className="pageFoot">33</p>
      </div>

      <div className="pageSec p34">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="fw-bold text-center mb-3">
          DAILY ACTIVITY REPORT/ INCIDENT REPORT
        </h4>
        <p>
          1) Please write out a daily activity report after reading the post
          order which you have been provided.{" "}
          <u>"Use the Officer's Daily Activity Report Form Below"</u>
        </p>
        <p>
          2) Please use this following fictitious scenario to write an incident
          report in detail as you would if you were standing the post when this
          situation occurred.{" "}
          <u>"Use the Officer's Incident Report Form Below"</u>
        </p>
        <p>
          It is Monday December 1<sup>st</sup> 2003 at 0930. Michelle Harris
          called from 1420 Sweet Jasmine Drive. She stated that there has been a
          car parked in a spot outside of her place for two weeks and she has
          noticed that it has not moved once. She then stated that the car was
          parked in a legal parking spot and had a parking permit.
        </p>
        <p>
          Based on the post orders and this scenario how would you handle this
          situation?
        </p>
        <p>Please write out a detailed incident report on what you would do.</p>
        <div
          style={{
            background: "#e6e6e6",
            border: "1px solid #000",
            padding: "5px",
            margin: "20px 0",
          }}
        >
          <h4 className="fw-bold text-center mb-0">FOR OFFICE USE ONLY</h4>
        </div>
        <div className="row">
          <div className="col-sm-8">
            <table className="table table-borderless">
              <tbody>
                <tr>
                  <td>ACCURATE:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>CLEAR:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>COMPLETE:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>CONCISE:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>CHRONOLOGICAL:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>FACTUAL:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
                <tr>
                  <td>OBJECTIVE:</td>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                  <td>4</td>
                  <td>5</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <p>
          TOTAL: <input className="b_input mb-0" id="p34Total" />
        </p>
        <p className="fw-bold">
          <u>
            <em>APPLICANT TOTAL SCORING MUST BE ABOVE 14</em>
          </u>
        </p>
        <p className="pageFoot">34</p>
      </div>

      <div className="pageSec p35">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="fw-bold text-center mb-3">
          OFFICER'S DAILY ACTIVITY REPORT
        </h4>
        <p className="text-center mb-3">
          <em>(PRINT OR TYPE ONLY)</em>
        </p>

        <div className="row mb-3">
          <div className="col-sm-4">
            <p className="l_input">
              DATE: <input className="b_input mb-0" id="p35DailyReportDate" />
            </p>
          </div>
          <div className="col-sm-8">
            <p className="l_input">
              SHIFT: FROM{" "}
              <input className="b_input mb-0" id="p35DailyReportShiftFrom" /> TO{" "}
              <input className="b_input mb-0" id="p35DailyReportShiftTo" />
            </p>
          </div>
        </div>

        <p className="l_input mb-3">
          CLIENT:{" "}
          <input className="b_input mb-0 w-75" id="p35DailyReportClient" />
        </p>

        <table className="table table-bordered incident-table">
          <thead>
            <tr>
              <th>TIME</th>
              <th>ACTIVITY "Always Include Who-What-Where-When-Why-How"</th>
              <th colSpan="3" className="text-center">
                OBSERVATIONS
              </th>
            </tr>
            <tr>
              <th></th>
              <th>
                <p className="mb-1">
                  <strong>Officer checked in with:</strong>
                </p>
                <div className="d-flex">
                  <span className="me-3">
                    {" "}
                    <input type="checkbox" id="p35DailyReportDispatcher" />{" "}
                    <label htmlFor="p35DailyReportDispatcher">Dispatcher</label>
                  </span>
                  <span className="me-3">
                    {" "}
                    <input type="checkbox" id="p35DailyReportSupervisor" />{" "}
                    <label htmlFor="p35DailyReportSupervisor">Supervisor</label>
                  </span>
                  <span>
                    {" "}
                    <input type="checkbox" id="p35DailyReportOffice" />{" "}
                    <label htmlFor="p35DailyReportOffice">Office</label>
                  </span>
                </div>
              </th>
              <th className="text-center">WERE THERE?</th>
              <th className="text-center">Yes</th>
              <th className="text-center">No</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime1"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription1"
                ></input>
              </td>
              <td>New Instructions Received?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Instructions1"
                  value="yes"
                  id="p35InstructionsYes1"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Instructions1"
                  value="no"
                  id="p35InstructionsNo1"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime2"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription2"
                />
              </td>
              <td>Fire Doors, Exits Blocked?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35FireDoors1"
                  value="yes"
                  id="p35FireDoorsYes1"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35FireDoors1"
                  value="no"
                  id="p35FireDoorsNo1"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime3"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription3"
                ></input>
              </td>
              <td>Other Fire Hazards?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35FireHazards1"
                  value="yes"
                  id="p35FireHazardsYes1"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35FireHazards1"
                  value="no"
                  id="p35FireHazardsNo1"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime4"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription4"
                ></input>
              </td>
              <td>Lights Out?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Lights1"
                  value="yes"
                  id="p35LightsYes1"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Lights1"
                  value="no"
                  id="p35LightsNo1"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime5"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription5"
                ></input>
              </td>
              <td>Other Safety Hazards?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35SafetyHazards1"
                  value="yes"
                  id="p35SafetyHazardsYes1"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35SafetyHazards1"
                  value="no"
                  id="p35SafetyHazardsNo1"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime6"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription6"
                ></input>
              </td>
              <td>Equipment Left On?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Equipment2"
                  value="yes"
                  id="p35EquipmentYes2"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Equipment2"
                  value="no"
                  id="p35EquipmentNo2"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime7"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription7"
                ></input>
              </td>
              <td>Are All Laundry Rooms Unlocked?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Laundry2"
                  value="yes"
                  id="p35LaundryYes2"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Laundry2"
                  value="no"
                  id="p35LaundryNo2"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime8"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription8"
                ></input>
              </td>
              <td>Noise Complaints?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Noise2"
                  value="yes"
                  id="p35NoiseYes2"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Noise2"
                  value="no"
                  id="p35NoiseNo2"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime9"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription9"
                ></input>
              </td>
              <td>Is Guard Shack Locked?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35GuardShack2"
                  value="yes"
                  id="p35GuardShackYes2"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35GuardShack2"
                  value="no"
                  id="p35GuardShackNo2"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime10"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription10"
                ></input>
              </td>
              <td>Parking Violations?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Parking3"
                  value="yes"
                  id="p35ParkingYes3"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Parking3"
                  value="no"
                  id="p35ParkingNo3"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime11"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription11"
                ></input>
              </td>
              <td>Property Damaged?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Property3"
                  value="yes"
                  id="p35PropertyYes3"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Property3"
                  value="no"
                  id="p35PropertyNo3"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime12"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription12"
                ></input>
              </td>
              <td>Is Key in Lockbox?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Key3"
                  value="yes"
                  id="p35KeyYes3"
                />
              </td>
              <td className="text-center">
                <input type="radio" name="p35Key3" value="no" id="p35KeyNo3" />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime13"
                />
              </td>
              <td>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p35ActivityDescription13"
                ></input>
              </td>
              <td>Defective Equipment?</td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Defective3"
                  value="yes"
                  id="p35DefectiveYes3"
                />
              </td>
              <td className="text-center">
                <input
                  type="radio"
                  name="p35Defective3"
                  value="no"
                  id="p35DefectiveNo3"
                />
              </td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime14"
                />
              </td>
              <td>
                <p className="mb-1">
                  <strong>EQUIP RCVD:</strong>
                </p>
                <input
                  className="w-100"
                  rows="2"
                  style={{ border: "0" }}
                  id="p35EquipmentReceived"
                ></input>
              </td>
              <td>
                <p className="mb-1">
                  <strong>SIGNED BY:</strong>
                </p>
                <div className="signature-wrapper">
                  <canvas
                    ref={addSignatureRef}
                    className="signature-pad mt-1"
                    width="300"
                    height="100"
                    id="p35SignedBy"
                  ></canvas>
                  <button type="button" className="clear-signature">
                    Clear
                  </button>
                </div>
              </td>
              <td></td>
              <td></td>
            </tr>

            <tr>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p35ActivityTime15"
                />
              </td>
              <td>
                <p className="mb-1">
                  <strong>Officer checked out with:</strong>
                </p>
                <div className="d-flex">
                  <span className="me-3">
                    <input type="checkbox" id="p35CheckoutDispatcher" />{" "}
                    <label htmlFor="p35CheckoutDispatcher">Dispatcher</label>
                  </span>
                  <span className="me-3">
                    <input type="checkbox" id="p35CheckoutSupervisor" />{" "}
                    <label htmlFor="p35CheckoutSupervisor">Supervisor</label>
                  </span>
                  <span>
                    <input type="checkbox" id="p35CheckoutOffice" />{" "}
                    <label htmlFor="p35CheckoutOffice">Office</label>
                  </span>
                </div>
              </td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <p className="l_input mt-3">
          OFFICER'S NAME (PRINT):{" "}
          <input className="b_input mb-0 w-50" id="p35OfficerNamePrint" />
        </p>

        <p className="pageFoot">35</p>
      </div>

      <div className="pageSec p36">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h4 className="fw-bold text-center mb-3">OFFICER'S INCIDENT REPORT</h4>

        <table className="table table-bordered incident-table">
          <tbody>
            <tr>
              <td>CLIENT NAME:</td>
              <td colSpan="3">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36IncidentClientName"
                />
              </td>
              <td>DATE & TIME REPORTED:</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36IncidentReportedDateTime"
                />
              </td>
            </tr>
            <tr>
              <td>CLIENT LOCATION:</td>
              <td colSpan="3">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36IncidentClientLocation"
                />
              </td>
              <td>DATE & TIME OCCURRED:</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36IncidentOccurredDateTime"
                />
              </td>
            </tr>
            <tr>
              <td>TYPE OF INCIDENT:</td>
              <td colSpan="5">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36IncidentType"
                />
              </td>
            </tr>
            <tr>
              <td>WHO WAS INVOLVED:</td>
              <td colSpan="5">
                <div className="row">
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="LAST"
                      id="p36InvolvedLastName1"
                    />
                  </div>
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="FIRST"
                      id="p36InvolvedFirstName1"
                    />
                  </div>
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="MIDDLE"
                      id="p36InvolvedMiddleName1"
                    />
                  </div>
                </div>
              </td>
            </tr>
            <tr>
              <td>RESIDENTIAL ADDRESS:</td>
              <td colSpan="3">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedResAddress1"
                />
              </td>
              <td>PHONE NO.</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedPhone1"
                />
              </td>
            </tr>
            <tr>
              <td>BUSINESS ADDRESS:</td>
              <td colSpan="3">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedBusAddress1"
                />
              </td>
              <td>PHONE NO.</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedBusPhone1"
                />
              </td>
            </tr>
            <tr>
              <td>WHO WAS INVOLVED:</td>
              <td colSpan="5">
                <div className="row">
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="LAST"
                      id="p36InvolvedLastName2"
                    />
                  </div>
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="FIRST"
                      id="p36InvolvedFirstName2"
                    />
                  </div>
                  <div className="col-sm-4">
                    <input
                      className="w-100 mb-1"
                      style={{ border: 0 }}
                      placeholder="MIDDLE"
                      id="p36InvolvedMiddleName2"
                    />
                  </div>
                </div>
              </td>
            </tr>
            <tr>
              <td>BUSINESS ADDRESS:</td>
              <td colSpan="3">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedBusAddress2"
                />
              </td>
              <td>PHONE NO.</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36InvolvedBusPhone2"
                />
              </td>
            </tr>
            <tr>
              <td colSpan="6">
                <p>
                  <strong>LOCATION OF INCIDENT: </strong>
                  (BE SPECIFIC) HOW & WHY DID INCIDENT HAPPEN? (DESCRIBE ANY
                  LOSS AND/OR DAMAGE. IF MORE SPACE NEEDED WRITE ON THE BACK OF
                  THE PAGE)
                </p>
                <textarea
                  className="w-100"
                  rows="2"
                  style={{ border: 0 }}
                  id="p36IncidentLocationSpecific"
                ></textarea>
              </td>
            </tr>
            <tr>
              <td colSpan="6">
                <strong>WHAT ACTION WAS TAKEN?</strong>
                <br />
                <textarea
                  className="w-100"
                  rows="3"
                  style={{ border: 0 }}
                  id="p36ActionTaken"
                ></textarea>
              </td>
            </tr>
            <tr>
              <td>
                WHO WAS NOTIFIED: <br />
              </td>
              <td>TIME NOTIFIED</td>
              <td>TIME ARRIVED</td>
              <td colSpan="2">COMMENTS, NAMES, BADGE NO., ETC.</td>
              <td>ROUTED TO:</td>
            </tr>
            <tr>
              <td>SUPERVISOR</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36SupervisorNotifiedTime"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36SupervisorArrivedTime"
                />
              </td>
              <td colSpan="2">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36SupervisorComments"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-1"
                  style={{ border: 0 }}
                  placeholder="NAME"
                  id="p36SupervisorRoutedName"
                />
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  placeholder="DATE"
                  id="p36SupervisorRoutedDate"
                />
              </td>
            </tr>
            <tr>
              <td>POLICE DEPT.</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36PoliceNotifiedTime"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36PoliceArrivedTime"
                />
              </td>
              <td colSpan="2">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36PoliceComments"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-1"
                  style={{ border: 0 }}
                  placeholder="NAME"
                  id="p36PoliceRoutedName"
                />
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  placeholder="DATE"
                  id="p36PoliceRoutedDate"
                />
              </td>
            </tr>
            <tr>
              <td>FIRE DEPT.</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36FireNotifiedTime"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36FireArrivedTime"
                />
              </td>
              <td colSpan="2">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36FireComments"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-1"
                  style={{ border: 0 }}
                  placeholder="NAME"
                  id="p36FireRoutedName"
                />
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  placeholder="DATE"
                  id="p36FireRoutedDate"
                />
              </td>
            </tr>
            <tr>
              <td>AMBULANCE</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36AmbulanceNotifiedTime"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36AmbulanceArrivedTime"
                />
              </td>
              <td colSpan="2">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36AmbulanceComments"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-1"
                  style={{ border: 0 }}
                  placeholder="NAME"
                  id="p36AmbulanceRoutedName"
                />
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  placeholder="DATE"
                  id="p36AmbulanceRoutedDate"
                />
              </td>
            </tr>
            <tr>
              <td>OTHER</td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36OtherNotifiedTime"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36OtherArrivedTime"
                />
              </td>
              <td colSpan="2">
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  id="p36OtherComments"
                />
              </td>
              <td>
                <input
                  className="w-100 mb-1"
                  style={{ border: 0 }}
                  placeholder="NAME"
                  id="p36OtherRoutedName"
                />
                <input
                  className="w-100 mb-0"
                  style={{ border: 0 }}
                  placeholder="DATE"
                  id="p36OtherRoutedDate"
                />
              </td>
            </tr>
          </tbody>
        </table>

        <div className="row mt-3">
          <div className="col-sm-6">
            <p className="l_input">
              NAME & SIGNATURE OF REPORTING OFFICER/BADGE:
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad mt-1"
                  width="300"
                  height="100"
                  id="p36ReportingOfficerSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
              </div>
            </p>
          </div>

          <div className="col-sm-6">
            <p className="l_input">
              NAME & SIGNATURE OF SUPERVISOR:
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad mt-1"
                  width="300"
                  height="100"
                  id="p36SupervisorSignature"
                ></canvas>
                <button type="button" className="clear-signature">
                  Clear
                </button>
              </div>
            </p>
          </div>
        </div>

        <p className="pageFoot">36</p>
      </div>

      <div className="col-12 text-center">
        {/* <button
          type="button"
          className="btn btn-secondary mb-4 no-print me-2"
          onClick={() => {
            const inputs = document.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
              if (input.type === 'radio' || input.type === 'checkbox') {
                if (Math.random() > 0.5) input.checked = true;
              } else if (input.type === 'date') {
                input.value = new Date().toISOString().split('T')[0];
              } else {
                const label = input.placeholder || input.id || 'Data';
                input.value = `Test ${label}`;
              }
            });

             const signatures = document.querySelectorAll('.signature-pad');
             signatures.forEach(canvas => {
               const ctx = canvas.getContext('2d');
               ctx.beginPath();
               ctx.moveTo(10, 10);
               ctx.lineTo(canvas.width - 10, canvas.height - 10);
               ctx.stroke();
             });
          }}
        >
          Fill Dummy Data
        </button> */}

        {/* <button
          type="button"
          className="btn mb-4 no-print"
          onClick={prefillTestData}
          id="prefillTestButton"
          style={{
            backgroundColor: "#ff6b00",
            color: "#fff",
            border: "2px dashed #cc5500",
            marginRight: "12px",
            fontWeight: "600",
          }}
        >
          🧪 Prefill Test Data
        </button> */}

        <button
          type="button"
          className="btn btn-primary mb-4 no-print"
          onClick={validateAndPrint}
          id="pdfGenerateButton"
        >
          Generate PDF
        </button>
      </div>
    </div>
  );
};

export default EmployeeRecord;
