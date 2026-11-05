import React, { useEffect, useState } from "react";
import socketService from "../services/socket.service";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const ShiftHandoverModal = () => {
  const [handoverRequest, setHandoverRequest] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const rawUserId = localStorage.getItem("userId");
    if (!rawUserId) return;

    let currentUserId = rawUserId;
    try {
      currentUserId = JSON.parse(rawUserId);
    } catch (e) {
      currentUserId = rawUserId;
    }

    // Connect socket for current officer
    socketService.connect(currentUserId);

    const handleIncomingRequest = (data) => {
      // console.log("⚡ ShiftHandoverModal received request:", data);
      if (!data) return;

      const rawId = localStorage.getItem("userId");
      if (!rawId) return;

      let cUserId = rawId;
      try {
        cUserId = JSON.parse(rawId);
      } catch (e) {
        cUserId = rawId;
      }

      const currentIdStr = String(cUserId || "").trim();

      // Check incoming (Nov) officer ID
      const incomingId = data.incomingOfficerId;
      const incomingIdStr = (
        incomingId && typeof incomingId === "object"
          ? incomingId._id || incomingId.id
          : String(incomingId || "")
      ).trim();

      // Ignore if this client is the Nov officer who sent the request
      if (incomingIdStr && incomingIdStr === currentIdStr) {
        // console.log("ℹ️ Ignoring handover request because this client is the requester.");
        return;
      }

      // Check target outgoing (Dec) officer ID
      const targetOfficerId = data.outgoingOfficerId;
      const targetIdStr = (
        targetOfficerId && typeof targetOfficerId === "object"
          ? targetOfficerId._id || targetOfficerId.id
          : String(targetOfficerId || "")
      ).trim();

      // Verify request is meant for this Dec officer
      if (!targetOfficerId || targetIdStr === currentIdStr) {
        // console.log("✅ Match found! Showing handover request modal for Dec officer.");
        setHandoverRequest(data);
      } else {
        // console.log(`ℹ️ Request skipped. Target ID (${targetIdStr}) does not match current user ID (${currentIdStr})`);
      }
    };

    socketService.onShiftHandoverRequest(handleIncomingRequest);

    return () => {
      socketService.offShiftHandoverRequest(handleIncomingRequest);
    };
  }, []);

  const handleApprove = () => {
    if (!handoverRequest) return;
    setLoading(true);

    const rawUserId = localStorage.getItem("userId");
    let userId = rawUserId;
    try {
      userId = JSON.parse(rawUserId);
    } catch (e) {
      userId = rawUserId;
    }

    const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
    const siteId = handoverRequest.siteId || storedClientData?.testI;

    // Helper to complete approve response
    const completeApproval = (latitude, longitude, activeSessionToken) => {
      const clockOutPayload = {
        userId: userId,
        clientSiteId: siteId,
        clockOutType: 1, // End shift
        outLatitude: latitude || null,
        outLongitude: longitude || null,
        sessionToken: activeSessionToken || null,
      };

      DataService.endShift(clockOutPayload)
        .then((res) => {
          if (res?.data?.data) {
            toast.success("Shift Ended successfully!");
          }
          // Emit positive response to incoming (Nov) officer
          socketService.respondShiftHandover({
            ...handoverRequest,
            accepted: true,
          });

          setLoading(false);
          setHandoverRequest(null);
          window.dispatchEvent(new Event("session-change"));
        })
        .catch((err) => {
          console.error("Error ending shift during handover:", err);
          socketService.respondShiftHandover({
            ...handoverRequest,
            accepted: true,
          });
          setLoading(false);
          setHandoverRequest(null);
          window.dispatchEvent(new Event("session-change"));
        });
    };

    // Fetch active session status to get sessionToken for endShift
    DataService.getSessionStatus(userId, siteId)
      .then((statusRes) => {
        const fetchedToken = statusRes?.data?.data?.sessionToken || null;
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              completeApproval(pos.coords.latitude, pos.coords.longitude, fetchedToken);
            },
            (err) => {
              console.warn("Location error during handover end shift:", err);
              completeApproval(null, null, fetchedToken);
            },
            { timeout: 5000 }
          );
        } else {
          completeApproval(null, null, fetchedToken);
        }
      })
      .catch((err) => {
        console.error("Error fetching session status during handover:", err);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              completeApproval(pos.coords.latitude, pos.coords.longitude, null);
            },
            (err) => {
              completeApproval(null, null, null);
            },
            { timeout: 5000 }
          );
        } else {
          completeApproval(null, null, null);
        }
      });
  };

  const handleReject = () => {
    if (!handoverRequest) return;

    socketService.respondShiftHandover({
      ...handoverRequest,
      accepted: false,
      reason: "Declined by officer",
    });

    toast.info("Shift handover request declined.");
    setHandoverRequest(null);
  };

  if (!handoverRequest) return null;

  const incomingName =
    handoverRequest.incomingOfficerName || "Incoming Officer";
  const postName = handoverRequest.post ? ` (${handoverRequest.post})` : "";

  return (
    <div className="handover-modal-overlay">
      <div className="handover-modal-container">
        <div className="handover-modal-header-icon">
          <i className="fas fa-exchange-alt"></i>
        </div>
        <h3 className="handover-modal-title">Shift Handover Request</h3>
        <p className="handover-modal-body">
          <strong>{incomingName}</strong> has requested to start their shift
          {postName}. If you press <strong>YES</strong>, it will automatically
          end your shift. If you press <strong>NO</strong>, your shift will
          continue running as it was.
        </p>

        <div className="handover-modal-actions">
          <button
            type="button"
            className="handover-btn-reject"
            onClick={handleReject}
            disabled={loading}
          >
            No, Reject
          </button>
          <button
            type="button"
            className="handover-btn-approve"
            onClick={handleApprove}
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin me-2"></i>
                Processing...
              </>
            ) : (
              "Yes, Approve & End Shift"
            )}
          </button>
        </div>
      </div>

      <style>{`
        .handover-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999999;
          animation: handoverFadeIn 0.25s ease-out;
        }

        .handover-modal-container {
          background: #ffffff;
          border-radius: 18px;
          padding: 32px 28px;
          width: 90%;
          max-width: 440px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: handoverScaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .handover-modal-header-icon {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background-color: #e0f2fe;
          color: #0284c7;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin-bottom: 18px;
        }

        .handover-modal-title {
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 14px 0;
        }

        .handover-modal-body {
          font-size: 15px;
          color: #475569;
          line-height: 1.55;
          margin: 0 0 24px 0;
        }

        .handover-modal-actions {
          display: flex;
          gap: 12px;
          width: 100%;
        }

        .handover-btn-reject,
        .handover-btn-approve {
          flex: 1;
          padding: 13px 16px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .handover-btn-reject {
          background-color: #fee2e2;
          color: #dc2626;
        }

        .handover-btn-reject:hover {
          background-color: #fca5a5;
          color: #b91c1c;
        }

        .handover-btn-approve {
          background-color: #10b981;
          color: #ffffff;
          box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.3);
        }

        .handover-btn-approve:hover {
          background-color: #059669;
          transform: translateY(-1px);
        }

        .handover-btn-reject:disabled,
        .handover-btn-approve:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        @media (max-width: 480px) {
          .handover-modal-actions {
            flex-direction: column;
          }
        }

        @keyframes handoverFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes handoverScaleIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default ShiftHandoverModal;
