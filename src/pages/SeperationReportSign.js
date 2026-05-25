import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import moment from "moment";
import Loader from "../Common/Loader";
import LoadingBar from "react-top-loading-bar";
import { SEPERATION_PDF_COORDS as COORDS } from "../constants/pdfCoordinates";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const SeperationReportSign = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ref = useRef();
  const sigRef = useRef();
  const containerRef = useRef(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfPageImages, setPdfPageImages] = useState([]);
  const [canvasWidth, setCanvasWidth] = useState(400);

  useEffect(() => {
    document.title = "Sign Seperation Report || Officer Panel";
    window.scrollTo(0, 0);
    fetchReport();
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


  const fetchReport = () => {
    if (ref.current) ref.current.continuousStart();
    DataService.getSeparationReportById(id)
      .then((res) => {
        const data = res.data.data;
        setReport(data);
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

  const generatePdfPreview = async (data) => {
    try {
      const existingPdfBytes = await fetch("/seperation report.pdf").then(
        (res) => res.arrayBuffer(),
      );
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const { height } = firstPage.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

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

      drawText(data.employeeName, COORDS.employeeName.x, COORDS.employeeName.y);
      drawText(
        data.hireDate ? moment.utc(data.hireDate).format("MM-DD-YYYY") : "",
        COORDS.hireDate.x,
        COORDS.hireDate.y,
      );
      drawText(
        data.lastDayWorked
          ? moment.utc(data.lastDayWorked).format("MM-DD-YYYY")
          : "",
        COORDS.lastDayWorked.x,
        COORDS.lastDayWorked.y,
      );

      const types = Array.isArray(data.typeOfSeparation)
        ? data.typeOfSeparation
        : data.typeOfSeparation
          ? [data.typeOfSeparation]
          : [];
      types.forEach((t) => {
        const typeCoord = COORDS.typeOfSeparation[t];
        if (typeCoord) {
          drawCheck(true, typeCoord.x, typeCoord.y);
          if (t === "Other" && data.otherReason) {
            drawText(data.otherReason, typeCoord.textX, typeCoord.textY);
          }
        }
      });

      if (data.detailsComments) {
        const words = data.detailsComments.split(" ");
        let currentLine = "";
        let lineCount = 0;
        words.forEach((word) => {
          const testLine = currentLine + word + " ";
          if (testLine.length > 80) {
            drawText(
              currentLine,
              COORDS.detailsComments.x,
              COORDS.detailsComments.y +
                lineCount * COORDS.detailsComments.lineHeight,
            );
            currentLine = word + " ";
            lineCount++;
          } else {
            currentLine = testLine;
          }
        });
        drawText(
          currentLine,
          COORDS.detailsComments.x,
          COORDS.detailsComments.y +
            lineCount * COORDS.detailsComments.lineHeight,
        );
      }

      const property = data.companyPropertyReturned || {};
      if (property.uniform)
        drawCheck(
          true,
          COORDS.propertyReturned.uniform.x,
          COORDS.propertyReturned.uniform.y,
        );
      if (property.badgeId)
        drawCheck(
          true,
          COORDS.propertyReturned.badgeId.x,
          COORDS.propertyReturned.badgeId.y,
        );
      if (property.radioEquipment)
        drawCheck(
          true,
          COORDS.propertyReturned.radioEquipment.x,
          COORDS.propertyReturned.radioEquipment.y,
        );
      if (property.keysAccessCards)
        drawCheck(
          true,
          COORDS.propertyReturned.keysAccessCards.x,
          COORDS.propertyReturned.keysAccessCards.y,
        );
      if (property.other) {
        drawCheck(
          true,
          COORDS.propertyReturned.other.x,
          COORDS.propertyReturned.other.y,
        );
        drawText(
          property.other,
          COORDS.propertyReturned.other.textX,
          COORDS.propertyReturned.other.textY,
        );
      }

      if (data.supervisorHrSignature) {
        try {
          const sigImg = await pdfDoc.embedPng(data.supervisorHrSignature);
          firstPage.drawImage(sigImg, {
            x: COORDS.supervisorSignature.x,
            y: height - COORDS.supervisorSignature.y,
            width: COORDS.supervisorSignature.width,
            height: COORDS.supervisorSignature.height,
          });
          drawText(
            data.supervisorHrSignatureDate
              ? moment.utc(data.supervisorHrSignatureDate).format("MM-DD-YYYY")
              : "",
            COORDS.supervisorSignatureDate.x,
            COORDS.supervisorSignatureDate.y,
          );
        } catch (e) {
          console.error("Error drawing supervisor signature", e);
        }
      }

      if (data.employeeSignature) {
        try {
          const sigImg = await pdfDoc.embedPng(data.employeeSignature);
          firstPage.drawImage(sigImg, {
            x: COORDS.employeeSignature.x,
            y: height - COORDS.employeeSignature.y,
            width: COORDS.employeeSignature.width,
            height: COORDS.employeeSignature.height,
          });
          drawText(
            data.employeeSignatureDate
              ? moment.utc(data.employeeSignatureDate).format("MM-DD-YYYY")
              : "",
            COORDS.employeeSignatureDate.x,
            COORDS.employeeSignatureDate.y,
          );
        } catch (e) {
          console.error("Error drawing employee signature", e);
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      setPdfUrl(URL.createObjectURL(blob));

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
    DataService.updateSeparationReport(id, {
      employeeSignature: signature,
      employeeSignatureDate: signDate,
    })
      .then(() => {
        toast.success("Signed successfully");
        navigate("/dashboard/seperation-reports");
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
              Acknowledge Seperation Report
            </h3>
          </div>
          <div className="col-sm-4 text-end">
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              Back
            </button>
          </div>
        </div>
        {loading ? (
          <div className="text-center mt-5">
            <Loader />
          </div>
        ) : (
          <div className="row">
            {/* Signature Panel: 1st on mobile, 2nd on desktop */}
            <div className="col-lg-4 order-1 order-lg-2 mb-4 mb-lg-0">
              <div
                className="card shadow-sm p-4"
                style={{ borderRadius: "15px" }}
              >
                <h5 className="fw-bold mb-3">Employee Signature</h5>
                <p className="text-muted small mb-4">
                  By signing below, you acknowledge the seperation terms and
                  return of company property.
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
                  {!report.employeeSignature ? (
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
                        const l = document.createElement("a");
                        l.href = pdfUrl;
                        l.download = `Seperation_Report_${report.employeeName}.pdf`;
                        l.click();
                      }}
                    >
                      <i className="fas fa-download me-2"></i> Download PDF
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* PDF Panel: 2nd on mobile, 1st on desktop */}
            <div className="col-lg-8 order-2 order-lg-1">
              <div className="card shadow-sm mb-4">
                <div className="card-body p-0">
                  <div
                    style={{
                      maxHeight: "700px",
                      backgroundColor: "#eee",
                      overflowY: "auto",
                      borderRadius: "10px",
                    }}
                  >
                    {pdfPageImages.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`Page ${i + 1}`}
                        style={{
                          width: "100%",
                          display: "block",
                          borderBottom:
                            i < pdfPageImages.length - 1
                              ? "2px solid #ccc"
                              : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`.sigCanvas { width: 100%; height: 200px; touch-action: none; }`}</style>
    </>
  );
};

export default SeperationReportSign;
