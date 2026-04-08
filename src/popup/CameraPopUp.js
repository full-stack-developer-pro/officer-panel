import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";

const CameraPopUp = ({ popupClose, onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCaptured, setIsCaptured] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setLoading(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          "Camera API not supported in this browser/context. Ensure you are using HTTPS.",
        );
      }

      stopCamera();

      const constraints = {
        video: {
          facingMode: "environment",
          width: { ideal: 4096 },
          height: { ideal: 2160 },
        },
      };

      const mediaStream =
        await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // Ensure the video plays
        videoRef.current.onloadedmetadata = () => {
          videoRef.current
            .play()
            .catch((e) => console.error("Video play error:", e));
        };
      }
    } catch (err) {
      console.error("Camera access error:", err);
      toast.error(`Error: ${err.message || "Unable to access camera"}`);
      // Don't close immediately so user can see the error
      // popupClose(false);
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject("Geolocation not supported");
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(pos.coords),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 },
      );
    });
  };

  const takePhoto = async () => {
    setLoading(true);
    try {
      const coords = await getLocation().catch(() => null);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const now = new Date();
      const dateStr = now.toLocaleDateString();
      const timeStr = now.toLocaleTimeString();
      let locationStr = "Location: Not Available";
      if (coords) {
        locationStr = `Lat: ${coords.latitude.toFixed(4)}, Long: ${coords.longitude.toFixed(4)}`;
      }

      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, canvas.height - 80, canvas.width, 80);

      ctx.fillStyle = "white";
      ctx.font = `${Math.max(16, canvas.width / 40)}px Arial`;
      ctx.fillText(`${dateStr} ${timeStr}`, 20, canvas.height - 50);
      ctx.fillText(locationStr, 20, canvas.height - 20);

      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImage(dataUrl);
      setIsCaptured(true);
      stopCamera();
    } catch (err) {
      console.error("Take photo error:", err);
      toast.error("Failed to capture photo.");
    } finally {
      setLoading(false);
    }
  };

  const handleRetake = () => {
    setIsCaptured(false);
    setCapturedImage(null);
    startCamera();
  };

  const handleSave = () => {
    const byteString = atob(capturedImage.split(",")[1]);
    const mimeString = capturedImage.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });
    const file = new File([blob], `hourly_report_${Date.now()}.jpg`, {
      type: "image/jpeg",
    });

    onCapture(file, capturedImage);
    popupClose(false);
  };

  return (
    <div className="main-popup-sec">
      <div
        className="inner-main-popup-sec"
        style={{ width: "90%", maxWidth: "600px" }}
      >
        <div className="top-bar-pop-up">
          <h6 className="heading-color">Capture Hourly Photo</h6>
        </div>
        <div className="cross-icon-sec-pop" onClick={() => popupClose(false)}>
          <i className="fas fa-times"></i>
        </div>

        <div
          className="pop-up-content"
          style={{ padding: "20px", textAlign: "center" }}
        >
          {!isCaptured ? (
            <div
              className="video-container"
              style={{
                position: "relative",
                background: "#000",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: "100%", display: "block" }}
              />
              <div style={{ padding: "15px" }}>
                <button
                  className="form-btn-submit pointer"
                  onClick={takePhoto}
                  disabled={loading}
                >
                  {loading ? "Capturing..." : "Take Photo"}
                </button>
              </div>
            </div>
          ) : (
            <div className="preview-container">
              <img
                src={capturedImage}
                alt="Captured"
                style={{ width: "100%", borderRadius: "8px" }}
              />
              <div
                style={{
                  marginTop: "15px",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                }}
              >
                <button
                  className="form-btn-submit pointer"
                  onClick={handleSave}
                >
                  Save Photo
                </button>
                <button
                  className="form-btn-submit pointer"
                  style={{ background: "#6c757d" }}
                  onClick={handleRetake}
                >
                  Retake
                </button>
              </div>
            </div>
          )}
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
      </div>
    </div>
  );
};

export default CameraPopUp;
