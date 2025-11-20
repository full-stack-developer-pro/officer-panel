import React, { useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const EmployeeRecord = () => {
  const signaturePadsRef = useRef([]);

  useEffect(() => {
    // Initialize signature pads
    signaturePadsRef.current.forEach((canvas) => {
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      let drawing = false;

      const startDrawing = (e) => {
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(getX(e), getY(e));
      };

      const draw = (e) => {
        if (!drawing) return;
        ctx.lineTo(getX(e), getY(e));
        ctx.stroke();
      };

      const stopDrawing = () => {
        drawing = false;
      };

      const getX = (e) => {
        if (e.type.includes("touch")) {
          return e.touches[0].clientX - canvas.getBoundingClientRect().left;
        }
        return e.offsetX || e.layerX - canvas.offsetLeft;
      };

      const getY = (e) => {
        if (e.type.includes("touch")) {
          return e.touches[0].clientY - canvas.getBoundingClientRect().top;
        }
        return e.offsetY || e.layerY - canvas.offsetTop;
      };

      // Mouse events
      canvas.addEventListener("mousedown", startDrawing);
      canvas.addEventListener("mousemove", draw);
      canvas.addEventListener("mouseup", stopDrawing);
      canvas.addEventListener("mouseout", stopDrawing);

      // Touch events
      canvas.addEventListener("touchstart", startDrawing);
      canvas.addEventListener("touchmove", draw);
      canvas.addEventListener("touchend", stopDrawing);

      // Clear button
      const clearButton =
        canvas.parentElement?.querySelector(".clear-signature");
      if (clearButton) {
        clearButton.addEventListener("click", () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
      }
    });

    return () => {
      // Cleanup event listeners
      signaturePadsRef.current.forEach((canvas) => {
        if (!canvas) return;
        canvas.replaceWith(canvas.cloneNode(true));
      });
    };
  }, []);

  const validateAndPrint = () => {
    const fields = document.querySelectorAll("input, textarea, select");
    let allFilled = true;
    const radioGroups = new Set();

    fields.forEach((field) => {
      const isVisible = field.offsetParent !== null && !field.disabled;
      const type = field.type;
      if (field.hasAttribute("data-optional")) return;

      if (isVisible) {
        if (type === "radio") {
          radioGroups.add(field.name);
        } else if (!field.value.trim()) {
          allFilled = false;
          field.style.border = "1px solid red";
        } else {
          field.style.border = "";
        }
      }
    });

    const signaturePads = document.querySelectorAll(".signature-pad");
    signaturePads.forEach((canvas) => {
      const ctx = canvas.getContext("2d");
      const pixelBuffer = new Uint32Array(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer
      );
      const isEmpty = !pixelBuffer.some((color) => color !== 0);

      if (isEmpty) {
        allFilled = false;
        canvas.style.border = "1px solid red";
      } else {
        canvas.style.border = "";
      }
    });

    radioGroups.forEach((name) => {
      const radios = document.querySelectorAll(
        `input[type="radio"][name="${name}"]`
      );
      const oneChecked = Array.from(radios).some((r) => r.checked);
      if (!oneChecked) {
        allFilled = false;
        radios.forEach((r) => (r.parentElement.style.background = "red"));
      } else {
        radios.forEach((r) => (r.parentElement.style.background = ""));
      }
    });

    if (!allFilled) {
      alert("Please fill in all required fields before printing.");
      return;
    }

    window.print();
  };

  const addSignatureRef = (el) => {
    if (el && !signaturePadsRef.current.includes(el)) {
      signaturePadsRef.current.push(el);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center flex-column p-3 wholeSec">
      <p className="fw-bold text-danger text-center Rtag">
        *All fields are required. Please review your details carefully before
        submitting.
      </p>

      {/* Page 1 */}
      <div className="pageSec p1">
        <div className="pageFlex">
          <img src="sbg_logo.png" alt="SBG Handbook" />
          <p className="mb-1">Security Base Group, Inc.</p>
          <h1>Employee Record Book</h1>
          <p className="mb-1">Security Guard</p>
        </div>
      </div>

      {/* Page 2 - Employee Record */}
      <div className="pageSec p2">
        <h2 className="pageHead">Security Base Group, Inc.</h2>
        <h5 className="text-center mb-3">EMPLOYEE RECORD</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Name:
              <input className="b_input" id="name" />
            </p>
            <p className="l_input">
              Address:
              <input className="b_input" id="address" />
            </p>
            <p className="l_input">
              <input className="b_input" id="address2" />
            </p>
            <p className="l_input">
              Social Security #:
              <input className="b_input" id="socialSecurity" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Day Phone:
              <input className="b_input" id="dayPhone" />
            </p>
            <p className="l_input">
              Evening Phone:
              <input className="b_input" id="eveningPhone" />
            </p>
            <p className="l_input">
              Birth Date:
              <input className="b_input" id="birthDate" />
            </p>
          </div>
        </div>

        <h5 className="text-center mb-3">LICENSE & TRAINING INFORMATION</h5>
        <div className="row">
          <div className="col-sm-6">
            <p className="l_input">
              Guard Card #:
              <input className="b_input" id="guardCard" />
            </p>
            <p className="l_input">
              Driver License/ ID #:
              <input className="b_input" id="driverId" />
            </p>
          </div>
          <div className="col-sm-6">
            <p className="l_input">
              Expiration Date:
              <input className="b_input" id="guardExpiration" />
            </p>
            <p className="l_input">
              Expiration Date:
              <input className="b_input" id="driverExpiration" />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              First Aid:
              <input className="b_input" id="firstAid" />
              CPR:
              <input className="b_input" id="cpr" />
            </p>
          </div>
        </div>

        <p>
          <u>OTHER TRAINING:</u>
        </p>
        <div className="row">
          <div className="col-sm-3">
            <p className="l_input">
              1:
              <input className="b_input w-100" id="otherTrainingOne" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              Date:
              <input className="b_input w-100" id="otherTrainingOneDate" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              2:
              <input className="b_input w-100" id="otherTrainingTwo" />
            </p>
          </div>
          <div className="col-sm-3">
            <p className="l_input">
              Date:
              <input className="b_input w-100" id="otherTrainingTwoDate" />
            </p>
          </div>
        </div>

        <h5 className="text-center mb-3 mt-3 border border-dark p-2">
          FOR OFFICE USE ONLY
        </h5>
        <div className="row">
          <div className="col-sm-3">
            <h6>○ NEW</h6>
          </div>
          <div className="col-sm-3">
            <h6>○ REHIRE</h6>
          </div>
          <div className="col-sm-3">
            <h6>○ ADDRESS CHANGE</h6>
          </div>
          <div className="col-sm-3">
            <h6>○ UPDATE</h6>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              EMPLOYEE #<input className="b_input" id="employeeOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              BRANCH:
              <input className="b_input" id="branchOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              COMPUTER OPR. INITIALS:
              <input className="b_input" id="computerOfficerUse" />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-4">
            <p className="l_input">
              Date of Hire:
              <input className="b_input" id="dateOfHireOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Classification:
              <input className="b_input" id="classificationOfficeUse" />
            </p>
          </div>
          <div className="col-sm-4">
            <p className="l_input">
              Supervisor (Division):
              <input className="b_input" id="superVisorOfficerUse" />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              Primary Job Site:
              <input className="b_input" id="primaryJobOfficeUse" />
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-5">
            <p className="l_input mb-0">Employee Type:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0">Full time ○</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0">Part time ○</p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-5">
            <p className="l_input mb-0">Driving Company Vehicle:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0">Yes ○</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input mb-0">No ○</p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-5">
            <p className="l_input">DMV Pull Program Complete:</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input">Yes ○</p>
          </div>
          <div className="col-sm-2">
            <p className="l_input">No ○</p>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-12">
            <p className="l_input">
              Starting Wage $
              <input className="b_input" id="startingWageOfficer" />
              Date
              <input className="b_input" id="dateOfficerUse" />
            </p>
          </div>
        </div>
        <p className="pageFoot">2</p>
      </div>

      {/* Print Button */}
      <div className="col-12 text-center">
        <button
          type="button"
          className="btn btn-primary mb-4 no-print"
          onClick={validateAndPrint}
        >
          Print to PDF
        </button>
      </div>

      <style jsx>{`
        .pageSec {
          width: 794px;
          min-height: 1123px;
          height: fit-content;
          border: 1px solid black;
          margin-bottom: 20px;
          padding: 80px 50px;
          position: relative;
          background: #fff;
        }

        .pageHead {
          position: absolute;
          top: 30px;
          left: 26%;
          font-size: 32px;
          font-weight: 600;
        }

        .pageFoot {
          position: absolute;
          bottom: 30px;
          right: 5%;
          font-weight: 500;
        }

        .pageFlex {
          height: 100%;
          min-height: 1123px;
          width: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }

        .pageFlex img {
          border: 1px solid black;
          padding: 30px 30px 0px 30px;
          margin-bottom: 50px;
        }

        .pageFlex h1 {
          font-weight: 500;
        }

        .b_input {
          outline: none;
          border: none;
          border-bottom: 1px solid #000;
          flex: 1;
        }

        .l_input {
          margin-bottom: 5px;
        }

        @media print {
          .no-print,
          .Rtag {
            display: none;
          }

          .pageSec {
            border: none;
          }

          .pageFoot {
            display: none;
          }

          .btn-primary {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default EmployeeRecord;
