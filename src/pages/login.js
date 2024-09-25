import React, { useState, useEffect } from "react";
import logo from "../images/logo.png";
import AuthService from "../services/auth.service";
import { toast } from "react-toastify";
import OfficerPop from "../popup/officerPop";
import SchedulePopUp from "../popup/schedulePopUp";

const Login = () => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [offcerPopUp, setOfficerPopUp] = useState(false);

  useEffect(() => {
    document.title = "Login";
  },[] );
  useEffect(() => {
    const auth = AuthService.getCurrentUser();
    if (auth) {
      setOfficerPopUp(true);
    }
  }, [setOfficerPopUp]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    AuthService.login(userName, password).then(
      () => {
        // setTimeout(() => {
        //   navigate("/site-activity");
        //   window.location.reload();
        // }, 2000)
        // navigate("/site-activity");
        setOfficerPopUp(true);
        // toast.success("Login Successfully !!!");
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
          <button className="main-btn-login" onClick={handleLogin}>
            Login
          </button>
        </div>
      </div>
      {offcerPopUp && <OfficerPop setOfficerPopUp={setOfficerPopUp} />}
    </>
  );
};

export default Login;
