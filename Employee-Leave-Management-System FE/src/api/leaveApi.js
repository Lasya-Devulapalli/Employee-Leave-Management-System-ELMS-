import API from "./axios";

// Apply for leave
export const applyLeave = (employeeId, data) =>
  API.post(`/leaves/apply/${employeeId}`, data);

// Get all leaves (admin)
export const getAllLeaves = () =>
  API.get("/leaves");

// Get pending leaves (admin)
export const getPendingLeaves = () =>
  API.get("/leaves/pending");

// Get employee's leaves
export const getMyLeaves = (employeeId) =>
  API.get(`/leaves/employee/${employeeId}`);

// Get employee leave counts (dashboard)
export const getLeaveCounts = (employeeId) =>
  API.get(`/leaves/employee/${employeeId}/counts`);

// Approve leave (admin)
export const approveLeave = (id, adminComment) =>
  API.put(`/leaves/${id}/approve`, { adminComment });

// Reject leave (admin)
export const rejectLeave = (id, adminComment) =>
  API.put(`/leaves/${id}/reject`, { adminComment });

// Cancel leave (employee)
export const cancelLeave = (id) =>
  API.delete(`/leaves/${id}/cancel`);