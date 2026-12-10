import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/user",
});

export const signupUser = async (data: {
  fullName: string;
  email: string;
  phoneNo: string;
  password: string;
}) => {
  const res = await api.post("/register", data, { withCredentials: true });

  return res.data;
};

export const loginUser = async (data: {
  identifier: string;
  password: string;
}) => {
  const res = await api.post("/login", data, { withCredentials: true });

  return res.data;
};

export const getUserInfo = async () => {
  const res = await api.get("/me", { withCredentials: true });
  return res.data;
};

export const logoutUser = async () => {
  const res = await api.post("/logout", {}, { withCredentials: true });

  return res.data;
};

export const userAuth = async () => {
  const res = await api.get("/auth", { withCredentials: true });
  return res;
};
