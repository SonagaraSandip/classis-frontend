import React from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import { useOrg } from "../context/OrgContext";

const OrgSwitcher = ({ compact = false }) => {
  const { orgType, orgConfig } = useOrg();
  const isSchool = orgType === "school";
  const Icon = isSchool ? GraduationCap : BookOpen;
  const showName = !compact && orgConfig.name && orgConfig.name !== orgConfig.labelGu;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
          isSchool
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-blue-50 text-blue-700 border-blue-200"
        }`}
      >
        <Icon className="h-3.5 w-3.5 flex-shrink-0" />
        <span>{orgConfig.labelGu}</span>
        {showName && (
          <>
            <span className="opacity-40">•</span>
            <span className="truncate max-w-[180px] sm:max-w-[260px]">
              {orgConfig.name}
            </span>
          </>
        )}
      </span>
    </div>
  );
};

export default OrgSwitcher;
