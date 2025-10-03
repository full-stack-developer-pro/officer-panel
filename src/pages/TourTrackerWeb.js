import React, { useEffect, useState } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { Html5Qrcode } from "html5-qrcode";

const TourTrackerWeb = () => {
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const selectedSite = JSON.parse(localStorage.getItem("selectedSite")) || {};

  const [networkType, setNetworkType] = useState(
    navigator.onLine ? "Online" : "Offline"
  );
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastScan, setLastScan] = useState(
    () => JSON.parse(localStorage.getItem("lastScan")) || null
  );
  const [showPreviousScans, setShowPreviousScans] = useState(false);
  const [previousScans, setPreviousScans] = useState([]);
  const [preLoader, setPreLoader] = useState(false);

  useEffect(() => {
    document.title = "Tour Tracker";
  }, []);

  useEffect(() => {
    const updateNetwork = () =>
      setNetworkType(navigator.onLine ? "Online" : "Offline");
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    return () => {
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
    };
  }, []);

  const handleBarCodeScanned = async (data) => {
    const isValidID = /^[a-f0-9]{24}$/.test(data);

    if (!isValidID) {
      setShowScanner(false);
      toast.error("Invalid QR Code. Please scan a valid one.");
      return;
    }

    setShowScanner(false);
    setLastScan(null); // clear previous
    setLoading(true);

    try {
      const clientSiteId = storedClientData?.testI;

      // 1️⃣ Start tour check-in
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const payload = {
            clientSiteId,
            tourStopId: data,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            userId,
          };
          try {
            await DataService.startTour(payload);
            toast.success(
              `Tour Stop Check-in Successfully for ${
                selectedSite?.siteName || "site"
              }`
            );

            // 2️⃣ Fetch previous scans to get last scanned date
            const prevRes = await DataService.getPreviousScans(clientSiteId);
            const scans = prevRes?.data?.data || [];
            setPreviousScans(scans);

            let lastScannedDate = null;
            if (scans.length > 0) {
              lastScannedDate = scans[0].createdAt; // latest scan
            }

            // 3️⃣ Fetch single tour details for other info
            const singleTourRes = await DataService.getSingleTour(data);
            if (singleTourRes?.data?.data) {
              const tourData = singleTourRes.data.data;
              setLastScan({
                ...tourData,
                lastScannedAt: lastScannedDate, // only date from previous scan
              });
              localStorage.setItem(
                "lastScan",
                JSON.stringify({ ...tourData, lastScannedAt: lastScannedDate })
              );
            }
          } catch (error) {
            toast.error(
              error?.response?.data?.message || "Unable to Process Request!"
            );
          } finally {
            setLoading(false);
          }
        },
        (err) => {
          console.error("Location error:", err);
          toast.error("Unable to fetch location. Please enable GPS.");
          setLoading(false);
        }
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Error fetching tour details!"
      );
      setLoading(false);
    }
  };

  const startScanner = () => {
    setShowScanner(true);
    setTimeout(() => {
      const html5QrCode = new Html5Qrcode("qr-reader");
      html5QrCode
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 250 },
          (decodedText) => {
            handleBarCodeScanned(decodedText);
            html5QrCode.stop();
          },
          (error) => {
            console.warn("QR Scan Error:", error);
          }
        )
        .catch((err) => {
          console.error("Unable to start scanning:", err);
          toast.error("Camera access denied or not supported.");
          setShowScanner(false);
        });
    }, 200);
  };

  const fetchPreviousScans = async () => {
    setPreLoader(true);
    try {
      const res = await DataService.getPreviousScans(storedClientData?.testI);
      setPreviousScans(res?.data?.data || []);
      setShowPreviousScans(true);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to fetch previous scans!"
      );
    } finally {
      setPreLoader(false);
    }
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing">Tour Tracker</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>

        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
            <table className="officer-detail-table">
              <tbody>
                <tr>
                  <td className="td-text">Officer :</td>
                  <td className="td-text2">
                    {storedUserData?.firstName} {storedUserData?.lastName}
                  </td>
                </tr>
                <tr>
                  <td className="td-text">Client :</td>
                  <td className="td-text2">{storedClientData?.tCN}</td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">{storedClientData?.tstN}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="Officer-details-bar">
          <p>Tour Actions</p>
        </div>
        <div className="Shift-start-sec">
          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Connection Status:</label>
            </div>
            <div className="right-side-shift-sec">
              <input
                className="main-input-field w-25"
                type="text"
                value={networkType}
                disabled
              />
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="left-side-shift-sec main-label-field">
              <label>Last Scanned:</label>
            </div>
            <div className="right-side-shift-sec">
              {lastScan ? (
                <div className="last-scan-details">
                  <strong>Tour Stop:</strong> {lastScan.tourStopName} <br />
                  <strong>Message:</strong> {lastScan.officerMessage || "N/A"}{" "}
                  <br />
                  <strong>Instructions:</strong>{" "}
                  {lastScan.placementInstructions || "N/A"} <br />
                  <strong>Type:</strong> {lastScan.typeName} <br />
                  <strong>Scanned At:</strong>{" "}
                  {lastScan.lastScannedAt
                    ? new Date(lastScan.lastScannedAt).toLocaleString()
                    : "N/A"}
                </div>
              ) : (
                <input
                  className="main-input-field w-25"
                  type="text"
                  value={"No scan yet"}
                  disabled
                />
              )}
            </div>
          </div>

          <div className="inner-shift-start-sec">
            <div className="bottom-form-btn">
              <button
                className="form-btn-submit pointer"
                onClick={startScanner}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  "Scan QR Code"
                )}
              </button>

              <button
                className="form-btn-submit pointer"
                onClick={fetchPreviousScans}
                disabled={preLoader}
              >
                {preLoader ? "Loading..." : "Previous Scans"}
              </button>
            </div>
          </div>

          {showScanner && (
            <div style={{ marginTop: "20px" }}>
              <div id="qr-reader" style={{ width: "100%" }}></div>
              <button
                className="form-btn-submit pointer mt-2"
                onClick={() => setShowScanner(false)}
              >
                Close Scanner
              </button>
            </div>
          )}
        </div>

        {/* Previous Scans Modal */}
        {showPreviousScans && (
          <div className="main-sec-popup">
            <div className="inner-sec-popup">
              <div className="top-bar-sec-pop-up top-bar-flex">
                <div className="d-flex align-items-center justify-content-between pe-2 mb-1">
                  <h4>Previous Scans</h4>
                  <i
                    className="fas fa-times pointer"
                    onClick={() => setShowPreviousScans(false)}
                  ></i>
                </div>
              </div>

              <div style={{ maxWidth: "100%", overflowX: "auto" }}>
                <table className="table table-bordered table-margin psTable">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Officer</th>
                      <th>Site</th>
                      <th>Tour Stop</th>
                      <th>Distance (m)</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previousScans.length > 0 ? (
                      previousScans.map((item, idx) => (
                        <tr key={item._id}>
                          <td>{idx + 1}</td>
                          <td>
                            {item.userId?.firstName} {item.userId?.lastName}
                          </td>
                          <td>{item.clientSiteId?.siteName}</td>
                          <td>{item.tourStopId?.tourStopName}</td>
                          <td>{Math.round(item.locationDistance)}</td>
                          <td>{item.locationRating}</td>
                          <td>{new Date(item.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8">No previous scans found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TourTrackerWeb;
