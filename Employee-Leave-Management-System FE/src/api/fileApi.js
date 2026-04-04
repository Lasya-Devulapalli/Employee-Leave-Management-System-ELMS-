import API from "./axios";

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/files/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getFileUrl = (fileName) =>
  `http://localhost:8080/api/files/${fileName}`;