import axios from "axios";
import AuthService from "../services/auth.service";

const API_URL =
  process.env.NODE_ENV != "production"
    ? "https://sbg.ingenioushitech.com/"
    : "https://sbg.ingenioushitech.com/";

// const API_URL = "http://localhost:8000/";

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
      localStorage.removeItem("userId");
      localStorage.removeItem("token");
      localStorage.removeItem("wTestI");
      localStorage.removeItem("lastScan");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

const getSites = () => {
  return axios.get(API_URL + "api/site/getAll");
};
const getSitesById = (id) => {
  return axios.get(API_URL + "api/site/get/" + id);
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
const addMaintenanceReport = (data) => {
  return axios.post(API_URL + "api/maintenance-report/add", data);
};
const getMaintenanceType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Maintenance`);
};
const addPassOnLog = (data) => {
  return axios.post(API_URL + "api/passOnLogWrite/add", data);
};
const getParkingViolationType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Parking_Violation`);
};
const addParkingViolation = (data) => {
  return axios.post(API_URL + "api/parking-violation/add", data);
};
const getEquipmentType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Equipment`);
};

const addTemperature = (data) => {
  return axios.post(API_URL + "api/temperatureLog/add", data);
};
const addTruckLog = (data) => {
  return axios.post(API_URL + "api/truckCheckIn/add", data);
};
const gettruckLog = (id) => {
  return axios.get(`${API_URL}api/truckCheckIn/getByUserId/${id}`);
};
const getVisitorIdType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Visitor_ID`);
};

const addVisitorLog = (data) => {
  return axios.post(API_URL + "api/visitor/add", data);
};

const addAvailabilitySchedule = (data) => {
  return axios.post(API_URL + "api/availability-schedule/add", data);
};

const getAvailabilityScheduleByOfficeId = (officerId) => {
  return axios.get(
    API_URL + "api/availability-schedule/getByOfficeId/" + officerId,
  );
};

const updateAvailabilitySchedule = (id, data) => {
  return axios.put(API_URL + "api/availability-schedule/update/" + id, data);
};

const getTruckCheckIn = (id) => {
  return axios.get(`${API_URL}api/truckCheckIn/get/${id}`);
};
const addCheckOut = (id, data) => {
  return axios.put(API_URL + "api/truckCheckIn/checkOut/" + id, data);
};
const getVisitorCheckOut = (id) => {
  return axios.get(`${API_URL}api/visitor/getByUserId/${id}?isCheckOut=false`);
};
const getVisitorCheckOutById = (id) => {
  return axios.get(`${API_URL}api/visitor/get/${id}`);
};

const updateVisitorCheckOut = (id, data) => {
  return axios.put(API_URL + "api/visitor/check-out/" + id, data);
};
const addVacation = (data) => {
  return axios.post(API_URL + "api/vacation/add", data);
};

const getVacationById = (id) => {
  return axios.get(`${API_URL}api/vacation/getByUserId/${id}`);
};

const deleteVacationRequest = (id) => {
  return axios.delete(`${API_URL}api/vacation/delete/${id}`);
};

const updateVacation = (id, data) => {
  return axios.put(API_URL + "api/vacation/update/" + id, data);
};

const getVacationRequestById = (id) => {
  return axios.get(API_URL + "api/vacation/get/" + id);
};

const filterDates = (data) => {
  return axios.post(API_URL + "api/schedule/filter-dates", data);
};
const getPassOnLogWrite = (id) => {
  return axios.get(`${API_URL}api/passOnLogWrite/getByUserId/${id}`);
};
const getPassOnLogWriteById = (id) => {
  return axios.get(`${API_URL}api/passOnLogWrite/get/${id}`);
};
const serachFilter = (data) => {
  return axios.post(API_URL + "api/parking-violation/search", data);
};
const getPolicyManual = () => {
  return axios.get(`${API_URL}api/policy-manual/getAll`);
};
const getPolicyManualById = (id) => {
  return axios.get(`${API_URL}api/policy-manual/get/${id}`);
};
const getScheduleById = (id) => {
  return axios.get(`${API_URL}api/schedule/getByUserId/${id}`);
};
const getOfficers = () => {
  return axios.get(API_URL + "api/officer/getAll?role=officer");
};
const getOfficersById = (id) => {
  return axios.get(API_URL + "api/officer/get/" + id);
};
const getOfficersBySite = (siteId, data) => {
  return axios.post(API_URL + "api/officer/by-site/" + siteId, data);
};

