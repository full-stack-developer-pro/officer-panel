import React, { useState, useRef } from "react";
import TopBarMenu from "../Common/topbar";
import logo from "../images/logo.png";
import AddObservation from "../popup/addObservation";

const PassOnLogRead = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const onFileChangeCapture = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onloadend = (e) => {
      setMediaUrl(e.target.result);
    };
    if (selectedFile) {
      reader.readAsDataURL(selectedFile);
    }
  };
  const handleRemove = () => {
    setFile(null);
    setMediaUrl("");
    fileInputRef.current.value = null;
  };
  return (
    <>
      <TopBarMenu />
      <div className="main-sec-landing-page">
        <div className="common-top-bar flex-sec">
          <h2 className="heading-color-landing ">Pass On Log</h2>
          <img className="logo-top-bar" src={logo} alt="logo" />
        </div>
        <div className="Officer-details-bar">
          <p>Officer and Site</p>
        </div>
        <div className="Officer-details-sec">
          <div className="inner-Officer-details-sec">
            <table className="officer-detail-table">
              <tbody>
                <tr>
                  <td className="td-text">Officer :</td>
                  <td className="td-text2">Officer </td>
                </tr>
                <tr>
                  <td className="td-text">Client :</td>
                  <td className="td-text2">Officer </td>
                </tr>
                <tr>
                  <td className="td-text">Site :</td>
                  <td className="td-text2">Officer </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="Officer-details-bar">
          <p>Log Entries</p>
        </div>
      </div>
    </>
  );
};

export default PassOnLogRead;
