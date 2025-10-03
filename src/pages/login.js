import React, { useState, useEffect } from "react";
import logo from "../images/logo.png";
import AuthService from "../services/auth.service";
import { toast } from "react-toastify";
import OfficerPop from "../popup/officerPop";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [offcerPopUp, setOfficerPopUp] = useState(false);
  const navigate = useNavigate();

  const token = JSON.stringify(localStorage.getItem("token"));
  const userId = JSON.stringify(localStorage.getItem("userId"));
  const wTestI = JSON.parse(localStorage.getItem("wTestI"));

  useEffect(() => {
    document.title = "Login";

    if (token && userId && wTestI) {
      navigate(`/dashboard/site-details/${wTestI.testI}`);
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("userId");
      localStorage.removeItem("token");
      localStorage.removeItem("wTestI");
      localStorage.removeItem("shfthn78");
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

    AuthService.login(userName, password).then(
      () => {
        // setOfficerPopUp(true);
        navigate("/dashboard/edit-profile");
        setLoading(false);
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
      }
    );
  };

  return (
    <>
      <div className="main-sec-login">
        <div className="left-section">
          <div className="logo-sec-login">
            <img src={logo} />
          </div>

          <h1 className="heading-login">Officer Portal Sign In</h1>

          <div className="label-field-login">
            <label>
              <b>User Name :</b>
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          <div className="label-field-login">
            <label>
              <b>Password :</b>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="label-field-login">
            <label></label>
            <button
              className="main-btn-login"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
              ) : (
                "Login"
              )}
            </button>
          </div>
        </div>
      </div>

      {offcerPopUp && <OfficerPop setOfficerPopUp={setOfficerPopUp} />}
    </>
  );
};

export default Login;
