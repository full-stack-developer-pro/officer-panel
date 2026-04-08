import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";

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
    mapUrl: "",
  });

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

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const mapUrl = `https://static-maps.yandex.ru/1.x/?ll=${longitude},${latitude}&z=15&l=map&size=250,250`;

        setLocationInfo((prev) => ({
          ...prev,
          coords: { latitude, longitude },
          mapUrl: mapUrl,
        }));

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();
          setLocationInfo((prev) => ({
            ...prev,
            address: data.display_name || "Address not found",
          }));
        } catch (err) {
          console.error("Address fetch error:", err);
          setLocationInfo((prev) => ({
            ...prev,
            address: "Error fetching address",
          }));
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setLocationInfo((prev) => ({
          ...prev,
          address: "Location permission denied",
        }));
      },
      { enableHighAccuracy: true },
    );
  };

  const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
    const words = text.split(" ");
    let line = "";
    let lines = 0;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
        lines++;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
    return lines;
  };

  const takePhoto = async () => {
    setLoading(true);
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const overlayHeight = canvas.height * 0.28;
      const overlayY = canvas.height - overlayHeight;
      const padding = canvas.width * 0.02;

      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.beginPath();
      const radius = 20;
      ctx.moveTo(0, overlayY + radius);
      ctx.quadraticCurveTo(0, overlayY, radius, overlayY);
      ctx.lineTo(canvas.width - radius, overlayY);
      ctx.quadraticCurveTo(
        canvas.width,
        overlayY,
        canvas.width,
        overlayY + radius,
      );
      ctx.lineTo(canvas.width, canvas.height);
      ctx.lineTo(0, canvas.height);
      ctx.closePath();
      ctx.fill();

      if (locationInfo.mapUrl) {
        const mapImg = new Image();
        mapImg.crossOrigin = "anonymous";
        mapImg.src = locationInfo.mapUrl;

        await new Promise((resolve) => {
          mapImg.onload = () => {
            const mapSize = overlayHeight - padding * 2;
            const mapX = padding;
            const mapY = overlayY + padding;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(mapX, mapY, mapSize, mapSize, 12);
            ctx.clip();
            ctx.drawImage(mapImg, mapX, mapY, mapSize, mapSize);
            ctx.restore();
            resolve();
          };
          mapImg.onerror = () => resolve();
        });
      }

      const textX = overlayHeight + padding;
      let textY = overlayY + padding + 30;
      const maxWidth = canvas.width - textX - padding;

      const titleSize = Math.max(24, canvas.width / 40);
      const detailSize = Math.max(16, canvas.width / 65);
      const lineHeight = detailSize * 1.4;

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${titleSize}px Arial`;
      ctx.fillText(siteName || "Unknown Site", textX, textY);
      textY += lineHeight + 5;

      ctx.font = `${detailSize}px Arial`;
      ctx.fillStyle = "#e0e0e0";
      textY +=
        wrapText(
          ctx,
          locationInfo.address,
          textX,
          textY,
          maxWidth,
          lineHeight,
        ) * lineHeight;
      textY += 10;

      const now = new Date();
      const dayName = now.toLocaleDateString(undefined, { weekday: "long" });
      const dateStr = now.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const timeStr = now.toLocaleTimeString();
      ctx.fillText(`${dayName}, ${dateStr} ${timeStr}`, textX, textY);
      textY += lineHeight;

      if (locationInfo.coords) {
        const lat = locationInfo.coords.latitude.toFixed(6);
        const lon = locationInfo.coords.longitude.toFixed(6);
        ctx.fillText(`Latitude: ${lat}, Longitude: ${lon}`, textX, textY);
      }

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
        className="inner-main-popup-sec"
        style={{ width: "95%", maxWidth: "800px" }}
      >
        <div className="top-bar-pop-up">
          <h6 className="heading-color">Premium Hourly Capture</h6>
        </div>
        <div className="cross-icon-sec-pop" onClick={() => popupClose(false)}>
          <i className="fas fa-times"></i>
        </div>

        <div
          className="pop-up-content"
          style={{ padding: "10px", textAlign: "center" }}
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
                  {loading ? "Processing Metadata..." : "Take Photo"}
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
                  Save & Attach
                </button>
                <button
                  className="form-btn-submit pointer"
                  style={{ background: "#6c757d" }}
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
