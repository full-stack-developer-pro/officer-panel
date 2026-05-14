import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";
import moment from "moment";
import Loader from "../Common/Loader";

const SiteMemo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const sigRef = useRef();

  const [site, setSite] = useState(null);
  const [memoData, setMemoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Site Memo || Officer Panel";
    fetchSiteData();
  }, [id]);

  const fetchSiteData = () => {
    setLoading(true);
    Promise.all([
      DataService.getSitesById(id),
      DataService.getSiteMemoBySiteId(id).catch(() => ({
        data: { data: null },
      })),
    ])
      .then(([siteRes, memoRes]) => {
        const siteData = siteRes.data?.data || siteRes.data;
        const mData = memoRes.data?.data || memoRes.data;
        setSite(siteData);
        setMemoData(mData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching site data", err);
        toast.error("Failed to load site memo");
        setLoading(false);
      });
  };

  const handleSubmit = () => {
    if (sigRef.current.isEmpty()) {
      toast.warning("Please provide your signature");
      return;
    }

    const signature = sigRef.current.getCanvas().toDataURL("image/png");
    const payload = {
      siteId: id,
      isSigned: true,
      signature: signature,
    };

    setIsSubmitting(true);
    DataService.createSiteMemo(payload)
      .then(() => {
        toast.success("Memo signed and submitted successfully!");
        navigate(-1);
      })
      .catch((err) => {
        console.error("Error submitting memo", err);
        toast.error("Failed to submit signed memo");
      })
      .finally(() => setIsSubmitting(false));
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Loader />
      </div>
    );

  if (!site || !site.memoContent) {
    return (
      <div className="text-center mt-5 py-5">
        <div className="card shadow-sm d-inline-block p-5">
          <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
          <h3 className="text-muted">No Memo found for this site.</h3>
          <p className="text-secondary">
            This site doesn't have any memo documentation assigned to it yet.
          </p>
          <button
            className="btn btn-primary mt-3 px-4"
            onClick={() => navigate(-1)}
          >
            <i className="fas fa-arrow-left me-2"></i> Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="officersSec px-3 pb-5">
      <div className="row align-items-center mb-4 pt-4 px-2">
        <div className="col-sm-8">
          <h3 className="colorHeadThree mb-0">
            <i className="fas fa-file-signature me-2"></i> Site Memo
          </h3>
        </div>
        <div className="col-sm-4 text-end">
          <button
            className="btn btn-secondary shadow-sm"
            onClick={() => navigate(-1)}
          >
            <i className="fas fa-times me-2"></i> Close
          </button>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <div
            className="card shadow-sm mb-4 border-0"
            style={{ borderRadius: "15px" }}
          >
            <div
              className="card-body p-4 p-md-5"
              style={{
                minHeight: "600px",
                backgroundColor: "#fff",
                borderRadius: "15px",
              }}
            >
              <div className="d-flex flex-column flex-md-row justify-content-between border-bottom pb-3 mb-4 align-items-md-center">
                <div className="mb-2 mb-md-0">
                  <h2 className="fw-bold text-dark mb-1">{site.siteName}</h2>
                  <span className="badge bg-light text-dark border">
                    <i className="far fa-building me-1"></i> Site Documentation
                  </span>
                </div>
              </div>

              <div
                className="memo-content-container"
                dangerouslySetInnerHTML={{ __html: site.memoContent }}
                style={{
                  fontSize: "1.1rem",
                  lineHeight: "1.7",
                  color: "#333",
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div
            className="card shadow-sm p-4 sticky-top border-0"
            style={{
              top: "20px",
              borderRadius: "15px",
              backgroundColor: "#f8f9fa",
            }}
          >
            <h5 className="fw-bold mb-3 text-dark">Acknowledgment Status</h5>
            {memoData && memoData.isSigned ? (
              <div className="text-center p-3 border rounded bg-white shadow-sm">
                <div className="mb-3">
                  <span className="badge bg-success mb-2 px-3 py-2">
                    <i className="fas fa-check-circle me-1"></i> Acknowledged
                  </span>
                  <div className="text-muted small">
                    Signed on:{" "}
                    {moment(memoData.updatedAt || memoData.createdAt).format(
                      "MMMM Do YYYY, h:mm a",
                    )}
                  </div>
                </div>
                <div className="border-top pt-3">
                  <div className="text-muted small mb-2 text-start px-2">
                    Recorded Signature:
                  </div>
                  <div className="p-2 border rounded bg-light">
                    <img
                      src={memoData.signature}
                      alt="Stored Signature"
                      style={{
                        maxWidth: "100%",
                        height: "100px",
                        objectFit: "contain",
                      }}
                    />
                  </div>
                </div>
                <button
                  className="btn btn-outline-primary btn-sm mt-4 w-100"
                  onClick={() => navigate(-1)}
                >
                  <i className="fas fa-arrow-left me-2"></i> Return to Site
                </button>
              </div>
            ) : (
              <>
                <p className="text-muted small mb-4">
                  By signing below, you confirm that you have read the above
                  memo and understand its contents.
                </p>

                <div className="signature-wrapper mb-3">
                  <div
                    style={{
                      border: "2px dashed #adb5bd",
                      borderRadius: "10px",
                      backgroundColor: "#fff",
                      overflow: "hidden",
                    }}
                  >
                    <SignatureCanvas
                      ref={sigRef}
                      canvasProps={{
                        width: 500,
                        height: 200,
                        className: "sigCanvas",
                      }}
                    />
                  </div>
                  <div className="text-center mt-2">
                    <button
                      className="btn btn-sm btn-link text-danger text-decoration-none"
                      onClick={() => sigRef.current.clear()}
                      disabled={isSubmitting}
                    >
                      <i className="fas fa-eraser me-1"></i> Clear Signature
                    </button>
                  </div>
                </div>

                <div className="d-grid gap-2">
                  <button
                    className="btn btn-primary btn-lg shadow"
                    style={{ backgroundColor: "#084e8a", border: "none" }}
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check-circle me-2"></i> Submit
                        Acknowledgment
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .sigCanvas {
          width: 100%;
          height: 200px;
        }
        .memo-content-container table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 1.5rem;
        }
        .memo-content-container th,
        .memo-content-container td {
          border: 1px solid #dee2e6;
          padding: 12px;
        }
        .memo-content-container th {
          background-color: #f8f9fa;
        }
        .memo-content-container ul,
        .memo-content-container ol {
          padding-left: 25px;
          margin-bottom: 1.5rem;
        }
        .memo-content-container p {
          margin-bottom: 1rem;
        }
        .memo-content-container h1,
        .memo-content-container h2,
        .memo-content-container h3 {
          margin-top: 1.5rem;
          margin-bottom: 1rem;
          font-weight: 700;
        }
        @media (max-width: 991px) {
          .sticky-top {
            position: static !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SiteMemo;
