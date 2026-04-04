import API from "./axios";

export const loginAdmin = (email, password) =>
  API.post("/admin/login", { email, password });