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

    const fullName = (user?.firstName || "") + " " + (user?.lastName || "");

    useEffect(() => {
        const loadAndPrefillPdf = async () => {
            try {
                const pdfResponse = await fetch("/anti-harrasment.pdf");
                if (!pdfResponse.ok) {
                    throw new Error("Failed to fetch PDF");
                }
                const pdfBytes = await pdfResponse.arrayBuffer();

                const prefilledBytes = await prefillUserDetails(pdfBytes);
                setPrefilledPdfBytes(prefilledBytes);

                const uint8 = new Uint8Array(prefilledBytes);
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
                toast.error("Failed to load anti-harassment policy document");
            } finally {
                setPdfLoading(false);
            }
        };

        loadAndPrefillPdf();
    }, []);

    const prefillUserDetails = async (pdfBytes) => {
        try {
            const pdfDoc = await PDFDocument.load(pdfBytes);
            pdfDoc.registerFontkit(fontkit);

            const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
            const pages = pdfDoc.getPages();

            if (pages.length > 0) {
                const lastPage = pages[pages.length - 1];
                const { height } = lastPage.getSize();

                lastPage.drawText(fullName || "", {
                    x: 100,
                    y: 150,
                    size: 12,
                    font: timesRomanFont,
                });

                lastPage.drawText(moment().format("MMMM Do, YYYY"), {
                    x: 100,
                    y: 120,
                    size: 12,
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

        if (pages.length > 0) {
            const lastPage = pages[pages.length - 1];
            lastPage.drawImage(signatureImage, {
                x: 100,
                y: 170,
                width: 100,
                height: 40,
            });
        }

        return await pdfDoc.save();
    };

    const uploadPdfToBackend = async (pdfBlob) => {
        try {
            const formData = new FormData();
            const pdfFile = new File([pdfBlob], 'signed_anti_harassment_policy.pdf', {
                type: 'application/pdf'
            });

            formData.append('antiHarassmentPolicy', pdfFile);

            const response = await Dataservice.uploadDocument(userId, formData);

            if (response.status === 200) {
                toast.success('Signed policy document saved successfully!');
            }
        } catch (error) {
            console.error('Error uploading PDF:', error);
            toast.error('Policy signed but upload failed. Please contact support.');
        } finally {
            refreshUserData();
        }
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

        if (!docCheckBox) return toast.error("Please acknowledge the policy by checking the checkbox!");
        if (!documentFile) return toast.error("Your signature is required!");

        setLoading(true);
        try {
            const signatureBytes = await documentFile.arrayBuffer();

            const statusFormData = new FormData();
            statusFormData.append("isAntiHarassmentSigned", true);
            statusFormData.append("antiHarassmentSignDate", moment().format("DD-MM-YYYY"));

            const res = await Dataservice.updateOfficerById(userId, statusFormData);
            if (res.status !== 200) {
                throw new Error(res?.data?.message || "Failed to update acknowledgment status");
            }

            const signedPdfBytes = await addSignatureToDocument(
                prefilledPdfBytes,
                signatureBytes
            );

            const pdfBlob = new Blob([signedPdfBytes], { type: "application/pdf" });

            const blobUrl = URL.createObjectURL(pdfBlob);
            window.open(blobUrl, "_blank");

            await uploadPdfToBackend(pdfBlob);

            if (onSignComplete) {
                onSignComplete(res.data.data);
            }

            toast.success("Policy acknowledged and signed successfully!");
            setLoading(false);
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

            <form onSubmit={handleDocSubmit} className="mt-4">
                <div className="card shadow-sm border-0" style={{ borderRadius: "15px" }}>
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                            <div className="acknowledgment-sec">
                                <div className="d-flex align-items-start">
                                    <Checkbox
                                        checked={docCheckBox}
                                        onChange={(e) => setDocCheckBox(e.target.checked)}
                                        id="harassment-check"
                                        sx={{ p: 0, mr: 1.5, mt: 0.2 }}
                                    />
                                    <label htmlFor="harassment-check" className="fw-bold text-dark" style={{ cursor: "pointer" }}>
                                        I acknowledge that I have received, read, and understand the SBG Anti-Harassment Policy.
                                    </label>
                                </div>
                            </div>

                            <div className="signature-area" style={{ position: "relative" }}>
                                <div className="d-flex flex-column align-items-center">
                                    <div className="signature-pad-container" style={{
                                        border: "2px dashed #084e8a",
                                        borderRadius: "10px",
                                        padding: "4px",
                                        backgroundColor: "#fff",
                                        position: "relative"
                                    }}>
                                        <ReplayIcon
                                            onClick={handleResetSignature}
                                            style={{
                                                cursor: "pointer",
                                                position: "absolute",
                                                top: -12,
                                                right: -12,
                                                zIndex: 5,
                                                backgroundColor: "#fff",
                                                borderRadius: "50%",
                                                color: "#dc3545",
                                                boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                                            }}
                                        />
                                        <SignatureCanvas
                                            penColor="black"
                                            canvasProps={{
                                                width: 300,
                                                height: 100,
                                                className: "sigCanvas",
                                                style: { touchAction: 'none' }
                                            }}
                                            ref={parentAutoGraphRef}
                                            onEnd={handleParentAutographEnd}
                                        />
                                    </div>
                                    <p className="text-muted small fw-bold mt-2 mb-0">OFFICER SIGNATURE</p>
                                </div>
                            </div>
                        </div>

                        <div className="submit-section text-center mt-5">
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading || !docCheckBox}
                                className="px-5 py-2 btn-lg"
                                style={{
                                    backgroundColor: "#084e8a",
                                    borderRadius: "30px",
                                    textTransform: "none",
                                    fontWeight: "700",
                                    fontSize: "1.1rem"
                                }}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Processing...
                                    </>
                                ) : "Acknowledge & Sign Document"}
                            </Button>
                        </div>
                    </div>
                </div>
            </form>
            <style jsx>{`
                .pdf-page-wrapper {
                    background-color: white;
                }
                @media (max-width: 768px) {
                    .sigCanvas {
                        width: 260px !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AntiHarassmentPolicy;