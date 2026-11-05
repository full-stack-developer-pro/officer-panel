import React, { useEffect, useRef, useState } from "react";
import Checkbox from "@mui/material/Checkbox";
import SignatureCanvas from "react-signature-canvas";
import Button from "@mui/material/Button";
import { toast } from "react-toastify";
import moment from "moment";
import { PDFDocument, StandardFonts } from "pdf-lib";
import Dataservice from "../services/data.service";
import ReplayIcon from "@mui/icons-material/Replay";
import fontkit from "@pdf-lib/fontkit";
import { useUser } from "../contexts/UserContext";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const AntiHarassmentPolicy = ({ onSignComplete }) => {
    const userId = JSON.parse(localStorage.getItem('userId'));
    const { user, updateUser } = useUser();
    const parentAutoGraphRef = useRef(null);
    const [parentAutographData, setParentAutographData] = useState(null);
    const [docCheckBox, setDocCheckBox] = useState(false);
    const [documentFile, setDocumentFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pdfPageImages, setPdfPageImages] = useState([]);
    const [prefilledPdfBytes, setPrefilledPdfBytes] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(true);
    const [isAlreadySigned, setIsAlreadySigned] = useState(false);
    const [signedPdfUrl, setSignedPdfUrl] = useState(null);

    const fullName = (user?.firstName || "") + " " + (user?.lastName || "");

    useEffect(() => {
        const loadAndPrefillPdf = async () => {
            setPdfLoading(true);
            try {
                const officerRes = await Dataservice.getOfficersById(userId);
                const officerData = officerRes.data?.data || officerRes.data;
                updateUser(officerData);

                let pdfBytes;
                if (officerData?.anti_harassment) {
                    setIsAlreadySigned(true);
                    const path = typeof officerData.anti_harassment === 'object'
                        ? officerData.anti_harassment.path
                        : officerData.anti_harassment;

                    const fileUrl = path.startsWith('http')
                        ? path
                        : `https://sbg.ingenioushitech.com/${path}`;

                    setSignedPdfUrl(fileUrl);
                    const pdfResponse = await fetch(fileUrl);
                    if (!pdfResponse.ok) throw new Error("Failed to fetch signed PDF");
                    pdfBytes = await pdfResponse.arrayBuffer();
                } else {
                    const pdfResponse = await fetch("/anti-harrasment.pdf");
                    if (!pdfResponse.ok) throw new Error("Failed to fetch PDF template");
                    const templateBytes = await pdfResponse.arrayBuffer();
                    pdfBytes = await prefillUserDetails(templateBytes);
                }

                setPrefilledPdfBytes(pdfBytes);

                const uint8 = new Uint8Array(pdfBytes);
                const loadingTask = pdfjsLib.getDocument({ data: uint8 });
                const pdf = await loadingTask.promise;
                const pages = [];
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const scale = 1.5;
                    const viewport = page.getViewport({ scale });
                    const canvas = document.createElement("canvas");
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    const ctx = canvas.getContext("2d");
                    await page.render({ canvasContext: ctx, viewport }).promise;
                    pages.push(canvas.toDataURL("image/jpeg", 0.85));
                }
                setPdfPageImages(pages);
            } catch (error) {
                console.error("Error loading PDF:", error);
                toast.error("Failed to load policy document");
            } finally {
                setPdfLoading(false);
            }
        };

        if (userId) loadAndPrefillPdf();
    }, [userId]);

    const prefillUserDetails = async (pdfBytes) => {
        try {
            const pdfDoc = await PDFDocument.load(pdfBytes);
            pdfDoc.registerFontkit(fontkit);

            const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
            const pages = pdfDoc.getPages();

            if (pages.length >= 3) {
                const targetPage = pages[2];
                const { height } = targetPage.getSize();

                targetPage.drawText(fullName || "", {
                    x: 185,
                    y: height - 476,
                    size: 11,
                    font: timesRomanFont,
                });

                targetPage.drawText(moment().format("DD-MM-YYYY"), {
                    x: 132,
                    y: height - 530,
                    size: 11,
                    font: timesRomanFont,
                });
            }

            return await pdfDoc.save();
        } catch (error) {
            console.error("Error prefilling PDF:", error);
            return pdfBytes;
        }
    };

    const handleParentAutographEnd = async () => {
        if (!parentAutoGraphRef.current) return;

        if (parentAutoGraphRef.current.isEmpty()) {
            return;
        }

        const dataURL = parentAutoGraphRef.current.toDataURL("image/png");
        const blob = await fetch(dataURL).then((res) => res.blob());
        const file = new File([blob], "signature.png", { type: "image/png" });

        setParentAutographData(dataURL);
        setDocumentFile(file);
    };

    const addSignatureToDocument = async (pdfBytes, signatureBytes) => {
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const signatureImage = await pdfDoc.embedPng(signatureBytes);
        const pages = pdfDoc.getPages();

        if (pages.length >= 3) {
            const targetPage = pages[2];
            const { height } = targetPage.getSize();

            targetPage.drawImage(signatureImage, {
                x: 225,
                y: height - 514,
                width: 80,
                height: 30,
            });
        }

        return await pdfDoc.save();
    };


    const refreshUserData = async () => {
        try {
            const res = await Dataservice.getOfficersById(userId);
            localStorage.setItem("user", JSON.stringify(res?.data?.data));
            updateUser(res?.data?.data);
        } catch (error) {
            console.error('Error refreshing user data:', error);
        }
    };

    const handleDocSubmit = async (e) => {
        e.preventDefault();

        if (!documentFile) return toast.error("Your signature is required!");

        setLoading(true);
        try {
            const signatureBytes = await documentFile.arrayBuffer();

            const signedPdfBytes = await addSignatureToDocument(
                prefilledPdfBytes,
                signatureBytes
            );

            const pdfBlob = new Blob([signedPdfBytes], { type: "application/pdf" });
            const pdfFile = new File([pdfBlob], 'signed_anti_harassment_policy.pdf', {
                type: 'application/pdf'
            });

            const formData = new FormData();
            formData.append("anti_harassment", pdfFile);
            formData.append("anti_harassment_sign", parentAutographData);
            formData.append("anti_harassment_signed_date", new Date());

            const res = await Dataservice.updateOfficerById(userId, formData);
            if (res.status !== 200) {
                throw new Error(res?.data?.message || "Failed to upload signed policy");
            }

            const blobUrl = URL.createObjectURL(pdfBlob);
            window.open(blobUrl, "_blank");

            toast.success("Policy acknowledged and signed successfully!");
            setLoading(false);
            refreshUserData();

            if (onSignComplete) {
                onSignComplete(res.data.data);
            }
        } catch (err) {
            console.error("Error signing document:", err);
            setLoading(false);
            toast.error(`Failed to sign document: ${err.message || err}`);
        }
    };

    const handleResetSignature = () => {
        if (parentAutoGraphRef.current) {
            parentAutoGraphRef.current.clear();
            setDocumentFile(null);
            setParentAutographData(null);
        }
    };

    return (
        <div className="handbook-component px-3 pt-4 pb-5">
            <div className="row mb-4">
                <div className="col-12">
                    <h3 className="colorHeadThree">Anti-Harassment Policy</h3>
                    <p className="text-muted">Review the policy and provide your signature below to acknowledge receipt and understanding.</p>
                </div>
            </div>

            <div className="doc-sign-preview-div" style={{
                maxHeight: "600px",
                overflowY: "auto",
                border: "1px solid #dee2e6",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa",
                padding: "10px"
            }}>
                {pdfLoading ? (
                    <div style={{ textAlign: "center", padding: "60px" }}>
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3">Preparing policy document...</p>
                    </div>
                ) : (
                    pdfPageImages.map((imgSrc, index) => (
                        <div key={index} className="pdf-page-wrapper mb-4 shadow-sm mx-auto" style={{ maxWidth: "850px" }}>
                            <img
                                src={imgSrc}
                                alt={`Policy Page ${index + 1}`}
                                style={{ width: "100%", display: "block", borderRadius: "4px" }}
                            />
                        </div>
                    ))
                )}
            </div>

            {!isAlreadySigned ? (
                <form onSubmit={handleDocSubmit} className="pb-5">
                    <div className="d-flex flex-column align-items-center mt-5">
                        <label className="form-label fw-bold mb-2" style={{ color: "#084e8a", fontSize: "1.1rem", letterSpacing: "0.5px" }}>
                            Please Draw Your Signature Below *
                        </label>
                        <div className="signature-outer-div" style={{ position: "relative", marginBottom: "20px" }}>
                            <ReplayIcon
                                onClick={handleResetSignature}
                                className="reaset-icon"
                                style={{
                                    cursor: "pointer",
                                    position: "absolute",
                                    top: -10,
                                    right: -10,
                                    zIndex: 1,
                                    backgroundColor: "#fff",
                                    borderRadius: "50%",
                                    border: "1px solid #ccc",
                                    padding: "2px"
                                }}
                            />
                            <div className="sign-doc-signature-div" style={{ border: "2px dashed #084e8a", borderRadius: "8px", backgroundColor: "#fff", overflow: "hidden" }}>
                                <SignatureCanvas
                                    penColor="black"
                                    canvasProps={{
                                        width: 450,
                                        height: 150,
                                        style: { touchAction: 'none', display: "block" }
                                    }}
                                    ref={parentAutoGraphRef}
                                    onEnd={handleParentAutographEnd}
                                />
                                <p className="text-center text-muted small mt-2 mb-0 pt-1">Officer Signature</p>
                            </div>
                        </div>

                        <div className="mt-4">
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                                size="large"
                                style={{
                                    backgroundColor: "#084e8a",
                                    color: "#fff",
                                    padding: "12px 60px",
                                    borderRadius: "30px",
                                    fontWeight: "bold",
                                    fontSize: "1.1rem"
                                }}
                            >
                                {loading ? "Submitting..." : "Acknowledge & Submit"}
                            </Button>
                        </div>
                    </div>
                </form>
            ) : (
                <div className="text-center mt-5 pb-5">
                    <div className="alert alert-success d-inline-block px-5 py-3" style={{ borderRadius: "15px" }}>
                        <i className="fas fa-check-circle me-2"></i>
                        You have already signed this policy.
                    </div>
                    <div className="mt-4">
                        <Button
                            variant="outlined"
                            size="large"
                            onClick={() => window.open(signedPdfUrl, "_blank")}
                            style={{
                                color: "#084e8a",
                                borderColor: "#084e8a",
                                padding: "12px 40px",
                                borderRadius: "30px",
                                fontWeight: "bold"
                            }}
                        >
                            <i className="fas fa-download me-2"></i> Download Signed Policy
                        </Button>
                    </div>
                </div>
            )}
            <style jsx>{`
                .pdf-page-wrapper {
                    background-color: white;
                }
                @media (max-width: 500px) {
                    .sign-doc-signature-div {
                        width: 300px !important;
                    }
                    .sign-doc-signature-div canvas {
                        width: 300px !important;
                        height: 100px !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AntiHarassmentPolicy;