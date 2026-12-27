import API from "./axios";
import { API_BASE_URL } from "./config";

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/files/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getFileUrl = (fileName) =>
  `${API_BASE_URL}/files/${fileName}`;