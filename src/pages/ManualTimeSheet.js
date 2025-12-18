import React, { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import { Modal, Button } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";
import html2pdf from "html2pdf.js";
import "../customCss/TimeSheet.css";
import logo from "../images/logo.png";
import dayjs from "dayjs";
import Loader from "../Common/Loader";

const ManualTimeSheet = () => {
    const [loading, setLoading] = useState(false);
    const [officer, setOfficer] = useState({});
    const [rows, setRows] = useState(Array(15).fill({
        jobSite: "",
        date: "",
        timeOn: "",
        timeOff: "",
        totalHours: ""
    }));

    // Header Info State
    const [headerInfo, setHeaderInfo] = useState({
        firstName: "",
        lastName: "",
        dateFrom: "",
        dateTo: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        email: "",
        phone: "",
        totalHoursWorked: "",
        dateSigned: dayjs().format("MMM D, YYYY")
    });

    const [mainSignature, setMainSignature] = useState(null);

    // Modal State for Signatures
    const [showSigModal, setShowSigModal] = useState(false);
    const sigCanvasRef = useRef({});

    useEffect(() => {
        const storedOfficer = JSON.parse(localStorage.getItem("user") || "{}");
        setOfficer(storedOfficer);
        if (storedOfficer) {
            setHeaderInfo(prev => ({
                ...prev,
                firstName: storedOfficer?.firstName || "",
                lastName: storedOfficer?.lastName || "",
                email: storedOfficer?.emailAddress || "",
                phone: storedOfficer?.phoneNumber || "",
                address: storedOfficer?.address1 || storedOfficer?.address2 || "",
                city: storedOfficer?.city || "",
                state: storedOfficer?.state || "",
                zip: storedOfficer?.postalCode || ""
            }));
        }
        document.title = "Manual Timesheet || Officer Panel";
    }, []);

    const handleHeaderChange = (e) => {
        const { name, value, type, checked } = e.target;
        setHeaderInfo(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleRowChange = (index, field, value) => {
        const newRows = [...rows];
        newRows[index] = { ...newRows[index], [field]: value };
        setRows(newRows);
    };

    const openSignatureModal = () => {
        setShowSigModal(true);
    };

    const saveSignature = () => {
        if (sigCanvasRef.current.isEmpty()) {
            toast.warning("Please sign before saving.");
            return;
        }
        const dataURL = sigCanvasRef.current.toDataURL("image/png");
        setMainSignature(dataURL);
        setShowSigModal(false);
    };

    const clearSignatureState = () => {
        setMainSignature(null);
    };

    const handlePrint = () => {
        const element = document.getElementById("printArea");

        setLoading(true);
        document.body.classList.add("print-mode");

        // Options matching TimeSheetPdf.js
        const opt = {
            margin: [10, 10, 10, 10],
            filename: `SBG-Officer-Timesheet-${officer.firstName || 'User'}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                scrollY: 0,
                windowWidth: element.scrollWidth,
            },
            jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["avoid-all", "css", "legacy"] },
        };

        html2pdf()
            .set(opt)
            .from(element)
            .save()
            .then(() => {
                document.body.classList.remove("print-mode");
                setLoading(false);
                toast.success("PDF Downloaded successfully!");
            })
            .catch(err => {
                console.error(err);
                document.body.classList.remove("print-mode");
                setLoading(false);
                toast.error("Failed to generate PDF");
            });
    };

    // Helper to check if a row has data to display signature
    const hasRowData = (row) => {
        return row.jobSite || row.date || row.timeOn || row.timeOff || row.totalHours;
    };

    return (
        <div className="timesheet-container">
            {loading && <Loader />}
            <div className="container d-flex align-items-center justify-content-center flex-column p-3 wholeSec" style={{ maxWidth: "1000px" }}>
                <div id="printArea" className="pageSec p1">
                    <div className="pageHeadFlex">
                        <div className="pageHeadFlexL">
                            <img src={logo} alt="Logo" />
                        </div>
                        <div className="pageHeadFlexR">
                            <h2 className="mb-0">
                                Security Base Group, Inc.
                            </h2>
                            <h2>
                                Security Officer's Time Sheet
                            </h2>
                            <h4>(818)964-9174, Teamsupport@securitybasegroup.com</h4>
                        </div>
                    </div>

                    <p className="l_input firstRow mb-2">
                        FIRST NAME:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "18%" }}
                            name="firstName" value={headerInfo.firstName} onChange={handleHeaderChange}
                        />
                        LAST NAME:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "18%" }}
                            name="lastName" value={headerInfo.lastName} onChange={handleHeaderChange}
                        />
                        Dates from
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "12%" }}
                            name="dateFrom" value={headerInfo.dateFrom} onChange={handleHeaderChange}
                        />
                        to
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "12%" }}
                            name="dateTo" value={headerInfo.dateTo} onChange={handleHeaderChange}
                        />
                    </p>
                    <p className="l_input secondRow mb-2">
                        ADDRESS:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "26%" }}
                            name="address" value={headerInfo.address} onChange={handleHeaderChange}
                        />
                        CITY:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "26%" }}
                            name="city" value={headerInfo.city} onChange={handleHeaderChange}
                        />
                        STATE:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "10%" }}
                            name="state" value={headerInfo.state} onChange={handleHeaderChange}
                        />
                        ZIP:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "10%" }}
                            name="zip" value={headerInfo.zip} onChange={handleHeaderChange}
                        />
                    </p>
                    <p className="l_input thirdRow mb-2">
                        EMAIL:
                        <input
                            className="b_input mb-0 ps-2" style={{ width: "30%" }}
                            name="email" value={headerInfo.email} onChange={handleHeaderChange}
                        />
                        PHONE:
                        <input
                            className="b_input mb-0 ps-2" type="text" style={{ width: "30%" }}
                            name="phone" value={headerInfo.phone} onChange={handleHeaderChange}
                        />
                    </p>

                    <div className="tOuter">
                        <table className="table timeTable">
                            <thead>
                                <tr>
                                    <th colSpan="3">Job Site</th>
                                    <th>Date</th>
                                    <th>Time On Duty</th>
                                    <th>Time Off Duty</th>
                                    <th>Total Hours</th>
                                    <th>Signature</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row, idx) => (
                                    <tr key={idx}>
                                        <td colSpan="3">
                                            <input
                                                className="t_input mb-0"
                                                value={row.jobSite}
                                                onChange={(e) => handleRowChange(idx, 'jobSite', e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                className="t_input mb-0 text-center"
                                                value={row.date}
                                                onChange={(e) => handleRowChange(idx, 'date', e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                className="t_input mb-0 text-center"
                                                value={row.timeOn}
                                                onChange={(e) => handleRowChange(idx, 'timeOn', e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                className="t_input mb-0 text-center"
                                                value={row.timeOff}
                                                onChange={(e) => handleRowChange(idx, 'timeOff', e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                className="t_input mb-0 text-center"
                                                value={row.totalHours}
                                                onChange={(e) => handleRowChange(idx, 'totalHours', e.target.value)}
                                            />
                                        </td>
                                        <td className="text-center">
                                            {hasRowData(row) && mainSignature ? (
                                                <img
                                                    src={mainSignature}
                                                    alt="Sig"
                                                    style={{ width: "100px", height: "25px", objectFit: "contain" }}
                                                />
                                            ) : (
                                                <span>—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="row">
                        <div className="col-sm-8 d-flex align-items-center">
                            {/* Checkbox removed as per TimeSheetPdf.js layout or kept if needed. Keeping generic layout. */}
                        </div>
                        <div className="col-sm-4 d-flex justify-content-end pt-lg-0 pt-2">
                            <p className="l_input d-flex m-0">
                                Total Hours Worked:
                                <input
                                    className="b_input mb-0 ps-2" type="text" style={{ width: "50%" }}
                                    name="totalHoursWorked" value={headerInfo.totalHoursWorked} onChange={handleHeaderChange}
                                />
                            </p>
                        </div>
                    </div>

                    <p className="longText">
                        To all employees: You must <strong>report your Time Sheet hours on the 1<sup>st</sup> and the 16<sup>th</sup> day of each month</strong> in order to get paid on time. It's the employee's responsibility to ensure the office receives the time sheet on time. <br />
                        You could Email your sheet to <a href="mailto:Teamsupport@securitybasegroup.com" style={{ color: "#0d6efd", textDecoration: "underline" }}>Teamsupport@securitybasegroup.com</a>, or hand it to your supervisor. Pay periods are always from 11th to 15th Due on the 22th of the month and second pay period starts from 16th to end of the month and due on the 7<sup>th</sup> of the month.
                        The payroll checks are mailed on the 7<sup>th</sup> and the 22<sup>nd</sup> of every month. If payday falls on a Saturday then the check will be mailed on Friday. If it falls on Sunday the check will be mailed on Monday. Please allow three business days for delivery by U.S. Mail.<br />
                        <span className="spacer"></span>
                        I hereby certify that the time and hours recorded on this time record accurately and fully identify all the time that I have worked during the designated pay period. I further acknowledge that I have taken all meal and rest periods to which I am entitled under the law during the pay period, including one rest period for every four hours of work or major fraction thereof and one duty-free meal period whenever I worked more than five hours, unless otherwise agreed to on the On Duty Meal and Rest Periods Agreement. I further acknowledge that I have not violated any policy of the employer during the pay period, including, but not limited to, the employer's policy against working unauthorized overtime. In case of any emergency, feel free to contact at <a href="tel:(818)964-9174" style={{ color: "#0d6efd", textDecoration: "underline" }}>(818)964-9174</a>.
                    </p>

                    <div className="row mt-2">
                        <div className="col-sm-3">
                            <p className="l_input d-flex m-0">
                                Date:
                                <input
                                    className="b_input noMax mb-0 ps-2" type="text"
                                    name="dateSigned" value={headerInfo.dateSigned} onChange={handleHeaderChange}
                                />
                            </p>
                        </div>
                        <div className="col-sm-9 d-flex justify-content-end pt-lg-0 pt-3">
                            <div className="signature-wrapper d-flex" onClick={openSignatureModal} style={{ cursor: 'pointer' }}>
                                <div className="signature-label me-3">Signature:</div>
                                {mainSignature ? (
                                    <div style={{ position: 'relative' }}>
                                        <img
                                            src={mainSignature}
                                            alt="Main Signature"
                                            style={{
                                                width: "300px",
                                                height: "50px",
                                                objectFit: "contain",
                                                borderBottom: "1px solid #000"
                                            }}
                                        />
                                        <button
                                            type="button"
                                            className="clear-signature"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                clearSignatureState();
                                            }}
                                            style={{ top: '-10px', right: '-10px' }}
                                        >Clear</button>
                                    </div>
                                ) : (
                                    <div style={{
                                        borderBottom: '1px solid black',
                                        minWidth: '200px',
                                        minHeight: '30px',
                                        display: 'flex',
                                        alignItems: 'end',
                                        color: '#ccc',
                                        fontSize: '12px'
                                    }}>
                                        Click to sign
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 text-center">
                    <button
                        type="button"
                        className="btn btn-primary mb-4 no-print"
                        onClick={handlePrint}
                        id="printToPdfButton"
                        disabled={loading}
                    >
                        {loading ? "Please Wait..." : "Print to PDF"}
                    </button>
                </div>
            </div>

            {/* Signature Modal */}
            <Modal show={showSigModal} onHide={() => setShowSigModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Sign Here</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div style={{ border: '1px solid #000', width: '100%', height: '200px' }}>
                        <SignatureCanvas
                            penColor='black'
                            canvasProps={{ width: 460, height: 200, className: 'sigCanvas' }}
                            ref={sigCanvasRef}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => sigCanvasRef.current.clear()}>
                        Clear
                    </Button>
                    <Button variant="primary" onClick={saveSignature}>
                        Save
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default ManualTimeSheet;
