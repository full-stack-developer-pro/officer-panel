import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import moment from "moment";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import { DISCIPLINARY_PDF_COORDS as COORDS } from "../constants/pdfCoordinates";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const DisciplinaryActionSign = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ref = useRef();
  const sigRef = useRef();
  const containerRef = useRef(null);
  const [action, setAction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfPageImages, setPdfPageImages] = useState([]);
  const [canvasWidth, setCanvasWidth] = useState(400);

  useEffect(() => {
    document.title = "Sign Disciplinary Report || Officer Panel";
    window.scrollTo(0, 0);
    fetchAction();
  }, [id]);

  useEffect(() => {
    if (!loading && containerRef.current) {
      const handleResize = () => {
        const width = containerRef.current.getBoundingClientRect().width;
        setCanvasWidth(width || 400);
      };
      
      handleResize();
      const timer = setTimeout(handleResize, 100);

      window.addEventListener("resize", handleResize);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [loading]);


  const fetchAction = () => {
    if (ref.current) ref.current.continuousStart();
    DataService.getDisciplinaryActionById(id)
      .then((res) => {
        const data = res.data.data;
        setAction(data);
        generatePdfPreview(data);
        setLoading(false);
        if (ref.current) ref.current.complete();
      })
      .catch((err) => {
        console.error("Error fetching report", err);
        toast.error("Error fetching report");
        setLoading(false);
        if (ref.current) ref.current.complete();
      });
  };

  const generatePdfPreview = async (actionData) => {
    try {
      const existingPdfBytes = await fetch(
        "/Disciplinary-action-report.pdf",
      ).then((res) => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const { height } = firstPage.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const zapfFont = await pdfDoc.embedFont(StandardFonts.ZapfDingbats);

      const drawText = (text, x, y, size = 10) => {
        if (!text) return;
        firstPage.drawText(String(text), {
          x,
          y: height - y,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      };

      const drawCheck = (condition, x, y) => {
        if (condition) {
          const startX = x - 2;
          const startY = height - y + 2;
          firstPage.drawLine({
            start: { x: startX, y: startY + 4 },
            end: { x: startX + 4, y: startY },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
          firstPage.drawLine({
            start: { x: startX + 4, y: startY },
            end: { x: startX + 10, y: startY + 10 },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
        }
      };

      drawText(
        actionData.employeeName,
        COORDS.employeeName.x,
        COORDS.employeeName.y,
      );
      drawText(
        actionData.position,
        COORDS.positionPost.x,
        COORDS.positionPost.y,
      );
      drawText(
        actionData.hireDate
          ? moment.utc(actionData.hireDate).format("MM-DD-YYYY")
          : "",
        COORDS.hireDate.x,
        COORDS.hireDate.y,
      );
      drawText(
        actionData.incidentDate
          ? moment.utc(actionData.incidentDate).format("MM-DD-YYYY")
          : "",
        COORDS.dateOfIncident.x,
        COORDS.dateOfIncident.y,
      );
      drawText(
        actionData.reportDate
          ? moment.utc(actionData.reportDate).format("MM-DD-YYYY")
          : "",
        COORDS.dateOfReport.x,
        COORDS.dateOfReport.y,
      );
      drawText(
        actionData.supervisorName,
        COORDS.supervisorName.x,
        COORDS.supervisorName.y,
      );

      actionData.violations?.forEach((v) => {
        const coord = COORDS.violations[v];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      if (actionData.otherViolation) {
        drawCheck(true, COORDS.violations.Other.x, COORDS.violations.Other.y);
        drawText(
          actionData.otherViolation,
          COORDS.violations.Other.textX,
          COORDS.violations.Other.textY,
        );
      }

      const offenseLevels = Array.isArray(actionData.offenseLevel)
        ? actionData.offenseLevel
        : [actionData.offenseLevel];
      offenseLevels.forEach((level) => {
        const coord = COORDS.offenseLevels[level];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      actionData.disciplinaryAction?.actions?.forEach((a) => {
        const coord = COORDS.actions[a];
        if (coord) {
          drawCheck(true, coord.x, coord.y);
          if (
            a === "Suspension" &&
            actionData.disciplinaryAction?.suspensionDays
          ) {
            drawText(
              actionData.disciplinaryAction.suspensionDays,
              coord.daysX,
              coord.daysY,
            );
          }
        }
      });

      if (actionData.description) {
        const wrapText = (text, maxWidth, font, fontSize) => {
          const sanitizedText = text.replace(/\r?\n|\r/g, " ");
          const words = sanitizedText.split(" ");
          let line = "";
          const result = [];
          for (let n = 0; n < words.length; n++) {
            let testLine = line + words[n] + " ";
            let testWidth = font.widthOfTextAtSize(testLine, fontSize);
            if (testWidth > maxWidth && n > 0) {
              if (font.widthOfTextAtSize(words[n], fontSize) > maxWidth) {
                let currentWord = words[n];
                while (currentWord.length > 0) {
                  let i = 0;
                  while (
                    i < currentWord.length &&
                    font.widthOfTextAtSize(
                      line + currentWord.substring(0, i + 1),
                      fontSize,
                    ) <= maxWidth
                  ) {
                    i++;
                  }
                  if (i === 0 && line === "") {
                    result.push(currentWord.substring(0, 1));
                    currentWord = currentWord.substring(1);
                  } else if (i === 0) {
                    result.push(line.trim());
                    line = "";
                  } else {
                    result.push((line + currentWord.substring(0, i)).trim());
                    currentWord = currentWord.substring(i);
                    line = "";
                  }
                }
              } else {
                result.push(line.trim());
                line = words[n] + " ";
              }
            } else {
              line = testLine;
            }
          }
          if (line.trim()) result.push(line.trim());
          return result;
        };

        const wrappedLines = wrapText(
          actionData.description,
          COORDS.description.maxWidth || 450,
          font,
          10,
        );
        wrappedLines.forEach((line, i) => {
          if (i < 5) {
            drawText(
              line,
              COORDS.description.x,
              COORDS.description.y + i * COORDS.description.lineHeight,
            );
          }
        });
      }

      if (actionData.supervisorSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(
            actionData.supervisorSignature.name,
          );
          firstPage.drawImage(sigImg, {
            x: COORDS.supervisorSignature.x,
            y: height - COORDS.supervisorSignature.y,
            width: COORDS.supervisorSignature.width,
            height: COORDS.supervisorSignature.height,
          });
          drawText(
            actionData.supervisorSignature.date
              ? moment.utc(actionData.supervisorSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.supervisorSignDate.x,
            COORDS.supervisorSignDate.y,
          );
        } catch (e) {
          console.error("Error embedding supervisor signature", e);
        }
      }

      if (actionData.employeeSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(
            actionData.employeeSignature.name,
          );
          firstPage.drawImage(sigImg, {
            x: COORDS.employeeSignature.x,
            y: height - COORDS.employeeSignature.y,
            width: COORDS.employeeSignature.width,
            height: COORDS.employeeSignature.height,
          });
          drawText(
            actionData.employeeSignature.date
              ? moment.utc(actionData.employeeSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.employeeSignDate.x,
            COORDS.employeeSignDate.y,
          );
        } catch (e) {
          console.error("Error embedding employee signature", e);
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      setPdfUrl(URL.createObjectURL(blob));

      // Render PDF pages to images for mobile compatibility
      const uint8 = new Uint8Array(pdfBytes);
      const loadingTask = pdfjsLib.getDocument({ data: uint8 });
      const pdf = await loadingTask.promise;
      const pageImages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const scale = 1.5;
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport }).promise;
        pageImages.push(canvas.toDataURL("image/jpeg", 0.85));
      }
      setPdfPageImages(pageImages);
    } catch (err) {
      console.error("Error generating PDF preview", err);
    }
  };

  const handleSign = () => {
    if (sigRef.current.isEmpty()) {
      toast.warning("Please provide a signature");
      return;
    }

    const signature = sigRef.current.getCanvas().toDataURL("image/png");
    const signDate = new Date().toISOString();

    const updateData = {
      employeeSignature: {
        name: signature,
        signature: signature,
        date: signDate,
      },
    };

    DataService.updateDisciplinaryAction(id, updateData)
      .then(() => {
        toast.success("Signed successfully");
        navigate("/dashboard/disciplinary-actions");
      })
      .catch((err) => toast.error("Error signing report"));
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div className="officersSec px-3">
        <div className="row align-items-center mb-3 pt-4 px-2">
          <div className="col-sm-8">
            <h3 className="colorHeadThree mb-0">
              Acknowledge Disciplinary Action Report
            </h3>
          </div>
          <div className="col-sm-4 text-end">
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              Back to List
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center mt-5">
            <Loader />
          </div>
        ) : (
          <div className="row">
            {/* Employee Signature Card: 1st on mobile, 2nd on desktop */}
            <div className="col-lg-4 order-1 order-lg-2 mb-4 mb-lg-0">
              <div
                className="card shadow-sm p-4"
                style={{ borderRadius: "15px" }}
              >
                <h5 className="fw-bold mb-3">Employee Signature</h5>
                <p className="text-muted small mb-4">
                  By signing below, you acknowledge that this disciplinary
                  action was discussed with you. Your signature does not
                  necessarily mean you agree with the action.
                </p>

                <div
                  ref={containerRef}
                  style={{
                    border: "2px dashed #ccc",
                    borderRadius: "10px",
                    backgroundColor: "#fff",
                    marginBottom: "20px",
                  }}
                >
                  <SignatureCanvas
                    ref={sigRef}
                    canvasProps={{
                      width: canvasWidth,
                      height: 200,
                      className: "sigCanvas",
                    }}
                  />
                </div>

                <div className="d-flex flex-column gap-2">
                  {!action.employeeSignature?.name ? (
                    <>
                      <button
                        className="btn btn-outline-danger flex-grow-1"
                        onClick={() => sigRef.current.clear()}
                      >
                        Clear
                      </button>
                      <button
                        className="btn btn-primary flex-grow-1"
                        style={{ backgroundColor: "#084e8a" }}
                        onClick={handleSign}
                      >
                        Sign & Submit
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn btn-success flex-grow-1"
                      onClick={() => {
                        const link = document.createElement("a");
                        link.href = pdfUrl;
                        link.download = `Disciplinary_Report_${action.employeeName}.pdf`;
                        link.click();
                      }}
                    >
                      <i className="fas fa-download me-2"></i> Download PDF
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* PDF Preview Card: 2nd on mobile, 1st on desktop */}
            <div className="col-lg-8 order-2 order-lg-1">
              <div className="card shadow-sm mb-4">
                <div className="card-body p-0">
                  <div style={{ maxHeight: "700px", backgroundColor: "#eee", overflowY: "auto", borderRadius: "0.375rem" }}>
                    {pdfPageImages.length > 0 ? (
                      pdfPageImages.map((imgSrc, index) => (
                        <img
                          key={index}
                          src={imgSrc}
                          alt={`Page ${index + 1}`}
                          style={{
                            width: "100%",
                            display: "block",
                            borderBottom: index < pdfPageImages.length - 1 ? "2px solid #ccc" : "none",
                          }}
                        />
                      ))
                    ) : (
                      <div className="d-flex flex-column justify-content-center align-items-center h-100">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-2 text-muted">Rendering document preview...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style jsx>{`
        .sigCanvas {
          width: 100%;
          height: 200px;
          touch-action: none;
        }
      `}</style>
    </>
  );
};

export default DisciplinaryActionSign;
