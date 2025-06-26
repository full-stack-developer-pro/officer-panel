import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import {
  TextField,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  Button,
  Card,
  CardContent,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import DataService from "../services/data.service";
import { Link } from "react-router-dom";
import ProfilePhoto from "../images/profile_img.png";
import NotFound from "../images/no-data-found.jpeg";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Spinner from "../sections/Spinner";
import dayjs from "dayjs";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import ClearTwoToneIcon from "@mui/icons-material/ClearTwoTone";

const EditProfile = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = JSON.parse(localStorage.getItem("userId"));

  const navigate = useNavigate();
  const params = useParams();
  const ref = useRef();
  const userImageRef = useRef(null);
  const fileInputRefs = useRef([]);

  const [fileData, setFileData] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);
  const [firstName, setFirstName] = useState(user?.firstName);
  const [lastName, setLastName] = useState(user?.lastName);
  const [email, setEmail] = useState(user?.emailAddress);
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber);
  const [empId, setEmpId] = useState(user?.employeeNumber);
  const [userName, setUserName] = useState(user?.userName);
  const [addressOne, setAddressOne] = useState(user?.address1);
  const [addressTwo, setAddressTwo] = useState(user?.address2);
  const [city, setCity] = useState(user?.city);
  const [addState, setAddState] = useState(user?.state);

  const [countryName, setCountryName] = useState("");
  const [postalCode, setPostalCode] = useState(user?.postalCode);
  const [allSites, setAllSites] = useState([]);
  const [selectedSites, setSelectedSites] = useState(null);
  const [country, setCountry] = useState(user?.country);
  const [allCountry, setAllCountry] = useState(null);

  const [isSuper, setIsSuper] = useState(user?.isSupervisor);
  const [permission, setPermission] = useState(false);
  const [printedLogo, setPrintedLogo] = useState(true);
  const [empNumber, setEmpNumber] = useState(user?.payrollEmployeeNumber);
  const [overTimeWeeklyDis, setOverTimeWeeklyDis] = useState(
    user?.overtimePaidWeekly
  );
  const [overTimeWeeklyVal, setOverTimeWeeklyVal] = useState(
    user?.overtimeWeeklyAfterHrs
  );
  const [overTimeDailyDis, setOverTimeDailyDis] = useState(
    user?.overtimePaidDaily
  );
  const [overTimeDailyVal, setOverTimeDailyVal] = useState(
    user?.overtimeDailyAfterHrs
  );
  const [overTimeDailyTwoDis, setOverTimeDailyTwoDis] = useState(
    user?.overtime2PaidDaily
  );
  const [overTimeDailyTwoVal, setOverTimeDailyTwoVal] = useState(
    user?.overtime2DailyAfterHrs
  );
  const [regularRate, setRegularRate] = useState(user?.payRate);
  const [overTimeRate, setOverTimeRate] = useState(user?.payRateOvertime);
  const [overTimeTwoRate, setOverTimeTwoRate] = useState(
    user?.payRateOvertime2
  );
  const [drivingLicense, setDrivingLicense] = useState(
    user?.drivingLicense || null
  );
  const [firearmPermit, setFirearmPermit] = useState(
    user?.firearmPermit || null
  );
  const [securityGuardCard, setSecurityGuardCard] = useState(
    user?.securityGuardCard || null
  );

  useEffect(() => {
    document.title = "Edit Officer || Officer Apps";
    window.scrollTo(0, 0);
    getInitialData();
  }, []);

  const getInitialData = async () => {
    try {
      const countriesRes = await DataService.getCountries();
      setAllCountry(countriesRes?.data || []);

      if (user?.country) {
        const userCountry = countriesRes?.data?.find(
          (item) => item?.name?.common === user?.country
        );
        setCountry(userCountry);
      }

      const sitesRes = await DataService.getSites();
      const sites = sitesRes?.data?.data.map((item) => item);
      setAllSites(sites);
      const selectedIds = user?.assignSiteIds.map((item) => item);
      setSelectedSites(selectedIds);
    } catch (error) {
      console.log(error);
    }
  };

  const handleButtonClick = () => {
    userImageRef.current.click();
  };

  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      const file = selectedFiles[0];
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData({ file, url: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCheckboxChange = (siteId) => {
    if (selectedSites?.includes(siteId)) {
      setSelectedSites(selectedSites?.filter((id) => id !== siteId));
    } else {
      setSelectedSites([...selectedSites, siteId]);
    }
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      setBtnLoading(true);

      // if (!userName?.trim()) {
      //   toast.error("User Name is required.");
      //   setBtnLoading(false);
      //   return;
      // }

      if (!firstName?.trim()) {
        toast.error("First Name is required.");
        setBtnLoading(false);
        return;
      }

      if (!lastName?.trim()) {
        toast.error("Last Name is required.");
        setBtnLoading(false);
        return;
      }

      if (!email?.trim()) {
        toast.error("Email Address is required.");
        setBtnLoading(false);
        return;
      } else if (!/^\S+@\S+\.\S+$/.test(email)) {
        toast.error("Invalid email format.");
        setBtnLoading(false);
        return;
      }

      if (!phoneNumber?.trim()) {
        toast.error("Phone Number is required.");
        setBtnLoading(false);
        return;
      } else if (!/^\d{10}$/.test(phoneNumber)) {
        toast.error("Phone Number must be 10 digits.");
        setBtnLoading(false);
        return;
      }

      if (!addressOne?.trim()) {
        toast.error("Address Line 1 is required.");
        setBtnLoading(false);
        return;
      }

      if (!addressTwo?.trim()) {
        toast.error("Address Line 2 is required.");
        setBtnLoading(false);
        return;
      }

      if (!city?.trim()) {
        toast.error("City is required.");
        setBtnLoading(false);
        return;
      }

      if (!addState?.trim()) {
        toast.error("State is required.");
        setBtnLoading(false);
        return;
      }

      if (!postalCode?.trim()) {
        toast.error("Postal Code is required.");
        setBtnLoading(false);
        return;
      }

      if (!country || !country.name || !country.name.common) {
        toast.error("Country is required.");
        setBtnLoading(false);
        return;
      }

      console.log("handleSubmit function STARTED");

      // if (!empNumber?.trim()) {
      //   toast.error("Payroll Employee Number is required.");
      //   setBtnLoading(false);
      //   return;
      // }
      // Optional: Supervisor checkbox (boolean), so no validation

      // Proceed to create formData now that everything is valid

      const formData = new FormData();
      formData.append("employeeNumber", empId || "");

      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("isSupervisor", isSuper);
      formData.append("emailAddress", email);
      formData.append("phoneNumber", phoneNumber);
      formData.append("address1", addressOne);
      formData.append("address2", addressTwo || "");
      formData.append("city", city);
      formData.append("state", addState);
      formData.append("postalCode", postalCode);
      formData.append("country", countryName);
      // formData.append("userName", userName);
      formData.append("payrollEmployeeNumber", empNumber);
      formData.append("clientId", userID);

      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("employeeNumber", empId || "");
      formData.append("isSupervisor", isSuper);
      formData.append("emailAddress", email || "");
      formData.append("phoneNumber", phoneNumber || "");
      formData.append("address1", addressOne || "");
      formData.append("address2", addressTwo || "");
      formData.append("city", city || "");
      formData.append("state", addState || "");
      formData.append("postalCode", postalCode || "");
      formData.append("country", country.name.common || "");

      // formData.append("userName", userName);
      // formData.append("payrollEmployeeNumber", empNumber || "");
      // formData.append("overtimePaidWeekly", overTimeWeeklyDis);
      // formData.append("overtimeWeeklyAfterHrs", overTimeWeeklyVal || "");
      // formData.append("overtimePaidDaily", overTimeDailyDis);
      // formData.append("overtimeDailyAfterHrs", overTimeDailyVal || "");
      // formData.append("overtime2PaidDaily", overTimeDailyTwoDis);
      // formData.append("overtime2DailyAfterHrs", overTimeDailyTwoVal || "");
      // formData.append("payRate", regularRate || "");
      // formData.append("payRateOvertime", overTimeRate || "");
      // formData.append("payRateOvertime2", overTimeTwoRate || "");
      // formData.append("clientId", userID);
      // formData.append("timeZoneId", selectedTimeZone);
      console.log("submitted 1");

      (selectedSites || []).forEach((siteId, index) => {
        formData.append(`assignSiteIds[${index}]`, siteId);
      });

      if (documents) {
        const hasInvalidDocument = documents.some(
          (doc) =>
            !doc.documentFile ||
            !doc.documentName ||
            !doc.documentNumber ||
            !doc.startDate ||
            !doc.expiryDate
        );

        if (hasInvalidDocument) {
          toast.error(
            "Please fill all necessary fields in Add document section!"
          );
          setBtnLoading(false);
          return;
        }

          // documents.forEach((doc, index) => {
          //   formData.append(
          //     `documents[${index}][documentName]`,
          //     doc.documentName
          //   );
          //   formData.append(
          //     `documents[${index}][documentNumber]`,
          //     doc.documentNumber
          //   );
          //   formData.append(
          //     `documents[${index}][documentFile]`,
          //     doc.documentFile
          //   );
          //   formData.append(`documents[${index}][startDate]`, doc.startDate);
          //   formData.append(`documents[${index}][expiryDate]`, doc.expiryDate);
          // });
      }

      console.log(documents);
      
      documents.forEach((doc) => {
        formData.append("documentName[]", doc.documentName);
        formData.append("documentNumber[]", doc.documentNumber);
        formData.append("startDate[]", doc.startDate);
        formData.append("expiryDate[]", doc.expiryDate);
        formData.append("documentFile", doc.documentFile);
      });

      console.log("hellole");
      
      const formDataObj = {};
      for (let [key, value] of formData.entries()) {
        formDataObj[key] = value;
      }
      console.log(formDataObj);
      
      const res = await DataService.updateOfficerById(userID, formData);
      if (res?.status === 200) {
        localStorage.setItem("user", JSON.stringify(res?.data?.data));
      }

      // navigate("/");
      toast.success("Details Updated Successfully!");
      setBtnLoading(false);
    } catch (error) {
      const resMessage = error?.response?.data?.message;
      setBtnLoading(false);
      toast.error(resMessage);
    }
  };

  const [documents, setDocuments] = useState([
    {
      documentName: null,
      documentNumber: null,
      documentFile: null,
      startDate: null,
      expiryDate: null,
    },
  ]);

  const renderPreview = (index, file, name) => {
    if (file) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignContent: "center",
            gap: "5px",
            fontSize: 40,
            textAlign: "center",
            color: "#dc3545",
            marginBottom: 8,
          }}
        >
          <i style={{ fontSize: "20px" }} className="far fa-file-pdf"></i>

          <div style={{ fontSize: 14, color: "#333" }}>{name}</div>
        </div>
      );
    } else if (name) {
      return (
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <a
            href={name}
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none"
            style={{ color: "#1976d2" }}
          >
            <i className="far fa-file-pdf" style={{ marginRight: 8 }}></i>
            View Existing File
          </a>
        </div>
      );
    }

    return null;
  };

  const addDocumentFeild = () => {
    setDocuments((prev) => [
      ...prev,
      {
        documentName: "",
        documentNumber: "",
        documentFile: null,
        startDate: null,
        expiryDate: null,
      },
    ]);

    fileInputRefs.current.push(React.createRef());
    console.log("added called", documents);
  };

  const updateDocumentField = (index, feild, value) => {
    setDocuments((prevDocument) =>
      prevDocument.map((doc, i) =>
        i === index ? { ...doc, [feild]: value } : doc
      )
    );
  };

  const handleSelectFileClick = (index) => {
    fileInputRefs.current[index]?.click();
  };

  const removeInputFeild = (index) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));

    fileInputRefs.current.splice(index, 1);
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />

      <div className="addOfficerSec">
        <h2 className="edit-heading">Edit profile</h2>
        <div className="tabProfileSec">
          <div className="row align-items-center">
            <div className="col-sm-3">
              <div className="officerProfile mb-4">
                <input
                  type="file"
                  ref={userImageRef}
                  style={{ display: "none" }}
                  onChangeCapture={onFileChangeCapture}
                />
                {fileData && <img src={fileData?.url} alt="profileImgF" />}
                {printedLogo && !fileData && (
                  <img
                    src={ProfilePhoto}
                    onError={(e) => {
                      e.target.src = ProfilePhoto;
                    }}
                    alt="profileImg"
                  />
                )}
                <button className="btn btn-primary" onClick={handleButtonClick}>
                  Upload Photo
                </button>
              </div>
            </div>
            <div className="col-sm-9">
              <di className="row">
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="First Name*"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="Last Name*"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="Email*"
                      variant="outlined"
                      fullWidth
                      type="email"
                      size="small"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="Phone Number*"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="Employee ID*"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={empId}
                      onChange={(e) => setEmpId(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="mb-4">
                    <TextField
                      label="Username*"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      disabled={true}
                    />
                  </div>
                </div>
              </di>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-4">
              <div className="mb-4">
                <TextField
                  label="Address1*"
                  variant="outlined"
                  fullWidth
                  type="text"
                  size="small"
                  value={addressOne}
                  onChange={(e) => setAddressOne(e.target.value)}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <TextField
                  label="Address2*"
                  variant="outlined"
                  fullWidth
                  type="text"
                  size="small"
                  value={addressTwo}
                  onChange={(e) => setAddressTwo(e.target.value)}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <TextField
                  label="City*"
                  variant="outlined"
                  fullWidth
                  type="text"
                  size="small"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <TextField
                  label="State / Province / Region*"
                  variant="outlined"
                  fullWidth
                  type="text"
                  size="small"
                  value={addState}
                  onChange={(e) => setAddState(e.target.value)}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <Autocomplete
                  options={allCountry}
                  getOptionLabel={(option) => option?.name?.common}
                  value={country}
                  size="small"
                  sx={{ width: "100%", background: "#fff" }}
                  onChange={(event, newValue) => {
                    setCountry(newValue);
                    setCountryName(newValue?.name?.common);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Country*"
                      variant="outlined"
                    />
                  )}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <TextField
                  label="Postal Code*"
                  variant="outlined"
                  fullWidth
                  type="text"
                  size="small"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="mb-4">
                <Autocomplete
                  options={[]}
                  //   getOptionLabel={(option) => option?.name?.common}
                  //   value={country}
                  size="medium"
                  sx={{ width: "100%", background: "#fff" }}
                  // onChange={(event, newValue) => {
                  //   setCountry(newValue);

                  //   setCountryName(newValue?.name?.common);
                  // }}
                  renderInput={(params) => (
                    <TextField {...params} label="Branch*" variant="outlined" />
                  )}
                />
              </div>
            </div>

            <h4>Add documents</h4>
            <div className="file-input-div">
              {documents?.map((document, idx) => {
                return (
                  <div key={idx} className="document-div col-sm-3">
                    <Card
                      className="feild-card"
                      variant="outlined"
                      style={{
                        padding: 8,
                        marginBottom: 16,
                      }}
                    >
                      <div
                        onClick={() => removeInputFeild(idx)}
                        className="delete-button"
                      >
                        <ClearTwoToneIcon style={{ fontSize: "20px" }} />
                      </div>

                      <CardContent
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {documents && documents.length > 0 && (
                          <div style={{ marginBottom: 8 }}>
                            {renderPreview(
                              idx,
                              documents[idx].documentFile,
                              documents[idx]?.documentFile?.name
                            )}
                          </div>
                        )}

                        <TextField
                          label="Document name*"
                          variant="outlined"
                          fullWidth
                          type="text"
                          size="small"
                          value={document.documentName}
                          sx={{ mb: 2 }}
                          onChange={(e) =>
                            updateDocumentField(
                              idx,
                              "documentName",
                              e.target.value
                            )
                          }
                        />

                        <TextField
                          label="Document number*"
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          value={document.documentNumber}
                          sx={{ mb: 2 }}
                          onChange={(e) =>
                            updateDocumentField(
                              idx,
                              "documentNumber",
                              e.target.value
                            )
                          }
                        />

                        <div
                          style={{ display: "flex", gap: 10, marginBottom: 16 }}
                        >
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                              label="Start Date"
                              disablePast
                              value={documents.startDate}
                              onChange={(date) =>
                                updateDocumentField(idx, "startDate", date)
                              }
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                  sx: {
                                    fontSize: "0.875rem",
                                    "& .MuiInputBase-input": {
                                      padding: "8px 10px",
                                    },
                                  },
                                },
                              }}
                            />
                          </LocalizationProvider>

                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                              label="Expiry Date"
                              disablePast
                              value={documents.expiryDate}
                              onChange={(date) =>
                                updateDocumentField(idx, "expiryDate", date)
                              }
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                  sx: {
                                    fontSize: "0.875rem",
                                    "& .MuiInputBase-input": {
                                      padding: "8px 10px",
                                    },
                                  },
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </div>

                        <div style={{ marginTop: "auto" }}>
                          <Button
                            variant="contained"
                            onClick={() => handleSelectFileClick(idx)}
                            fullWidth
                            sx={{ mb: 2 }}
                          >
                            Select File
                          </Button>

                          <input
                            type="file"
                            ref={(el) => (fileInputRefs.current[idx] = el)}
                            onChange={(e) =>
                              updateDocumentField(
                                idx,
                                "documentFile",
                                e.target.files[0]
                              )
                            }
                            accept=".pdf"
                            style={{ display: "none" }}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}

              <div
                onClick={addDocumentFeild}
                className="col-sm-1 add-file-icon-div"
              >
                <AddOutlinedIcon className="add-file-icon" />
              </div>
            </div>

            <div className="mb-0">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permission}
                    onChange={(e) => setPermission(e.target.checked)}
                  />
                }
                label="Apply Permission for Officer to Access Customer Portal*"
              />
            </div>

            <div className="mb-4">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isSuper}
                    onChange={(e) => setIsSuper(e.target.checked)}
                  />
                }
                label="Is supervisor*"
              />
            </div>

            <div className="col-sm-12">
              {isSuper &&
                (allSites?.length > 0 ? (
                  <div className="tableScroller">
                    <h5
                      style={{ fontWeight: 600 }}
                      className="colorHeadFive mb-2"
                    >
                      Supervisor Site Assignment
                    </h5>

                    <table className="table table-striped">
                      <thead style={{ whiteSpace: "nowrap" }}>
                        <tr>
                          <th
                            style={{ fontSize: "16px", fontWeight: 500 }}
                            scope="col"
                          >
                            Assigned
                          </th>
                          <th
                            style={{ fontSize: "16px", fontWeight: 500 }}
                            scope="col"
                          >
                            Site Name
                          </th>
                        </tr>
                      </thead>
                      <tbody style={{ whiteSpace: "nowrap" }}>
                        {allSites &&
                          allSites?.length > 0 &&
                          allSites?.map((item, i) => (
                            <tr key={i}>
                              <td>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={selectedSites?.includes(
                                        item._id
                                      )}
                                      onChange={() =>
                                        handleCheckboxChange(item._id)
                                      }
                                    />
                                  }
                                  // label="Is supervisor*"
                                />
                              </td>
                              <td>
                                <p className="tData">{item?.siteName}</p>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center mt-4">
                    <img src={NotFound} alt="noData" className="noData mb-2" />
                    <p className="m-0">No Sites Found.</p>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-12 d-flex align-items-center">
            <button
              className="btn btn-primary"
              disabled={btnLoading}
              onClick={handleSubmit}
            >
              {btnLoading ? <Spinner /> : "Update"}
            </button>

            <Link
              style={{ color: "#fff" }}
              to="/"
              className="btn btn-danger ms-3"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditProfile;
