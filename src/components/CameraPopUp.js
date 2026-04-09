import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import axios from "axios";

const CameraPopUp = ({ popupClose, onCapture, notes, siteName }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCaptured, setIsCaptured] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState(null);
  const [locationInfo, setLocationInfo] = useState({
    address: "Fetching address...",
    coords: null,
  });
  const [isMetadataLoading, setIsMetadataLoading] = useState(false);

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
        videoRef.current.onloadedmetadata = () => {
          videoRef.current
            .play()
            .catch((e) => console.error("Video play error:", e));
        };
      }

      fetchMetadata();
    } catch (err) {
      console.error("Camera access error:", err);
      toast.error(`Error: ${err.message || "Unable to access camera"}`);
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const fetchMetadata = () => {
    if (!navigator.geolocation) {
      setLocationInfo((prev) => ({
        ...prev,
        address: "Geolocation not supported",
      }));
      return;
    }

    setIsMetadataLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;

        setLocationInfo((prev) => ({
          ...prev,
          coords: { latitude, longitude },
        }));

        try {
          const response = await axios.get(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          setLocationInfo((prev) => ({
            ...prev,
            address: response.data.display_name || "Address not found",
          }));
        } catch (err) {
          console.error("Address fetch error:", err);
          setLocationInfo((prev) => ({
            ...prev,
            address: "Error fetching address",
          }));
        } finally {
          setIsMetadataLoading(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setLocationInfo((prev) => ({
          ...prev,
          address: "Location permission denied",
        }));
        setIsMetadataLoading(false);
      },
      { enableHighAccuracy: true },
    );
  };

  const takePhoto = async () => {
    setLoading(true);
    try {
      let retries = 0;
      const maxRetries = 10;

      while (
        (isMetadataLoading || locationInfo.address === "Fetching address...") &&
        retries < maxRetries
      ) {
        if (retries === 0) {
          toast.info("Waiting for precise location address...");
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        retries++;
      }

      if (locationInfo.address === "Fetching address...") {
        toast.error(
          "Please check your internet/GPS and try again in a moment.",
        );
        setLoading(false);
        return;
      }

      if (
        locationInfo.address === "Error fetching address" ||
        locationInfo.address === "Location permission denied"
      ) {
        toast.error(
          `Cannot capture photo: ${locationInfo.address}. Please ensure GPS is active.`,
        );
        setLoading(false);
        return;
      }
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const padding = canvas.width * 0.03;
      const bottomY = canvas.height - padding;

      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 10;

      const clockSize = Math.max(80, canvas.width / 12);
      const dateSize = clockSize * 0.35;
      const addressSize = clockSize * 0.25;
      const spacing = addressSize * 0.5;

      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      const timeStr = `${hours.toString().padStart(2, "0")}:${minutes}`;

      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      const maxWidthForBackdrop = canvas.width - padding * 2;
      const addressWords = locationInfo.address.split(" ");
      let addrLines = 1;
      let tempL = "";
      ctx.font = `${addressSize}px Arial`;
      addressWords.forEach((w) => {
        let tStr = tempL + w + " ";
        if (ctx.measureText(tStr).width > maxWidthForBackdrop) {
          addrLines++;
          tempL = w + " ";
        } else {
          tempL = tStr;
        }
      });

      const backdropHeight =
        padding +
        (locationInfo.coords ? addressSize + spacing : 0) +
        addrLines * addressSize * 1.3 +
        (addressSize * 1.2 + spacing) +
        clockSize +
        padding;

      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(
        0,
        canvas.height - backdropHeight,
        canvas.width,
        backdropHeight,
      );

      ctx.fillStyle = "#ffffff";
      let currentY = canvas.height - padding;
      ctx.textBaseline = "bottom";

      if (locationInfo.coords) {
        ctx.font = `500 ${addressSize}px Arial`;
        const lat = locationInfo.coords.latitude.toFixed(6);
        const lon = locationInfo.coords.longitude.toFixed(6);
        ctx.fillText(`Latitude: ${lat}, Longitude: ${lon}`, padding, currentY);
        currentY -= addressSize + spacing;
      }

      const drawWrappedTextUpwards = (text, x, y, maxW, lineH) => {
        const words = text.split(" ");
        let lines = [];
        let line = "";
        for (let n = 0; n < words.length; n++) {
          let testLine = line + words[n] + " ";
          let metrics = ctx.measureText(testLine);
          if (metrics.width > maxW && n > 0) {
            lines.push(line);
            line = words[n] + " ";
          } else {
            line = testLine;
          }
        }
        lines.push(line);

        let tempY = y;
        for (let i = lines.length - 1; i >= 0; i--) {
          ctx.fillText(lines[i], x, tempY);
          tempY -= lineH;
        }
        return tempY;
      };

      const maxWidth = canvas.width - padding * 2;
      currentY = drawWrappedTextUpwards(
        locationInfo.address,
        padding,
        currentY,
        maxWidth,
        addressSize * 1.3,
      );
      currentY -= spacing;

      ctx.font = `bold ${addressSize * 1.2}px Arial`;
      ctx.fillText(siteName || "Unknown Site", padding, currentY);
      currentY -= addressSize * 1.2 + spacing + 10;

      ctx.font = `bold ${clockSize}px Arial`;
      const timeMetrics = ctx.measureText(timeStr);
      ctx.fillText(timeStr, padding, currentY);

      ctx.font = `bold ${dateSize * 0.8}px Arial`;
      ctx.fillText(
        ampm,
        padding + timeMetrics.width + 10,
        currentY - clockSize * 0.1,
      );

      const separatorX = padding + timeMetrics.width + dateSize * 2.5;
      ctx.strokeStyle = "#ffb300";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(separatorX, currentY);
      ctx.lineTo(separatorX, currentY - clockSize * 0.8);
      ctx.stroke();

      const dateBlockX = separatorX + 20;
      const dateStr = now.toLocaleDateString(undefined, {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
      const dayName = now.toLocaleDateString(undefined, { weekday: "short" });
      ctx.font = `bold ${dateSize}px Arial`;
      ctx.fillText(dateStr, dateBlockX, currentY - dateSize - 5);
      ctx.fillText(dayName, dateBlockX, currentY);

      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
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
        style={{
          width: "90%",
          height: "95%",
          maxWidth: "800px",
          maxHeight: "95vh",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          backgroundColor: "white",
          borderRadius: "10px",
        }}
      >
        <div
          style={{
            backgroundColor: "red",
            color: "white",
            borderRadius: "50%",
            zIndex: "999",
            height: "30px",
            width: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "absolute",
            top: "15px",
            right: "15px",
            cursor: "pointer",
          }}
          onClick={() => popupClose(false)}
        >
          <i className="fas fa-times"></i>
        </div>

        <div
          style={{
            padding: "10px",
            textAlign: "center",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {!isCaptured ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div
                className="video-container"
                style={{
                  position: "relative",
                  background: "#000",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                }}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    background: "black",
                  }}
                />
              </div>

              <div style={{ padding: "10px", flexShrink: 0 }}>
                <button
                  className="form-btn-submit pointer"
                  onClick={takePhoto}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Take Photo"}
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                overflow: "hidden",
              }}
            >
              <img
                src={capturedImage}
                alt="Captured"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: "8px",
                  flex: 1,
                }}
              />

              <div
                style={{
                  marginTop: "10px",
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                  padding: "5px",
                  flexShrink: 0,
                }}
              >
                <button
                  className="form-btn-submit pointer"
                  onClick={handleSave}
                >
                  Save & Attach
                </button>

                <button
                  className="form-btn-submit pointer"
                  style={{ background: "#6c757d", color: "white" }}
                  onClick={handleRetake}
                >
                  Retake Photo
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
