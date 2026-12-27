import axios from "axios";
import { isValidOrgType } from "../config/orgConfig";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000/api"
    : "https://classis-backend.onrender.com/api");

let activeOrgType = null;

export const setActiveOrgType = (orgType) => {
  activeOrgType = isValidOrgType(orgType) ? orgType : null;
};

export const getOrgTypeFromPath = () => {
  if (typeof window === "undefined") return null;
  const match = window.location.pathname.match(/^\/(tuition|school)(?:\/|$)/);
  return match ? match[1] : null;
};

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Attach auth token and active orgType automatically to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const orgFromPath = getOrgTypeFromPath();
    const resolvedOrg = isValidOrgType(config.headers["x-org-type"])
      ? config.headers["x-org-type"]
      : orgFromPath || activeOrgType;

    if (isValidOrgType(resolvedOrg)) {
      config.headers["x-org-type"] = resolvedOrg;
    } else {
      delete config.headers["x-org-type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
