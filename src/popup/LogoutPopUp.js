import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const LogoutPopUp = ({ userImg }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("wTestI");
    localStorage.removeItem("shfthn78");
    localStorage.removeItem("lastScan");
    toast.success("Logged out successfully!");
    navigate("/");
  };

  return (
    <div className="logout-popup">
      <div className="logout-upper-sec">
        <div className="logout-popup-img-div">
          <img src={userImg} alt="officer image" />
        </div>

        <div>
          <p style={{ color: "#084e8a", marginBottom: 0, fontSize: "1rem" }}>
            securitybasegroup
          </p>

          <p style={{ color: "black", fontSize: "15px" }}>
            {user?.emailAddress}
          </p>
        </div>
      </div>

      <div className="row">
        <div className="col-6"></div>
        <div className="col-6">
          <button
            onClick={handleLogout}
            className="col-sm-6 btn btn-primary w-100"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutPopUp;
