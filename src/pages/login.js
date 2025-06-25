import React, { useState, useEffect } from "react";
import logo from "../images/logo.png";
import AuthService from "../services/auth.service";
import { toast } from "react-toastify";
import OfficerPop from "../popup/officerPop";
import SchedulePopUp from "../popup/schedulePopUp";
import { Link } from "react-router-dom";

const Login = () => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [offcerPopUp, setOfficerPopUp] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    document.title = "Login";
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
        setOfficerPopUp(true);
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

        {user && (
          <div className="right-section">
            <div>
              <img
                className="img-container"
                src="https://thumbs.dreamstime.com/b/default-avatar-profile-trendy-style-social-media-user-icon-187599373.jpg"
                alt="officer image"
              />
            </div>

            <h6 className="username-haeding">
              Welcome {user.firstName || "not available"}{" "}
              {user.lastName || "not available"}
            </h6>

            <div className="right-sec-buttons-div">
              <button className="buttons" onClick={() => setOfficerPopUp(true)}>
                See options
              </button>

              <Link className="right-sec-link" to={"/edit-profile"}>
                Edit profile
              </Link>
            </div>
          </div>
        )}
      </div>

      {offcerPopUp && <OfficerPop setOfficerPopUp={setOfficerPopUp} />}
    </>
  );
};

export default Login;
