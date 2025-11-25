import React, { useRef, useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import logo from "../images/logo.png";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js`;

const EmployeeRecord = () => {
  const signaturePadsRef = useRef([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [originalPdf, setOriginalPdf] = useState(null);

  useEffect(() => {
    loadOriginalPdf();
  }, []);

  const loadOriginalPdf = async () => {
    try {
      const response = await fetch('/Employee Record Book.pdf');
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

  // const fillOriginalPdf = async () => {
  //   if (!originalPdf) {
  //     alert('Original PDF not loaded! Please refresh the page or check your internet connection.');
  //     return;
  //   }

  //   try {
  //     console.log('Starting PDF filling...');
  //     const pdfDoc = await PDFDocument.load(originalPdf);
  //     const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  //     const pages = pdfDoc.getPages();
  //     const domPages = document.querySelectorAll('.pageSec');

  //     console.log(`PDF Pages: ${pages.length}, DOM Pages: ${domPages.length}`);

  //     for (let i = 0; i < domPages.length; i++) {
  //       if (i >= pages.length) {
  //         console.warn(`More DOM pages (${domPages.length}) than PDF pages (${pages.length}). Stopping at page ${i + 1}.`);
  //         break;
  //       }

  //       const domPage = domPages[i];
  //       const pdfPage = pages[i];
  //       const { width: pdfWidth, height: pdfHeight } = pdfPage.getSize();

  //       const domWidth = 794;
  //       const scale = pdfWidth / domWidth;

  //       const inputs = domPage.querySelectorAll('input, textarea, select');
  //       const signatures = domPage.querySelectorAll('.signature-pad');

  //       inputs.forEach((input) => {
  //         if (input.type === 'hidden' || input.style.display === 'none') return;

  //         const rect = input.getBoundingClientRect();
  //         const pageRect = domPage.getBoundingClientRect();

  //         const relX = rect.left - pageRect.left;
  //         const relY = rect.top - pageRect.top;

  //         const x = relX * scale;
  //         const fontSize = 10 * scale;
  //         const y = pdfHeight - (relY * scale) - (fontSize * 1.2);

  //         if (input.type === 'radio' || input.type === 'checkbox') {
  //           if (input.checked) {
  //             pdfPage.drawText('X', {
  //               x: x + (2 * scale),
  //               y: pdfHeight - (relY * scale) - (10 * scale),
  //               size: 12 * scale,
  //               font: helveticaFont,
  //               color: rgb(0, 0, 0),
  //             });
  //           }
  //         } else {
  //           const text = input.value || '';
  //           if (text) {
  //             pdfPage.drawText(text, {
  //               x: x + (2 * scale),
  //               y: y,
  //               size: fontSize,
  //               font: helveticaFont,
  //               color: rgb(0, 0, 0),
  //             });
  //           }
  //         }
  //       });

  //       for (const canvas of signatures) {
  //         try {
  //           const dataUrl = canvas.toDataURL('image/png');
  //           const pngImage = await pdfDoc.embedPng(dataUrl);

  //           const rect = canvas.getBoundingClientRect();
  //           const pageRect = domPage.getBoundingClientRect();

  //           const relX = rect.left - pageRect.left;
  //           const relY = rect.top - pageRect.top;

  //           const x = relX * scale;
  //           const y = pdfHeight - (relY * scale) - (rect.height * scale);
  //           const w = rect.width * scale;
  //           const h = rect.height * scale;

  //           pdfPage.drawImage(pngImage, {
  //             x,
  //             y,
  //             width: w,
  //             height: h,
  //           });
  //         } catch (e) {
  //           console.warn('Failed to embed signature', e);
  //         }
  //       }
  //     }

  //     const pdfBytes = await pdfDoc.save();
  //     saveAs(new Blob([pdfBytes], { type: 'application/pdf' }), 'Employee Record Book Filled.pdf');
  //     console.log('PDF filled and saved!');

  //   } catch (error) {
  //     console.error('Error filling PDF:', error);
  //     alert('Error filling PDF: ' + error.message);
  //   }
  // };


  const fillOriginalPdf = async () => {
    if (!originalPdf) {
      alert('Original PDF not loaded! Please refresh the page or check your internet connection.');
      return;
    }

    try {
      console.log('Starting PDF filling...');
      const pdfDoc = await PDFDocument.load(originalPdf);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pages = pdfDoc.getPages();

      const coordinates = {
        page2: {
          name: { x: 72, y: 153 },
          dayPhone: { x: 423, y: 153 },
          address: { x: 85, y: 180 },
          eveningPhone: { x: 444, y: 180 },
          socialSecurity: { x: 127, y: 236 },
          birthDate: { x: 421, y: 207 },
          guardCard: { x: 110, y: 327 },
          guardExpiration: { x: 376, y: 327 },
          driverId: { x: 146, y: 355 },
          driverExpiration: { x: 377, y: 355 },
          firstAid: { x: 84, y: 382 },
          cpr: { x: 171, y: 382 },
          otherTrainingOne: { x: 49, y: 437 },
          otherTrainingOneDate: { x: 208, y: 437 },
          otherTrainingTwo: { x: 337, y: 437 },
          otherTrainingTwoDate: { x: 474, y: 437 },
          employeeOfficeUse: { x: 103, y: 560 },
          branchOfficeUse: { x: 253, y: 560 },
          computerOfficerUse: { x: 497, y: 560 },
          dateOfHireOfficeUse: { x: 103, y: 586 },
          classificationOfficeUse: { x: 289, y: 586 },
          superVisorOfficerUse: { x: 506, y: 586 },
          primaryJobOfficeUse: { x: 125, y: 609 },
          startingWageOfficer: { x: 118, y: 692 },
          dateOfficerUse: { x: 315, y: 692 },
        },
        page3: {
          p3Initial1: { x: 98, y: 153 },
          p3Initial2: { x: 98, y: 193 },
          p3Initial3: { x: 98, y: 221 },
          p3Initial4: { x: 98, y: 262 },
          p3Initial5: { x: 98, y: 304 },
          p3Initial6: { x: 98, y: 358 },
          p3Initial7: { x: 98, y: 400 },
          p3Initial8: { x: 98, y: 443 },
          p3Initial9: { x: 98, y: 484 },
          p3Initial10: { x: 98, y: 526 },
          p3Initial11: { x: 98, y: 552 },
          p3Initial12: { x: 98, y: 580 },
          p3Initial13: { x: 98, y: 608 },
          p3Initial14: { x: 98, y: 638 },
          p3Initial15: { x: 98, y: 666 },
          p3Initial16: { x: 98, y: 707 },
        },
        page4: {
          p4Initial17: { x: 98, y: 134 },
          p4Initial18: { x: 98, y: 190 },
          p4Initial19: { x: 98, y: 231 },
          p4Initial20: { x: 98, y: 272 },
          p4Initial20a: { x: 98, y: 328 },
          p4Initial20b: { x: 98, y: 369 },
          p4Initial20c: { x: 98, y: 396 },
          p4Initial21: { x: 98, y: 451 },
          p4Initial22: { x: 98, y: 493 },
          p4Initiala1: { x: 98, y: 590 },
          p4Initiala2: { x: 98, y: 617 },
          p4Initiala3: { x: 98, y: 658 },
          p4Initiala4: { x: 98, y: 686 },
          p4Initiala5: { x: 98, y: 713 },
        },
        page5: {
          p5Initiala6: { x: 100, y: 106 },
          p5Initiala7: { x: 100, y: 147 },
          p5Initiala8: { x: 100, y: 176 },
          p5Initiala9: { x: 100, y: 204 },
          p5Initiala10: { x: 100, y: 244 },
          p5Initiala11: { x: 100, y: 286 },
          p5Initiala12: { x: 100, y: 313 },
          p5Initiala13: { x: 100, y: 383 },
          p5Initiala14: { x: 100, y: 411 },
          p5Initiala15: { x: 100, y: 438 },
          p5Initialb1: { x: 80, y: 507 },
          p5Initialb2: { x: 80, y: 590 },
          p5Initialb3: { x: 80, y: 645 },
          p5Initialb4: { x: 80, y: 700 },
        },
        page6: {
          employeeSignature: { x: 168, y: 134 }, // Canvas
          employeeDate: { x: 411, y: 134 },
          restName: { x: 60, y: 226 },
          restNameTwo: { x: 57, y: 433 },
          restitutionEmployeeSignature: { x: 48, y: 475 }, // Canvas
          restitutionWitnessSignature: { x: 308, y: 475 }, // Canvas
          employeeDateRes: { x: 51, y: 529 },
          witnessDateRes: { x: 306, y: 529 },
        },
        page7: {
          atWillName: { x: 55, y: 408 },
          employeeSignature: { x: 47, y: 448 }, // Canvas
          witnessSignature: { x: 307, y: 448 }, // Canvas
          employeeDateAtWill: { x: 49, y: 504 },
          witnessDateAtWill: { x: 302, y: 504 },
        },
        page8: {
          emerEmployeeName: { x: 179, y: 119 },
          emerEmployeePhone: { x: 403, y: 119 },
          emerEmployeeAddress: { x: 156, y: 143 },
          emerEmployeeCity: { x: 396, y: 143 },
          emerEmployeeState: { x: 127, y: 169 },
          emerEmployeeZip: { x: 256, y: 169 },
          notifyName: { x: 158, y: 248 },
          notifyPhoneHome: { x: 379, y: 248 },
          notifyAddress: { x: 152, y: 274 },
          notifyPhoneWork: { x: 381, y: 274 },
          notifyCity: { x: 152, y: 299 },
          notifyState: { x: 364, y: 299 },
          notifyZip: { x: 421, y: 299 },
          notifyAlterName: { x: 160, y: 380 },
          notifyAlterPhoneHome: { x: 384, y: 380 },
          notifyAlterAddress: { x: 151, y: 404 },
          notifyAlterPhoneWork: { x: 390, y: 404 },
          notifyAlterCity: { x: 134, y: 428 },
          notifyAlterState: { x: 368, y: 428 },
          notifyAlterZip: { x: 427, y: 428 },
        },
        page9: {
          drugTestCost: { x: 60, y: 230 },
          signature: { x: 70, y: 408 }, // Canvas
          drugTestDate: { x: 355, y: 408 },
          drugTestPrintName: { x: 82, y: 448 },
          drugTestSocialSecurity: { x: 341, y: 448 },
          drugTestWitness: { x: 61, y: 485 },
          resultPositive: { x: 98, y: 540 }, // Radio
          resultNegative: { x: 98, y: 554 }, // Radio
        },
        page10: {
          employeeSignature: { x: 63, y: 428 }, // Canvas
          drugFreeDate: { x: 396, y: 428 },
          drugFreePrintName: { x: 68, y: 470 },
          drugFreeBranchName: { x: 384, y: 470 },
          witnessSignature: { x: 58, y: 512 }, // Canvas
          drugFreeDateTwo: { x: 380, y: 512 },
        },
        page11: {
          telephonePolicyInitials: { x: 146, y: 222 },
          telephonePolicyName: { x: 117, y: 276 },
          employeeSignature: { x: 114, y: 329 }, // Canvas
          telephoneDate: { x: 360, y: 329 },
          reportInjuryName: { x: 101, y: 447 },
          signature: { x: 93, y: 515 }, // Canvas
          reportInjuryDate: { x: 93, y: 556 },
        },
        page13: {
          harassBranch: { x: 101, y: 548 },
          harassPrintName: { x: 315, y: 548 },
          harassDate: { x: 95, y: 598 },
          signature: { x: 325, y: 598 }, // Canvas
        },
        page14: {
          probName: { x: 101, y: 115 },
          signature: { x: 102, y: 253 }, // Canvas
          probDate: { x: 452, y: 253 },
        },
        page15: {
          preMedName: { x: 53, y: 137 },
          preMedSSN: { x: 408, y: 137 },
          preMedDate: { x: 508, y: 137 },
          preMedJobTitle: { x: 54, y: 166 },
          preMedWorkLocation: { x: 408, y: 166 },
          // Medical History Radio Buttons (40 items)
          preHeadYes: { x: 249, y: 231 }, preHeadNo: { x: 280, y: 231 },
          preEpilepsyYes: { x: 249, y: 243 }, preEpilepsyNo: { x: 280, y: 243 },
          preHearLossYes: { x: 249, y: 255 }, preHearLossNo: { x: 280, y: 255 },
          preHeadAcheYes: { x: 249, y: 267 }, preHeadAcheNo: { x: 280, y: 267 },
          preDizzyYes: { x: 249, y: 279 }, preDizzyNo: { x: 280, y: 279 },
          preEyeLossYes: { x: 249, y: 292 }, preEyeLossNo: { x: 280, y: 292 },
          preColorBlindYes: { x: 249, y: 303 }, preColorBlindNo: { x: 280, y: 303 },
          preNervousYes: { x: 249, y: 315 }, preNervousNo: { x: 280, y: 315 },
          preColdsYes: { x: 249, y: 327 }, preColdsNo: { x: 280, y: 327 },
          preCoughYes: { x: 249, y: 339 }, preCoughNo: { x: 280, y: 339 },
          preTuberYes: { x: 249, y: 351 }, preTuberNo: { x: 280, y: 351 },
          preHepatitisYes: { x: 249, y: 364 }, preHepatitisNo: { x: 280, y: 364 },
          preVomitingYes: { x: 249, y: 375 }, preVomitingNo: { x: 280, y: 375 },
          preBreathYes: { x: 249, y: 387 }, preBreathNo: { x: 280, y: 387 },
          preChestPainYes: { x: 249, y: 399 }, preChestPainNo: { x: 280, y: 399 },

          preIndigestionYes: { x: 249, y: 416 }, preIndigestionNo: { x: 280, y: 416 },
          prePoundingHeartYes: { x: 249, y: 434 }, prePoundingHeartNo: { x: 280, y: 434 },
          preBloodPressureYes: { x: 249, y: 446 }, preBloodPressureNo: { x: 280, y: 446 },
          preHeartAttackYes: { x: 249, y: 458 }, preHeartAttackNo: { x: 280, y: 458 },
          preDiabetesYes: { x: 249, y: 470 }, preDiabetesNo: { x: 280, y: 470 },

          preUlcersYes: { x: 537, y: 231 }, preUlcersNo: { x: 565, y: 231 },
          preArthritisYes: { x: 537, y: 243 }, preArthritisNo: { x: 565, y: 243 },
          preBackTroubleYes: { x: 537, y: 255 }, preBackTroubleNo: { x: 565, y: 255 },
          preBackInjuryYes: { x: 537, y: 267 }, preBackInjuryNo: { x: 565, y: 267 },
          preAnklesYes: { x: 537, y: 279 }, preAnklesNo: { x: 565, y: 279 },
          prePainfulKneeYes: { x: 537, y: 292 }, prePainfulKneeNo: { x: 565, y: 292 },
          prePainfulShoulderYes: { x: 537, y: 303 }, prePainfulShoulderNo: { x: 565, y: 303 },
          preKneeInjuryYes: { x: 537, y: 315 }, preKneeInjuryNo: { x: 565, y: 315 },
          preVaricoseYes: { x: 537, y: 327 }, preVaricoseNo: { x: 565, y: 327 },
          preBrokenBonesYes: { x: 537, y: 339 }, preBrokenBonesNo: { x: 565, y: 339 },
          preKidneyTroubleYes: { x: 537, y: 351 }, preKidneyTroubleNo: { x: 565, y: 351 },
          prePainfulPassageYes: { x: 537, y: 364 }, prePainfulPassageNo: { x: 565, y: 364 },
          preHerniaYes: { x: 537, y: 375 }, preHerniaNo: { x: 565, y: 375 },
          preSkinRashesYes: { x: 537, y: 387 }, preSkinRashesNo: { x: 565, y: 387 },
          preAsthmaYes: { x: 537, y: 399 }, preAsthmaNo: { x: 565, y: 399 },
          preAllergyYes: { x: 537, y: 416 }, preAllergyNo: { x: 565, y: 416 },
          preAccidentsYes: { x: 537, y: 434 }, preAccidentsNo: { x: 565, y: 434 },
          preSportsInjuryYes: { x: 537, y: 446 }, preSportsInjuryNo: { x: 565, y: 446 },
          preOperationsYes: { x: 537, y: 458 }, preOperationsNo: { x: 565, y: 458 },
          preVehicularAccidentYes: { x: 537, y: 470 }, preVehicularAccidentNo: { x: 565, y: 470 },

          preExplain: { x: 89, y: 525 }, // Textarea
          prePostponed: { x: 89, y: 622 }, // Textarea
        },
        page16: {
          preMedications: { x: 90, y: 93 }, // Textarea
          preAnyMedical: { x: 90, y: 202 }, // Textarea
          preAlcohal: { x: 90, y: 314 }, // Textarea
          prePersonalInjury: { x: 90, y: 410 }, // Textarea
          preCompensation: { x: 90, y: 508 }, // Textarea
          preFireExtinguisherYes: { x: 92, y: 606 }, preFireExtinguisherNo: { x: 113, y: 606 },
          preWalking: { x: 90, y: 672 }, // Textarea
        },
        page17: {
          prePension: { x: 89, y: 107 }, // Textarea
          preEmploymentPermission: { x: 89, y: 202 }, // Textarea
          preAffectHealth: { x: 89, y: 300 }, // Textarea
          preLastPhysicalExam: { x: 89, y: 397 }, // Textarea
          preNameAndAddress: { x: 89, y: 493 }, // Textarea
          preAuthorize: { x: 96, y: 569 },
          employeeSignature: { x: 91, y: 666 }, // Canvas
          preEmployeeDate: { x: 98, y: 720 },
        },
        page18: {
          payrollName: { x: 99, y: 274 },
          employeeSignature: { x: 99, y: 308 }, // Canvas
          witnessSignature: { x: 349, y: 308 }, // Canvas
          employeeDatePayroll: { x: 99, y: 353 },
          witnessDatePayroll: { x: 349, y: 353 },
          onCallName: { x: 101, y: 498 },
          signature: { x: 100, y: 594 }, // Canvas
          onCallDate: { x: 100, y: 661 },
        },
        page20: {
          p23Initial1: { x: 337, y: 137 },
          p23Initial2: { x: 296, y: 154 },
          p23Initial3: { x: 310, y: 186 },
          p23Initial4: { x: 338, y: 220 },
          p23Initial5: { x: 374, y: 255 },
          p23Initial7: { x: 158, y: 286 },
          p23Initial8: { x: 360, y: 319 },
          p23Initial9: { x: 465, y: 336 },
          p23Initial10: { x: 449, y: 353 },
          p23Initial11: { x: 465, y: 370 },
          p23Initial12: { x: 433, y: 388 },
          p23Initial13: { x: 289, y: 421 },
          p23Initial14: { x: 433, y: 438 },
          p23Initial15: { x: 462, y: 455 },
          p23Initial16: { x: 499, y: 488 },
          p23Initial17: { x: 325, y: 505 },
          p23Initial18: { x: 464, y: 522 },
          p23Initial19: { x: 159, y: 553 },
          p23Initial20: { x: 158, y: 584 },
          p23Initial21: { x: 292, y: 600 },
          p23Initial22: { x: 124, y: 632 },
        },
        page22: {
          disciplinaryName: { x: 99, y: 116 },
          employeeSignature: { x: 97, y: 151 }, // Canvas
          witnessSignature: { x: 381, y: 151 }, // Canvas
          employeeDateDisciplinary: { x: 111, y: 209 },
          witnessDateDisciplinary: { x: 396, y: 209 },

          confDayName: { x: 256, y: 271 },
          confDate: { x: 324, y: 271 },
          confYear: { x: 405, y: 271 },

          confEmployeeName: { x: 312, y: 284 },
          p26Initital1: { x: 485, y: 485 },
          "p26Initial1.1": { x: 178, y: 628 },
        },
        page23: {
          "p26Initial1.2": { x: 228, y: 92 },
          "p26Initial1.3": { x: 405, y: 156 },
          p27Initital2: { x: 446, y: 183 },
          "p27Initial2.1": { x: 465, y: 261 },
          p27Initital3: { x: 140, y: 301 },
          "p27Initial3.1": { x: 144, y: 379 },
          "p27Initial3.2": { x: 473, y: 469 },
          "p27Initial3.3": { x: 456, y: 572 },
          "p27Initial3.4": { x: 344, y: 635 },
          confidentialityName: { x: 99, y: 670 },
          employeeSignature: { x: 94, y: 692 }, // Canvas
          witnessSignature: { x: 348, y: 692 }, // Canvas
          employeeDateConfidentiality: { x: 110, y: 725 },
          witnessDateConfidentiality: { x: 364, y: 725 },
        },
        page26: {
          mediationName: { x: 98, y: 304 },
          employeeSignature: { x: 93, y: 337 }, // Canvas
          employerSignature: { x: 100, y: 337 }, // Canvas
          employeeDateMediation: { x: 92, y: 372 },
          witnessDateMediation: { x: 328, y: 372 },
        },
        page27: {
          outsideName: { x: 100, y: 76 },
          employeeSignature: { x: 96, y: 112 }, // Canvas
          employerSignature: { x: 339, y: 112 }, // Canvas
          employeeDateOutside: { x: 101, y: 145 },
          witnessDateOutside: { x: 332, y: 145 },
          onDutyDayName: { x: 135, y: 495 },
          onDutyDate: { x: 211, y: 495 },
          onDutyYear: { x: 331, y: 495 },
          onDutyLocation: { x: 370, y: 495 },
          employeeSignature: { x: 93, y: 519 }, // Canvas
          witnessSignature: { x: 347, y: 519 }, // Canvas
          employeeDateOnDuty: { x: 102, y: 553 },
          witnessDateOnDuty: { x: 321, y: 553 },
        },
        page28: {
          uniformName: { x: 127, y: 106 },
          uniformDate: { x: 156, y: 121 },
          uniformSecurity: { x: 176, y: 148 },
          uniformDivision: { x: 175, y: 162 },
          uniformEmployeeName: { x: 142, y: 198 },
          uniformReadName: { x: 99, y: 521 },
          employeeSignature: { x: 90, y: 555 }, // Canvas
          employerSignature: { x: 311, y: 555 }, // Canvas
          employeeDateUniform: { x: 95, y: 588 },
          witnessDateUniform: { x: 307, y: 588 },
        },
        page29: {
          promAgreeName: { x: 102, y: 110 },
          signature: { x: 96, y: 220 }, // Canvas
          promDate: { x: 417, y: 220 },
          uniformIssueName: { x: 136, y: 283 },
          uniformIssueSSN: { x: 392, y: 283 },
          uniformIssueDate: { x: 164, y: 311 },
          uniformReturnDate: { x: 411, y: 311 },
          uniformIssuedBy: { x: 157, y: 339 },
          uniformReceivedBy: { x: 411, y: 339 },
          // Uniform items table
          shirtColor: { x: 158, y: 395 }, shirtSize: { x: 225, y: 395 }, shirtCondition: { x: 280, y: 395 }, shirtNumberIssue: { x: 378, y: 395 }, shirtNumberReturn: { x: 445, y: 395 },
          jacketColor: { x: 158, y: 409 }, jacketSize: { x: 225, y: 409 }, jacketCondition: { x: 280, y: 409 }, jacketNumberIssue: { x: 378, y: 409 }, jacketNumberReturn: { x: 445, y: 409 },
          pantsColor: { x: 158, y: 422 }, pantsSize: { x: 225, y: 422 }, pantsCondition: { x: 280, y: 422 }, pantsNumberIssue: { x: 378, y: 422 }, pantsNumberReturn: { x: 445, y: 422 },
          hatColor: { x: 158, y: 437 }, hatSize: { x: 225, y: 437 }, hatCondition: { x: 280, y: 437 }, hatNumberIssue: { x: 378, y: 437 }, hatNumberReturn: { x: 445, y: 437 },
          tieColor: { x: 158, y: 451 }, tieSize: { x: 225, y: 451 }, tieCondition: { x: 280, y: 451 }, tieNumberIssue: { x: 378, y: 451 }, tieNumberReturn: { x: 445, y: 451 },

          signature: { x: 92, y: 726 }, // Canvas
          issuedDate: { x: 414, y: 726 },
        },
        page30: {
          employeeSignature: { x: 101, y: 307 }, // Canvas
          illegalDate: { x: 350, y: 307 },
          illegalWitness: { x: 98, y: 352 },
        },
        page31: {
          p36Initial1: { x: 468, y: 260 },
          p36Initial2: { x: 87, y: 329 },
          p36Initial3: { x: 342, y: 398 },
          p36Initial4: { x: 496, y: 452 },
          p36Initial5: { x: 155, y: 564 },
          p36Initial6: { x: 493, y: 620 },
          p36Initial7: { x: 243, y: 676 },
        },
        page32: {
          p37Initial1: { x: 175, y: 119 },
        },
        page34: {
          total: { x: 91, y: 536 },
        },
        page35: {
          dailyReportDate: { x: 108, y: 128 },
          dailyReportShiftFrom: { x: 343, y: 128 },
          dailyReportShiftTo: { x: 460, y: 128 },
          dailyReportClient: { x: 116, y: 159 },
          // Daily Activity Report table
          dailyReportDispatcher: { x: 347, y: 215 },
          dailyReportSupervisor: { x: 427, y: 215 },
          dailyReportOffice: { x: 483, y: 215 },

          activityTime1: { x: 47, y: 257 },
          activityDescription1: { x: 108, y: 257 },
          instructionsYes1: { x: 575, y: 257 },
          instructionsNo1: { x: 575, y: 257 },
          activityTime2: { x: 47, y: 276 },
          activityDescription2: { x: 108, y: 276 },
          fireDoorsYes1: { x: 575, y: 276 },
          fireDoorsNo1: { x: 575, y: 276 },
          activityTime3: { x: 47, y: 296 },
          activityDescription3: { x: 108, y: 296 },
          fireHazardsYes1: { x: 575, y: 296 },
          fireHazardsNo1: { x: 575, y: 296 },
          activityTime4: { x: 47, y: 315 },
          activityDescription4: { x: 108, y: 315 },
          lightsYes1: { x: 575, y: 315 },
          lightsNo1: { x: 575, y: 315 },
          activityTime5: { x: 47, y: 335 },
          activityDescription5: { x: 108, y: 335 },
          safetyHazardsYes1: { x: 575, y: 335 },
          safetyHazardsNo1: { x: 575, y: 335 },
          activityTime6: { x: 47, y: 355 },
          activityDescription6: { x: 108, y: 355 },
          equipmentYes2: { x: 575, y: 355 },
          equipmentNo2: { x: 575, y: 355 },
          activityTime7: { x: 47, y: 375 },
          activityDescription7: { x: 108, y: 375 },
          laundryYes2: { x: 575, y: 375 },
          laundryNo2: { x: 575, y: 375 },
          activityTime8: { x: 47, y: 393 },
          activityDescription8: { x: 108, y: 393 },
          noiseYes2: { x: 575, y: 393 },
          noiseNo2: { x: 575, y: 393 },
          activityTime9: { x: 47, y: 413 },
          activityDescription9: { x: 108, y: 413 },
          guardShackYes2: { x: 575, y: 413 },
          guardShackNo2: { x: 575, y: 413 },
          activityTime10: { x: 47, y: 432 },
          activityDescription10: { x: 108, y: 432 },
          parkingYes3: { x: 575, y: 432 },
          parkingNo3: { x: 575, y: 432 },
          activityTime11: { x: 47, y: 452 },
          activityDescription11: { x: 108, y: 452 },
          propertyYes3: { x: 575, y: 452 },
          propertyNo3: { x: 575, y: 452 },
          activityTime12: { x: 47, y: 471 },
          activityDescription12: { x: 108, y: 471 },
          keyYes3: { x: 575, y: 471 },
          keyNo3: { x: 575, y: 471 },
          activityTime13: { x: 47, y: 491 },
          activityDescription13: { x: 108, y: 491 },
          defectiveYes3: { x: 575, y: 491 },
          defectiveNo3: { x: 575, y: 491 },

          activityTime14: { x: 47, y: 530 },
          activityTime15: { x: 47, y: 607 },

          equipmentReceived: { x: 503, y: 530 },
          signedBy: { x: 503, y: 607 },
          checkoutDispatcher: { x: 380, y: 642 },
          checkoutSupervisor: { x: 461, y: 642 },
          checkoutOffice: { x: 516, y: 642 },
          officerNamePrint: { x: 203, y: 673 },
        }, page36: {
          incidentClientName: { x: 70, y: 133 },
          incidentClientLocation: { x: 226, y: 133 },
          incidentReportedDateTime: { x: 382, y: 133 },

          incidentType: { x: 68, y: 168 },
          incidentOccurredDateTime: { x: 383, y: 168 },

          involvedLastName1: { x: 92, y: 195 },
          involvedFirstName1: { x: 283, y: 195 },
          involvedMiddleName1: { x: 447, y: 195 },
          involvedResAddress1: { x: 68, y: 216 },
          involvedPhone1: { x: 415, y: 216 },
          involvedBusAddress1: { x: 68, y: 236 },
          involvedBusPhone1: { x: 415, y: 236 },

          involvedLastName2: { x: 92, y: 266 },
          involvedFirstName2: { x: 283, y: 266 },
          involvedMiddleName2: { x: 447, y: 266 },
          involvedBusAddress2: { x: 68, y: 287 },
          involvedBusPhone2: { x: 415, y: 287 },

          incidentLocationSpecific: { x: 68, y: 330 }, // Textarea
          actionTaken: { x: 68, y: 459 }, // Textarea

          supervisorNotifiedTime: { x: 163, y: 590 },
          supervisorArrivedTime: { x: 211, y: 590 },
          supervisorComments: { x: 267, y: 590 },
          supervisorRoutedName: { x: 407, y: 590 },
          supervisorRoutedDate: { x: 472, y: 590 },

          policeNotifiedTime: { x: 163, y: 607 },
          policeArrivedTime: { x: 211, y: 607 },
          policeComments: { x: 267, y: 607 },
          policeRoutedName: { x: 407, y: 607 },
          policeRoutedDate: { x: 472, y: 607 },

          fireNotifiedTime: { x: 163, y: 626 },
          fireArrivedTime: { x: 211, y: 626 },
          fireComments: { x: 267, y: 626 },
          fireRoutedName: { x: 407, y: 626 },
          fireRoutedDate: { x: 472, y: 626 },

          ambulanceNotifiedTime: { x: 163, y: 644 },
          ambulanceArrivedTime: { x: 211, y: 644 },
          ambulanceComments: { x: 267, y: 644 },
          ambulanceRoutedName: { x: 407, y: 644 },
          ambulanceRoutedDate: { x: 472, y: 644 },

          otherNotifiedTime: { x: 163, y: 662 },
          otherArrivedTime: { x: 211, y: 662 },
          otherComments: { x: 267, y: 662 },
          otherRoutedName: { x: 407, y: 662 },
          otherRoutedDate: { x: 472, y: 662 },

          reportingOfficerSignature: { x: 74, y: 683 },

          supervisorSignature: { x: 332, y: 683 },
        },
      };


      // Fill fields using coordinates
      for (const [pageKey, pageCoords] of Object.entries(coordinates)) {
        const pageNumber = parseInt(pageKey.replace('page', '')) - 1;
        if (pageNumber >= pages.length) continue;

        const pdfPage = pages[pageNumber];
        const { width: pdfWidth, height: pdfHeight } = pdfPage.getSize();

        for (const [fieldId, coords] of Object.entries(pageCoords)) {
          const input = document.getElementById(fieldId);
          if (!input) continue;

          let value = '';

          if (input.type === 'radio' || input.type === 'checkbox') {
            if (input.checked) {
              value = 'X';
            }
          } else {
            value = input.value || '';
          }

          if (value) {
            // Use the predefined coordinates
            const x = coords.x;
            const y = pdfHeight - coords.y; // PDF coordinates are from bottom-left

            pdfPage.drawText(value, {
              x: x,
              y: y,
              size: 10,
              font: helveticaFont,
              color: rgb(0, 0, 0),
            });
          }
        }
      }

      // Handle signatures (keep your existing signature logic)
      const domPages = document.querySelectorAll('.pageSec');
      for (let i = 0; i < domPages.length; i++) {
        if (i >= pages.length) break;

        const domPage = domPages[i];
        const pdfPage = pages[i];
        const { width: pdfWidth, height: pdfHeight } = pdfPage.getSize();
        const domWidth = 794;
        const scale = pdfWidth / domWidth;

        const signatures = domPage.querySelectorAll('.signature-pad');

        for (const canvas of signatures) {
          try {
            const dataUrl = canvas.toDataURL('image/png');
            const pngImage = await pdfDoc.embedPng(dataUrl);

            const rect = canvas.getBoundingClientRect();
            const pageRect = domPage.getBoundingClientRect();

            const relX = rect.left - pageRect.left;
            const relY = rect.top - pageRect.top;

            const x = relX * scale;
            const y = pdfHeight - (relY * scale) - (rect.height * scale);
            const w = rect.width * scale;
            const h = rect.height * scale;

            pdfPage.drawImage(pngImage, {
              x,
              y,
              width: w,
              height: h,
            });
          } catch (e) {
            console.warn('Failed to embed signature', e);
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      saveAs(new Blob([pdfBytes], { type: 'application/pdf' }), 'Employee Record Book Filled.pdf');
      console.log('PDF filled and saved!');

    } catch (error) {
      console.error('Error filling PDF:', error);
      alert('Error filling PDF: ' + error.message);
    }
  };

  const validateAndPrint = async () => {
    console.log('✅ Generating PDF directly...');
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
    <div className="container d-flex align-items-center justify-content-center flex-column p-3 wholeSec">

      <style dangerouslySetInnerHTML={{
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
@media screen and (max-width: 767px) { a { word-break: break-all; } .pageSec { width: 100%; min-height: 1123px; height: fit-content; border: 1px solid black; margin-bottom: 20px; padding: 80px 20px; position: relative; background: #fff; overflow: scroll; } .pageHead { position: absolute; top: 30px; left: 12%; font-size: 22px; font-weight: 600; } }
.signature-wrapper { display: inline-block; position: relative; margin-bottom: 10px; }
.signature-pad { border: 1px solid #000; background: #fff; cursor: url("https://cdn-icons-png.flaticon.com/16/1828/1828911.png") 0 16, auto; }
.clear-signature { position: absolute; top: -5px; right: -5px; font-size: 10px; outline: none; border: none; color: #fff; background: rgb(194, 61, 38); }
.signature-label { margin-top: 5px; font-weight: bold; }
@media print { body { margin: 0; } .no-print, .Rtag { display: none; } .pageSec { width: 794px; min-height: fit-content; height: fit-content; border: none; margin-bottom: 20px; padding: 80px 50px; position: relative; background: #fff; } .pageFoot { display: none; } .btn-primary { display: none; } .clear-signature { display: none; } }
@media all { .pageSec { box-sizing: border-box; } input.b_input, textarea { border-bottom: 1px solid #000 !important; background: white !important; color: black !important; } .signature-pad { border: 1px solid #000 !important; background: white !important; } }
@media print { .no-print { display: none !important; } }
      `}} />

      <p className="fw-bold text-danger text-center Rtag">
        *All fields are required. Please review your details carefully before submitting.
      </p>

      <div className="pageSec p1">
        <div className="pageFlex">
          <img src={logo} style={{ objectFit: "contain", objectPosition: "center" }} alt="SBG Handbook" />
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
            <p className="l_input">Name:<input className="b_input" id="name" /></p>
            <p className="l_input">Address:<input className="b_input" id="address" /></p>
            <p className="l_input"><input className="b_input" id="addressLine2" /></p>
            <p className="l_input">Social Security #:<input className="b_input" id="socialSecurity" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Day Phone:<input className="b_input" id="dayPhone" /></p>

            <p className="l_input">Evening Phone:<input className="b_input" id="eveningPhone" /></p>
            <p className="l_input">Birth Date:<input className="b_input" id="birthDate" /></p>
          </div >
        </div >
        <h5 className="text-center mb-3">LICENSE & TRAINING INFORMATION</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">Guard Card #:<input className="b_input" id="guardCard" /></p>
            <p className="l_input">Driver License/ ID #:<input className="b_input" id="driverId" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Expiration Date:<input className="b_input" id="guardExpiration" /></p>
            <p className="l_input">Expiration Date:<input className="b_input" id="driverExpiration" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              First Aid:<input className="b_input" id="firstAid" />CPR:<input className="b_input" id="cpr" />
            </p>
          </div>
        </div>
        <p><u>OTHER TRAINING:</u></p>
        <div className="row">
          <div className="col-sm-3">
            <p className="l_input">1:<input className="b_input w-100" id="otherTrainingOne" /></p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">Date:<input className="b_input w-100" id="otherTrainingOneDate" /></p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">2:<input className="b_input w-100" id="otherTrainingTwo" /></p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">Date:<input className="b_input w-100" id="otherTrainingTwoDate" /></p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 border border-dark p-2">FOR OFFICE USE ONLY</h5>
        <div className="row">
          <div className="col-sm-3"><h6>○ NEW</h6></div>
          <div className="col-sm-3"><h6>○ REHIRE</h6></div>
          <div className="col-sm-3"><h6>○ ADDRESS CHANGE</h6></div>
          <div className="col-sm-3"><h6>○ UPDATE</h6></div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">EMPLOYEE #<input className="b_input" id="employeeOfficeUse" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">BRANCH:<input className="b_input" id="branchOfficeUse" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">COMPUTER OPR. INITIALS:<input className="b_input" id="computerOfficerUse" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">Date of Hire:<input className="b_input" id="dateOfHireOfficeUse" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">Classification:<input className="b_input" id="classificationOfficeUse" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">Supervisor (Division):<input className="b_input" id="superVisorOfficerUse" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">Primary Job Site:<input className="b_input" id="primaryJobOfficeUse" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-5"><p className="l_input mb-0">Employee Type:</p></div>
          <div className="col-sm-2"><p className="l_input mb-0">Full time ○</p></div>
          <div className="col-sm-2"><p className="l_input mb-0">Part time ○</p></div>
        </div>
        <div className="row">
          <div className="col-sm-5"><p className="l_input mb-0">Driving Company Vehicle:</p></div>
          <div className="col-sm-2"><p className="l_input mb-0">Yes ○</p></div>
          <div className="col-sm-2"><p className="l_input mb-0">No ○</p></div>
        </div>
        <div className="row">
          <div className="col-sm-5"><p className="l_input">DMV Pull Program Complete:</p></div>
          <div className="col-sm-2"><p className="l_input">Yes ○</p></div>
          <div className="col-sm-2"><p className="l_input">No ○</p></div>
        </div>
        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              Starting Wage $<input className="b_input" id="startingWageOfficer" />Date<input className="b_input" id="dateOfficerUse" />
            </p>
          </div>
        </div>
        <p className="pageFoot">2</p>
      </div >

      <div className="pageSec p3">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">GENERAL ORDERS</h5>
        <h5 className="mb-3">Please Initial Next to each Item:</h5>
        <p className="mb-0">
          1. I will conduct myself in a manner which reflects highly upon Security Base Group, Inc. and myself.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial1" /></p>

        <p className="mb-0">
          2. I will use tact and courtesy in every contact with a Client's employees and guests. I will not lean against walls or counters or sit while on duty, unless otherwise instructed.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial2" /></p>

        <p className="mb-0">3. I will not smoke or chew gum while standing at post.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial3" /></p>

        <p className="mb-0">
          4. I will not fraternize or make idle conversation with a Client's employees or guests. I will conduct myself in a business-like manner at all times while on duty.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial4" /></p>

        <p className="mb-0">
          5. I will report any misconduct by other Security Officers which might be detrimental to Security Base Group, Inc. or the Client.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial5" /></p>

        <p className="mb-0">
          6. I will not discuss pay, hours, position or complain to the Client or his employees. I will ONLY discuss these matters with my Post Sergeant, Post Commander or Staff Representative of Security Base Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial6" /></p>

        <p className="mb-0">
          7. I will only wear my uniform and badges while on duty or traveling directly from home to work and work to home.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial7" /></p>

        <p className="mb-0">
          8. I will not use or possess intoxicating beverages or illegal drugs while on duty, nor will I use them immediately before reporting for duty.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial8" /></p>

        <p className="mb-0">
          9. I understand I am not a Police Officer and I am prohibited from performing regular police work. My primary responsibilities are to OBSERVE and REPORT.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial9" /></p>

        <p className="mb-0">
          10. I will not have any personal visitors while on duty. Furthermore, I will not allow my friends or relatives on post unless authorized by a Staff Representative of Security Base Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial10" /></p>

        <p className="mb-0">11. I will not borrow from or loan money to other Security Officers or Client employees.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial11" /></p>

        <p className="mb-0">12. I am not authorized to accept tips or gifts for services rendered while on duty.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial12" /></p>

        <p className="mb-0">13. I will not read while on duty, except official post instructions, orders or regulations.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial13" /></p>

        <p className="mb-0">
          14. I will <span style={{ fontSize: '130%' }}><b><u>not sleep on duty</u></b></span> and will quit my post only when properly relieved.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial14" /></p>

        <p className="mb-0">15. I will pass on to my relief all information and instructions received during my tour of duty.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial15" /></p>

        <p className="mb-0">16. I will request instructions from my Post Sergeant or Post Commander in any situation not covered by these General Orders.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input" id="p3Initial16" /></p>

        <p className="pageFoot">3</p>
      </div>

      <div className="pageSec p4">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="mb-0">
          17. No telephone calls shall be made from the Client's facility or premises except for those directly related to my duties. I expressly agree that Security Base Group, Inc. may deduct from my wages the costs of all unauthorized telephone calls made by me. Personal cell phones or ear pieces are not to be used for personal calls.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial17" /></p>

        <p className="mb-0">
          18. I will not allow any unauthorized entry to the post while on duty. Unauthorized access would be anyone without valid company badge or homeowner identification. A current employee/homeowner must authorize and escort any person without I.D. I will follow post commands with regards to visitors.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial18" /></p>

        <p className="mb-0">
          19. All security officers must have their company identification on their person at all times while on duty. Lost identification cards will be replaced for a $5.00 charge.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial19" /></p>

        <p className="mb-0">
          20. Security Officers will appear on duty with a neat haircut. Males' hair must not touch the upper part of the collar and females' hair must be worn in a conservative manner. No earrings on males!
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial20" /></p>

        <p className="mb-0">
          Moustaches will be neatly trimmed, not to extend below the parallel of the lower lip. Handlebar mustaches or goatees are not allowed. Beards are not allowed, except with written permission from the Operations Manager and/or approved by the Client.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial20a" /></p>

        <p className="mb-0">
          Jewelry: A watch and one ring per hand are allowed for men. A watch, ring and stud earrings are allowed for women. (No other visible body piercings are allowed).
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial20b" /></p>

        <p className="mb-0">Only white t-shirts are allowed to be worn under uniforms.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial20c" /></p>

        <p className="mb-0">
          21. All Security Officers must have a valid Guard Card on their person while on duty as a Security Officer for Security Base Group, Inc. Any Security Officer who does not have a valid Guard Card will be suspended and/or terminated.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initial21" /></p>

        <p className="mb-0">
          22. Failure to attend scheduled meetings with Security Base Group, Inc. personnel will result in disciplinary action including suspension and/or termination.
        </p>
        <p className="l_input fw-bold">Initial <input className="b_input" id="p4Initial22" /></p>

        <p>Furthermore, for your guidance, grounds for disciplinary action and/or dismissal include, but are not limited to, the following:</p>

        <p className="mb-0">
          1. Destruction, damage, theft, unauthorized removal or use of Security Base Group., Client's or fellow employees' property or merchandise, including scrap.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initiala1" /></p>

        <p className="mb-0">2. Inefficient or careless performance of job responsibilities or inability to perform duties satisfactorily.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initiala2" /></p>

        <p className="mb-0">
          3. Failure to promptly report an on-the-job injury or accident involving an employee, customer, visitor, equipment or property to a Security Base Group, Inc. Supervisor or Dispatcher.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initiala3" /></p>

        <p className="mb-0">4. Negligence that results in injury to personnel, visitor or Client.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initiala4" /></p>

        <p className="mb-0">5. Falsification of records in the transaction of OFFICIAL business.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p4Initiala5" /></p>

        <p className="pageFoot">4</p>
      </div>

      <div className="pageSec p5">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p className="mb-0">
          6. Unauthorized signing or altering of another employee's time sheet or recording the time of another employee (as well as allowing the same to be done to your time sheet).
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala6" /></p>

        <p className="mb-0">
          7. Irregular attendance: Tardiness, unreported or excessive absence, failure to request and obtain an approved leave of absence or an extension in a timely manner.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala7" /></p>

        <p className="mb-0">8. Insubordination, including refusal or failure to perform assigned work.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala8" /></p>

        <p className="mb-0">9. Gambling on Security Base Group, Inc. and/or Client facilities.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala9" /></p>

        <p className="mb-0">
          10. Fighting or provoking a fight at Security Base, Inc. and/or Client facilities or interfering with others in the performance of their jobs.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala10" /></p>

        <p className="mb-0">
          11. Making malicious, false or derogatory statements that may damage the integrity or reputation of Security Base Group, Inc., its clients, or employees.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala11" /></p>

        <p className="mb-0">12.Abuse of break times and lunch periods.</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala12" /></p>

        <p className="mb-0">
          13. Possession, display or use of explosives, firearms, BB guns, pellet guns, batons, mace, handcuffs, sap (blackjack) knives, clubs, slingshot, nun-chucks, dirk, dagger or any other dangerous weapons considered to be illegal by definition of the California Penal Code, while on duty or at any Client and/or Security Base Group, Inc. facility.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala13" /></p>

        <p className="mb-0">14. Leaving the work place without prior authorization. (Abandoning post).</p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initiala14" /></p>

        <p className="mb-0">15. I will not sleep on duty.</p>
        <p className="l_input fw-bold">Initial <input className="b_input" id="p5Initiala15" /></p>

        <p className="mb-0">
          <b>I understand that violation of any of the above regulations may result in disciplinary action, suspension from work or dismissal </b> from employment with Security Base Group, Inc.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initialb1" /></p>

        <p className="mb-0">
          I understand that all equipment issued or passed on to me during my shift is my responsibility. I expressly agree that Security Base Group, Inc. may deduct from my wages the costs of all destruction, damage or theft that occurs to equipment which I am responsible for. I also expressly authorize Security Base Group, Inc. to deduct for any wages that cannot be billed to the Client as a result of my failure to perform documented clock rounds as required by post guidelines.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initialb2" /></p>

        <p className="mb-0">
          I understand that my pay is determined by the client's pay scale (if permanently assigned to a client account), rover pay scale (if assigned and comply with rover agreement) or it will be at State minimum wage/hour if neither applies.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initialb3" /></p>

        <p className="mb-0">
          I understand that if I am excluded from my post or I am not working at a post I will call the scheduling department within three (3) days for reassignment. Furthermore, if I refuse work or do not accept work offered within a period of one week, then I understand I can be terminated for refusing to accept work.
        </p>
        <p className="l_input fw-bold mb-0">Initial <input className="b_input mb-0" id="p5Initialb4" /></p>

        <p className="pageFoot">5</p>
      </div>

      <div className="pageSec p6">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>
          I have read and fully understand Security Base Group, Inc.'s General Orders as stated above. I also agree to adhere to the above General Orders at all times.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas
                ref={addSignatureRef}
                className="signature-pad"
                width="300"
                height="100"
                id="employeeSignature"
              ></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input fw-bold mb-0">Date <input className="b_input mb-0" id="employeeDate" /></p>
          </div>
        </div>
        <p className="pageFoot">6</p>

        <div className="p7">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h5 className="text-center mb-3">Restitution agreement</h5>
          <p className="l_input">
            I, <input className="b_input mb-0" id="restName" /> agree to pay restitution for any charges or fees (i.e. telephone charges, lost or damaged uniform items and/or failure to return uniforms issued) incurred during my employment with Security Base Group, Inc.<br />
            If the charges or fees are discovered after my departure from the company (either by voluntary resignation or termination), Security Base Group, Inc. is to notify me by mail at my last known address of the charges or fees. If I fail to respond to the correspondence within two (2) weeks, Security Base Group, Inc. shall have the right to pursue all legal recourse. If Security Base Group, Inc. is forced to pursue collection of restitution by legal means, I will be subject to payment of all appropriate court costs and attorneys' fees as a result thereof and surrender the right to reclaim any deposits from Security Base Group, Inc.
          </p>
          <p className="l_input">
            I, <input className="b_input mb-0" id="restNameTwo" /> , have read and understand the restitution policy.
          </p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas
                  ref={addSignatureRef}
                  className="signature-pad"
                  width="300"
                  height="100"
                  id="restitutionEmployeeSignature"
                ></canvas>
                <button type="button" className="clear-signature">Clear</button>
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
                  id="restitutionWitnessSignature"
                ></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Witness Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateRes" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateRes" /><br />Date</p>
            </div>
          </div>
        </div>
      </div>

      <div className="pageSec p7">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">AT-WILL EMPLOYMENT</h5>
        <p className="l_input">
          Employees of Security Base Group, Inc. are at-will employees. Your employment may be terminated with or without cause, at any time by either you or <br />
          Security Base Group, Inc. Terms and conditions of employment with Security Base Group, Inc. may be modified at the sole discretion of Security Base Group, Inc. Such modifications must be in writing to have any effect.
        </p>
        <p className="l_input">
          Other than the Chairman of the Board or the President of Security Base Group, Inc., no one has the authority to make any agreement for employment other than for employment at-will or to make any agreement limiting Security Base Group, Inc.'s discretion to modify the Terms and Conditions of employment; any such agreement must be made in writing. No implied contract concerning any employment-related decision or Term or Condition of employment can be established by any other statement, conduct, policy or practice.
        </p>
        <p className="l_input">
          Examples of the types of terms and conditions of employment which are the sole discretion of Security Base Group, Inc. include, but are not limited to: promotion, demotion, transfers, hiring decisions, compensation, benefits, qualifications, discipline, layoff or recall, rules, hours and schedules, work assignments, job duties and responsibilities, production standards, subcontracting, reduction, cessation or expansion of operations, sale, relocation, merger, consolidation of operations, determinations concerning the use of equipment, methods or facilities or any other terms and conditions that Security Base Group , Inc. may determine to be necessary for the safe, efficient and economical operation of its business.
        </p>
        <p className="l_input">
          I, <input className="b_input mb-0" id="atWillName" /> , have read and understand the At-Will Employment policy.
        </p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="employeeDateAtWill" /><br />Date</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="witnessDateAtWill" /><br />Date</p>
          </div>
        </div>
        <p className="pageFoot">7</p>
      </div>

      <div className="pageSec p8">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">EMERGENCY CONTACT FORM</h5>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">Employee Name: <input className="b_input mb-0" id="emerEmployeeName" /></p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">Phone: <input className="b_input mb-0" id="emerEmployeePhone" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">Address: <input className="b_input mb-0" id="emerEmployeeAddress" /></p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">City: <input className="b_input mb-0" id="emerEmployeeCity" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-7">
            <p className="l_input">State: <input className="b_input mb-0" id="emerEmployeeState" /></p>
          </div>
          <div className="col-sm-5">
            <p className="l_input">Zip: <input className="b_input mb-0" id="emerEmployeeZip" /></p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 fw-bold">IN CASE OF EMERGENCY, PLEASE NOTIFY:</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">1. Name: <input className="b_input mb-0" id="notifyName" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Phone(home): <input className="b_input mb-0" id="notifyPhoneHome" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">Address: <input className="b_input mb-0" id="notifyAddress" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Phone (work): <input className="b_input mb-0" id="notifyPhoneWork" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">City: <input className="b_input mb-0" id="notifyCity" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">State: <input className="b_input mb-0" id="notifyState" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">Zip: <input className="b_input mb-0" id="notifyZip" /></p>
          </div>
        </div>
        <h5 className="text-center mb-3 mt-3 fw-bold">ALTERNATIVE IF ABOVE PERSON IS UNAVAILABLE:</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">2. Name: <input className="b_input mb-0" id="notifyAlterName" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Phone(home): <input className="b_input mb-0" id="notifyAlterPhoneHome" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">Address: <input className="b_input mb-0" id="notifyAlterAddress" /></p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">Phone (work): <input className="b_input mb-0" id="notifyAlterPhoneWork" /></p>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">City: <input className="b_input mb-0" id="notifyAlterCity" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">State: <input className="b_input mb-0" id="notifyAlterState" /></p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">Zip: <input className="b_input mb-0" id="notifyAlterZip" /></p>
          </div>
        </div>
        <p>Note: It is the employee's responsibility to make sure that information regarding any disability or medical condition that would influence medical treatment given to you in an emergency is communicated to care-givers. Because you may not be able to do so personally, you should consider an alternative mechanism such as wearing a medical identification bracelet.</p>
        <p className="pageFoot">8</p>
      </div>

      <div className="pageSec p9">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">DRUG TESTING NOTIFICATION</h5>
        <p>Security Base Group , Inc. mandates drug tests as a condition for hire. Applicants are advised that this drug test will be administered at our facility after the interview.</p>
        <p>Security Base Group, Inc. may use the <b>"ORAL METHOD"</b> to screen candidates. This is a very simple process that uses an applicator to sponge saliva from the mouth. The test is completed within 15 minutes.</p>
        <p>In the event your screening test is positive, applicants are given the option to go to a certified lab clinic to be retested. The lab will conduct a urine sample test. The retest will be at the applicant's expense, currently $ <input type="text" className='b_input' id='drugTestCost' /> and applicants are required to go to the clinic the same day.</p>
        <p>Applicants also have the option not to go to the clinic and are free to leave this orientation session. However, applicants will not be hired or processed without a certified drug test.</p>
        <p>Our company also requires drug testing For-Cause. Any employee suspected of being under the influence of alcohol or drugs are subject to an oral or a urine test administered with no advance notice, on-site.</p>
        <h5 className="mb-3 fw-bold"><u>ACKNOWLEDGMENT</u></h5>
        <p>I acknowledge that I have read and understand the drug test policy and authorize Security Base Group, Inc. to conduct the "Oral Screen" exam.</p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugTestDate" /><br />Date :</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugTestPrintName" /><br />Print Name :</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugTestSocialSecurity" /><br />Social Security #</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugTestWitness" /><br />Witness</p>
          </div>
        </div>
        <hr />
        <div className="row">
          <div className="col-sm-3"><p>Results:</p></div>
          <div className="col-sm-3">
            <input type="radio" name="result" id="resultPositive" value="positive" />
            <label className='ms-1' htmlFor="resultPositive">Positive</label> <br />
            <input type="radio" name="result" id="resultNegative" value="negative" />
            <label className='ms-1' htmlFor="resultNegative">Negative</label> <br />
          </div>
        </div>
        <p className="pageFoot">9</p>
      </div>

      <div className="pageSec p10">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">DRUG FREE WORKPLACE POLICY</h5>
        <p>Security Base Group, Inc. is a drug-free workplace. The nature of our business requires that all employees be in a condition to perform their jobs safely and efficiently, free from any impairment caused by alcohol and drugs.</p>
        <p>We maintain a zero-tolerance policy against the use of alcohol and drugs by employees during work hours or on any company property (including property maintained by clients of Security Base Group, Inc. or in company vehicles). Alcohol- or drug-use is absolutely prohibited during work hours. The term "use" includes consuming, possessing, selling, concealing, agreeing or arranging to buy or sell, or reporting for duty under the influence of alcohol or drugs to any degree.</p>
        <p>It is our policy to conduct a drug and alcohol-screening test upon offer of employment.</p>
        <p>Any applicants who test positive for illegal or non-prescribed drugs or alcohol will not be offered employment. Additionally, we maintain the right to conduct drug and alcohol testing throughout the employment period on the basis of reasonable suspicion and as part of our post-accident investigation process.</p>
        <p>Any employee who is suspected of violating our Drug-Free Workplace Policy will be subject to immediate suspension, pending investigation. Employees found to be in violation of this policy or who refuse to consent to drug/alcohol testing upon request by the Supervisor, will be terminated.</p>
        <p>By signing below, you acknowledge that you have read and understand the Company's Drug-Free Workplace Policy and that you agree to all requirements of this policy.</p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugFreeDate" /><br />Date</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugFreePrintName" /><br />Print Employee Name</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugFreeBranchName" /><br />Branch Name</p>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="drugFreeDateTwo" /><br />Date</p>
          </div>
        </div>
        <p className="pageFoot">10</p>
      </div>

      <div className="pageSec p11">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">TELEPHONE USE POLICY</h5>
        <h5 className="mb-1 fw-bold">UNAUTHORIZED TELEPHONE USE:</h5>
        <p>When on duty, aside from business use for benefit of Security Base Group, the use of the client's telephone for any reason other than an emergency is strictly prohibited. All business phones are computerized to keep a status of the date and time all calls are made from each telephone. Unauthorized use of telephones will result in the restitution of time spent making the calls and costs charged by the telephone service provider and may result in immediate termination.</p>
        <p className="l_input">Initials: <input className="b_input mb-0" id="telephonePolicyInitials" /></p>
        <p className="l_input">I <input className="b_input mb-0" id="telephonePolicyName" />, have read and understand the Telephone Use Policy.</p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="telephoneDate" /><br />Date</p>
          </div>
        </div>

        <div className="p13">
          <h5 className="text-center mb-3 fw-bold">AGREEMENT TO REPORT INJURIES</h5>
          <p className="l_input">I <input className="b_input mb-0" id="reportInjuryName" />hereby acknowledge that I will <b>immediately</b> report any and all injuries suffered on the job to a <b>Security Base Group, Inc. Supervisor.</b></p>
          <div className="row">
            <div className="col-sm-12">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-12">
              <p className="l_input"><input className="b_input mb-0" id="reportInjuryDate" /><br />Date</p>
            </div>
          </div>
        </div>
        <p className="pageFoot">11</p>

      </div>

      <div className="pageSec p12">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3 fw-bold">HARASSMENT AND DISCRIMINATION POLICY</h5>
        <h5 className="mt-3 fw-bold">POLICY</h5>
        <p>All employees have the right to a work environment free from discrimination or harassment because of race, color, religion, sex, age, national origin, handicap, disability, marital status, veteran status, or any other category protected by law. It is the policy of Security Base Group, Inc. to ensure that no employee or applicant for employment is discriminated against during recruitment, hiring, training or promotion because of any category protected by law, provided that the employee or applicant is qualified and meets the physical requirements established by Security Base Group, Inc. for the job. It is also the policy of Security Base Group, Inc. to provide a workplace free of unlawful or improper harassment of employees by other employees, supervisors, managers, customers, vendors or anyone doing business with or for Security Base Group, Inc. Harassment is considered an act of misconduct and may subject an individual to disciplinary action, up to and including termination. All supervisors and managers are responsible for implementing and monitoring compliance with this policy.</p>
        <h5 className="mt-3 fw-bold">PROVISIONS</h5>
        <p>Harassment is defined as unwelcome or unsolicited verbal, physical or sexual conduct where submission is an explicit or implicit condition of employment, where submission or rejection of such conduct is used as the basis for making employment decisions or which has the purpose or effect of substantially interfering with an employee's job performance, or which creates an intimidating, hostile or offensive working environment.</p>
        <p>Some examples of behavior that may be considered harassment, depending upon the facts and circumstances, include but are not limited to the following:</p>
        <p><b>Verbal harassment:</b> e.g. derogatory or vulgar comments or jokes regarding race, sex, religion, ethical heritage, age, physical appearance, threats of physical harm, distribution of written or graphic material having such effects.</p>
        <p><b>Physical harassment:</b> e.g. hitting, pushing, touching, looking, staring, grazing, leaning or other physical contact, threats or such action, blocking or impeding movement.</p>
        <p><b>Sexual harassment:</b> e.g. unwelcome or unsolicited sexual advances, demands for sexual favors, touching, verbal or physical conduct of a sexual nature, display of offensive material; leering, or making sexual gestures.</p>
        <p className="pageFoot">12</p>
      </div>

      <div className="pageSec p13">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="mt-3 fw-bold">PROCEDURE</h5>
        <p>Employees who feel they may have been harassed should promptly notify their supervisor, a member of their branch management, or the Director of Human Resources. Describe the facts of the incident(s) and the name(s) of the individual(s) involved.</p>
        <p>Supervisors who become aware of any such harassment, whether it involves employee-to-employee, supervisor-to-employee, or vendor/customer-to-employee conduct, must promptly report the matter to the Director of Human Resources. If supervisors observe such harassment, they should take immediate action to stop it, and then report it.</p>
        <p>Human Resources will conduct a prompt and thorough investigation of all such claims and take appropriate action. There shall be no retaliation or discrimination against a complainant who in good faith notifies Security Base Group, Inc. management of any harassment. To the extent possible, all complaints and related information will remain confidential except to those individuals who need the information to investigate, evaluate or take action in response to the complaint.</p>
        <h5 className="mt-3 fw-bold">ACKNOWLEDGMENT OF POLICY ON HARASSMENT & DISCRIMINATION</h5>
        <p>I hereby acknowledge that I have received a copy of Security Base Group, Inc.'s policy on Employment Discrimination and Harassment and I agree to comply with all aspects of the policy. I will not create, nor will I participate in any form of harassment in the workplace. If I should become the victim of harassment, I will immediately report the incident to my supervisor, a member of branch management, or human resources. If I am a supervisor or a manager, I understand that I am responsible for taking prompt and effective action as soon as I know or suspect harassment is taking place, including reporting to Human Resources.</p>
        <p>I understand that sexual harassment is against the law and that anyone who engages in sexual harassment will be subject to disciplinary action up to and including termination of employment in addition to criminal prosecution.</p>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="harassBranch" /><br />Branch Location</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="harassPrintName" /><br />Print Name</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="harassDate" /><br />Date</p>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
        </div>
        <p className="pageFoot">13</p>
      </div>

      <div className="pageSec p14">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="fw-bold text-center mb-3">PROBATIONARY EMPLOYMENT</h5>
        <p className="l_input">I <input className="b_input mb-0" id="probName" />, acknowledge that my first 90 days of employment with <b>Security Base Group, Inc.</b> is classified as probationary.</p>
        <p>During the first 90 days, my employment can be terminated at any time at my employer's discretion. Termination may be with or without cause.</p>
        <p>At the end of the first 90 days, I will be classified as a permanent employee.</p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="probDate" /><br />Date</p>
          </div>
        </div>
        <p className="pageFoot">14</p>
      </div>

      <div className="pageSec p15">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="fw-bold text-center mb-3">PRE-EMPLOYMENT MEDICAL HISTORY</h5>


        <div className="row g-0 mb-4">
          <div className="col-sm-6">
            <p className='l_input'>
              NAME
              <br />

              <input type="text" className="b_input mb-0" id="preMedName" />
            </p>
          </div>

          <div className="col-sm-3">
            <p className='l_input'>

              SOCIAL SECURITY #
              <br />
              <input type="text" className="b_input mb-0" id="preMedSSN" />
            </p>
          </div>

          <div className="col-sm-3">
            <p className='l_input'>
              DATE
              <br />
              <input type="text" className="b_input mb-0" id="preMedDate" />
            </p>
          </div>
        </div>

        <div className="row g-0 mb-4">
          <div className="col-sm-8">
            <p className='l_input'>
              YOUR JOB TITLE
              <br />
              <input type="text" className="b_input mb-0" id="preMedJobTitle" />
            </p>
          </div>

          <div className="col-sm-4">
            <p className='l_input'>
              WORK LOCATION
              <br />
              <input type="text" className="b_input mb-0" id="preMedWorkLocation" />
            </p>
          </div>
        </div>

        <div className="text-center mb-4 fs-10">Have you ever had any of the following? (Check “YES” or “NO” for every item.)</div>

        <div className="row">
          <div className="col-sm-6">


            <table className="table table-bordered preTable">
              <tbody>
                <tr>
                  <td colSpan="1"></td>
                  <td colSpan="3"></td>
                  <td colSpan="1" className="text-center">YES</td>
                  <td colSpan="1" className="text-center">NO</td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">1</td>
                  <td colSpan="3">Head Injury</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHead" id="preHeadYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHead" id="preHeadNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">2</td>
                  <td colSpan="3">Epilepsy, Fits or Convulsions</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preEpilepsy" id="preEpilepsyYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preEpilepsy" id="preEpilepsyNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">3</td>
                  <td colSpan="3">Ear Trouble or Loss of Hearing</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHearLoss" id="preHearLossYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHearLoss" id="preHearLossNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">4</td>
                  <td colSpan="3">Headaches, Fainting Spells</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHeadAche" id="preHeadAcheYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHeadAche" id="preHeadAcheNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">5</td>
                  <td colSpan="3">Dizzy Spells</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preDizzy" id="preDizzyYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preDizzy" id="preDizzyNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">6</td>
                  <td colSpan="3">Eye Trouble or Loss of Vision</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preEyeLoss" id="preEyeLossYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preEyeLoss" id="preEyeLossNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">7</td>
                  <td colSpan="3">Color Blindness</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preColorBlind" id="preColorBlindYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preColorBlind" id="preColorBlindNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">8</td>
                  <td colSpan="3">Nervous Breakdown</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preNervous" id="preNervousYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preNervous" id="preNervousNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">9</td>
                  <td colSpan="3">Frequent Colds or Sore Throat</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preColds" id="preColdsYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preColds" id="preColdsNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">10</td>
                  <td colSpan="3">Persistent Cough</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preCough" id="preCoughYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preCough" id="preCoughNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">11</td>
                  <td colSpan="3">Tuberculosis</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preTuber" id="preTuberYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preTuber" id="preTuberNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">12</td>
                  <td colSpan="3">Hepatitis</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHepatitis" id="preHepatitisYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHepatitis" id="preHepatitisNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">13</td>
                  <td colSpan="3">Coughing or Vomiting Blood</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVomiting" id="preVomitingYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVomiting" id="preVomitingNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">14</td>
                  <td colSpan="3">Shortness of Breath</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBreath" id="preBreathYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBreath" id="preBreathNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">15</td>
                  <td colSpan="3">Pain or Pressure in Chest</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preChestPain" id="preChestPainYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preChestPain" id="preChestPainNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">16</td>
                  <td colSpan="3">Indigestion, Heartburn, or Abdominal Pain</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preIndigestion" id="preIndigestionYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preIndigestion" id="preIndigestionNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">17</td>
                  <td colSpan="3">Pounding Heart or Irregular Heartbeat</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePoundingHeart" id="prePoundingHeartYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePoundingHeart" id="prePoundingHeartNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">18</td>
                  <td colSpan="3">High Blood Pressure</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBloodPressure" id="preBloodPressureYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBloodPressure" id="preBloodPressureNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">19</td>
                  <td colSpan="3">Heart Trouble or Heart Attack</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHeartAttack" id="preHeartAttackYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHeartAttack" id="preHeartAttackNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">20</td>
                  <td colSpan="3">Diabetes</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preDiabetes" id="preDiabetesYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preDiabetes" id="preDiabetesNo" value="no" />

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
                  <td colSpan="1" className="text-center">YES</td>
                  <td colSpan="1" className="text-center">NO</td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">21</td>
                  <td colSpan="3">Stomach Ulcers</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preUlcers" id="preUlcersYes" value="yes" />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preUlcers" id="preUlcersNo" value="no" />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">22</td>
                  <td colSpan="3">Arthritis</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preArthritis" id="preArthritisYes" value="yes" />
                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preArthritis" id="preArthritisNo" value="no" />
                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">23</td>
                  <td colSpan="3">Back Trouble</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBackTrouble" id="preBackTroubleYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBackTrouble" id="preBackTroubleNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">24</td>
                  <td colSpan="3">Back/ Neck Injury</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBackInjury" id="preBackInjuryYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBackInjury" id="preBackInjuryNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">25</td>
                  <td colSpan="3">Difficulty with Feet, Legs or Ankles</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAnkles" id="preAnklesYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAnkles" id="preAnklesNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">26</td>
                  <td colSpan="3">Painful or Trick Knee</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulKnee" id="prePainfulKneeYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulKnee" id="prePainfulKneeNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">27</td>
                  <td colSpan="3">Painful or Trick Shoulder</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulShoulder" id="prePainfulShoulderYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulShoulder" id="prePainfulShoulderNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">28</td>
                  <td colSpan="3">Knee Injury</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preKneeInjury" id="preKneeInjuryYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preKneeInjury" id="preKneeInjuryNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">29</td>
                  <td colSpan="3">Varicose Veins in Legs</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVaricose" id="preVaricoseYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVaricose" id="preVaricoseNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">30</td>
                  <td colSpan="3">Broken Bones</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBrokenBones" id="preBrokenBonesYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preBrokenBones" id="preBrokenBonesNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">31</td>
                  <td colSpan="3">Kidney or Bladder Trouble</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preKidneyTrouble" id="preKidneyTroubleYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preKidneyTrouble" id="preKidneyTroubleNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">32</td>
                  <td colSpan="3">Painful Passage of Urine</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulPassage" id="prePainfulPassageYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="prePainfulPassage" id="prePainfulPassageNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">33</td>
                  <td colSpan="3">Hernia or Corrected Hernia</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHernia" id="preHerniaYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preHernia" id="preHerniaNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">34</td>
                  <td colSpan="3">Persistent or Recurrent Skin Rashes</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preSkinRashes" id="preSkinRashesYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preSkinRashes" id="preSkinRashesNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">35</td>
                  <td colSpan="3">Asthma, Hay Fever, Hives, or Drug Reactions</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAsthma" id="preAsthmaYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAsthma" id="preAsthmaNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">36</td>
                  <td colSpan="3">Allergy</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAllergy" id="preAllergyYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAllergy" id="preAllergyNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">37</td>
                  <td colSpan="3">Accidents</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAccidents" id="preAccidentsYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preAccidents" id="preAccidentsNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">38</td>
                  <td colSpan="3">Injury from Sports</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preSportsInjury" id="preSportsInjuryYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preSportsInjury" id="preSportsInjuryNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">39</td>
                  <td colSpan="3">Any Operations</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preOperations" id="preOperationsYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preOperations" id="preOperationsNo" value="no" />

                  </td>
                </tr>
                <tr>
                  <td colSpan="1" className="text-center">40</td>
                  <td colSpan="3">Injury from Vehicular Accident</td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVehicularAccident" id="preVehicularAccidentYes" value="yes" />

                  </td>
                  <td colSpan="1" className="text-center">
                    <input type="radio" name="preVehicularAccident" id="preVehicularAccidentNo" value="no" />

                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <p>If you checked "Yes" to any of the above, explain in the following space:</p>
        <textarea className="w-100" id="preExplain" rows="4" cols="50"></textarea>
        <p>Have you postponed or declined an operation by a medical doctor? If so, please explain:</p>
        <textarea className="w-100" id="prePostponed" rows="4" cols="50"></textarea>
        <p className="pageFoot">15</p>
      </div>

      <div className="pageSec p16">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>What medications, if any, are you currently taking?</p>
        <textarea className="w-100" id="preMedications" rows="4" cols="50"></textarea>
        <p>Have you received any medical treatment within the past five years? (Give date, name of doctor and treatment)</p>
        <textarea className="w-100" id="preAnyMedical" rows="4" cols="50"></textarea>
        <p>Have you ever seen any doctor regarding treatment for the use of alcohol or non-prescription narcotics? If so, please explain:</p>
        <textarea className="w-100" id="preAlcohal" rows="4" cols="50"></textarea>
        <p>Have you ever filed a personal injury claim? If so, please explain:</p>
        <textarea className="w-100" id="prePersonalInjury" rows="4" cols="50"></textarea>
        <p>Have you ever filed a worker's compensation claim? If so, please explain:</p>
        <textarea className="w-100" id="preCompensation" rows="4" cols="50"></textarea>
        <p>In the event of an emergency, do you believe that you would be able to carry a 50lb fire extinguisher up two flights of stairs?</p>
        <div className="d-flex align-items-center">
          <input type="radio" name="preFireExtinguisher" id="preFireExtinguisherYes" value="yes" /><label className='ms-1' htmlFor="preFireExtinguisherYes">Yes</label>
          {" "}/{" "}
          <input type="radio" name="preFireExtinguisher" id="preFireExtinguisherNo" value="no" /><label className='ms-1' htmlFor="preFireExtinguisherNo">No</label>

        </div>
        <p>Do you have any conditions which would prevent you from continuously walking, standing or sitting for long periods of time?</p>
        <textarea className="w-100" id="preWalking" rows="4" cols="50"></textarea>
        <p className="pageFoot">16</p>
      </div>

      <div className="pageSec p17">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>Have you ever received a pension or other payment from the government or a private source for physical and/or mental disability? If so, please explain:</p>
        <textarea className="w-100" id="prePension" rows="4" cols="50"></textarea>
        <p>Have you ever been denied or rejected for employment due to poor health? If so, please explain:</p>
        <textarea className="w-100" id="preEmploymentPermission" rows="4" cols="50"></textarea>
        <p>Are you aware of any circumstances not indicated above that might affect your health? If so, please explain:</p>
        <textarea className="w-100" id="preAffectHealth" rows="4" cols="50"></textarea>
        <p>Please provide the date, name of doctor and place of your last physical exam:</p>
        <textarea className="w-100" id="preLastPhysicalExam" rows="4" cols="50"></textarea>
        <p>Please provide the name and address of your personal physician:</p>
        <textarea className="w-100" id="preNameAndAddress" rows="4" cols="50"></textarea>
        <p className="l_input">I, <input className="b_input mb-0" id="preAuthorize" /> , hereby authorize Security Base Group or its agents to make whatever inquiries are necessary to verify any of the above facts. I understand that any false statement, misrepresentations, or omissions of facts on this application are cause for refusal of employment, or termination of employment if discovered after employment.</p>
        <div className="signature-wrapper">
          <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
          <button type="button" className="clear-signature">Clear</button>
          <div className="signature-label">Employee Signature</div>
        </div>
        <p className="l_input"><input className="b_input mb-0" id="preEmployeeDate" /><br />Date</p>
        <p className="pageFoot">17</p>
      </div>

      <div className="pageSec p18">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center fw-bold mb-3">PAYROLL POLICY</h5>
        <p>All employees must submit their time sheet hours on the 1st and 16th day of each month in order to receive payment on time. It is the employees' responsibility to ensure that Security Base Group Inc. receives time sheets in a timely fashion and that they are appropriately completed. Employees may email their time sheets to the Payroll Department at: <a href="mailto: Teamsupport@securitybasegroup.com">Teamsupport@securitybasegroup.com</a></p>
        <p>Pay periods run from 00:00 hours at the 1st of the month to 23:59 hours on the 15th of the month. The second pay period runs from 00:00 hours at the 16th of the month to 23:59 hours on the last day of the month.</p>
        <p>Payroll checks are mailed on the 7<sup>th</sup> and the 22<sup>nd</sup> day of each month. Depending on your geographic location, please allow at least three to five (3-5) business days for receipt of your payroll checks to accommodate our postal service. If payday falls on a Saturday or Sunday, then the check will be mailed on the subsequent Monday.</p>
        <p className="l_input my-4">I, <input className="b_input mb-0" id="payrollName" /> , have read and understand the payroll policy.</p>
        <div className="row">
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Employee Signature</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="signature-wrapper">
              <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
              <button type="button" className="clear-signature">Clear</button>
              <div className="signature-label">Witness Signature</div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="employeeDatePayroll" /><br />Date</p>
          </div>
          <div className="col-sm-6">
            <p className="l_input"><input className="b_input mb-0" id="witnessDatePayroll" /><br />Date</p>
          </div>
        </div>

        <div className="p21">
          <h5 className="text-center fw-bold mb-3">ON-CALL AGREEMENT</h5>
          <p>In case of an emergency, security guards may be called on to respond to their worksite. Employees may be asked to come in to work at any time on short notice.</p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="onCallName" /> , hereby acknowledge that in addition to my regularly scheduled hours, I will be on-call for additional work as needed by Security Base Group, Inc.</p>
          <div className="row">
            <div className="col-sm-12">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-12">
              <p className="l_input"><input className="b_input mb-0" id="onCallDate" /><br />Date</p>
            </div>
          </div>
        </div>

        <p className="pageFoot">18</p>
      </div>

      <div className="pageSec p19">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center fw-bold mb-3">DISCIPLINARY POLICY</h5>
        <p><b>1. <u>TARDINESS</u></b> – Defined as an employee's failure to sign in for duty or the employee's failure to accept the duties of his post at the start of his or her shift or within the allowed ten minute grace period.<br /><b><u>Ensuing Disciplinary Action</u></b> – If an employee is tardy on more than three (3) occasions within a thirty (30) day period, he or she will be subject to TERMINATION.</p>
        <p><b>2. <u>EXCESSIVE ABSENTEEISM</u></b> – Defined as more than two (2) call-offs within a thirty (30) day period without a doctor's letter. <br /><b><u>Ensuing Disciplinary Action</u></b> – Excessive absenteeism will subject an employee to TERMINATION.</p>
        <p><b>3. <u>CALL-OFFS</u></b> – Defined as notifying the Security Base Group, Inc. Field Supervisors, <b>NO LESS THAN FOUR (4) HOURS PRIOR TO THE SHIFT</b>, of your inability to report to work in a case of an emergency only. A call-off must be done by the employee personally and will not be accepted by a friend or relative. Security Base Group, Inc. members and/or Supervisors are not authorized to accept a call-off from anyone other than the employee themselves, unless a legitimate emergency exists. <br /><b><u>Ensuing Disciplinary Action</u></b> – Failure to make an appropriate call-off to a supervisor will subject an employee to <b>TERMINATION</b>.</p>
        <p><b>4. <u>NO-SHOW</u></b> – (Also called a NO-CALL NO-SHOW) Defined as an employee's failure to report for assigned duties and failure to notify a Security Base Group, Inc. Supervisor of the employee's inability to report. <br /><b><u>Ensuing Disciplinary Action</u></b> – Failure to report to an assignment will subject an employee to <b>TERMINATION</b>.</p>
        <p><b>5. <u>EMERGENCIES</u></b> – Defined as unavoidable, unplanned, last-minute situations requiring your immediate attention and absence from your post. Emergencies are to be handled personally by a Security Base Group Inc. Supervisor on a priority basis upon notification of the emergency situation. <br /><b><u>Ensuing Disciplinary Action</u></b> – All emergencies will be handled on a case-by-case basis. Every effort will be made to assist an employee during a legitimate emergency situation.</p>
        <p><b>6. </b>As a necessary part of managing Security Base Group, Inc.'s business, guidelines for employees' conduct are established to maintain a high standard of performance.</p>
        <p>The rules set forth below are intended to provide employees with fair notice of what is expected of them. It is not possible, however, to provide an exhaustive list of all types of impermissible conduct and performances. Therefore, employees should be aware that conduct not specifically listed below, but which adversely affects or is otherwise detrimental to the interests of Security Base Group, Inc., other employees, or its clients, may also result in disciplinary action.</p>
        <p className="pageFoot">19</p>
      </div>

      <div className="pageSec p2">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <p>Employees may be subjected to disciplinary action, including termination, for poor job performance, including but not limited to:</p>
        <p className="mb-0"><b>Please Initial Next to each Item: </b></p>
        <ul>
          <li><p className="mb-0">Excessive absence or tardiness. <b>Initial </b><input className="b_input mb-0" id="p23Initial1" /></p></li>
          <li><p className="mb-0">Sleeping while on duty. <b>Initial </b><input className="b_input mb-0" id="p23Initial2" /></p></li>
          <li><p className="mb-0">Watching television or reading material other than that required in the performance of your duty. <b>Initial </b><input className="b_input mb-0" id="p23Initial3" /></p></li>
          <li><p className="mb-0">Reporting for work under the influence of alcohol or drugs; consuming alcohol or drugs while at work. <b>Initial </b><input className="b_input mb-0" id="p23Initial4" /></p></li>
          <li><p className="mb-0">Refusal to comply with the instructions of authorized Supervisors. <b>Initial </b><input className="b_input mb-0" id="p23Initial5" /></p></li>
          <li><p className="mb-0">Falsifying company or Client records. <b>Initial </b>
            {/* <input className="b_input mb-0" id="p23Initial6" /> */}
          </p>
          </li>
          <li><p className="mb-0">Fraternization with Client representatives or employees of the Client. <b>Initial </b><input className="b_input mb-0" id="p23Initial7" /></p></li>
          <li><p className="mb-0">Discourtesy to Client representatives, Client's employees, Client's visitors or customers of Client's customers. <b>Initial </b><input className="b_input mb-0" id="p23Initial8" /></p></li>
          <li><p className="mb-0">Accepting gifts or gratuities from Client's employees. <b>Initial </b><input className="b_input mb-0" id="p23Initial9" /></p></li>
          <li><p className="mb-0">Endangering the health or safety of another person. <b>Initial </b><input className="b_input mb-0" id="p23Initial10" /></p></li>
          <li><p className="mb-0">Wearing an improper, incomplete or unclean uniform. <b>Initial </b><input className="b_input mb-0" id="p23Initial11" /></p></li>
          <li><p className="mb-0">Allowing friends or relatives to visit the job site. <b>Initial </b><input className="b_input mb-0" id="p23Initial12" /></p></li>
          <li><p className="mb-0">Returning to the job site or visiting any other Security Base Group, Inc. job site when off duty. <b>Initial </b><input className="b_input mb-0" id="p23Initial13" /></p></li>
          <li><p className="mb-0">Taking any animal, reptile or bird to the job site. <b>Initial </b><input className="b_input mb-0" id="p23Initial14" /></p></li>
          <li><p className="mb-0">Failure to enforce Client's rules on Client's premises. <b>Initial </b><input className="b_input mb-0" id="p23Initial15" /></p></li>
          <li><p className="mb-0">Unauthorized use of Client's materials or equipment, including typewriters, telephones, copy machines, fax, computers, etc. <b>Initial </b><input className="b_input mb-0" id="p23Initial16" /></p></li>
          <li><p className="mb-0">Damage to Client's property. <b>Initial </b><input className="b_input mb-0" id="p23Initial17" /></p></li>
          <li><p className="mb-0">Theft (including taking without proper authorization). <b>Initial </b><input className="b_input mb-0" id="p23Initial18" /></p></li>
          <li><p className="mb-0">Permitting another person to commit theft from the company or Client. <b>Initial </b><input className="b_input mb-0" id="p23Initial19" /></p></li>
          <li><p className="mb-0">Carrying an unauthorized weapon of any type: pistol, club, gas, knife, etc. <b>Initial </b><input className="b_input mb-0" id="p23Initial20" /></p></li>
          <li><p className="mb-0">Giving false testimony. <b>Initial </b><input className="b_input mb-0" id="p23Initial21" /></p></li>
          <li><p className="mb-0">Failure to report as scheduled without notifying your Supervisor. <b>Initial </b><input className="b_input mb-0" id="p23Initial22" /></p></li>
        </ul>
        <p className="pageFoot">20</p>

        <div className="pageSec p21">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="fw-bold text-center">SECURITY OFFICER DISCIPLINARY PROCEDURES</h4>
          <h5 className="text-center fw-bold mb-3"><u>LEVEL ONE OFFENSE</u></h5>
          <table className="table table-bordered preTableTwo mb-0">
            <tbody>
              <tr><td>VIOLENT ACTS</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
              <tr><td>DRINKING/DRUGS ON POST</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
              <tr><td>THEFT</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
              <tr><td>FALSIFYING TIMECARDS</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
              <tr><td>DAMAGING PROPERTY</td><td>1<sup>st</sup> Offense</td><td>Suspension or Termination</td></tr>
              <tr><td>INSUBORDINATION/ DISOBEDIENCE</td><td>1<sup>st</sup> Offense</td><td>Written Warning and/or Suspension</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Written Warning and/or Suspension and/or Termination</td></tr>
              <tr><td>NO CALL/NO SHOW</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
              <tr><td>IMPROPER CALL-OFF</td><td>1<sup>st</sup> Offense</td><td>Written Warning</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Suspension or Termination</td></tr>
              <tr><td></td><td>3<sup>rd</sup> Offense</td><td>Suspension or Termination</td></tr>
              <tr><td>SUBSTANDARD WORK</td><td>1<sup>st</sup> Offense</td><td>Written Warning and/or Suspension and/or Termination</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Suspension and/or Termination</td></tr>
              <tr><td>SLEEPING ON POST</td><td>1<sup>st</sup> Offense</td><td>Written Warning and/or Suspension and/or Termination</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Termination</td></tr>
              <tr><td>TARDINESS</td><td>1<sup>st</sup> Offense</td><td>Verbal Counseling</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Written Warning</td></tr>
              <tr><td></td><td>3<sup>rd</sup> Offense</td><td>3 Day Suspension</td></tr>
              <tr><td></td><td>4<sup>th</sup> Offense</td><td>Termination</td></tr>
              <tr><td>ABANDONED POST</td><td>1<sup>st</sup> Offense</td><td>Termination</td></tr>
            </tbody>
          </table>
          <div className="row"><div className="col-sm-6"><p><b>INFRACTION</b></p></div><div className="col-sm-6"><p><b>DISCIPLINE</b></p></div></div>
          <h5 className="text-center fw-bold my-4"><u>LEVEL TWO OFFENSES</u></h5>
          <table className="table table-bordered preTableTwo mb-0">
            <tbody>
              <tr><td>USE OF UNAUTHORIZED WRITTEN, AUDIO OR VISUAL MATERIAL ON POST</td><td>1<sup>st</sup> Offense</td><td>Verbal Counseling</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Written Warning</td></tr>
              <tr><td></td><td>3<sup>rd</sup> Offense</td><td>Termination</td></tr>
              <tr><td>FRATERNIZING WITH EMPLOYEES</td><td>1<sup>st</sup> Offense</td><td>Written Warning</td></tr>
              <tr><td></td><td>2<sup>nd</sup> Offense</td><td>Reassign to Another Account</td></tr>
            </tbody>
          </table>
          <div className="row"><div className="col-sm-6"><p><b>INFRACTION</b></p></div><div className="col-sm-6"><p><b>DISCIPLINE</b></p></div></div>
          <div className="row mt-3">
            <div className="col-sm-2"><p><b>NOTE:</b></p></div>
            <div className="col-sm-10"><p>Offenses committed within the same category (level) are counted together for purposes of determining level of discipline (i.e.: if you have already committed a 1st offense for Improper call-off and are then a No call/no show, that is your second offense within Level Two and the corresponding discipline will be for a second offense).</p></div>
          </div>
          <p className="pageFoot">21</p>
        </div>

        <div className="pageSec p22">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p>Offenses not mentioned shall be dealt with on a case-by-case basis.</p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="disciplinaryName" /> , have read and understand the disciplinary policy.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Witness Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateDisciplinary" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateDisciplinary" /><br />Date</p>
            </div>
          </div>

          <div className="p26">
            <h4 className="text-center fw-bold">CONFIDENTIALITY AGREEMENT</h4>
            <p className="l_input">This Agreement is entered into this <input className="b_input mb-0" id="confDayName" /> day of <input className="b_input mb-0" id="confDate" /> , 20 <input className="b_input mb-0" id="confYear" /> , by and between Security Base Group, INC. ("Employer") and <input className="b_input mb-0" id="confEmployeeName" /> ("Employee"), with reference to the following:</p>
            <p className='my-2'>Employee has applied for employment with Employer;</p>
            <p className='my-2'>Employee agrees and understands that Employer has certain confidential information regarding its operations that Employer wishes to keep confidential;</p>
            <p className='my-2'>Employee agrees, as a condition of employment, to keep confidential all such confidential information that is made available to Employee during his/her employment with Employer.</p>
            <p className='my-2'>NOW THEREFORE, Employer and Employee agree as follows:</p>
            <p className='my-2'><b>Please Initial Next to each Item </b></p>
            <p className='my-2'><b>1<em> Restrictions on Use of Trade Secrets and Proprietary Information</em> Initial</b> <input className="b_input mb-0" id="p26Initital1" /></p>
            <p className='my-2'>1.1 During the term of employment under this agreement, Employee will have access to and become acquainted with various proprietary information of Employer, including: Employer policies and procedures, developments, software programs, technical data, customer and supplier lists, compilations of information, records, specifications, and other matters constituting trade secrets as defined under California Civil Code Section 3426.1, all of which are owned by Employer and regularly used in the operation of Employer's business. Employee may also have access to the confidential information of third parties that has been provided to Employer subject to a Confidential Disclosure Agreement. The information described in this section constitutes "Proprietary Information". <b>Initial</b> <input className="b_input mb-0" id="p26Initial1.1" /></p>
            <p className='my-2'>1.2 All Proprietary Information and all files, records, documents, client and customer information, equipment, computer files, computer records, computer programs, and similar items relating to the business of Employer, whether they are prepared by Employee or come into Employee's possession in any way and whether or not they contain or constitute trade secrets owned by Employer, are and shall remain the exclusive property of Employer and shall not be removed from the premises of Employer, or</p>
          </div>

          <p className="pageFoot">22</p>
        </div>

        <div className="pageSec p23">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p className='my-2'>reproduced or distributed in any manner, under any circumstances whatsoever without the prior written consent of Employer. <b>Initial</b> <input className="b_input mb-0" id="p26Initial1.2" /></p>

          <p className='my-2'>1.3 Employee promises and agrees that he or she shall not misuse, misappropriate, or disclose any Proprietary Information or trade secrets described herein, directly or indirectly, or use them in any way, either during the term of this agreement or at any time thereafter, except as required in the course of his or her employment. <b>Initial</b> <input className="b_input mb-0" id="p26Initial1.3" /></p>
          <p className='my-2'><b>2<em> Unfair Competition After Termination of Employment</em> Initial</b> <input className="b_input mb-0" id="p27Initital2" /></p>
          <p className='my-2'>2.1 Employee acknowledges and agrees that the sale or unauthorized use or disclosure of any of Employer's trade secrets, confidential information or Proprietary Information obtained by Employee during his or her employment with Employer, constitutes unfair competition. Employee promises and agrees not to engage in any unfair competition with Employer, either during the term of this agreement or at any time thereafter. <b>Initial</b> <input className="b_input mb-0" id="p27Initial2.1" /></p>
          <p className='my-2'><b>3<em> Soliciting Customers and Employees After Termination of Employment</em> Initial</b> <input className="b_input mb-0" id="p27Initital3" /></p>
          <p className='my-2'>3.1 In the event of termination from Employer, Employee agrees to deliver promptly to Employer all equipment, notebooks, documents, memoranda, reports, files, samples, books, correspondence, lists, written or graphic records and the like, relating to Employer's business, which are or have been in his or her possession or under his or her control. <b>Initial</b> <input className="b_input mb-0" id="p27Initial3.1" /></p>
          <p className='my-2'>3.2 Employee acknowledges and agrees that the names and addresses of Employer's customers constitute trade secrets of Employer and that the sale or unauthorized use or disclosure of any of Employer's trade secrets obtained by Employee during his or her employment with Employer constitute unfair competition. Employee further acknowledges that Employer's employees are a valuable asset in the operation of Employer's business. Employee promises and agrees not to engage in any unfair competition with Employer. <b>Initial</b> <input className="b_input mb-0" id="p27Initial3.2" /></p>
          <p className='my-2'>3.3 For a period of one year immediately following the termination of his or her employment with Employer, Employee shall not directly or indirectly make known to any person, firm or corporation the names or addresses of any of the customers of Employer or any other information pertaining to them or call on, solicit, take away, or attempt to call on, solicit, or take away any of the customers of Employer on whom Employee called or with whom Employee became acquainted during his or her employment with Employer, either for himself or herself or for any other person, firm, or corporation. <b>Initial</b> <input className="b_input mb-0" id="p27Initial3.3" /></p>
          <p className='my-2'>3.4 For a period of one year immediately following the termination of his or her employment with Employer, Employee shall not directly or indirectly solicit, hire, recruit, or encourage any other employee of Employer to leave the Employer or work for any person or entity that is in competition with Employer. <b>Initial</b> <input className="b_input mb-0" id="p27Initial3.4" /></p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="confidentialityName" /> , have read and understand the confidentiality agreement.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Witness Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateConfidentiality" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateConfidentiality" /><br />Date</p>
            </div>
          </div>
          <p className="pageFoot">23</p>
        </div>

        <div className="pageSec p24">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="text-center fw-bold">MEDIATION/ARBITRATION AGREEMENT</h4>
          <p className="text-center my-2"><b>Mediation of Disputes</b></p>
          <p className='my-2'>Before invoking the arbitration procedure set forth below, Employee and Security Base Group, Inc. (the "Company") shall first participate in mediation of any dispute arising under this Agreement.</p>
          <p className='my-2'>The cost of mediation shall be borne by Employee and the Company equally.</p>
          <p className='my-2'>Employee and the Company shall send to the mediation a person who has authority to bind the party. If a subsequent dispute involves third parties, such as insurers or subcontractors, they shall also be asked to participate in the mediation.</p>
          <p className='my-2'>If Employee and the Company have participated in the mediation and either is dissatisfied with the outcome, that party may invoke the arbitration procedure set forth below.</p>
          <p className="text-center"><b>Arbitration of Disputes</b></p>
          <p className='my-2'>If Employee and the Company are unable to resolve a dispute relating to this Agreement through mediation, they shall submit any such dispute (whether based on contract, tort, or statutory duty or prohibition, including any prohibition against discrimination or harassment) to arbitration, in accordance with [California Code of Civil Procedure §§1280 through 1294.2. Either Employee or the Company may enforce the award of the arbitrator under Code of Civil Procedure §1285. Employee and the Company understand that they are waiving their rights to a jury trial.</p>
          <p className='my-2'><u>Claims Covered By This Agreement.</u>This Agreement applies to all claims of any nature whatsoever that Employee and the Company may have against each other (collectively referred to as the "Claims"). The Claims covered by this Agreement include, but are not limited to: (1) all Claims relating to Employee's application for employment, employment, or separation from employment; (2) all Claims of discrimination, harassment, or retaliation based on age, sex, race, color, religion, national origin, disability, veteran status, or other legally protected classification; (3) all Claims of wrongful or retaliatory discharge; infliction of emotional distress; negligent hiring, retention, or supervision; defamation; invasion of privacy; fraud; conversion; and all breach of covenant of good faith and fair dealing; (4) all tort Claims, including negligence, negligence per se, or gross negligence (including Claims for personal or bodily injury, whether or not sustained on the job); (5) all contract Claims; (6)</p>

          <p className='my-2'>all Claims relating to unpaid wages, overtime, commissions, bonuses, severance, vacation pay, sick pay, paid time off, or other compensation; (7) all Claims relating to the administration of or to the payment, denial, or discontinuation of benefits under any employee welfare or benefit plan maintained, sponsored, administered, or facilitated by Security Base Group , Inc.; (8) all Claims for violation of any law, statute, regulation or ordinance; and (9) all Claims arising out of or relating to this Agreement or any other Agreement between Employee and the Company.</p>

          <p className="pageFoot my-2">24</p>
        </div>

        <div className="pageSec p25">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p className='my-2'><u>Claims Not Covered By Agreement.</u> Excluded from this Agreement are (1) administrative claims by Employee for unemployment compensation benefits and claims within the jurisdiction of the Workers' Compensation Appeals Board of California (except that this Agreement does apply to Claims for job-related injuries against an entity that is not my Employer and to Claims for an injury to or the death of Employee that are not within the jurisdiction of the Workers' Compensation Appeals Board of California; (2) all Claims for injunctive or other equitable relief; and (3) any criminal complaint or related criminal proceeding.</p>
          <p className='my-2'>The party demanding arbitration shall submit a written claim to the other party, setting out the basis of the claim and proposing the name of an arbitrator. The responding party shall have thirty (30) days in which to respond to this demand in a written answer. If this response is not timely made, or if the responding party agrees with the person proposed as the arbitrator, then the person named by the demanding party shall serve as the arbitrator. If the responding party submits a written answer rejecting the proposed arbitrator then, unless Employee and the Company agree on an arbitrator, either party may apply to the superior court for the appointment of an arbitrator. The superior court shall propose five names. Employee or the Company may, within five days after receipt of the proposed names, strike two (2) names from the list. Thereafter, the court shall appoint as arbitrator a person whose name has not been struck from the list. The arbitrator shall have the power to enter a default award if a party fails to participate in the arbitration.</p>
          <p className='my-2'>No one who has ever had any business, financial, family, or social relationship with either Employee or the Company shall serve as an arbitrator unless the related party informs the other party of the relationship and the other party consents in writing to the use of that arbitrator.</p>
          <p className='my-2'>The arbitration shall take place in Los Angeles, California, at a time and place selected by the arbitrator. The arbitrator shall be empowered to establish a schedule for the proceedings which will further the interests of justice.</p>
          <p className='my-2'>Each party shall be entitled to discovery of essential documents and witnesses, as determined by the arbitrator. The arbitrator may resolve any dispute over discovery as they would be resolved in civil litigation.</p>
          <p className='my-2'>The arbitrator shall have the powers provided in California Code of Civil Procedure §§1282.2-1284.2.</p>
          <p className='my-2'>The arbitrator shall also have the following powers:</p>
          <ol type="a">
            <li>To issue subpoenas for the attendance of witnesses and subpoenas duces tecum for the production of books, records, documents, and other evidence;</li>
            <li>To order depositions to be used as evidence;</li>
            <li>Subject to the limitations on discovery enumerated above, to enforce the rights, remedies, procedures, duties, liabilities, and obligations of discovery as if the arbitration were a civil action before a California superior court;</li>
            <li>To conduct a hearing on the arbitrable issues;</li>
            <li>To administer oaths to parties and witnesses.</li>
          </ol>
          <p className="pageFoot">25</p>
        </div>

        <div className="pageSec p26">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p className='my-2'>Security Base Group, Inc. shall pay the arbitrator's expenses and fees, all meeting room charges, and any other expenses that would not have been incurred if the case were litigated in the judicial forum having jurisdiction over it. Unless otherwise ordered by the arbitrator, each party shall pay its own attorney fees, witness fees, and other expenses incurred by the party for his or her own benefit.</p>
          <p className='my-2'>The arbitrator may award the prevailing party his or her expenses and fees of arbitration, including reasonable attorney fees and witness fees, in such proportion as the arbitrator decides.</p>
          <p className='my-2'>By signing below, I agree to all of the terms and conditions described in this document. I also acknowledge and agree that I have executed this Acknowledgment voluntarily.</p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="mediationName" /> , have read and understand the Mediation/Arbitration agreement.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateMediation" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateMediation" /><br />Date</p>
            </div>
          </div>

          <h4 className="text-center fw-bold">OUTSIDE EMPLOYMENT POLICY</h4>

          <p className='my-2'>The nature of Security Base Group, Inc.'s ("the Company") business requires the complete commitment of part-time and full-time Employees. An Employee needs rest and recuperative time in order to return to work and to safely and competently perform his or her job. Accordingly, outside jobs are discouraged.</p>
          <p className='my-2'>Any Employee who desires to have a job in addition to his or her job with the Company will first discuss the appropriateness of that job with his or her supervisor.</p>
          <p className='my-2'>The Employee agrees to provide the Company in writing, before commencing any outside job, a detailed description of the work to be performed and the hours of the proposed work. The Employee agrees that he or she will not work in any other job without first providing the above information.</p>

          <p className="pageFoot">26</p>
        </div>

        <div className="pageSec p27">
          <h2 className="pageHead">Security Base Group, Inc.</h2>


          <p className='my-2'>The Employee agrees that he or she will not engage in any other job which has the effect of interfering with his or her ability to safely and competently perform his or her job duties to the Company. In addition, the employee agrees that he or she will not engage in any outside job which is in direct conflict with the essential business of the Company, where the outside job would result in the material and substantial disruption of the Company's business.</p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="outsideName" /> , have read and understand the Outside Employment Policy.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateOutside" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateOutside" /><br />Date</p>
            </div>
          </div>

          <div className="p32">
            <h4 className="text-center fw-bold">ON-DUTY MEAL BREAKS AND REST PERIOD AGREEMENT</h4>
            <p className='my-2'>Based upon the nature of our work, I understand that nearly all of our job sites prevent security officers from being relieved of all duty during the meal period. Most posts consist of a four (4) to eight (8) hour shift with no "off the clock" lunch break. Therefore, consistent with California law, I understand that I am not to leave the site for lunch breaks, and I will be paid for all time worked during this "on-duty meal break" as none of our sites provide for a lunch break. I understand that I should plan to bring my own meal.</p>
            <p className='my-2'>I have read and understand the above and agree to the on-duty meal break requirements. I understand that I am paid for all hours worked as a security officer including the meal break unless otherwise instructed. If I leave the site for any reason, I will not be paid for this time.</p>
            <p className='my-2'>I also understand that I am required to take a ten-minute rest period every four hours of work or a major portion of four hours of work. I further understand that the rest period should be taken as close to the middle of each work period as possible. I will "Clock-Out" and Clock-In' each day that I work in a manner approved by the company.</p>
            <p className="l_input my-4">I acknowledge that I have read this agreement, understand it, and freely and voluntarily enter into it this <input className="b_input mb-0" id="onDutyDayName" /> day of <input className="b_input mb-0" id="onDutyDate" /> , 20 <input className="b_input mb-0" id="onDutyYear" /> , at <input className="b_input mb-0" id="onDutyLocation" /> , California.</p>
            <div className="row">
              <div className="col-sm-6">
                <div className="signature-wrapper">
                  <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                  <button type="button" className="clear-signature">Clear</button>
                  <div className="signature-label">Employee Signature</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="signature-wrapper">
                  <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                  <button type="button" className="clear-signature">Clear</button>
                  <div className="signature-label">Witness Signature</div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-sm-6">
                <p className="l_input"><input className="b_input mb-0" id="employeeDateOnDuty" /><br />Date</p>
              </div>
              <div className="col-sm-6">
                <p className="l_input"><input className="b_input mb-0" id="witnessDateOnDuty" /><br />Date</p>
              </div>
            </div>
          </div>

          <p className="pageFoot">27</p>
        </div>

        <div className="pageSec p28">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="text-center fw-bold">UNIFORM POLICY/UNIFORM DEPOSIT</h4>
          <p className="l_input my-2">Name: <input className="b_input mb-0" id="uniformName" /></p>
          <p className="l_input my-2">Date: <input className="b_input mb-0" id="uniformDate" /></p>
          <p className="l_input my-2">Social Security #: <input className="b_input mb-0" id="uniformSecurity" /></p>
          <p className="l_input my-2">Division: <input className="b_input mb-0" id="uniformDivision" /></p>
          <p className="l_input my-2">In consideration of the advance payment made by Security Base Group, Inc. for employee uniforms, the undersigned, <input className="b_input mb-0" id="uniformEmployeeName" /> (Employee), promises to pay Security Base Group, Inc. a deposit in the sum of $200.00. The deposit shall be payable by a payroll deduction at the rate of fifty dollars ($50.00) per payday commencing with the next payday and continuing until the entire balance has been satisfied.</p>
          <p>Upon termination of my employment, I agree to return all uniforms issued within five (5) calendar days. The amount deposited will be refunded to me within thirty (30) calendar days by Security Base Group, Inc. In the event that any required or issued uniform item <b>is not returned, returned unwashed or is damaged,</b> I will be liable for the cost(s) thereof and such costs will be deducted from my deposit refund.</p>
          <p>If uniforms are not returned, Security Base Group, Inc. is authorized to enforce collection proceedings necessary to retrieve the full value of the uniforms.</p>
          <p>I acknowledge that deposits will be refunded only upon Security Base Group, Inc.'s receipt of an employee's uniform.</p>
          <p>This note shall be construed and enforced according to the laws of the State of California.</p>
          <p>If payment of the indebtedness evidenced by this note, or any part thereof, shall not be made when due, the employee hereby authorizes and empowers any attorney or any court of record within the United States of America to appear for the employee in any court, or before any clerk thereof, and waive the issue and service of process and confess judgment against the employee in favor of Security Base Group, Inc. for the amount then due thereon, the costs of suit, reasonable attorney's fees and reasonable related expenses, hereby waiving and releasing all rights of exemption, appeal, and stay of execution.</p>
          <p>Security Base Group, Inc. provides you with all required uniform items except for black shoes. It is your responsibility to provide clean, polished black shoes. Black tennis shoes or any shoe other than a polished, black dress shoe is strictly prohibited. Failure to wear the proper shoe-wear and uniform will result in disciplinary action.</p>
          <p className="l_input my-4">I, <input className="b_input mb-0" id="uniformReadName" /> , have read and understand the Uniform Policy, Promissory Note, and Uniform Deposit.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="employeeDateUniform" /><br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="witnessDateUniform" /><br />Date</p>
            </div>
          </div>
          <p className="pageFoot">28</p>
        </div>

        <div className="pageSec p29">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="text-center fw-bold">PROMISSORY NOTE</h4>
          <p className="l_input my-2">I, <input className="b_input mb-0" id="promAgreeName" /> , agree that at the end of my employment with <b>Security Base Group Inc.</b>, I Will Return all uniform items, pager and any other special equipment loaned to me by <b>Security Base Group Inc.</b>.</p>
          <p className='my-4'>I also understand that if any items are not returned within a one-week time period after the end of my employment I will be fully, financially responsible for their replacement at the current market rate.</p>
          <div className="row">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="promDate" /> <br />Date</p>
            </div>
          </div>
          <h5 className="fw-bold text-center my-3"><u>UNIFORM ISSUE / AUTHORIZATION TO WITHHOLD FINAL PAYCHECK</u></h5>
          <div className="row my-4">
            <div className="col-sm-6 mb-2"><p className="l_input">NAME: <input className="b_input mb-0" id="uniformIssueName" /></p></div>
            <div className="col-sm-6 mb-2"><p className="l_input">EMP. / SSN#: <input className="b_input mb-0" id="uniformIssueSSN" /></p></div>
            <div className="col-sm-6 mb-2"><p className="l_input">ISSUE DATE: <input className="b_input mb-0" id="uniformIssueDate" /></p></div>
            <div className="col-sm-6 mb-2"><p className="l_input">RETURN DATE: <input className="b_input mb-0" id="uniformReturnDate" /></p></div>
            <div className="col-sm-6 mb-2"><p className="l_input">ISSUED BY: <input className="b_input mb-0" id="uniformIssuedBy" /></p></div>
            <div className="col-sm-6 mb-2"><p className="l_input">RECEIVED BY: <input className="b_input mb-0" id="uniformReceivedBy" /></p></div>
          </div>
          <table className="table table-bordered preTableTwo">
            <thead>
              <tr>
                <th><u>ITEM</u></th>
                <th><u>COLOR</u></th>
                <th><u>SIZE</u></th>
                <th><u>CONDITION OF EQUIPMENT</u></th>
                <th><u>NUMBER ISSUED</u></th>
                <th><u>NUMBER RETURNED</u></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Shirt(s)</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="shirtColor" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="shirtSize" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="shirtCondition" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="shirtNumberIssue" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="shirtNumberReturn" /></td>
              </tr>
              <tr>
                <td className='text-nowrap'>Jacket or Rain Coat</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="jacketColor" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="jacketSize" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="jacketCondition" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="jacketNumberIssue" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="jacketNumberReturn" /></td>
              </tr>
              <tr>
                <td>Pants</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="pantsColor" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="pantsSize" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="pantsCondition" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="pantsNumberIssue" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="pantsNumberReturn" /></td>
              </tr>
              <tr>
                <td>Hat / Cap</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="hatColor" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="hatSize" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="hatCondition" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="hatNumberIssue" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="hatNumberReturn" /></td>
              </tr>
              <tr>
                <td>Tie</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="tieColor" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="tieSize" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="tieCondition" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="tieNumberIssue" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="tieNumberReturn" /></td>
              </tr>
            </tbody>
          </table>
          <p className='my-2'>I understand that I shall be charged a deposit of Two Hundred Dollars ($200.00) towards any and all uniforms and/or equipment issued to me by Security Base Group, Inc. Furthermore, I understand that by signing for and taking the above uniforms and/or equipment into my possession. I shall be completely responsible for the upkeep, cleaning and care of these items. I also understand that I am fully responsible for any damages that may occur to any of the uniforms and/or equipment issued to me, and that I shall be responsible for the cost of replacing any damaged item or items issued to me beyond the normal wear of the uniforms and any normal mechanical or technical wear of the equipment.</p>
          <p className='my-2'>I understand that I should not dry clean or have any part of the uniform professionally laundered. I understand that the uniform is designed to be washed normally with other clothes and either tumble- or drip-dried only. I understand that if tumble dried, I should carefully remove the uniform from the drier while hot or warm and immediately hang it on a clothes hanger to minimize wrinkles.</p>
          <p className='my-2'>Furthermore, upon the termination of my employment, whether voluntary or involuntary, I agree to return, including but not limited to, all company-issued uniforms, security-related equipment, automobiles, cellular phones, pagers, company documents and training manuals issued to me. I understand that in lieu of said deposit and by signing for the above uniforms and/or equipment, I agree to the terms of this issuance agreement and authorize Security Base Group, Inc. to withhold my deposit and deduct from my paycheck the value of all company issued uniforms and/or equipment until they are returned in satisfactory condition, as described above (uniform items must be washed upon return).</p>
          <div className="row my-4">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="issuedDate" /> <br />Date</p>
            </div>
          </div>
          <p className="pageFoot">29</p>
        </div>

        <div className="pageSec p30">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="text-center fw-bold">Illegal Detention</h4>
          <p className='my-2'>If you work in our Retail environments, Please take note of the following:</p>
          <p className='my-2 fs-6'>DO NOT ATTEMPT TO DETAIN A SHOPLIFTER.</p>
          <p className='my-2'>In your Post Orders it specifically states that you are not there to intervene with shoplifters. Should you decide to detain somebody, you will be terminated immediately. In addition, Security Base Group, Inc. is indemnified from ANY act you commit related to detention, and you agree to accept all liability resulting from violating this policy.</p>
          <p>I AGREE TO ASSUME ALL RISKS OF LOSS OR DAMAGE AS A RESULT OF DETENTION AND WAIVE MY RIGHT OF RECOVERY AGAINST SECURITY BASE GROUP, INC. FOR ANY SUCH LOSS OR DAMAGE HOWEVER CAUSED.</p>
          <div className="row my-4">
            <div className="col-sm-6">
              <div className="signature-wrapper">
                <canvas ref={addSignatureRef} className="signature-pad" width="300" height="100"></canvas>
                <button type="button" className="clear-signature">Clear</button>
                <div className="signature-label">Employee Signature</div>
              </div>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="illegalDate" /> <br />Date</p>
            </div>
            <div className="col-sm-6">
              <p className="l_input"><input className="b_input mb-0" id="illegalWitness" /> <br />Witness</p>
            </div>
          </div>
          <p className="pageFoot">30</p>
        </div>

        <div className="pageSec p31">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="text-center fw-bold">CHARACTERISTICS OF A GOOD REPORT</h4>
          <p className='my-2'>The majority of reports officers complete are preliminary investigations of crimes. A successful follow-up investigation depends in part on field officers' ability to write detailed, complete and accurate reports.</p>
          <p className='my-2'>Characteristics of a Good Report Include:</p>
          <p className='my-2'><b>Please Initial Next to each Item </b></p>
          <p className="mb-0 fw-bold my-2"><u>ACCURATE:</u></p>
          <p className='my-2'>Accuracy in a police report is absolutely essential. The facts of the incident must be reported correctly and exactly as they happened. An inaccurate report can hinder an investigation and result in a failure to apprehend the perpetrator, or worse, cause an innocent person to be arrested. Inaccurate reports give defense attorneys grounds for impeaching your testimony and those of other witnesses. <b>Initial </b><input className="b_input mb-0" id="p36Initial1" /></p>
          <p className="mb-0 fw-bold my-2"><u>CLEAR:</u></p>
          <p className='my-2'>The report should be written in a clear and logical manner, leaving no doubt in the reader's mind. Avoid unfamiliar words and complex sentence structure. Assume that the report will be read by jurors. <b>Initial </b><input className="b_input mb-0" id="p36Initial2" /></p>
          <p className="mb-0 fw-bold my-2"><u>COMPLETE:</u></p>
          <p className='my-2'>The report should include <b>who, what, where, when, why,</b> and <b>how</b> as best as possible to assist follow up investigators. Suspect descriptions are very important. Crime reports must include the "who, what, where, why, when, and how" of the crime and the evidence. <b>Initial </b><input className="b_input mb-0" id="p36Initial3" /></p>
          <p className="mb-0 fw-bold my-2"><u>CONCISE:</u></p>
          <p className='my-2'>The report should be as short as possible while including all necessary information, but does not leave out important and/or related facts or information for the sake of keeping the report short. <b>Initial </b><input className="b_input mb-0" id="p36Initial4" /></p>
          <p className="mb-0 fw-bold my-2"><u>CHRONOLOGICAL:</u></p>
          <p className='my-2'>There are two chronological orders, (1) the order of the incident and (2) the order of the officer's investigation. Your report should detail what you did, in chronological order of your investigation. Chronological order is important when others review your report to make sure you have complied with search and seizure rules and other laws at each step in your investigation. Additionally, several months or years later when you are called to testify, your report will refresh your memory as to how you did your investigation. <b>Initial </b><input className="b_input mb-0" id="p36Initial5" /></p>
          <p className="mb-0 fw-bold my-2"><u>FACTUAL:</u></p>
          <p className='my-2'>A fact is something that can be verified according to an established standard of evaluation. All opinions and conclusions must be supported by and be based on the facts and labeled as opinions. <b>Initial </b><input className="b_input mb-0" id="p36Initial6" /></p>
          <p className="mb-0 fw-bold my-2"><u>OBJECTIVE:</u></p>
          <p className='my-2'>Remember there are two sides to every story. Reports must not be swayed by the author's emotions, prejudices or personal opinions. <b>Initial </b><input className="b_input mb-0" id="p36Initial7" /></p>
          <p className="pageFoot">31</p>
        </div>

        <div className="pageSec p32">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p className="mb-0 fw-bold"><u>REPORT STRUCTURE::</u></p>
          <p>Just as uniform suspect descriptions are important for accuracy and quick broadcast to other officers, a uniform, structured crime or incident report is easier for the reader to follow, understand, and find information from. <br /> <b>Initial </b><input className="b_input mb-0" id="p37Initial1" /></p>
          <p className='mt-4'><b>PARTS OF A REPORT:</b></p>
          <ul>
            <li><b>FACE PAGE AND PERSONS INVOLVED:</b> Identifies the incident location (jurisdiction), time, and persons involved. Most agencies and organizations have pre-printed face page forms. It is important that all victims and witnesses are listed accurately and completely to save valuable time in the follow-up investigation. Obtain home, work, and cell phone numbers of all parties if possible.</li>
            <li><b>EVIDENCE:</b> List all evidence related to the incident.</li>
            <li><b>PROPERTY INVOLVED:</b> List all property involved; stolen, recovered, damaged, etc.</li>
            <li><b>SUSPECT AND VEHICLE DESCRIPTIONS:</b> List all suspects and vehicles. If you have multiple witnesses, you may create a description based on each person's description, by gathering details from the witnesses; however, be sure to indicate that in the description and include each witness's own description (facts) in your narrative.</li>
            <li><b>NARRATIVE:</b> This is where you write about your investigation in chronological order.</li>
          </ul>

          <p className='my-2'>NOTE: Most agencies use "narrative" sheets for evidence, property, and suspects, with each section labeled.</p>

          <p className="fw-bold mb-0"><u>SUSPECT DESCRIPTIONS:</u></p>
          <p>Suspect descriptions are very important to solving a case. Also, it is important that suspect descriptions are uniform and follow a set framework. Complete suspect descriptions can be quickly communicated to other officers because the officers expect the descriptions to follow a set order. With practice, the framework becomes natural. Another benefit to familiarization with the framework is that if you follow it, you will remember to get each detail from your victims and witnesses. It is also important if the witness has seen the suspect before, and if the suspect may be injured, because this will assist the authorities in finding them.</p>

          <p className='my-3'>The basic structure is: <b>SUSPECT- CLOTHING- VEHICLE-WEAPONS</b></p>

          <p className="fw-bold mb-0"><u>SUSPECT:</u></p>
          <ul>
            <li>Race</li><li>Age</li><li>Height</li><li>Weight</li><li>Build (thin, fat, chunky, muscular, etc.)</li><li>Hair (color, style and length)</li><li>Eyes (color and size, or eye wear)</li><li>Mustache or Beard (thin, bushy, patchy, goatee, 2-days growth etc.)</li><li>Complexion (dark, light, acne)</li><li>Voice (speech pattern, accents and language spoken)</li><li>Tattoos, Scars, Marks, Deformities, and oddities (teeth, nose, limps, etc.)</li>
          </ul>
          <p className="pageFoot">32</p>
        </div>

        <div className="pageSec p33">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <p className="fw-bold mb-0"><u>CLOTHING:</u></p>
          <p>Describe from top to bottom, inside and out. Clothing color is important for officers. The styles and types of material are equally important.</p>
          <h6 className='my-2'><u>VEHICLE THEFT LAWS:</u></h6>
          <ol className='pageUl'>
            <li><p className="m-0">1. Auto Theft (A)</p><p className="m-0">CPC 487.3, CVC 10851</p></li>
            <li><p className="m-0">2. Joy Riding</p><p className="m-0">CPC 499 (B)</p></li>
            <li><p className="m-0">3. Vehicle Tampering</p><p className="m-0">CVC 10852</p></li>
          </ol>
          <h6><u>TRAFFIC LAWS</u></h6>
          <ol className="pageUl">
            <li><p className="m-0">1. Hit and Run Misdemeanor</p><p className="m-0">CVC 20002 (A)</p></li>
            <li><p className="m-0">2. Hit and Run Felony</p><p className="m-0">CVC 20001 (A)</p></li>
          </ol>
          <h6><u>ASSAULT AND BATTERY LAWS</u></h6>
          <ol className="pageUl">
            <li><p className="m-0">1. Assault</p><p className="m-0">CPC 240</p></li>
            <li><p className="m-0">2. Battery</p><p className="m-0">CPC 242</p></li>
            <li><p className="m-0">3. Assault with Deadly Weapon</p><p className="m-0">CPC 245</p></li>
            <li><p className="m-0">4. Concealed Firearm in Public</p><p className="m-0">CPC 12025 (A)</p></li>
            <li><p className="m-0">5. Loaded Firearm in Public</p><p className="m-0">CPC 12031 (A)</p></li>
            <li><p className="m-0">6. Brandishing Weapon</p><p className="m-0">CPC 417</p></li>
            <li><p className="m-0">7. Displaying Replica Firearm</p><p className="m-0">CPC 417.2</p></li>
            <li><p className="m-0">8. Shooting at Inhabited Building</p><p className="m-0">CPC 246</p></li>
            <li><p className="m-0">9. Negligent Discharge Concealable</p><p className="m-0">CPC 246.3</p></li>
            <li><p className="m-0">10. Minor Possessing Concealable Firearm or Live Ammunition</p><p className="m-0">CPC 12101</p></li>
          </ol>
          <h6><u>DRUGS AND CONTROLLED SUBSTANCES</u></h6>
          <ol className="pageUl">
            <li><p className="m-0">1. Possession of Controlled Substance (cocaine, heroin)</p><p className="m-0">H & S 11350 (A)</p></li>
            <li><p className="m-0">2. Possession of Controlled Substance (amphetamine)</p><p className="m-0">H & S 11377 (A)</p></li>
            <li><p className="m-0">3. Possession of Marijuana</p><p className="m-0">H & S 11357</p></li>
            <li><p className="m-0">a. Less than one ounce</p><p className="m-0">H & S 11357 (B)</p></li>
            <li><p className="m-0">4. Under the Influence of Drugs</p><p className="m-0">H & S 11550 (B)</p></li>
            <li><p className="m-0">5. Possession or Under the Influence of Toluene</p><p className="m-0">CPC 381</p></li>
            <li><p className="m-0">6. Possession of Paraphernalia</p><p className="m-0">H & S 11364</p></li>
            <li><p className="m-0">7. Possession of Hypodermic Syringe</p><p className="m-0">B & P 4149</p></li>
          </ol>
          <p className="pageFoot">33</p>
        </div>

        <div className="pageSec p34">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="fw-bold text-center mb-3">DAILY ACTIVITY REPORT/ INCIDENT REPORT</h4>
          <p>1) Please write out a daily activity report after reading the post order which you have been provided. <u>"Use the Officer's Daily Activity Report Form Below"</u></p>
          <p>2) Please use this following fictitious scenario to write an incident report in detail as you would if you were standing the post when this situation occurred. <u>"Use the Officer's Incident Report Form Below"</u></p>
          <p>It is Monday December 1<sup>st</sup> 2003 at 0930. Michelle Harris called from 1420 Sweet Jasmine Drive. She stated that there has been a car parked in a spot outside of her place for two weeks and she has noticed that it has not moved once. She then stated that the car was parked in a legal parking spot and had a parking permit.</p>
          <p>Based on the post orders and this scenario how would you handle this situation?</p>
          <p>Please write out a detailed incident report on what you would do.</p>
          <div style={{ background: '#e6e6e6', border: '1px solid #000', padding: '5px', margin: '20px 0' }}><h4 className="fw-bold text-center mb-0">FOR OFFICE USE ONLY</h4></div>
          <div className="row">
            <div className="col-sm-8">
              <table className="table table-borderless">
                <tbody>
                  <tr><td>ACCURATE:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>CLEAR:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>COMPLETE:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>CONCISE:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>CHRONOLOGICAL:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>FACTUAL:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                  <tr><td>OBJECTIVE:</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <p>TOTAL: <input className="b_input mb-0" id="total" /></p>
          <p className="fw-bold"><u><em>APPLICANT TOTAL SCORING MUST BE ABOVE 14</em></u></p>
          <p className="pageFoot">34</p>
        </div>

        <div className="pageSec p35">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="fw-bold text-center mb-3">OFFICER'S DAILY ACTIVITY REPORT</h4>
          <p className="text-center mb-3"><em>(PRINT OR TYPE ONLY)</em></p>

          <div className="row mb-3">
            <div className="col-sm-4">
              <p className="l_input">DATE: <input className="b_input mb-0" id="dailyReportDate" /></p>
            </div>
            <div className="col-sm-8">
              <p className="l_input">SHIFT: FROM <input className="b_input mb-0" id="dailyReportShiftFrom" /> TO <input className="b_input mb-0" id="dailyReportShiftTo" /></p>
            </div>
          </div>

          <p className="l_input mb-3">CLIENT: <input className="b_input mb-0 w-75" id="dailyReportClient" /></p>

          <table className="table table-bordered incident-table">
            <thead>
              <tr>
                <th>TIME</th>
                <th>ACTIVITY "Always Include Who-What-Where-When-Why-How"</th>
                <th colSpan="3" className="text-center">OBSERVATIONS</th>
              </tr>
              <tr>
                <th></th>
                <th>
                  <p className="mb-1"><strong>Officer checked in with:</strong></p>
                  <div className="d-flex">
                    <span className="me-3"> <input type="checkbox" id="dailyReportDispatcher" /> <label htmlFor="dailyReportDispatcher">Dispatcher</label></span>
                    <span className="me-3"> <input type="checkbox" id="dailyReportSupervisor" /> <label htmlFor="dailyReportSupervisor">Supervisor</label></span>
                    <span> <input type="checkbox" id="dailyReportOffice" /> <label htmlFor="dailyReportOffice">Office</label></span>
                  </div>
                </th>
                <th className="text-center">WERE THERE?</th>
                <th className="text-center">Yes</th>
                <th className="text-center">No</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime1" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription1"></input></td>
                <td>New Instructions Received?</td>
                <td className="text-center">
                  <input type="radio" name="instructions1" value="yes" id="instructionsYes1" />
                </td>
                <td className="text-center">
                  <input type="radio" name="instructions1" value="no" id="instructionsNo1" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime2" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription2" /></td>
                <td>Fire Doors, Exits Blocked?</td>
                <td className="text-center">
                  <input type="radio" name="fireDoors1" value="yes" id="fireDoorsYes1" />
                </td>
                <td className="text-center">
                  <input type="radio" name="fireDoors1" value="no" id="fireDoorsNo1" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime3" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription3"></input></td>
                <td>Other Fire Hazards?</td>
                <td className="text-center">
                  <input type="radio" name="fireHazards1" value="yes" id="fireHazardsYes1" />
                </td>
                <td className="text-center">
                  <input type="radio" name="fireHazards1" value="no" id="fireHazardsNo1" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime4" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription4"></input></td>
                <td>Lights Out?</td>
                <td className="text-center">
                  <input type="radio" name="lights1" value="yes" id="lightsYes1" />
                </td>
                <td className="text-center">
                  <input type="radio" name="lights1" value="no" id="lightsNo1" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime5" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription5"></input></td>
                <td>Other Safety Hazards?</td>
                <td className="text-center">
                  <input type="radio" name="safetyHazards1" value="yes" id="safetyHazardsYes1" />
                </td>
                <td className="text-center">
                  <input type="radio" name="safetyHazards1" value="no" id="safetyHazardsNo1" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime6" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription6"></input></td>
                <td>Equipment Left On?</td>
                <td className="text-center">
                  <input type="radio" name="equipment2" value="yes" id="equipmentYes2" />
                </td>
                <td className="text-center">
                  <input type="radio" name="equipment2" value="no" id="equipmentNo2" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime7" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription7"></input></td>
                <td>Are All Laundry Rooms Unlocked?</td>
                <td className="text-center">
                  <input type="radio" name="laundry2" value="yes" id="laundryYes2" />
                </td>
                <td className="text-center">
                  <input type="radio" name="laundry2" value="no" id="laundryNo2" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime8" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription8"></input></td>
                <td>Noise Complaints?</td>
                <td className="text-center">
                  <input type="radio" name="noise2" value="yes" id="noiseYes2" />
                </td>
                <td className="text-center">
                  <input type="radio" name="noise2" value="no" id="noiseNo2" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime9" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription9"></input></td>
                <td>Is Guard Shack Locked?</td>
                <td className="text-center">
                  <input type="radio" name="guardShack2" value="yes" id="guardShackYes2" />
                </td>
                <td className="text-center">
                  <input type="radio" name="guardShack2" value="no" id="guardShackNo2" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime10" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription10"></input></td>
                <td>Parking Violations?</td>
                <td className="text-center">
                  <input type="radio" name="parking3" value="yes" id="parkingYes3" />
                </td>
                <td className="text-center">
                  <input type="radio" name="parking3" value="no" id="parkingNo3" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime11" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription11"></input></td>
                <td>Property Damaged?</td>
                <td className="text-center">
                  <input type="radio" name="property3" value="yes" id="propertyYes3" />
                </td>
                <td className="text-center">
                  <input type="radio" name="property3" value="no" id="propertyNo3" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime12" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription12"></input></td>
                <td>Is Key in Lockbox?</td>
                <td className="text-center">
                  <input type="radio" name="key3" value="yes" id="keyYes3" />
                </td>
                <td className="text-center">
                  <input type="radio" name="key3" value="no" id="keyNo3" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime13" /></td>
                <td><input className="w-100" rows="2" style={{ border: 0 }} id="activityDescription13"></input></td>
                <td>Defective Equipment?</td>
                <td className="text-center">
                  <input type="radio" name="defective3" value="yes" id="defectiveYes3" />
                </td>
                <td className="text-center">
                  <input type="radio" name="defective3" value="no" id="defectiveNo3" />
                </td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime14" /></td>
                <td>
                  <p className="mb-1"><strong>EQUIP RCVD:</strong></p>
                  <input className="w-100" rows="2" style={{ border: '0' }} id="equipmentReceived"></input>
                </td>
                <td>
                  <p className="mb-1"><strong>SIGNED BY:</strong></p>
                  <input className="w-100 mb-0" style={{ border: 0 }} id="signedBy" />
                </td>
                <td></td>
                <td></td>
              </tr>

              <tr>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="activityTime15" /></td>
                <td>
                  <p className="mb-1"><strong>Officer checked out with:</strong></p>
                  <div className="d-flex">
                    <span className="me-3"><input type="checkbox" id="checkoutDispatcher" /> <label htmlFor="checkoutDispatcher">Dispatcher</label></span>
                    <span className="me-3"><input type="checkbox" id="checkoutSupervisor" /> <label htmlFor="checkoutSupervisor">Supervisor</label></span>
                    <span><input type="checkbox" id="checkoutOffice" /> <label htmlFor="checkoutOffice">Office</label></span>
                  </div>
                  {/* <input className="w-100 mt-1" rows="2" style={{ border: 0 }} id="checkoutDescription"></input> */}
                </td>
                <td></td>
                <td></td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <p className="l_input mt-3">OFFICER'S NAME (PRINT): <input className="b_input mb-0 w-50" id="officerNamePrint" /></p>

          <p className="pageFoot">35</p>
        </div>

        <div className="pageSec p36">
          <h2 className="pageHead">Security Base Group, Inc.</h2>
          <h4 className="fw-bold text-center mb-3">OFFICER'S INCIDENT REPORT</h4>

          <table className="table table-bordered incident-table">
            <tbody>
              <tr>
                <td>CLIENT NAME:</td>
                <td colSpan="3"><input className="w-100 mb-0" style={{ border: 0 }} id="incidentClientName" /></td>
                <td>DATE & TIME REPORTED:</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="incidentReportedDateTime" /></td>
              </tr>
              <tr>
                <td>CLIENT LOCATION:</td>
                <td colSpan="3"><input className="w-100 mb-0" style={{ border: 0 }} id="incidentClientLocation" /></td>
                <td>DATE & TIME OCCURRED:</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="incidentOccurredDateTime" /></td>
              </tr>
              <tr>
                <td>TYPE OF INCIDENT:</td>
                <td colSpan="5"><input className="w-100 mb-0" style={{ border: 0 }} id="incidentType" /></td>
              </tr>
              <tr>
                <td>WHO WAS INVOLVED:</td>
                <td colSpan="5">
                  <div className="row">
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="LAST" id="involvedLastName1" />
                    </div>
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="FIRST" id="involvedFirstName1" />
                    </div>
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="MIDDLE" id="involvedMiddleName1" />
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td>RESIDENTIAL ADDRESS:</td>
                <td colSpan="3"><input className="w-100 mb-0" style={{ border: 0 }} id="involvedResAddress1" /></td>
                <td>PHONE NO.</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="involvedPhone1" /></td>
              </tr>
              <tr>
                <td>BUSINESS ADDRESS:</td>
                <td colSpan="3"><input className="w-100 mb-0" style={{ border: 0 }} id="involvedBusAddress1" /></td>
                <td>PHONE NO.</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="involvedBusPhone1" /></td>
              </tr>
              <tr>
                <td>WHO WAS INVOLVED:</td>
                <td colSpan="5">
                  <div className="row">
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="LAST" id="involvedLastName2" />
                    </div>
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="FIRST" id="involvedFirstName2" />
                    </div>
                    <div className="col-sm-4">
                      <input className="w-100 mb-1" style={{ border: 0 }} placeholder="MIDDLE" id="involvedMiddleName2" />
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td>BUSINESS ADDRESS:</td>
                <td colSpan="3"><input className="w-100 mb-0" style={{ border: 0 }} id="involvedBusAddress2" /></td>
                <td>PHONE NO.</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="involvedBusPhone2" /></td>
              </tr>
              <tr>
                <td colSpan="6">
                  <p>
                    <strong>LOCATION OF INCIDENT: </strong>
                    (BE SPECIFIC) HOW & WHY DID INCIDENT HAPPEN? (DESCRIBE ANY LOSS AND/OR DAMAGE. IF MORE SPACE NEEDED WRITE ON THE BACK OF THE PAGE)
                  </p>
                  <textarea className="w-100" rows="2" style={{ border: 0 }} id="incidentLocationSpecific"></textarea>
                </td>
              </tr>
              <tr>
                <td colSpan="6">
                  <strong>WHAT ACTION WAS TAKEN?</strong><br />
                  <textarea className="w-100" rows="3" style={{ border: 0 }} id="actionTaken"></textarea>
                </td>
              </tr>
              <tr>
                <td>
                  WHO WAS NOTIFIED: <br />
                  {/* <input type="text" style={{ border: 0 }} id="whoWasNotified" /> */}
                </td>
                <td>TIME NOTIFIED</td>
                <td>TIME ARRIVED</td>
                <td colSpan="2">COMMENTS, NAMES, BADGE NO., ETC.</td>
                <td>ROUTED TO:</td>
              </tr>
              <tr>
                <td>SUPERVISOR</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="supervisorNotifiedTime" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="supervisorArrivedTime" /></td>
                <td colSpan="2"><input className="w-100 mb-0" style={{ border: 0 }} id="supervisorComments" /></td>
                <td>
                  <input className="w-100 mb-1" style={{ border: 0 }} placeholder="NAME" id="supervisorRoutedName" />
                  <input className="w-100 mb-0" style={{ border: 0 }} placeholder="DATE" id="supervisorRoutedDate" />
                </td>
              </tr>
              <tr>
                <td>POLICE DEPT.</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="policeNotifiedTime" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="policeArrivedTime" /></td>
                <td colSpan="2"><input className="w-100 mb-0" style={{ border: 0 }} id="policeComments" /></td>
                <td>
                  <input className="w-100 mb-1" style={{ border: 0 }} placeholder="NAME" id="policeRoutedName" />
                  <input className="w-100 mb-0" style={{ border: 0 }} placeholder="DATE" id="policeRoutedDate" />
                </td>
              </tr>
              <tr>
                <td>FIRE DEPT.</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="fireNotifiedTime" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="fireArrivedTime" /></td>
                <td colSpan="2"><input className="w-100 mb-0" style={{ border: 0 }} id="fireComments" /></td>
                <td>
                  <input className="w-100 mb-1" style={{ border: 0 }} placeholder="NAME" id="fireRoutedName" />
                  <input className="w-100 mb-0" style={{ border: 0 }} placeholder="DATE" id="fireRoutedDate" />
                </td>
              </tr>
              <tr>
                <td>AMBULANCE</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="ambulanceNotifiedTime" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="ambulanceArrivedTime" /></td>
                <td colSpan="2"><input className="w-100 mb-0" style={{ border: 0 }} id="ambulanceComments" /></td>
                <td>
                  <input className="w-100 mb-1" style={{ border: 0 }} placeholder="NAME" id="ambulanceRoutedName" />
                  <input className="w-100 mb-0" style={{ border: 0 }} placeholder="DATE" id="ambulanceRoutedDate" />
                </td>
              </tr>
              <tr>
                <td>OTHER</td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="otherNotifiedTime" /></td>
                <td><input className="w-100 mb-0" style={{ border: 0 }} id="otherArrivedTime" /></td>
                <td colSpan="2"><input className="w-100 mb-0" style={{ border: 0 }} id="otherComments" /></td>
                <td>
                  <input className="w-100 mb-1" style={{ border: 0 }} placeholder="NAME" id="otherRoutedName" />
                  <input className="w-100 mb-0" style={{ border: 0 }} placeholder="DATE" id="otherRoutedDate" />
                </td>
              </tr>
            </tbody>
          </table>

          <div className="row mt-3">
            <div className="col-sm-6">
              <p className="l_input">NAME & SIGNATURE OF REPORTING OFFICER/BADGE: <input className="b_input mb-0" id="reportingOfficerSignature" /></p>
            </div>
            <div className="col-sm-6">
              <p className="l_input">NAME & SIGNATURE OF SUPERVISOR: <input className="b_input mb-0" id="supervisorSignature" /></p>
            </div>
          </div>

          <p className="pageFoot">36</p>
        </div>

        <div className="col-12 text-center">
          <button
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
          </button>
          <button
            type="button"
            className="btn btn-primary mb-4 no-print"
            onClick={validateAndPrint}
            id="pdfGenerateButton"
          >
            Generate PDF
          </button>
        </div>
      </div >

    </div>
  );
};

export default EmployeeRecord;