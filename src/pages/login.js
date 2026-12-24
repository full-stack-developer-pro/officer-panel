import React, { useState, useEffect } from "react";
import logo from "../images/logo.png";
import AuthService from "../services/auth.service";
import { toast } from "react-toastify";
import OfficerPop from "../popup/officerPop";
import { useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import { useUser } from "../contexts/UserContext";
import DataService from "../services/data.service";

const Login = () => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [offcerPopUp, setOfficerPopUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const token = JSON.stringify(localStorage.getItem("token"));
  const userId = JSON.stringify(localStorage.getItem("userId"));
  const wTestI = JSON.parse(localStorage.getItem("wTestI"));
  const { updateUser } = useUser();

  useEffect(() => {
    document.title = "Login";

    if (token && userId && wTestI) {
      navigate(`/dashboard/site-details/${wTestI.testI}`);
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("userId");
      localStorage.removeItem("token");
      localStorage.removeItem("wTestI");
      localStorage.removeItem("lastScan");
    }
  }, []);

  useEffect(() => {
    const auth = AuthService.getCurrentUserTokken();
    if (auth) {
      // setOfficerPopUp(true);
    }
  }, [setOfficerPopUp]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();

    if (trimmedUserName === "" || trimmedPassword === "") {
      toast.error("Username and password cannot be empty!");
      setLoading(false);
      return;
    }

    AuthService.login(userName, password, updateUser).then(
      () => {
        const userId = JSON.parse(localStorage.getItem("userId"));
        if (!userId) {
          navigate("/dashboard/edit-profile");
          setLoading(false);
          return;
        }

        DataService.getOfficersById(userId)
          .then((res) => {
            const officer = res.data?.data;
            if (officer && !officer.organizationId) {
              const documents = [
                {
                  key: "handbook",
                  name: "Handbook",
                  route: "/dashboard/documents/hand-book",
                },
                {
                  key: "zero_tolerance",
                  name: "Zero Tolerance Policy",
                  route: "/dashboard/documents/zero-tolerance-policy",
                },
                // { key: "w4", name: "W-4", route: "/dashboard/documents/w-4" },
                // { key: "i9", name: "I-9", route: "/dashboard/documents/i-9" },
                // {
                //   key: "employeeRecord",
                //   name: "Employee Record",
                //   route: "/dashboard/documents/employee-record",
                // },
              ];

              const missingDoc = documents.find(
                (doc) => !officer[doc.key] || officer[doc.key] === null,
              );

              if (missingDoc) {
                toast.error(
                  `You haven't signed the document ${missingDoc.name}`,
                );
                navigate(missingDoc.route);
                return;
              }

              DataService.getDisciplinaryActionsByOfficerId(userId)
                .then((daRes) => {
                  const disciplinaryActions = daRes.data?.data || [];
                  const unsignedAction = disciplinaryActions.find(
                    (action) => !action.employeeSignature?.name,
                  );

                  if (unsignedAction) {
                    toast.error(
                      "You have not signed a disciplinary action. Please sign that first.",
                    );
                    navigate("/dashboard/disciplinary-actions");
                  } else {
                    navigate("/dashboard/edit-profile");
                  }
                })
                .catch(() => {
                  navigate("/dashboard/edit-profile");
                });
            } else {
              navigate("/dashboard/edit-profile");
            }
          })
          .catch((err) => {
            console.error("Error fetching officer details:", err);
            navigate("/dashboard/edit-profile");
          })
          .finally(() => {
            setLoading(false);
          });
      },
      (error) => {
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage);
        setLoading(false);
      },
    );
  };

  return (
    <>
      <div className="bg_sec">
        <div className="container logSecContainer">
          <div className="row logSecRow align-items-center">
            <div className="col-12 col-md-4 col-lg-7 m-0"></div>
            <div className="col-12 col-md-8 col-lg-5">
              <div className="loginOuter">
                <img src={logo} className="main_logo mb-2" alt="main_logo" />
                <h2 className="mb-3">Officer Sign In</h2>
                <hr />
                <form className="mt-4" onSubmit={handleLogin}>
                  <div className="mb-4">
                    <TextField
                      label="Username*"
                      variant="outlined"
                      fullWidth
                      size="small"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      inputMode="text"
                      inputProps={{
                        autoCapitalize: "none",
                        autoCorrect: "off",
                      }}
                    />
                  </div>
                  <div className="mb-4 position-relative">
                    <TextField
                      label="Password*"
                      variant="outlined"
                      type={showPassword ? "text" : "password"}
                      fullWidth
                      size="small"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <i
                      className={`fa ${
                        showPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        fontSize: "20px",
                        right: 20,
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "#333",
                      }}
                    />
                  </div>

                  <div className="row">
                    <div className="col-sm-12">
                      <button
                        className="btn btn-primary px-4 py-2"
                        style={{
                          background: "#084e8a",
                          borderColor: "#084e8a",
                        }}
                        onClick={handleLogin}
                        disabled={loading}
                      >
                        {loading ? (
                          <div
                            class="spinner-border spinner-border-sm text-light"
                            role="status"
                          >
                            <span class="visually-hidden">Loading...</span>
                          </div>
                        ) : (
                          "Sign In"
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      {offcerPopUp && <OfficerPop setOfficerPopUp={setOfficerPopUp} />}
    </>
  );
};

export default Login;