const addFieldInspection = (data) => {
  return axios.post(API_URL + "api/field-inspection/add", data);
};
const getForAttendence = (id, lat, long) => {
  return axios.get(
    `${API_URL}api/site/getForAttendence/${id}?latitude=${lat}&longitude=${long}`,
  );
};
const startShift = (data) => {
  return axios.post(API_URL + "api/clockInOut/shift-start", data);
};

const endShift = (data) => {
  return axios.post(API_URL + "api/clockInOut/shift-end", data);
};

const getClockInOut = (id) => {
  return axios.get(API_URL + "api/clockInOut/get/" + id);
};

const getCountries = () => {
  return axios.get("https://restcountries.com/v3.1/all?fields=name");
};

const updateOfficerById = (id, data) => {
  return axios.put(API_URL + "api/officer/update/" + id, data);
};

const getSchedule = () => {
  return axios.get(API_URL + "api/schedule/getAll");
};

const createSchedule = (data) => {
  return axios.post(API_URL + "api/schedule/create", data);
};

const getAllTimeSheet = (id) => {
  return axios.get(API_URL + `api/time-sheet/getByUser/${id}`);
};

const createTimeSheet = (data) => {
  return axios.post(API_URL + `api/time-sheet/create`, data);
};
const startTour = (data) => {
  return axios.post(API_URL + "api/tour-stop-scan/check-in", data);
};
const getPreviousScans = (id) => {
  return axios.get(API_URL + "api/tour-stop-scan/getByUser/" + id);
};
const getSingleTour = (id) => {
  return axios.get(API_URL + "api/siteTourStop/get/" + id);
};
const checkLocation = (data) => {
  return axios.post(API_URL + "api/clockInOut/check-location", data);
};
const getTimeSheet = (startDate, endDate, userId) => {
  return axios.get(
    `${API_URL}api/time-sheet/getAll?startDate=${startDate}&endDate=${endDate}&userId=${userId}`,
  );
};
const uploadDocument = (id, data) => {
  return axios.put(`${API_URL}api/officer/update/${id}`, data);
};

const uploadAppearance = (data) => {
  return axios.post(API_URL + "api/officer/upload-photos", data);
};

const updateTimeSheetEntry = (id, data) => {
  return axios.put(`${API_URL}api/time-sheet/update/${id}`, data);
};

const uploadTimeSheetPdf = (data) => {
  return axios.post(`${API_URL}api/time-sheet/upload-file`, data);
};

const getTimeSheetFiles = (userId) => {
  return axios.get(`${API_URL}api/time-sheet/files/${userId}`);
};

const createHourlyReport = (data) => {
  return axios.post(API_URL + "api/hourly-report/create", data);
};

const getSessionStatus = (userId, siteId) => {
  return axios.get(`${API_URL}api/clockInOut/session/${userId}/${siteId}`);
};

const getChatHistory = (from, to) => {
  return axios.get(`${API_URL}api/chat/get?from=${from}&to=${to}`);
};

const uploadChatFile = (data) => {
  return axios.post(API_URL + "api/chat/file-send", data);
};

const getWorkOrdersByOrgId = (organizationId) =>
  axios.get(API_URL + `api/admin/workorder-content/${organizationId}`);

const checkWorkOrderSignature = (workOrderId) =>
  axios.get(API_URL + `api/officer/sign-workorder?workOrderId=${workOrderId}`);

const submitWorkOrderSignature = (data) =>
  axios.post(API_URL + "api/officer/sign-workorder", data);

