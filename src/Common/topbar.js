import React, { useState, useEffect } from "react";
import MenuPopUp from "../popup/menuPop";

const TopBarMenu = () => {
  const [menuPop, setMenuPop] = useState(false);
  return (
    <>
      <div className="top-bar-menu-sec">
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
