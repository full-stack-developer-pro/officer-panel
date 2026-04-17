import React, { useEffect, useState, useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import html2pdf from "html2pdf.js";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import Spinner from "../sections/Spinner";

const WorkOrderSignatureModal = ({ workOrder, onClose }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const sigPad = useRef(null);

  useEffect(() => {
    if (workOrder && (workOrder.htmlContent || workOrder.content)) {
      generatePdfBlob(workOrder.htmlContent || workOrder.content);
    }
  }, [workOrder]);

  const generatePdfBlob = async (htmlContent) => {
    try {
      const element = document.createElement("div");
      element.innerHTML = htmlContent;
      element.style.padding = "20px";
      element.style.fontFamily = "Arial, sans-serif";

      const style = document.createElement("style");
      style.innerHTML = `
        table { border-collapse: collapse; width: 100%; margin-bottom: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        img { max-width: 100%; height: auto; }
        p { margin-bottom: 10px; }
      `;
      element.appendChild(style);

      const opt = {
        margin: 0.5,
        filename: "WorkOrder.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      };

      const blob = await html2pdf().set(opt).from(element).output("blob");
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF preview");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    sigPad.current.clear();
  };

  const handleSubmit = () => {
    if (sigPad.current.isEmpty()) {
      toast.warning("Please provide a signature first");
      return;
    }

    const signBase64 = sigPad.current.getCanvas().toDataURL("image/png");

    setSubmitting(true);
    const payload = {
      workOrderId: workOrder._id,
      sign: signBase64,
    };

    DataService.submitWorkOrderSignature(payload)
      .then((res) => {
        if (res.data.success) {
          toast.success("Work Order signed successfully!");
          onClose(true);
        } else {
          toast.error(res.data.message || "Failed to submit signature");
        }
      })
      .catch((err) => {
        console.error("Error submitting signature:", err);
        const errMsg =
          err.response?.data?.message ||
          err.message ||
          "An error occurred during submission";
        toast.error(errMsg);
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="main-popup-sec">
      <div
        className="inner-main-popup-sec"
        style={{ maxWidth: "800px", width: "95%" }}
      >
        <div className="top-bar-pop-up">
          <h6 className="heading-color">Review & Sign Work Order</h6>
        </div>
        <div className="main-sec-clock-in-pop p-3">
          <p className="mb-3 text-muted">
            A new work order has been assigned. Please review and sign below to
            proceed.
          </p>

          <div
            className="pdf-viewer-container border mb-4 bg-white"
            style={{
              height: "400px",
              overflow: "hidden",
              position: "relative",
              borderRadius: "4px",
            }}
          >
            {loading ? (
              <div className="d-flex flex-column justify-content-center align-items-center h-100">
                <Spinner />
                <p className="mt-2">Generating PDF preview...</p>
              </div>
            ) : pdfUrl ? (
              <iframe
                src={pdfUrl}
                width="100%"
                height="100%"
                title="Work Order PDF"
                style={{ border: "none" }}
              />
            ) : (
              <div className="d-flex justify-content-center align-items-center h-100">
                <p>Failed to load work order content</p>
              </div>
            )}
          </div>

          <div className="signature-section mb-4 d-flex justify-content-between align-items-start mt-3">
            <label className="fw-bold mb-2 pt-2">Signature:</label>
            <div className="d-flex flex-column align-items-end">
              <div
                className="border bg-white rounded shadow-sm"
                style={{
                  cursor: "crosshair",
                  touchAction: "none",
                  width: "400px",
                }}
              >
                <SignatureCanvas
                  ref={sigPad}
                  penColor="black"
                  canvasProps={{
                    width: 400,
                    height: 150,
                    className: "sigCanvas",
                  }}
                />
              </div>
              <div className="text-end mt-2">
                <button
                  className="btn btn-sm btn-link text-danger text-decoration-none p-0"
                  onClick={handleClear}
                >
                  <i className="fas fa-eraser me-1"></i> Clear Signature
                </button>
              </div>
            </div>
          </div>

          <div className="action-buttons d-flex justify-content-end align-items-center gap-3 border-top pt-3">
            <span className="text-muted small">
              By clicking submit, you agree to the terms mentioned above.
            </span>
            <button
              className="btn btn-primary px-5 py-2 fw-bold"
              onClick={handleSubmit}
              disabled={submitting || loading}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2 fs-5"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Submitting...
                </>
              ) : (
                "Agree & Submit Signature"
              )}
            </button>
          </div>
        </div>
      </div>
      <style>{`
        .sigCanvas {
          width: 100%;
          height: 150px;
          display: block;
        }
        .main-popup-sec {
            z-index: 1050;
        }
      `}</style>
    </div>
  );
};

export default WorkOrderSignatureModal;
