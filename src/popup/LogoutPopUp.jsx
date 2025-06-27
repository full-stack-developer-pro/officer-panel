import React from "react";
import { useNavigate } from "react-router-dom";

const LogoutPopUp = ({ userImg }) => {
  const navigate = useNavigate();
  const user = localStorage.getItem("user");
  console.log(user);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/");
  };
  return (
    <div className="logout-popup">
      <div className="row align-items-start mb-1">
        <div className="col-sm-3 col-3">
          <img src={userImg} alt="officer image" />
        </div>

        <div className="col-sm-9 col-9">
          <h5 className="colorHeadFive">
            <strong>securitybasegroup</strong>
          </h5>

          <p className="mb-1">{user?.emailAddress}</p>
        </div>
      </div>

      <div className="row">
        <div className="col-6"></div>
        <div className="col-6">
          <button onClick={handleLogout} className="btn btn-primary w-100">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutPopUp;
