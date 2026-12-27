import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, ArrowRight, Shield } from "lucide-react";
import { ORG_CONFIG, orgPath } from "../config/orgConfig";
import { setActiveOrgType } from "../api/api";
import LogoutButton from "./LogoutButton";

const CARDS = [
  {
    key: "tuition",
    icon: BookOpen,
    accent: "from-blue-600 via-indigo-600 to-indigo-700",
    iconBg: "bg-blue-50 text-blue-600 border-blue-100",
    ringHover: "hover:border-indigo-300 hover:shadow-indigo-500/10",
    buttonClass:
      "bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white border-blue-200/80",
  },
  {
    key: "school",
    icon: GraduationCap,
    accent: "from-emerald-600 via-teal-600 to-teal-700",
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
    ringHover: "hover:border-emerald-300 hover:shadow-emerald-500/10",
    buttonClass:
      "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white border-emerald-200/80",
  },
];

const OrgSelect = () => {
  const navigate = useNavigate();

  const handleSelect = (orgType) => {
    setActiveOrgType(orgType);
    navigate(orgPath(orgType));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-blue-400/20 via-indigo-300/20 to-emerald-300/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-3xl space-y-6 sm:space-y-8">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 bg-gradient-to-tr from-blue-600 via-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-500/20 flex-shrink-0">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                વિભાગ પસંદ કરો
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm font-medium">
                ડેશબોર્ડ ખોલવા માટે ટ્યુશન અથવા શાળા પસંદ કરો
              </p>
            </div>
          </div>

          <div className="w-28 sm:w-32 flex-shrink-0">
            <LogoutButton />
          </div>
        </div>

        {/* Two Section Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {CARDS.map(({ key, icon: Icon, accent, iconBg, ringHover, buttonClass }) => {
            const cfg = ORG_CONFIG[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelect(key)}
                className={`group text-left bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/40 ${ringHover} transition-all duration-200 overflow-hidden cursor-pointer active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-indigo-500/15`}
              >
                <div className={`h-2 bg-gradient-to-r ${accent}`} />
                <div className="p-6 sm:p-7 flex flex-col h-full gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`h-14 w-14 rounded-2xl border flex items-center justify-center flex-shrink-0 ${iconBg}`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      /{key}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      {cfg.labelGu}
                    </h2>
                    <p className="text-sm font-bold text-slate-700 mt-1">
                      {cfg.name}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                      {cfg.cardDescription}
                    </p>
                  </div>

                  <div
                    className={`mt-auto inline-flex items-center justify-between px-4 py-2.5 rounded-xl border font-bold text-xs sm:text-sm transition-colors ${buttonClass}`}
                  >
                    <span>{cfg.labelGu} ડેશબોર્ડ ખોલો</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-400">
          ટ્યુશન અને શાળાનો તમામ ડેટા સંપૂર્ણપણે અલગ રાખવામાં આવે છે.
        </p>
      </div>
    </div>
  );
};

export default OrgSelect;
