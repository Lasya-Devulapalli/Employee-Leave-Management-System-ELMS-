import API from "./axios";

// Admin
export const getAdminNotifications   = ()    => API.get("/notifications/admin");
export const getAdminUnreadCount     = ()    => API.get("/notifications/admin/unread");
export const clearAdminNotifications = ()    => API.delete("/notifications/admin/clear");

// Employee
export const getEmployeeNotifications   = (id) => API.get(`/notifications/employee/${id}`);
export const getEmployeeUnreadCount     = (id) => API.get(`/notifications/employee/${id}/unread`);
export const clearEmployeeNotifications = (id) => API.delete(`/notifications/employee/${id}/clear`);

// Shared
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`);