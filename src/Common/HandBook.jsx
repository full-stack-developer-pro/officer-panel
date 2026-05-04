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

const Handbook = ({ onSignComplete }) => {
    const userId = JSON.parse(localStorage.getItem('userId'));
    const { user, updateUser } = useUser()
    const parentAutoGraphRef = useRef(null);
    const [parentAutographData, setParentAutographData] = useState(null);
    const [docCheckBox, setDocCheckBox] = useState(false);
    const [policyCheckbox, setPolicyCheckbox] = useState(false);
    const [documentFile, setDocumentFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pdfPageImages, setPdfPageImages] = useState([]);
    const [prefilledPdfBytes, setPrefilledPdfBytes] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(true);

    const fullName = (user?.firstName || "") + " " + (user?.lastName || "");

    useEffect(() => {
        const loadAndPrefillPdf = async () => {
            try {
                const pdfResponse = await fetch("/sign-document.pdf");
                if (!pdfResponse.ok) {
                    throw new Error("Failed to fetch PDF");
                }
                const pdfBytes = await pdfResponse.arrayBuffer();

                const prefilledBytes = await prefillUserDetails(pdfBytes);
                setPrefilledPdfBytes(prefilledBytes);

                // Render PDF pages to images for mobile compatibility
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
                toast.error("Failed to load document template");
            } finally {
                setPdfLoading(false);
            }
        };

        loadAndPrefillPdf();
    }, []);

    const prefillUserDetails = async (pdfBytes) => {
        const pdfDoc = await PDFDocument.load(pdfBytes);
        pdfDoc.registerFontkit(fontkit);

        const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const pages = pdfDoc.getPages();

        pages[18].drawText(fullName || "", {
            x: 190,
            y: 420,
            size: 12,
            font: timesRomanFont,
        });

        pages[19].drawText(fullName || "", {
            x: 160,
            y: 95,
            size: 12,
            font: timesRomanFont,
        });

        pages[20].drawText(fullName || "", {
            x: 120,
            y: 625,
            size: 12,
            font: timesRomanFont,
        });

        pages[20].drawText(fullName || "", {
            x: 100,
            y: 270,
            size: 12,
            font: timesRomanFont,
        });

        pdfDoc.setTitle("Security Base Group, Inc.");
        pdfDoc.setAuthor("Security Base Group, Inc.");
        pdfDoc.setSubject("SBG Handbook");

        return await pdfDoc.save();
    };

    const handleParentAutographEnd = async () => {
        if (!parentAutoGraphRef.current) return;

        if (parentAutoGraphRef.current.isEmpty()) {
            toast.error("Signature is required!");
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

        const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const pages = pdfDoc.getPages();

        pages[18].drawImage(signatureImage, {
            x: 190,
            y: 380,
            width: 50,
            height: 20,
        });

        pages[20].drawImage(signatureImage, {
            x: 90,
            y: 230,
            width: 50,
            height: 20,
        });

        const today = moment(new Date()).format("DD-MM-YYYY");

        pages[19].drawText(today, {
            x: 70,
            y: 660,
            size: 12,
            font: timesRomanFont,
        });

        pages[20].drawText(today, {
            x: 120,
            y: 178,
            size: 12,
            font: timesRomanFont,
        });

        return await pdfDoc.save();
    };

    const uploadPdfToBackend = async (pdfBlob) => {
        try {
            const formData = new FormData();
            const pdfFile = new File([pdfBlob], 'handbook.pdf', {
                type: 'application/pdf'
            });

            formData.append('handbook', pdfFile);

            const response = await Dataservice.uploadDocument(userId, formData);

            if (response.status === 200) {
                console.log('Handbook PDF uploaded successfully:', response.data);
                toast.success('Handbook PDF saved successfully!');
            }
        } catch (error) {
            console.error('Error uploading Handbook PDF:', error);
            toast.error('Handbook PDF generated but upload failed. Please try again.');
        } finally {
            getUser()
        }
    };

    const getUser = async () => {
        try {
            const res = await Dataservice.getOfficersById(userId);

            localStorage.setItem("user", JSON.stringify(res?.data?.data));
            updateUser(res?.data?.data)
        } catch (error) {
            console.error('Error getting officer:', error);
            toast.error('Failed to fetch updated user data.');
        }
    };

    const handleDocSubmit = async (e) => {
        e.preventDefault();

        if (!docCheckBox) return toast.error("Please accept terms and conditions!");
        if (!policyCheckbox) return toast.error("Please accept policies!");
        if (!documentFile) return toast.error("Signature is required!");

        setLoading(true);
        try {
            const signatureBytes = await documentFile.arrayBuffer();

            const formData = new FormData();
            formData.append("isHandbookSigned", true);
            formData.append("officerSignDate", moment().format("DD-MM-YYYY"));

            const res = await Dataservice.updateOfficerById(userId, formData);
            if (res.status !== 200) {
                throw new Error(res?.data?.message || "Failed to update signature");
            }

            const updatedUser = res.data.data;
            localStorage.setItem("user", JSON.stringify(updatedUser));

            if (onSignComplete) {
                onSignComplete(updatedUser);
            }

            toast.success(res.data.message || "Document signed successfully!");

            const modifiedPdf = await addSignatureToDocument(
                prefilledPdfBytes,
                signatureBytes
            );

            const pdfBlob = new Blob([modifiedPdf], { type: "application/pdf" });

            const blobUrl = URL.createObjectURL(pdfBlob);
            window.open(blobUrl, "_blank");

            await uploadPdfToBackend(pdfBlob);

            setLoading(false);
        } catch (err) {
            console.error("Error:", err);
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
        <div className="handbook-component">
            <div className="doc-sign-preview-div" style={{ maxHeight: "600px", overflowY: "auto", border: "1px solid #ccc", borderRadius: "4px" }}>
                {pdfLoading ? (
                    <div style={{ textAlign: "center", padding: "40px" }}>
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p style={{ marginTop: "10px" }}>Loading document...</p>
                    </div>
                ) : (
                    pdfPageImages.map((imgSrc, index) => (
                        <img
                            key={index}
                            src={imgSrc}
                            alt={`Page ${index + 1}`}
                            style={{ width: "100%", display: "block", borderBottom: index < pdfPageImages.length - 1 ? "2px solid #ccc" : "none" }}
                        />
                    ))
                )}
            </div>

            <form onSubmit={handleDocSubmit}>
                <div className="sign-doc-bottem">
                    <div className="mt-2">
                        <Checkbox
                            checked={docCheckBox}
                            onChange={(e) => setDocCheckBox(e.target.checked)}
                            id="accept-terms-doc"
                            sx={{ py: 0 }}
                        />
                        <label htmlFor="accept-terms-doc">
                            By checking you accept the <b>terms</b> & <b>conditions</b>
                        </label>
                        <br />
                        <Checkbox
                            checked={policyCheckbox}
                            onChange={(e) => setPolicyCheckbox(e.target.checked)}
                            id="accept-terms-policy"
                        />
                        <label htmlFor="accept-terms-policy">
                            By checking you have read all the <b>policies</b>
                        </label>
                    </div>

                    <div className="signature-outer-div">
                        <ReplayIcon
                            onClick={handleResetSignature}
                            className="reaset-icon"
                        />
                        <div className="sign-doc-signature-div">
                            <SignatureCanvas
                                penColor="black"
                                canvasProps={{
                                    width: 250,
                                    height: 78,
                                    style: { touchAction: 'none' }
                                }}
                                ref={parentAutoGraphRef}
                                onEnd={handleParentAutographEnd}
                            />

                            <p style={{ textAlign: "right" }}>Officer signature</p>
                        </div>
                    </div>
                </div>

                <div className="sign-doc-btn-div">
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        className="sign-doc-btn"
                    >
                        Submit
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default Handbook;