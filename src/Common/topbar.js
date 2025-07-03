import React, { useState, useEffect } from "react";
import MenuPopUp from "../popup/menuPop";
import { Link } from "react-router-dom";

const TopBarMenu = () => {
  const [menuPop, setMenuPop] = useState(false);
  const siteObj = JSON.parse(localStorage.getItem("wTestI"));
  const siteId = siteObj.testI;

  return (
    <>
      <div className="top-bar-menu-sec">
        <Link to={`/dashboard/site-details/${siteId}`} className="menu-btn">
          Go back
        </Link>

        <button className="menu-btn" onClick={(e) => setMenuPop(true)}>
          <i className="fas fa-bars"></i>
          Menu
        </button>
      </div>
      {menuPop && <MenuPopUp setMenuPop={setMenuPop} />}
    </>
  );
};

export default TopBarMenu;
