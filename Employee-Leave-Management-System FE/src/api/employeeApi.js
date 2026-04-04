import API from "./axios";

// Register new employee
export const registerEmployee = (data) =>
  API.post("/employees/register", data);

// Employee login
export const loginEmployee = (email, password) =>
  API.post("/employees/login", { email, password });

// Get all employees (admin)
export const getAllEmployees = () =>
  API.get("/employees");

// Get pending employees (admin)
export const getPendingEmployees = () =>
  API.get("/employees/pending");

// Verify employee (admin)
export const verifyEmployee = (id) =>
  API.put(`/employees/${id}/verify`);

// Decline employee (admin)
export const declineEmployee = (id) =>
  API.put(`/employees/${id}/decline`);

// Update employee
export const updateEmployee = (id, data) =>
  API.put(`/employees/${id}`, data);

// Delete employee
export const deleteEmployee = (id) =>
  API.delete(`/employees/${id}`);