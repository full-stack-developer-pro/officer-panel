import React, {
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import html2pdf from "html2pdf.js";
import "../customCss/TimeSheet.css";
import dayjs from "dayjs";
import Loader from "./Loader";
import Logo from "../images/logo.png";
import { IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

const TimeSheetPDF = forwardRef(
  (
    { officerData, timesheetData, startDate, endDate, signature, onEdit },
    ref
  ) => {
    const printRef = useRef();
    const [loading, setLoading] = useState(false);

    const getPdfOptions = (element) => ({
      margin: [10, 10, 10, 10],
      filename: `SBG-Officer-Timesheet-${officerData?.firstName || "Unknown"
        }.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        scrollY: 0,
        windowWidth: element.scrollWidth,
      },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["avoid-all", "css", "legacy"] },
    });

    useImperativeHandle(ref, () => ({
      downloadPdf: async () => {
        try {
          setLoading(true);
          const element = printRef.current;
          document.body.classList.add("print-mode");
          document.body.style.zoom = "100%";
          window.scrollTo(0, 0);

          const opt = getPdfOptions(element);
          await html2pdf().set(opt).from(element).save();
        } catch (err) {
          console.error("Error generating PDF:", err);
        } finally {
          document.body.classList.remove("print-mode");
          setLoading(false);
        }
      },
      getPdfBlob: async () => {
        try {
          setLoading(true);
          const element = printRef.current;
          document.body.classList.add("print-mode");
          document.body.style.zoom = "100%";
          window.scrollTo(0, 0);

          const opt = getPdfOptions(element);
          const pdfBlob = await html2pdf()
            .set(opt)
            .from(element)
            .output("blob");
          return pdfBlob;
        } catch (err) {
          console.error("Error generating PDF blob:", err);
          throw err;
        } finally {
          document.body.classList.remove("print-mode");
          setLoading(false);
        }
      },
    }));

    const formatDate = (date) =>
      date ? dayjs(date).format("MMM D, YYYY") : "";
    const formatTime = (date) => (date ? dayjs(date).format("hh:mm A") : "");

    // Use passed signature or fallback to officer's stored signature
    const displaySignature = signature || officerData?.officerSign;

    const parseTotalHoursToMinutes = (str) => {
      if (!str) return 0;
      if (typeof str === "number") {
        return Math.round(str * 60);
      }
      const val = String(str).trim();
      if (!val) return 0;

      let hrs = 0;
      let mins = 0;

      const hrMatch = val.match(/(\d+)\s*hr/i);
      const minMatch = val.match(/(\d+)\s*min/i);

      if (hrMatch || minMatch) {
        if (hrMatch) hrs = parseInt(hrMatch[1], 10) || 0;
        if (minMatch) mins = parseInt(minMatch[1], 10) || 0;
        return hrs * 60 + mins;
      }

      const num = parseFloat(val);
      if (!isNaN(num)) {
        return Math.round(num * 60);
      }

      return 0;
    };

    // Calculate total hours and minutes
    const calculateTotalDuration = () => {
      let totalMinutes = 0;
      timesheetData?.forEach((row) => {
        const entryHours = row?.totalHours || row?.hoursBetween;
        let parsedMins = parseTotalHoursToMinutes(entryHours);

        if (parsedMins === 0 && row.startDateTime && row.endDateTime) {
          const start = dayjs(row.startDateTime);
          const end = dayjs(row.endDateTime);
          const diff = end.diff(start, "minute");
          if (diff > 0) {
            parsedMins = diff;
          }
        }

        totalMinutes += parsedMins;
      });

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      let decimalStr = "";
      if (minutes > 0) {
        const decimalValue = (minutes / 60).toFixed(2);
        decimalStr = ` (${decimalValue}hr)`;
      }

      return `${hours} hr ${minutes} min${decimalStr}`;
    };

    return (
      <div className="timesheet-container">
        {loading && <Loader />}
        <div ref={printRef} id="printArea" className="pageSec p1">
          {/* Header */}
          <div className="pageHeadFlex">
            <div className="pageHeadFlexL">
              <img src={Logo} alt="Logo" />
            </div>
            <div className="pageHeadFlexR">
              <h2 className="mb-0">Security Base Group, Inc.</h2>
              <h2>Security Officer's Time Sheet</h2>
              <h4>(818)964-9174, Teamsupport@securitybasegroup.com</h4>
            </div>
          </div>

          {/* Officer Info */}
          <p className="l_input firstRow mb-2">
            FIRST NAME:{" "}
            <input
              className="b_input mb-0"
              style={{ width: "18%" }}
              value={officerData?.firstName || ""}
              readOnly
            />{" "}
            LAST NAME:{" "}
            <input
              className="b_input mb-0"
              style={{ width: "18%" }}
              value={officerData?.lastName || ""}
              readOnly
            />{" "}
            Dates from{" "}
            <input
              className="b_input mb-0"
              style={{ width: "12%" }}
              value={formatDate(startDate)}
              readOnly
            />{" "}
            to{" "}
            <input
              className="b_input mb-0"
              style={{ width: "12%" }}
              value={formatDate(endDate)}
              readOnly
            />
          </p>

          <p className="l_input thirdRow mb-2">
            EMAIL:{" "}
            <input
              className="b_input mb-0"
              style={{ width: "30%" }}
              value={officerData?.emailAddress || ""}
              readOnly
            />{" "}
            PHONE:{" "}
            <input
              className="b_input mb-0"
              style={{ width: "30%" }}
              value={officerData?.phoneNumber || ""}
              readOnly
            />
          </p>

          {/* Timesheet Table */}
          <div className="tOuter">
            <table className="table timeTable">
              <thead>
                <tr>
                  <th colSpan={3}>Job Site</th>
                  <th>Date</th>
                  <th>Time On Duty</th>
                  <th>Time Off Duty</th>
                  <th>Total Hours</th>
                  <th>Signature</th>
                </tr>
              </thead>
              <tbody>
                {timesheetData?.map((row, idx) => (
                  <tr key={idx}>
                    <td colSpan={3}>
                      <input
                        className="t_input mb-0"
                        value={row?.clientSiteId?.siteName || ""}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        className="t_input mb-0 text-center"
                        value={formatDate(row?.startDateTime)}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        className="t_input mb-0 text-center"
                        value={formatTime(row?.startDateTime)}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        className="t_input mb-0 text-center"
                        value={formatTime(row?.endDateTime)}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        className="t_input mb-0 text-center"
                        value={row?.totalHours}
                        readOnly
                      />
                    </td>
                    <td className="text-center">
                      {displaySignature ? (
                        <img
                          src={displaySignature}
                          alt="Signature"
                          style={{
                            width: "100px",
                            height: "25px",
                            objectFit: "contain",
                          }}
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
              {/* <input type="checkbox" id="mail" class="me-2" />
            <label for="mail" class="p_label">
              PLEASE CHECK BOX IF YOUR MAILING ADDRESS HAS CHANGED
            </label> */}
            </div>
            <div className="col-sm-4 d-flex justify-content-end pt-lg-0 pt-2">
              <p className="l_input d-flex m-0">
                Total Hours Worked:
                <input
                  className="b_input mb-0"
                  style={{ width: "50%" }}
                  value={calculateTotalDuration()}
                  readOnly
                />
              </p>
            </div>
          </div>
          <p className="longText">
            To all employees: You must
            <strong>
              {" "}
              report your Time Sheet hours on the 1<sup>st</sup> and the 16
              <sup>th</sup>
              day of each month{" "}
            </strong>
            in order to get paid on time. It's the employee's responsibility to
            ensure the office receives the time sheet on time. <br />
            You could Email your sheet to{" "}
            <a
              style={{ color: "#0d6efd", textDecoration: "underline" }}
              href="mailto: Teamsupport@securitybasegroup.com"
            >
              Teamsupport@securitybasegroup.com
            </a>
            , or hand it to your supervisor. Pay periods are always from the 1
            <sup>st</sup> to the 15<sup>th</sup>, due on the 20<sup>th</sup> of
            the month, and the second pay period starts from the 16<sup>th</sup>{" "}
            to the end of the month and is due on the 5<sup>th</sup> of the
            month. The payroll checks are mailed on the 5<sup>th</sup> and the
            20<sup>th</sup> of every month. If payday falls on a Saturday then
            the check will be mailed on Friday. If it falls on Sunday the check
            will be mailed on Monday. Please allow three business days for
            delivery by U.S. Mail.
            <br />
            <span className="spacer"></span>I hereby certify that the time and
            hours recorded on this time record accurately and fully identify all
            the time that I have worked during the designated pay period. I
            further acknowledge that I have taken all meal and rest periods to
            which I am entitled under the law during the pay period, including
            one rest period for every four hours of work or major fraction
            thereof and one duty-free meal period whenever I worked more than
            five hours, unless otherwise agreed to on the On Duty Meal and Rest
            Periods Agreement. I further acknowledge that I have not violated
            any policy of the employer during the pay period, including, but not
            limited to, the employer's policy against working unauthorized
            overtime. In case of any emergency, feel free to contact at{" "}
            <a
              style={{ color: "#0d6efd", textDecoration: "underline" }}
              href="tel:(818)964-9174"
            >
              (818)964-9174
            </a>
            .
          </p>
          <div className="row mt-2">
            <div className="col-sm-3">
              <p className="l_input d-flex m-0">
                Date:{" "}
                <input
                  className="b_input noMax mb-0"
                  value={dayjs().format("MMM D, YYYY")}
                  readOnly
                />
              </p>
            </div>
            <div className="col-sm-9 d-flex justify-content-end pt-lg-0 pt-3">
              <div className="signature-wrapper d-flex">
                <div className="signature-label me-3">Signature:</div>
                {displaySignature ? (
                  <img
                    src={displaySignature}
                    alt="Signature"
                    style={{
                      width: "300px",
                      height: "50px",
                      objectFit: "contain",
                      borderBottom: "1px solid #000",
                    }}
                  />
                ) : (
                  <span>No Signature</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default TimeSheetPDF;
