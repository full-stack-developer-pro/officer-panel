import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";
import moment from "moment";
import Loader from "../Common/Loader";

const SiteMemosOfficer = () => {
  const { id } = useParams(); // siteId
  const navigate = useNavigate();

  const [site, setSite] = useState(null);
  const [memos, setMemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);

  // References to canvas components keyed by memo._id
  const sigRefs = useRef({});

  // Get current officer's user ID from localStorage
  const currentOfficerId = (() => {
    try {
      const raw = localStorage.getItem("userId");
      return raw ? String(JSON.parse(raw)) : "";
    } catch {
      return localStorage.getItem("userId") || "";
    }
  })();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch site details
      const siteRes = await DataService.getSitesById(id).catch(() => null);
      const siteData = siteRes?.data?.data || siteRes?.data;
      if (siteData) {
        setSite(siteData);
      }

      // 2. Fetch memos with signatures
      try {
        const memosRes = await DataService.getSiteMemoContentBySite(id);
        const list = memosRes?.data?.data || [];
        setMemos(Array.isArray(list) ? list : []);
      } catch (memoErr) {
        if (memoErr.response?.status === 404) {
          setMemos([]);
        } else {
          console.error("Error fetching memos:", memoErr);
          toast.error("Failed to load site memos");
        }
      }
    } catch (err) {
      console.error("Error loading site memo data:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    document.title = "Site Memos || Officer Panel";
    if (id) {
      loadData();
    }
  }, [id, loadData]);

  const handleSignMemo = async (memoId) => {
    const canvas = sigRefs.current[memoId];
    if (!canvas || canvas.isEmpty()) {
      toast.warning("Please provide your signature before submitting.");
      return;
    }

    const signatureData = canvas.getCanvas().toDataURL("image/png");

    setSubmittingId(memoId);
    try {
      await DataService.signSiteMemoContent(memoId, {
        signature: signatureData,
      });

      toast.success("Memo acknowledged and signed successfully!");
      // Reload memos to reflect updated signatures
      await loadData();
    } catch (err) {
      console.error("Error signing memo:", err);
      toast.error(err.response?.data?.message || "Failed to submit signature");
    } finally {
      setSubmittingId(null);
    }
  };

  const handleClearSignature = (memoId) => {
    const canvas = sigRefs.current[memoId];
    if (canvas) {
      canvas.clear();
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5 py-5">
        <Loader />
      </div>
    );
  }

  // Count signed vs total
  const signedCount = memos.filter((m) =>
    m.signatures?.some(
      (sig) =>
        String(sig.officerId?._id || sig.officerId) === String(currentOfficerId) &&
        sig.isSigned
    )
  ).length;
  const totalCount = memos.length;
  const allSigned = totalCount > 0 && signedCount === totalCount;
  const unsignedCount = totalCount - signedCount;

  return (
    <div className="officersSec px-2 px-md-3 pb-5">
      {/* ── Top Header ── */}
      <div className="mb-3 pt-3 pt-md-4 px-1 px-md-2">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h3
              className="colorHeadThree mb-0 d-flex align-items-center"
              style={{ fontSize: "1.35rem", fontWeight: "700", lineHeight: 1.2 }}
            >
              <i className="fas fa-sticky-note text-warning me-2" /> Site Memos
            </h3>
            {site?.siteName && (
              <span
                className="badge bg-light text-dark border px-2.5 py-1"
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  borderRadius: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  height: "26px",
                }}
              >
                <i className="far fa-building me-1 text-primary" /> {site.siteName}
              </span>
            )}
          </div>
          <button
            type="button"
            className="site-memo-btn-back"
            onClick={() => navigate(-1)}
          >
            <i className="fas fa-arrow-left" /> <span>Back</span>
          </button>
        </div>

        {totalCount > 0 && (
          <div className="mt-2">
            {allSigned ? (
              <span
                className="badge bg-success px-3 py-1.5"
                style={{
                  fontSize: "12.5px",
                  fontWeight: "600",
                  borderRadius: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  height: "28px",
                  lineHeight: 1,
                }}
              >
                <i className="fas fa-check-circle me-1" /> All Memos Signed ({signedCount}/{totalCount})
              </span>
            ) : (
              <span
                className="badge bg-warning text-dark px-3 py-1.5"
                style={{
                  fontSize: "12.5px",
                  fontWeight: "600",
                  borderRadius: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                  height: "28px",
                  lineHeight: 1,
                }}
              >
                <i className="fas fa-exclamation-triangle me-1" /> {unsignedCount} Unsigned {unsignedCount === 1 ? "Memo" : "Memos"}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Clock-in Ready Notification ── */}
      {allSigned && totalCount > 0 && (
        <div className="alert alert-success d-flex align-items-center shadow-sm mb-4" role="alert" style={{ borderRadius: "12px" }}>
          <i className="fas fa-check-circle fa-2x me-3 text-success" />
          <div>
            <strong>All site memos are acknowledged!</strong> You have signed all active memos for this site and are cleared to clock in.
          </div>
        </div>
      )}

      {/* ── Unsigned Warning Notification ── */}
      {!allSigned && totalCount > 0 && (
        <div className="alert alert-warning d-flex align-items-center shadow-sm mb-4" role="alert" style={{ borderRadius: "12px" }}>
          <i className="fas fa-exclamation-circle fa-2x me-3 text-warning" />
          <div>
            <strong>Action Required:</strong> You have {unsignedCount} unsigned {unsignedCount === 1 ? "memo" : "memos"} for this site. You must sign each one below before starting your shift.
          </div>
        </div>
      )}

      {/* ── Empty State ── */}
      {totalCount === 0 && (
        <div className="text-center mt-4 py-5">
          <div className="card shadow-sm d-inline-block p-5 border-0" style={{ borderRadius: "15px" }}>
            <i className="fas fa-file-alt fa-3x text-muted mb-3" />
            <h4 className="text-muted">No Memos Found</h4>
            <p className="text-secondary mb-3">
              This site currently does not have any active memos assigned to it.
            </p>
            <button
              className="btn btn-primary px-4"
              style={{ backgroundColor: "#084e8a", border: "none" }}
              onClick={() => navigate(-1)}
            >
              <i className="fas fa-arrow-left me-2" /> Return to Site
            </button>
          </div>
        </div>
      )}

      {/* ── Memos List ── */}
      {memos.map((memo, idx) => {
        const mySignature = memo.signatures?.find(
          (sig) =>
            String(sig.officerId?._id || sig.officerId) === String(currentOfficerId) &&
            sig.isSigned
        );
        const isSignedByMe = Boolean(mySignature);

        return (
          <div
            key={memo._id}
            className="card shadow-sm mb-4 border-0"
            style={{ borderRadius: "15px", overflow: "hidden" }}
          >
            {/* Memo Card Header */}
            <div
              className="card-header bg-white border-bottom py-2.5 px-3 px-md-4"
              style={{ borderTop: isSignedByMe ? "4px solid #198754" : "4px solid #ef671a" }}
            >
              <div className="d-flex justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-secondary px-2.5 py-1" style={{ fontSize: "12px", borderRadius: "6px" }}>
                    Memo #{idx + 1}
                  </span>
                  <span className="text-muted small d-none d-sm-inline">
                    Created: {moment(memo.createdAt).format("MMM D, YYYY")}
                  </span>
                </div>

                <div>
                  {isSignedByMe ? (
                    <span
                      className="badge bg-success px-2.5 py-1.5"
                      style={{ fontSize: "12px", borderRadius: "6px", display: "inline-flex", alignItems: "center" }}
                    >
                      <i className="fas fa-check-circle me-1" /> Acknowledged by You
                    </span>
                  ) : (
                    <span
                      className="badge bg-danger px-2.5 py-1.5"
                      style={{ fontSize: "12px", borderRadius: "6px", display: "inline-flex", alignItems: "center" }}
                    >
                      <i className="fas fa-pen-nib me-1" /> Signature Required
                    </span>
                  )}
                </div>
              </div>
              <div className="d-sm-none text-muted small mt-1">
                Created: {moment(memo.createdAt).format("MMM D, YYYY")}
              </div>
            </div>

            {/* Memo Card Body */}
            <div className="card-body p-4 p-md-5">
              <div className="row">
                {/* Content Left Column */}
                <div className="col-lg-8 col-12 border-end-lg pe-lg-4 mb-4 mb-lg-0">
                  <div
                    className="memo-content-container"
                    dangerouslySetInnerHTML={{ __html: memo.memoContent }}
                    style={{
                      fontSize: "1.05rem",
                      lineHeight: "1.7",
                      color: "#333",
                      minHeight: "220px",
                    }}
                  />
                </div>

                {/* Signature Right Column */}
                <div className="col-lg-4 col-12 ps-lg-4">
                  <div
                    className="p-3 p-md-4 rounded shadow-sm border"
                    style={{ backgroundColor: isSignedByMe ? "#f8fff9" : "#fffbf7" }}
                  >
                    <h6 className="fw-bold text-dark mb-3">
                      <i className="fas fa-signature me-2 text-primary" />
                      Acknowledgment
                    </h6>

                    {isSignedByMe ? (
                      <div className="text-center">
                        <div className="mb-2">
                          <span className="badge bg-success px-3 py-2 mb-2">
                            <i className="fas fa-check-circle me-1" /> Signed
                          </span>
                          <div className="text-muted small">
                            Signed on:{" "}
                            <strong>
                              {moment(mySignature.signedAt || mySignature.createdAt).format(
                                "MMMM Do YYYY, h:mm a"
                              )}
                            </strong>
                          </div>
                        </div>

                        {mySignature.signature && (
                          <div className="mt-3 p-2 bg-white border rounded">
                            <div className="text-muted small text-start px-1 mb-1">
                              Recorded Signature:
                            </div>
                            <img
                              src={mySignature.signature}
                              alt="Officer Signature"
                              style={{
                                maxWidth: "100%",
                                maxHeight: "90px",
                                objectFit: "contain",
                              }}
                            />
                          </div>
                        )}
                        <p className="text-success small mt-3 mb-0">
                          <i className="fas fa-shield-alt me-1" />
                          Your sign-off is on file.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-muted small mb-3">
                          By signing below, you confirm that you have read this memo and understand its contents.
                        </p>

                        <div
                          style={{
                            border: "2px dashed #adb5bd",
                            borderRadius: "10px",
                            backgroundColor: "#fff",
                            overflow: "hidden",
                          }}
                        >
                          <SignatureCanvas
                            ref={(ref) => {
                              if (ref) sigRefs.current[memo._id] = ref;
                            }}
                            canvasProps={{
                              width: 450,
                              height: 180,
                              className: "sigCanvas",
                            }}
                          />
                        </div>

                        <div className="d-flex justify-content-center mt-2 mb-3">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger px-3 py-1"
                            style={{
                              borderRadius: "6px",
                              fontSize: "13px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                            onClick={() => handleClearSignature(memo._id)}
                            disabled={submittingId === memo._id}
                          >
                            <i className="fas fa-eraser" /> Clear Signature
                          </button>
                        </div>

                        <div className="d-grid">
                          <button
                            type="button"
                            className="btn btn-primary shadow-sm"
                            style={{
                              backgroundColor: "#ef671a",
                              borderColor: "#ef671a",
                              borderRadius: "8px",
                              height: "42px",
                              fontSize: "14px",
                              fontWeight: "600",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px",
                            }}
                            onClick={() => handleSignMemo(memo._id)}
                            disabled={submittingId === memo._id}
                          >
                            {submittingId === memo._id ? (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-2"
                                  role="status"
                                  aria-hidden="true"
                                />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-check-circle" /> Sign & Acknowledge
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <style jsx>{`
        .sigCanvas {
          width: 100%;
          height: 180px;
          touch-action: none;
        }
        .memo-content-container table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 1.5rem;
        }
        .memo-content-container th,
        .memo-content-container td {
          border: 1px solid #dee2e6;
          padding: 10px;
          word-break: break-word;
        }
        .memo-content-container th {
          background-color: #f8f9fa;
        }
        .memo-content-container ul,
        .memo-content-container ol {
          padding-left: 24px;
          margin-bottom: 1.2rem;
        }
        .memo-content-container p {
          margin-bottom: 0.8rem;
        }
        .memo-content-container h1,
        .memo-content-container h2,
        .memo-content-container h3,
        .memo-content-container h4 {
          margin-top: 1.2rem;
          margin-bottom: 0.8rem;
          font-weight: 700;
        }
        @media (min-width: 992px) {
          .border-end-lg {
            border-right: 1px solid #e9ecef !important;
          }
        }
        .site-memo-btn-back {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 6px !important;
          height: 34px !important;
          padding: 0 14px !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          border-radius: 6px !important;
          border: none !important;
          cursor: pointer !important;
          background-color: #64748b !important;
          color: #ffffff !important;
          white-space: nowrap !important;
          line-height: 1 !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
          text-decoration: none !important;
        }
        .site-memo-btn-back *,
        .site-memo-btn-back i,
        .site-memo-btn-back span {
          color: #ffffff !important;
          line-height: 1 !important;
        }
        .site-memo-btn-back:hover,
        .site-memo-btn-back:focus,
        .site-memo-btn-back:active {
          background-color: #475569 !important;
          color: #ffffff !important;
        }
        .site-memo-btn-back:hover *,
        .site-memo-btn-back:focus *,
        .site-memo-btn-back:active * {
          color: #ffffff !important;
        }
        @media (max-width: 576px) {
          .officersSec {
            padding-left: 8px !important;
            padding-right: 8px !important;
          }
          .card-body {
            padding: 1.25rem 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default SiteMemosOfficer;
