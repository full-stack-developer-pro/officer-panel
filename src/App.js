import React, { useEffect } from 'react';
import logo from "./logo.svg";
import "./App.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Routes from "./Routes";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.min.js";
function App() {

  return (
    <>
      <ToastContainer />
      <Routes />
    </>
  );
}

export default App;
