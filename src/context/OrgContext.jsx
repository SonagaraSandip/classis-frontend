import React, { createContext, useContext, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  getOrgConfig,
  getOtherOrgType,
  orgPath,
} from "../config/orgConfig";
import { setActiveOrgType } from "../api/api";

const OrgContext = createContext(null);

export const OrgProvider = ({ orgType, children }) => {
  const navigate = useNavigate();
  const orgConfig = useMemo(() => getOrgConfig(orgType), [orgType]);
  const otherOrgType = useMemo(() => getOtherOrgType(orgType), [orgType]);
  const otherOrgConfig = useMemo(() => getOrgConfig(otherOrgType), [otherOrgType]);

  // Keep API interceptor aligned synchronously during render
  setActiveOrgType(orgType);

  const buildPath = useCallback(
    (subPath = "") => orgPath(orgType, subPath),
    [orgType]
  );

  const switchOrg = useCallback(
    (targetOrg) => {
      const nextOrg = targetOrg || otherOrgType;
      setActiveOrgType(nextOrg);
      navigate(orgPath(nextOrg), { replace: false });
    },
    [navigate, otherOrgType]
  );

  const goToSelect = useCallback(() => {
    setActiveOrgType(null);
    navigate("/select");
  }, [navigate]);

  const value = useMemo(
    () => ({
      orgType,
      orgConfig,
      otherOrgType,
      otherOrgConfig,
      buildPath,
      switchOrg,
      goToSelect,
    }),
    [orgType, orgConfig, otherOrgType, otherOrgConfig, buildPath, switchOrg, goToSelect]
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
};

export const useOrg = () => {
  const context = useContext(OrgContext);
  if (!context) {
    throw new Error("useOrg must be used within an OrgProvider");
  }
  return context;
};
