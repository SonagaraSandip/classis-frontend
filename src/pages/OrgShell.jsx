import React from "react";
import { Outlet } from "react-router-dom";
import { OrgProvider } from "../context/OrgContext";
import { StandardProvider } from "../context/StandardContext";
import { isValidOrgType } from "../config/orgConfig";
import NotFound from "./NotFound";

const OrgShell = ({ orgType }) => {
  if (!isValidOrgType(orgType)) {
    return <NotFound />;
  }

  return (
    <OrgProvider key={orgType} orgType={orgType}>
      <StandardProvider key={orgType} orgType={orgType}>
        <Outlet key={orgType} />
      </StandardProvider>
    </OrgProvider>
  );
};

export default OrgShell;
