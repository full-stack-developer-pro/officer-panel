import React, { useEffect, useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import Button from "@mui/material/Button";
import { toast } from "react-toastify";
import moment from "moment";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import Dataservice from "../services/data.service";
import ReplayIcon from "@mui/icons-material/Replay";
import fontkit from "@pdf-lib/fontkit";
import { useUser } from "../contexts/UserContext";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const ZeroTolerancePolicy = ({ onSignComplete }) => {
    const userId = JSON.parse(localStorage.getItem("userId"));
    const { updateUser } = useUser();
    const parentAutoGraphRef = useRef(null);
    const [parentAutographData, setParentAutographData] = useState(null);
    const [documentFile, setDocumentFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pdfPageImages, setPdfPageImages] = useState([]);
    const [prefilledPdfBytes, setPrefilledPdfBytes] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(true);
    const [isAlreadySigned, setIsAlreadySigned] = useState(false);
    const [signedPdfUrl, setSignedPdfUrl] = useState(null);

    useEffect(() => {
        const loadAndPrefillPdf = async () => {
            setPdfLoading(true);
            try {
                const officerRes = await Dataservice.getOfficersById(userId);
                const officerData = officerRes.data?.data || officerRes.data;
                updateUser(officerData);

                let pdfBytes;
                if (officerData?.zero_tolerance) {
                    setIsAlreadySigned(true);
                    const path =
                        typeof officerData.zero_tolerance === "object"
                            ? officerData.zero_tolerance.path
                            : officerData.zero_tolerance;

                    const fileUrl = path.startsWith("http")
                        ? path
                        : `https://sbg.ingenioushitech.com/${path}`;

                    setSignedPdfUrl(fileUrl);
                    const pdfResponse = await fetch(fileUrl);
                    if (!pdfResponse.ok) throw new Error("Failed to fetch signed PDF");
                    pdfBytes = await pdfResponse.arrayBuffer();
                } else {
                    const pdfResponse = await fetch("/SBG_Zero_Tolerance_Policy.pdf");
                    if (!pdfResponse.ok) throw new Error("Failed to fetch PDF template");
                    const templateBytes = await pdfResponse.arrayBuffer();
                    pdfBytes = await prefillUserDetails(templateBytes, officerData);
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

    const prefillUserDetails = async (pdfBytes, officerData) => {
        try {
            const pdfDoc = await PDFDocument.load(pdfBytes);
            pdfDoc.registerFontkit(fontkit);

            const form = pdfDoc.getForm();
            [...form.getFields()].forEach((field) => {
                try {
                    form.removeField(field);
                } catch (err) {
                    // Ignore field removal errors
                }
            });

            const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
            const pages = pdfDoc.getPages();

            if (pages.length >= 2) {
                const targetPage = pages[1];
                const officerFullName = [officerData?.firstName, officerData?.lastName]
                    .filter(Boolean)
                    .join(" ");
                const employeeId = officerData?.employeeNumber || "";
                const firstAssignedSite = Array.isArray(officerData?.assignSiteIds)
                    ? officerData.assignSiteIds[0]
                    : null;
                const assignedLocation =
                    (typeof firstAssignedSite === "object" && firstAssignedSite?.siteName) ||
                    "";
                const signedDateStr = moment().format("MM/DD/YYYY");

                const textFields = [
                    { text: officerFullName, x: 215, y: 499, boxY: 494.15 },
                    { text: employeeId, x: 215, y: 468, boxY: 463.15 },
                    { text: assignedLocation, x: 215, y: 437, boxY: 432.15 },
                    { text: "", x: 215, y: 406, boxY: 401.15 },
                    { text: signedDateStr, x: 215, y: 375, boxY: 370.15 },
                    { text: "Security Base Group", x: 215, y: 344, boxY: 339.15 },
                    { text: "", x: 215, y: 313, boxY: 308.15 },
                    { text: signedDateStr, x: 215, y: 282, boxY: 277.15 },
                ];

                textFields.forEach(({ text, x, y, boxY }) => {
                    targetPage.drawRectangle({
                        x: 214,
                        y: boxY - 0.5,
                        width: 348,
                        height: 24,
                        color: rgb(1, 1, 1),
                    });
                    targetPage.drawLine({
                        start: { x: 215.35, y: boxY },
                        end: { x: 560.65, y: boxY },
                        thickness: 0.8,
                        color: rgb(0.2, 0.2, 0.2),
                    });
                    if (text) {
                        targetPage.drawText(String(text), {
                            x,
                            y,
                            size: 10.5,
                            font: helveticaFont,
                            color: rgb(0, 0, 0),
                        });
                    }
                });
            }

            return await pdfDoc.save({ useObjectStreams: false });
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

        if (pages.length >= 2) {
            const targetPage = pages[1];
            targetPage.drawImage(signatureImage, {
                x: 215,
                y: 400.8,
                width: 85,
                height: 23,
            });
        }

        return await pdfDoc.save({ useObjectStreams: false });
    };

    const refreshUserData = async () => {
        try {
            const res = await Dataservice.getOfficersById(userId);
            localStorage.setItem("user", JSON.stringify(res?.data?.data));
            updateUser(res?.data?.data);
        } catch (error) {
            console.error("Error refreshing user data:", error);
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
            const pdfFile = new File([pdfBlob], "signed_zero_tolerance_policy.pdf", {
                type: "application/pdf",
            });

            const formData = new FormData();
            formData.append("zero_tolerance", pdfFile);
            formData.append("zero_tolerance_sign", parentAutographData);
            formData.append("zero_tolerance_signed_date", new Date());

            const res = await Dataservice.updateOfficerById(userId, formData);
            if (res.status !== 200) {
                throw new Error(res?.data?.message || "Failed to upload signed policy");
            }

            const blobUrl = URL.createObjectURL(pdfBlob);
            window.open(blobUrl, "_blank");

            toast.success("Zero Tolerance Policy acknowledged and signed successfully!");
            setIsAlreadySigned(true);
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
                    <h3 className="colorHeadThree">Zero Tolerance Policy</h3>
                    <p className="text-muted">
                        Review the policy and provide your signature below to acknowledge receipt and understanding.
                    </p>
                </div>
            </div>

            <div
                className="doc-sign-preview-div"
                style={{
                    maxHeight: "600px",
                    overflowY: "auto",
                    border: "1px solid #dee2e6",
                    borderRadius: "8px",
                    backgroundColor: "#f8f9fa",
                    padding: "10px",
                }}
            >
                {pdfLoading ? (
                    <div style={{ textAlign: "center", padding: "60px" }}>
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3">Preparing policy document...</p>
                    </div>
                ) : (
                    pdfPageImages.map((imgSrc, index) => (
                        <div
                            key={index}
                            className="pdf-page-wrapper mb-4 shadow-sm mx-auto"
                            style={{ maxWidth: "850px" }}
                        >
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
                        <label
                            className="form-label fw-bold mb-2"
                            style={{ color: "#084e8a", fontSize: "1.1rem", letterSpacing: "0.5px" }}
                        >
                            Please Draw Your Signature Below *
                        </label>
                        <div
                            className="signature-outer-div"
                            style={{ position: "relative", marginBottom: "20px" }}
                        >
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
                                    padding: "2px",
                                }}
                            />
                            <div
                                className="sign-doc-signature-div"
                                style={{
                                    border: "2px dashed #084e8a",
                                    borderRadius: "8px",
                                    backgroundColor: "#fff",
                                    overflow: "hidden",
                                }}
                            >
                                <SignatureCanvas
                                    penColor="black"
                                    canvasProps={{
                                        width: 450,
                                        height: 150,
                                        style: { touchAction: "none", display: "block" },
                                    }}
                                    ref={parentAutoGraphRef}
                                    onEnd={handleParentAutographEnd}
                                />
                                <p className="text-center text-muted small mt-2 mb-0 pt-1">
                                    Officer Signature
                                </p>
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
                                    fontSize: "1.1rem",
                                }}
                            >
                                {loading ? "Submitting..." : "Acknowledge & Submit"}
                            </Button>
                        </div>
                    </div>
                </form>
            ) : (
                <div className="text-center mt-5 pb-5">
                    <div
                        className="alert alert-success d-inline-block px-5 py-3"
                        style={{ borderRadius: "15px" }}
                    >
                        <i className="fas fa-check-circle me-2"></i>
                        You have already signed this policy.
                    </div>
                    {signedPdfUrl && (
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
                                    fontWeight: "bold",
                                }}
                            >
                                <i className="fas fa-download me-2"></i> Download Signed Policy
                            </Button>
                        </div>
                    )}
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

export default ZeroTolerancePolicy;
