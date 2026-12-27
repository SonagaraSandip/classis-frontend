import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Hash,
  Save,
  ChevronDown,
  Users,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../api/api";
import { useOrg } from "../context/OrgContext";
import { useStandards } from "../context/StandardContext";
import OrgSwitcher from "../components/OrgSwitcher";
import NotFound from "./NotFound";
import { getGujaratiErrorMessage } from "../utils/gujaratiMessages";
import { compareStudentsByRoll, formatRollNumber } from "../utils/pdfUtils";

const RollNumbers = () => {
  const { orgType, buildPath } = useOrg();
  const { standardNames } = useStandards();
  const [standard, setStandard] = useState("");
  const [students, setStudents] = useState([]);
  const [rollInputs, setRollInputs] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRefs = useRef({});

  useEffect(() => {
    if (orgType !== "school" || !standard) {
      setStudents([]);
      setRollInputs({});
      return;
    }

    let isMounted = true;
    setLoading(true);
    API.get(`/students?standard=${encodeURIComponent(standard)}`)
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res.data) ? [...res.data] : [];
        list.sort(compareStudentsByRoll);
        setStudents(list);
        const initial = {};
        list.forEach((s) => {
          initial[s._id] =
            typeof s.rollNumber === "number" && Number.isFinite(s.rollNumber)
              ? String(s.rollNumber)
              : "";
        });
        setRollInputs(initial);
      })
      .catch((err) => {
        if (isMounted) {
          toast.error(
            getGujaratiErrorMessage(err, "વિદ્યાર્થીઓ લોડ કરવામાં સમસ્યા આવી.")
          );
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [orgType, standard]);

  // Live duplicate & invalid roll number validation per student
  const validationErrors = useMemo(() => {
    const errors = {};
    const seen = new Map();

    students.forEach((student) => {
      const raw = String(rollInputs[student._id] ?? "").trim();
      if (!raw) return;

      if (!/^\d+$/.test(raw) || Number(raw) < 1 || !Number.isSafeInteger(Number(raw))) {
        errors[student._id] = "રોલ નંબર 1 અથવા તેથી મોટો પૂર્ણાંક હોવો જોઈએ";
        return;
      }

      const num = Number(raw);
      if (seen.has(num)) {
        errors[student._id] = `આ રોલ નંબર પહેલેથી ${seen.get(num)} ને આપેલ છે`;
      } else {
        seen.set(num, student.name);
      }
    });

    return errors;
  }, [students, rollInputs]);

  const hasErrors = Object.keys(validationErrors).length > 0;

  if (orgType !== "school") {
    return <NotFound />;
  }

  const handleChange = (studentId, val) => {
    if (val === "" || /^\d+$/.test(val)) {
      setRollInputs((prev) => ({ ...prev, [studentId]: val }));
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const nextStudent = students[index + 1];
      if (nextStudent) {
        const nextEl = inputRefs.current[nextStudent._id];
        if (nextEl) {
          nextEl.focus();
          nextEl.select();
        }
      }
    }
  };

  const handleSave = async () => {
    if (!standard || students.length === 0) return;

    if (hasErrors) {
      const firstError = Object.values(validationErrors)[0];
      toast.error(firstError);
      return;
    }

    setSaving(true);
    try {
      const entries = students.map((s) => {
        const raw = String(rollInputs[s._id] ?? "").trim();
        return {
          studentId: s._id,
          rollNumber: raw === "" ? null : Number(raw),
        };
      });

      const res = await API.put("/students/bulk-roll-numbers", {
        standard,
        entries,
      });

      const updatedList = Array.isArray(res.data?.students)
        ? res.data.students
        : [];
      setStudents(updatedList);
      const nextInputs = {};
      updatedList.forEach((s) => {
        nextInputs[s._id] =
          typeof s.rollNumber === "number" && Number.isFinite(s.rollNumber)
            ? String(s.rollNumber)
            : "";
      });
      setRollInputs(nextInputs);

      toast.success("✅ રોલ નંબર સફળતાપૂર્વક સેવ થઈ ગયા!");
    } catch (err) {
      toast.error(
        getGujaratiErrorMessage(err, "રોલ નંબર સેવ કરવામાં સમસ્યા આવી.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8 pb-24">
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            to={buildPath()}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200/90 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-2xs active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4 text-slate-500" />
            <span>પાછા જાઓ (Back)</span>
          </Link>
          <OrgSwitcher compact />
        </div>

        {/* Header */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="h-11 w-11 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Hash className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                રોલ નંબર મેનેજ કરો
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
                ધોરણ પસંદ કરો અને બધા વિદ્યાર્થીઓના રોલ નંબર એકસાથે આપો. ખાલી રાખશો તો &ldquo;-&rdquo; દેખાશે.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              ધોરણ (Class) <span className="text-rose-500">*</span>
            </label>
            <div className="relative max-w-sm">
              <select
                value={standard}
                onChange={(e) => setStandard(e.target.value)}
                className="w-full h-11 px-3.5 pr-9 border border-slate-300 rounded-xl bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm font-semibold text-slate-800 appearance-none cursor-pointer"
              >
                <option value="">ધોરણ પસંદ કરો</option>
                {standardNames.map((std) => (
                  <option key={std} value={std}>
                    {std}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Students Roll Number Table */}
        {standard && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                <span className="font-bold text-slate-900 text-sm sm:text-base">
                  ધોરણ {standard}
                </span>
                <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                  {students.length} વિદ્યાર્થી
                </span>
              </div>
              {hasErrors && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
                  <AlertCircle className="h-3.5 w-3.5" />
                  ડુપ્લિકેટ / અમાન્ય રોલ નંબર સુધારો
                </span>
              )}
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <div className="h-7 w-7 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-medium">
                  વિદ્યાર્થીઓ લોડ થઈ રહ્યા છે...
                </p>
              </div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                આ ધોરણમાં કોઈ વિદ્યાર્થી મળ્યા નથી.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {students.map((student, index) => {
                  const errMsg = validationErrors[student._id];
                  return (
                    <div
                      key={student._id}
                      className={`p-3.5 sm:px-6 transition-colors ${
                        errMsg ? "bg-rose-50/70" : "hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-900 text-sm sm:text-base truncate">
                            {student.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            હાલનો રોલ નં.: {formatRollNumber(student.rollNumber)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <label
                            htmlFor={`roll-${student._id}`}
                            className="text-xs font-semibold text-slate-500 hidden sm:inline"
                          >
                            રોલ નં.
                          </label>
                          <input
                            id={`roll-${student._id}`}
                            ref={(el) => {
                              inputRefs.current[student._id] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={rollInputs[student._id] ?? ""}
                            onChange={(e) => handleChange(student._id, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            placeholder="-"
                            disabled={saving}
                            className={`w-20 sm:w-24 h-10 px-2.5 text-center border rounded-xl text-sm font-bold outline-none transition-all ${
                              errMsg
                                ? "border-rose-400 bg-white text-rose-700 focus:ring-4 focus:ring-rose-500/15"
                                : "border-slate-300 bg-white text-slate-900 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10"
                            }`}
                          />
                        </div>
                      </div>
                      {errMsg && (
                        <p className="mt-1.5 text-xs font-semibold text-rose-700">
                          {errMsg}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Save Button */}
        {standard && students.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || hasErrors}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl font-bold text-sm sm:text-base shadow-md shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all cursor-pointer touch-target"
            >
              {saving ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>સેવ થઈ રહ્યું છે...</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>બધા રોલ નંબર સેવ કરો</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RollNumbers;
