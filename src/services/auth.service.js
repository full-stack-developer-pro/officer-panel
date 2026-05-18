import axios from "axios";

const API_URL =
  process.env.NODE_ENV != "production"
    ? "https://sbg.ingenioushitech.com/"
    : "https://sbg.ingenioushitech.com/";

// const API_URL = "http://localhost:8000/";

// const register = (username, email, password) => {
//   return axios.post(API_URL + "api/users/register", {
//     username,
//     email,
//     password,
//   });
// };

const login = (username, password, updateUser) => {
  return axios
    .post(API_URL + "api/officer/login", {
      userName: username,
      password: password,
    })
    .then((response) => {
      if (response.data.data.accessToken) {
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.data.userData),
        );
        localStorage.setItem(
          "userId",
          JSON.stringify(response.data.data.userData._id),
        );
        localStorage.setItem(
          "token",
          JSON.stringify(response.data.data.accessToken),
        );
      }
      if (updateUser && typeof updateUser === "function") {
        updateUser(response.data.data.userData);
      }
      return response.data;
    });
};

const logout = () => {
  localStorage.removeItem("user");
  return axios.post(API_URL + "signout").then((response) => {
    return response.data;
  });
};

const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem("user"));
};
const getCurrentUserTokken = () => {
  return JSON.parse(localStorage.getItem("token"));
};

const AuthService = {
  // register,
  login,
  logout,
  getCurrentUser,
  getCurrentUserTokken,
};

export default AuthService;