const getDisciplinaryActionsByOfficerId = (officerId) =>
  axios.get(API_URL + "api/disciplinary-action/getByOfficer/" + officerId);

const getDisciplinaryActionById = (id) =>
  axios.get(API_URL + "api/disciplinary-action/get/" + id);

const updateDisciplinaryAction = (id, data) =>
  axios.put(API_URL + "api/disciplinary-action/update/" + id, data);

const updateFCMToken = (data) => {
  return axios.post(API_URL + "api/officer/fcm-token", data);
};

const getSeparationReportsByOfficerId = (officerId) =>
  axios.get(API_URL + "api/employee-separation/get-by-user/" + officerId);

const getSeparationReportById = (id) =>
  axios.get(API_URL + "api/employee-separation/get/" + id);

const updateSeparationReport = (id, data) =>
  axios.put(API_URL + "api/employee-separation/update/" + id, data);

const createSiteMemo = (data) =>
  axios.post(API_URL + "api/site-memo/create", data);

const getSiteMemoBySiteId = (siteId) =>
  axios.get(API_URL + "api/site-memo/get/" + siteId);

const getSiteMemoContentBySite = (siteId) =>
  axios.get(API_URL + "api/site-memo-content/get/" + siteId);

const signSiteMemoContent = (memoId, data) =>
  axios.post(API_URL + "api/site-memo-content/sign/" + memoId, data);

const getAvailableSitePosts = (siteId, nearMinutes = 30) =>
  axios.get(API_URL + `api/site/posts/${siteId}`, {
    params: { nearMinutes },
  });

const getVacationCoverage = () =>
  axios.get(API_URL + "api/automation-email-logs/vacation-coverage");

const DataService = {
  getVacationCoverage,
  getSites,
  getSitesById,
  getObservationType,
  addObserVationForm,
  getAllObserVation,
  getAllObserVationById,
  deleteObserVation,
  updateObserVationForm,
  addDailyActivity,
  getIncidentTypes,
  addIncidentReport,
  addMaintenanceReport,
  getMaintenanceType,
  addPassOnLog,
  getParkingViolationType,
  addParkingViolation,
  getEquipmentType,
  addTemperature,
  addTruckLog,
  gettruckLog,
  getVisitorIdType,
  addVisitorLog,
  getTruckCheckIn,
  addCheckOut,
  getVisitorCheckOut,
  getVisitorCheckOutById,
  updateVisitorCheckOut,
  addVacation,
  getVacationById,
  deleteVacationRequest,
  updateVacation,
  getVacationRequestById,
  filterDates,
  getPassOnLogWrite,
  getPassOnLogWriteById,
  serachFilter,
  getPolicyManual,
  getPolicyManualById,
  getScheduleById,
  getOfficers,
  getOfficersById,
  getOfficersBySite,
  addFieldInspection,
  getForAttendence,
  startShift,
  endShift,
  getClockInOut,
  getCountries,
  updateOfficerById,
  getSchedule,
  createSchedule,
  getAllTimeSheet,
  createTimeSheet,
  startTour,
  getPreviousScans,
  getSingleTour,
  checkLocation,
  getTimeSheet,
  uploadDocument,
  updateTimeSheetEntry,
  uploadTimeSheetPdf,
  getTimeSheetFiles,
  getSessionStatus,
  getChatHistory,
  createHourlyReport,
  uploadChatFile,
  uploadAppearance,
  getWorkOrdersByOrgId,
  checkWorkOrderSignature,
  submitWorkOrderSignature,
  getDisciplinaryActionsByOfficerId,
  getDisciplinaryActionById,
  updateDisciplinaryAction,
  updateFCMToken,
  addAvailabilitySchedule,
  getAvailabilityScheduleByOfficeId,
  updateAvailabilitySchedule,
  getSeparationReportsByOfficerId,
  getSeparationReportById,
  updateSeparationReport,
  createSiteMemo,
  getSiteMemoBySiteId,
  getSiteMemoContentBySite,
  signSiteMemoContent,
  getAvailableSitePosts,
};

export default DataService;
