import React from "react";

const Loader = () => {
  return (
    <div className="preloader_outer">
      <div className="preLoader" data-aos="zoom-in">
        <p>Please Wait</p>
        <div class="preloader-floating-circles">
          <div class="f_circleG" id="frotateG_01"></div>
          <div class="f_circleG" id="frotateG_02"></div>
          <div class="f_circleG" id="frotateG_03"></div>
          <div class="f_circleG" id="frotateG_04"></div>
          <div class="f_circleG" id="frotateG_05"></div>
          <div class="f_circleG" id="frotateG_06"></div>
          <div class="f_circleG" id="frotateG_07"></div>
          <div class="f_circleG" id="frotateG_08"></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
