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
import { v4 as uuidv4 } from "uuid";

const EditProfile = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const userID = JSON.parse(localStorage.getItem("userId"));

  const navigate = useNavigate();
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
  const [newDocCount, setNewDocCount] = useState(0);

  const [documents, setDocuments] = useState(
    user?.documentDetails?.length > 0
      ? user.documentDetails.map((doc) => ({
          id: doc._id || uuidv4(),
          documentName: doc.documentName || "",
          documentNumber: doc.documentNumber || "",
          documentFile: null,
          documentUrl: doc.documentFile?.url || "",
          startDate: doc.startDate ? dayjs(doc.startDate) : null,
          expiryDate: doc.expiryDate ? dayjs(doc.expiryDate) : null,
          _id: doc._id,
          isExisting: true,
          isNew: false,
        }))
      : []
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

      const formData = new FormData();

      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("emailAddress", email);
      formData.append("phoneNumber", phoneNumber);
      formData.append("employeeNumber", empId || "");
      formData.append("address1", addressOne);
      formData.append("address2", addressTwo || "");
      formData.append("city", city);
      formData.append("state", addState);
      formData.append("country", country.name.common || "");
      formData.append("postalCode", postalCode);
      formData.append("isSupervisor", isSuper);

      console.log("All details appended");

      if (newDocCount > 0) {
        const newDocuments = documents.filter((doc) => doc.isNew);

        // Validate new documents
        const hasInvalidDocument = newDocuments.some(
          (doc) =>
            !doc.documentFile ||
            !doc.documentName ||
            !doc.documentNumber ||
            !doc.startDate ||
            !doc.expiryDate
        );

        if (hasInvalidDocument) {
          toast.error("Please fill all required fields for new documents!");
          setBtnLoading(false);
          return;
        }

        // Append only new documents
        newDocuments.forEach((doc) => {
          formData.append("documentName[]", doc.documentName);
          formData.append("documentNumber[]", doc.documentNumber);
          formData.append("startDate[]", doc.startDate);
          formData.append("expiryDate[]", doc.expiryDate);
          formData.append("documentFile", doc.documentFile);
        });
      }

      console.log("All documents appended");

      (selectedSites || []).forEach((siteId, index) => {
        formData.append(`assignSiteIds[${index}]`, siteId);
      });

      console.log("documents", documents);

      const formDataObj = {};

      for (let [key, value] of formData.entries()) {
        formDataObj[key] = value;
      }

      const res = await DataService.updateOfficerById(userID, formData);
      const updatedUser = res?.data?.data;
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setDocuments((prevDocs) => {
        // Create a map of existing documents by _id for quick lookup
        const existingDocsMap = new Map(
          prevDocs.filter((doc) => doc._id).map((doc) => [doc._id, doc])
        );

        return updatedUser.documentDetails.map((updatedDoc) => {
          const existingDoc = existingDocsMap.get(updatedDoc._id);

          return {
            id: updatedDoc._id || uuidv4(),
            documentName: updatedDoc.documentName || "",
            documentNumber: updatedDoc.documentNumber || "",
            documentFile: null,
            documentUrl:
              updatedDoc.documentFile?.url ||
              (existingDoc ? existingDoc.documentUrl : ""),
            startDate: updatedDoc.startDate
              ? dayjs(updatedDoc.startDate)
              : null,
            expiryDate: updatedDoc.expiryDate
              ? dayjs(updatedDoc.expiryDate)
              : null,
            _id: updatedDoc._id,
            isExisting: true,
            isNew: false,
          };
        });
      });

      setNewDocCount(0);

      // navigate("/");
      toast.success("Details Updated Successfully!");
      setBtnLoading(false);
    } catch (error) {
      const resMessage = error?.response?.data?.message;
      setBtnLoading(false);
      toast.error(resMessage);
    }
  };

  const renderPreview = (index, file, name, url, isExisting) => {
    if (url) {
      return (
        <div
          style={{
            textAlign: "center",
            margin: "10px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <i
            className="far fa-file-pdf"
            style={{
              fontSize: "30px",
              color: "#dc3545",
              marginBottom: "8px",
            }}
          ></i>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none"
            style={{ color: "#1976d2" }}
          >
            View Existing File
          </a>
        </div>
      );
    } else if (file) {
      return (
        <div
          style={{
            textAlign: "center",
            margin: "10px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <i
            className="far fa-file-pdf"
            style={{
              fontSize: "40px",
              color: "#dc3545",
              marginBottom: "8px",
            }}
          ></i>
          <div
            style={{
              fontSize: 14,
              color: "#333",
              wordBreak: "break-word",
              maxWidth: "100%",
            }}
          >
            {name}
          </div>
        </div>
      );
    }
    return null;
  };

  const addDocumentFeild = () => {
    setNewDocCount((prev) => prev + 1);
    setDocuments((prev) => [
      ...prev,
      {
        id: uuidv4(),
        documentName: "",
        documentNumber: "",
        documentFile: null,
        documentUrl: "",
        startDate: null,
        expiryDate: null,
        _id: null,
        isExisting: false,
        isNew: true,
      },
    ]);
    fileInputRefs.current.push(React.createRef());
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
                <div className="col-sm-4">
                  <div className="mb-4">
                    <TextField
                      sx={{ fontWeight: 800 }}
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

                <div className="col-sm-4">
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
                <div className="col-sm-4">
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
                <div className="col-sm-4">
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
                <div className="col-sm-4">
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
                <div className="col-sm-4">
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
                  <div>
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
                        <TextField
                          {...params}
                          label="Branch*"
                          variant="outlined"
                        />
                      )}
                    />
                  </div>
                </div>
              </di>
            </div>
          </div>
          <div className="row">
            <h4 style={{ fontWeight: 600, marginTop: "10px" }}>
              Add documents
            </h4>

            <div className="file-input-div">
              {/* {documents?.map((document, idx) => {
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
                        {renderPreview(
                          idx,
                          document.documentFile,
                          document?.documentFile?.name,
                          document.documentUrl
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
                              value={document.startDate}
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
                              value={document.expiryDate}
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
              })} */}

              {/* {documents?.map((document, idx) => (
                <div key={document.id} className="document-div col-sm-3">
                  <Card
                    className="feild-card"
                    variant="outlined"
                    style={{ padding: 8, marginBottom: 16 }}
                  >
                    {documents.length > 1 && (
                      <div
                        onClick={() => removeInputFeild(idx)}
                        className="delete-button"
                      >
                        <ClearTwoToneIcon style={{ fontSize: "20px" }} />
                      </div>
                    )}

                    <CardContent
                      sx={{ display: "flex", flexDirection: "column" }}
                    >
                      {document.documentUrl ? (
                        <div style={{ textAlign: "center", marginBottom: 10 }}>
                          <a
                            href={document.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-decoration-none"
                            style={{ color: "#1976d2" }}
                          >
                            <i
                              className="far fa-file-pdf"
                              style={{ marginRight: 8 }}
                            ></i>
                            View Existing File
                          </a>
                        </div>
                      ) : document.documentFile ? (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            marginBottom: 8,
                          }}
                        >
                          <i
                            className="far fa-file-pdf"
                            style={{ color: "#dc3545" }}
                          ></i>
                          <span style={{ fontSize: 14 }}>
                            {document.documentFile.name}
                          </span>
                        </div>
                      ) : null}

                      <TextField
                        label="Document name*"
                        value={document.documentName}
                        onChange={(e) =>
                          updateDocumentField(
                            idx,
                            "documentName",
                            e.target.value
                          )
                        }
                        sx={{ mb: 2 }}
                        fullWidth
                        size="small"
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
                            value={document.startDate}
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
                            value={document.expiryDate}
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
              ))} */}

              {documents?.map((document, idx) => (
                <div key={document.id} className="document-div col-sm-3">
                  <Card
                    className="feild-card"
                    variant="outlined"
                    style={{
                      padding: 8,
                      marginBottom: 16,
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    }}
                  >
                    {documents.length > 1 && (
                      <div
                        onClick={() => removeInputFeild(idx)}
                        className="delete-button"
                      >
                        <ClearTwoToneIcon style={{ fontSize: "20px" }} />
                      </div>
                    )}

                    <CardContent
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        flexGrow: 1,
                      }}
                    >
                      {renderPreview(
                        idx,
                        document.documentFile,
                        document?.documentFile?.name,
                        document.documentUrl,
                        document.isExisting
                      )}

                      <div style={{ display: "flex", gap: 10 }}>
                        <TextField
                          label="Document name*"
                          value={document.documentName}
                          onChange={(e) =>
                            updateDocumentField(
                              idx,
                              "documentName",
                              e.target.value
                            )
                          }
                          sx={{ mb: 2 }}
                          fullWidth
                          size="small"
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
                      </div>

                      <div
                        style={{ display: "flex", gap: 10, marginBottom: 16 }}
                      >
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DatePicker
                            label="Start Date"
                            disablePast
                            value={document.startDate}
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
                            value={document.expiryDate}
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
              ))}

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
