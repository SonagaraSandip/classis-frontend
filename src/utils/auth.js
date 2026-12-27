import { setActiveOrgType } from "../api/api";

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  setActiveOrgType(null);
  try {
    sessionStorage.removeItem("cached_standards");
    sessionStorage.removeItem("cached_standards_tuition");
    sessionStorage.removeItem("cached_standards_school");
  } catch (e) {
    // Ignore storage errors
  }
};

export const logout = () => {
  clearAuthSession();
};
