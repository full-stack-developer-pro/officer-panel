import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import {
  TextField,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  Stack,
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

const EditProfile = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = JSON.parse(localStorage.getItem("userId"));

  const navigate = useNavigate();
  const params = useParams();
  const ref = useRef();
  const fileInputRef = useRef(null);
  // const timeZones = moment.tz.names();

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
      console.log(country);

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
    fileInputRef.current.click();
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
      if (!firstName) {
        toast.error("First Name is Required.");
        setBtnLoading(false);
        return;
      }
      if (!lastName) {
        toast.error("Last Name is Required.");
        setBtnLoading(false);
        return;
      }

      if (!userName) {
        toast.error("User Name is Required.");
        setBtnLoading(false);
        return;
      }

      if (!documents.license.file && !documents.license.url) {
        toast.error("Driving License document is required.");
        setBtnLoading(false);
        return;
      }
      if (!documents.license.expiry) {
        toast.error("Driving License expiry date is required.");
        setBtnLoading(false);
        return;
      }

      if (!documents.firearm.file && !documents.firearm.url) {
        toast.error("Firearm Permit document is required.");
        setBtnLoading(false);
        return;
      }
      if (!documents.firearm.expiry) {
        toast.error("Firearm Permit expiry date is required.");
        setBtnLoading(false);
        return;
      }

      if (!documents.guard.file && !documents.guard.url) {
        toast.error("Security Guard Card document is required.");
        setBtnLoading(false);
        return;
      }
      if (!documents.guard.expiry) {
        toast.error("Security Guard Card expiry date is required.");
        setBtnLoading(false);
        return;
      }

      const formData = new FormData();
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
      formData.append("country", countryName || "");
      formData.append("userName", userName);
      formData.append("payrollEmployeeNumber", empNumber || "");
      formData.append("overtimePaidWeekly", overTimeWeeklyDis);
      formData.append("overtimeWeeklyAfterHrs", overTimeWeeklyVal || "");
      formData.append("overtimePaidDaily", overTimeDailyDis);
      formData.append("overtimeDailyAfterHrs", overTimeDailyVal || "");
      formData.append("overtime2PaidDaily", overTimeDailyTwoDis);
      formData.append("overtime2DailyAfterHrs", overTimeDailyTwoVal || "");
      formData.append("payRate", regularRate || "");
      formData.append("payRateOvertime", overTimeRate || "");
      formData.append("payRateOvertime2", overTimeTwoRate || "");
      formData.append("clientId", userID);
      // formData.append("timeZoneId", selectedTimeZone);

      (selectedSites || []).forEach((siteId, index) => {
        formData.append(`assignSiteIds[${index}]`, siteId);
      });

      if (documents.license.file) {
        formData.append("drivingLicense", documents.license.file);
      }

      formData.append("licenseExpiryDate", documents.license.expiry);

      if (documents.firearm.file) {
        formData.append("firearmPermit", documents.firearm.file);
      }

      formData.append("permitExpiryDate", documents.firearm.expiry);

      if (documents.guard.file) {
        formData.append("securityGuardCard", documents.guard.file);
      }

      formData.append("cardExpiryDate", documents.guard.expiry);

      const res = await DataService.updateOfficerById(userID, formData);
      console.log(res);

      if (res?.status === 200) {
        localStorage.setItem("user", JSON.stringify(res?.data?.data));
      }

      navigate("/");
      toast.success("Details Updated Successfully!");
      setBtnLoading(false);
    } catch (error) {
      const resMessage = error?.response?.data?.message;
      setBtnLoading(false);
      toast.error(resMessage);
    }
  };

  const [documents, setDocuments] = useState({
    license: {
      file: drivingLicense.originalName,
      url: drivingLicense.path,
      expiry: dayjs(user.licenseExpiryDate),
    },
    firearm: {
      file: firearmPermit.originalName,
      url: firearmPermit.path,
      expiry: dayjs(user?.permitExpiryDate),
    },
    guard: {
      file: securityGuardCard.originalName,
      url: securityGuardCard.path,
      expiry: dayjs(user?.cardExpiryDate),
    },
  });

  const fileInputRefs = {
    license: useRef(null),
    firearm: useRef(null),
    guard: useRef(null),
  };

  const handleUploadClick = (key) => {
    fileInputRefs[key].current.click();
  };

  const onDocChangeCapture = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = (event) => {
      setDocuments((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          file,
          url: event.target.result,
        },
      }));
    };

    reader.readAsDataURL(file);
  };

  const handleDateChange = (date, key) => {
    setDocuments((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        expiry: date,
      },
    }));
  };

  const renderPreview = (file, url) => {
    if (file) {
      return (
        <div
          style={{
            fontSize: 40,
            textAlign: "center",
            color: "#dc3545",
            marginBottom: 10,
          }}
        >
          <i className="far fa-file-pdf"></i>
          <div style={{ fontSize: 14, color: "#333" }}>{file.name}</div>
        </div>
      );
    } else if (url) {
      return (
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <a
            href={url}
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

  const docList = [
    { key: "license", label: "Driving License" },
    { key: "firearm", label: "Firearm Permit" },
    { key: "guard", label: "Security Guard Card" },
  ];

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
                  ref={fileInputRef}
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
            <div className="row">
              {docList.map(({ key, label }) => (
                <div className="col-sm-4" key={key}>
                  <Card
                    variant="outlined"
                    style={{ padding: 8, marginBottom: 16 }}
                  >
                    <CardContent>
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ textAlign: "center" }}
                      >
                        {label}
                      </Typography>

                      <input
                        type="file"
                        ref={fileInputRefs[key]}
                        onChange={(e) => onDocChangeCapture(e, key)}
                        accept=".pdf"
                        style={{ display: "none" }}
                      />

                      {drivingLicense &&
                        renderPreview(documents[key].file, documents[key].url)}

                      <Button
                        variant="contained"
                        onClick={() => handleUploadClick(key)}
                        fullWidth
                        sx={{ mb: 2 }}
                      >
                        Upload File
                      </Button>

                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          label="Expiry Date"
                          disablePast
                          sx={{ width: "100%" }}
                          value={documents[key].expiry}
                          onChange={(date) => handleDateChange(date, key)}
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
                          renderInput={(params) => (
                            <TextField {...params} fullWidth size="small" />
                          )}
                        />
                      </LocalizationProvider>
                    </CardContent>
                  </Card>
                </div>
              ))}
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
                            <>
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
                            </>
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
              to="/officers/manage-officers"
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
