import axios from "axios";
import AuthService from "../services/auth.service";

const API_URL =
  process.env.NODE_ENV != "production"
    ? "https://officer-reports-backend.onrender.com/"
    : "https://officer-reports-backend.onrender.com/";

axios.interceptors.request.use(function (config) {
  const token = AuthService.getCurrentUserTokken();
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

axios.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

const getSites = () => {
  return axios.get(API_URL + "api/site/getAll");
};
const getObservationType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Observation`);
};
const addObserVationForm = (data) => {
  return axios.post(API_URL + "api/observation/add", data);
};
const getAllObserVation = (data) => {
  return axios.get(API_URL + "api/observation/getAll", data);
};
const getAllObserVationById = (id) => {
  return axios.get(API_URL + "api/observation/get/" + id);
};
const deleteObserVation = (id) => {
  return axios.delete(API_URL + `api/observation/delete/${id}`);
};
const updateObserVationForm = (id, data) => {
  return axios.put(API_URL + "api/observation/update/" + id, data);
};
const addDailyActivity = (data) => {
  return axios.post(API_URL + "api/daily-activity-report/add", data);
};
const getIncidentTypes = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Incident`);
};
const addIncidentReport = (data) => {
  return axios.post(API_URL + "api/incedent-report/add", data);
};
const getMaintenanceType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Maintenance`);
};
const addPassOnLog = (data) => {
  return axios.post(API_URL + "api/passOnLogWrite/add", data);
};
const DataService = {
  getSites,
  getObservationType,
  addObserVationForm,
  getAllObserVation,
  getAllObserVationById,
  deleteObserVation,
  updateObserVationForm,
  addDailyActivity,
  getIncidentTypes,
  addIncidentReport,
  getMaintenanceType,
  addPassOnLog,
};

export default DataService;
