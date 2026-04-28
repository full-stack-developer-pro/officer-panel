import React, { useEffect } from "react";
import logo from "./logo.svg";
import "./App.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Routes from "./Routes";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.min.js";
import { UserProvider } from "./contexts/UserContext";
import LocationTracker from "./components/LocationTracker";
import FCMManager from "./components/FCMManager";

function App() {
  return (
    <>
      <UserProvider>
        <LocationTracker />
        <FCMManager />
        <ToastContainer position="bottom-right" />
        <Routes />
      </UserProvider>
    </>
  );
}

export default App;
