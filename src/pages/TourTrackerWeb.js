import React, { useEffect, useState } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { Html5Qrcode } from "html5-qrcode";

const TourTrackerWeb = () => {
  // ################ Local Storage Data ################
  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));
  const selectedSite = JSON.parse(localStorage.getItem("selectedSite")) || {};

  // ################ State ################
  const [networkType, setNetworkType] = useState(
    navigator.onLine ? "Online" : "Offline"
  );
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastScan, setLastScan] = useState("");

  // ################ Effects ################
  useEffect(() => {
    document.title = "Tour Tracker";
  }, []);

  // Track network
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

  // ################ Handlers ################
  const handleBarCodeScanned = (data) => {
    const isValidID = /^[a-f0-9]{24}$/.test(data);

    if (isValidID) {
      setShowScanner(false);
      setLastScan(data);
      handleSubmitTour(data);
    } else {
      setShowScanner(false);
      toast.error("Invalid QR Code. Please scan a valid one.");
    }
  };

  const handleSubmitTour = async (tourStopId) => {
    setLoading(true);
    const clientSiteId = storedClientData?.testI;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const payload = {
          clientSiteId,
          tourStopId,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          userId: userId,
        };

        try {
          await DataService.startTour(payload);
          toast.success(
            `Tour Stop Check-in Successfully for ${
              selectedSite?.siteName || "site"
            }`
          );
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
  };

  // Open Scanner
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

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        {/* Top Bar */}
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Tour Tracker</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>

        {/* Officer & Site Info */}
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
                  <td className="td-text2">{storedClientData?.tCN} </td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">{storedClientData?.tstN} </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Tour Section */}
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
              <input
                className="main-input-field w-25"
                type="text"
                value={lastScan || "No scan yet"}
                disabled
              />
            </div>
          </div>

          {/* Action Buttons */}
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

              <button className="form-btn-submit pointer">
                Previous Scans
              </button>
            </div>
          </div>

          {/* Scanner Popup */}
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
      </div>
    </>
  );
};

export default TourTrackerWeb;
