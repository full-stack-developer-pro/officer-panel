import React, { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { useNavigate } from "react-router-dom";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { FaCamera, FaTrash, FaUpload, FaTimes } from "react-icons/fa";

const SubmitAppearance = () => {
  const [photos, setPhotos] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [loading, setLoading] = useState(false);
  const webcamRef = useRef(null);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));

  const videoConstraints = {
    facingMode: "user",
    width: { ideal: 720 },
    height: { ideal: 1280 },
    aspectRatio: 9 / 16,
  };

  const capture = useCallback(() => {
    if (photos.length >= 5) {
      toast.warning("Maximum 5 photos allowed.");
      return;
    }
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setPhotos((prev) => [...prev, imageSrc]);
      toast.success("Photo captured!");
    }
  }, [webcamRef, photos]);

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(","),
      mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]),
      n = bstr.length,
      u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleSubmit = async () => {
    if (photos.length === 0) {
      toast.error("Please capture at least one photo.");
      return;
    }

    setLoading(true);
    const formData = new FormData();

    photos.forEach((photo, index) => {
      const file = dataURLtoFile(photo, `appearance_${index}.jpg`);
      formData.append("photos", file);
    });

    formData.append("userId", userId);
    if (storedClientData?.testI) {
      formData.append("siteId", storedClientData.testI);
    }

    try {
      const response = await DataService.uploadAppearance(formData);
      if (response.data.success) {
        toast.success("Appearance submitted successfully!");
        navigate(`/dashboard/site-details/${storedClientData?.testI}`);
      } else {
        toast.error(response.data.message || "Failed to submit appearance.");
      }
    } catch (error) {
      console.error("Error uploading photos:", error);
      toast.error("An error occurred during submission.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing">Submit Appearance</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>

        <div className="appearance-container container mt-4">
          <div className="row">
            <div className="col-md-7">
              <div
                className="camera-box shadow-sm rounded overflow-hidden bg-dark position-relative"
                style={{ minHeight: "400px" }}
              >
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  className="w-100 h-100"
                  style={{ objectFit: "cover", backgroundColor: "#000" }}
                />
                <div className="camera-overlay position-absolute bottom-0 start-0 w-100 p-3 d-flex justify-content-center">
                  <button
                    className="btn btn-primary btn-lg rounded-circle capture-btn shadow"
                    onClick={capture}
                    disabled={photos.length >= 5}
                    title="Capture Photo"
                  >
                    <FaCamera size={24} />
                  </button>
                </div>
              </div>
              <p className="text-muted mt-2 text-center">
                Capture up to 5 photos of your current appearance. (
                {photos.length}/5)
              </p>
            </div>

            <div className="col-md-5">
              <div
                className="captured-photos-box p-3 border rounded bg-light"
                style={{ minHeight: "450px" }}
              >
                <h4 className="mb-3">Captured Photos</h4>
                {photos.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    <p>No photos captured yet.</p>
                  </div>
                ) : (
                  <div className="row g-2">
                    {photos.map((photo, index) => (
                      <div key={index} className="col-6 position-relative">
                        <img
                          src={photo}
                          alt={`Captured ${index}`}
                          className="img-thumbnail w-100"
                        />
                        <button
                          className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 rounded-circle"
                          onClick={() => removePhoto(index)}
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-4">
                  <button
                    className="btn btn-success w-100 btn-lg d-flex align-items-center justify-content-center gap-2"
                    onClick={handleSubmit}
                    disabled={loading || photos.length === 0}
                  >
                    {loading ? (
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      ></span>
                    ) : (
                      <>
                        <FaUpload /> Submit Appearance
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={() => navigate(-1)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .camera-box {
          border: 4px solid #333;
          aspect-ratio: 9 / 16;
          max-height: 80vh;
          margin: 0 auto;
        }
        .capture-btn {
          width: 70px;
          height: 70px;
          border: 5px solid rgba(255, 255, 255, 0.3);
          transition: all 0.2s ease;
        }
        .capture-btn:hover {
          transform: scale(1.1);
          background-color: #007bff;
        }
        .capture-btn:active {
          transform: scale(0.95);
        }
        .img-thumbnail {
          aspect-ratio: 9 / 16;
          object-fit: cover;
          height: auto;
          width: 100%;
          background-color: #f0f0f0;
        }
      `}</style>
    </>
  );
};

export default SubmitAppearance;
