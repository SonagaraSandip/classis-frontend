import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import API from "../api/api";
import toast from "react-hot-toast";
import { getGujaratiErrorMessage } from "../utils/gujaratiMessages";

const StandardContext = createContext(null);

const getCacheKey = (orgType) => `cached_standards_${orgType}`;

const getInitialStandards = (orgType) => {
  if (!orgType) return [];
  try {
    const cached = sessionStorage.getItem(getCacheKey(orgType));
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // Ignore storage parse error
  }
  return [];
};

export const StandardProvider = ({ orgType, children }) => {
  const [standardsList, setStandardsList] = useState(() =>
    getInitialStandards(orgType)
  );
  const [loading, setLoading] = useState(false);

  const persistCache = useCallback(
    (list) => {
      if (!orgType) return;
      try {
        sessionStorage.setItem(getCacheKey(orgType), JSON.stringify(list));
      } catch (e) {
        // Ignore storage errors
      }
    },
    [orgType]
  );

  // Fetch standards from API strictly scoped to orgType
  const fetchStandards = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token || !orgType) return;

    try {
      setLoading(true);
      const res = await API.get("/standards", {
        headers: { "x-org-type": orgType },
      });
      const list = Array.isArray(res.data) ? res.data : [];
      setStandardsList(list);
      persistCache(list);
    } catch (err) {
      console.error("Error fetching standards:", err);
    } finally {
      setLoading(false);
    }
  }, [orgType, persistCache]);

  useEffect(() => {
    fetchStandards();
  }, [fetchStandards]);

  // Derived map: { "ધોરણ 1": ["ગુજરાતી", "ગણિત", ...], ... }
  const subjectsByStandard = useMemo(() => {
    const map = {};
    standardsList.forEach((std) => {
      map[std.name] = std.subjects || [];
    });
    return map;
  }, [standardsList]);

  // Derived array of standard names
  const standardNames = useMemo(() => {
    return Object.keys(subjectsByStandard);
  }, [subjectsByStandard]);

  // 1️⃣ Add New Standard
  const addStandard = async (name, initialSubjects = []) => {
    try {
      const res = await API.post(
        "/standards",
        {
          name: name.trim(),
          subjects: initialSubjects,
        },
        { headers: { "x-org-type": orgType } }
      );
      setStandardsList((prev) => {
        const next = [...prev.filter((s) => s.name !== res.data.name), res.data];
        persistCache(next);
        return next;
      });
      toast.success(`ધોરણ "${res.data.name}" સફળતાપૂર્વક ઉમેરાયું.`);
      return res.data;
    } catch (err) {
      const msg = getGujaratiErrorMessage(err, "ધોરણ ઉમેરવામાં સમસ્યા આવી.");
      toast.error(msg);
      throw err;
    }
  };

  // 2️⃣ Add Subject to Standard
  const addSubject = async (standardId, subjectName, standardName) => {
    try {
      const res = await API.post(
        `/standards/${standardId}/subjects`,
        {
          subject: subjectName.trim(),
          standardName,
        },
        { headers: { "x-org-type": orgType } }
      );
      setStandardsList((prev) => {
        const next = prev.map((s) =>
          s._id === standardId || s.name === (standardName || res.data.name)
            ? res.data
            : s
        );
        persistCache(next);
        return next;
      });
      toast.success(`વિષય "${subjectName}" સફળતાપૂર્વક ઉમેરાયો.`);
      return res.data;
    } catch (err) {
      const msg = getGujaratiErrorMessage(err, "વિષય ઉમેરવામાં સમસ્યા આવી.");
      toast.error(msg);
      throw err;
    }
  };

  // 3️⃣ Remove Subject from Standard
  const removeSubject = async (standardId, subjectName, standardName) => {
    try {
      const res = await API.delete(
        `/standards/${standardId}/subjects/${encodeURIComponent(subjectName)}?standardName=${encodeURIComponent(standardName || "")}`,
        { headers: { "x-org-type": orgType } }
      );
      setStandardsList((prev) => {
        const next = prev.map((s) =>
          s._id === standardId || s.name === (standardName || res.data.name)
            ? res.data
            : s
        );
        persistCache(next);
        return next;
      });
      toast.success(`વિષય "${subjectName}" દૂર કરવામાં આવ્યો.`);
      return res.data;
    } catch (err) {
      const msg = getGujaratiErrorMessage(err, "વિષય દૂર કરવામાં સમસ્યા આવી.");
      toast.error(msg);
      throw err;
    }
  };

  // 4️⃣ Delete Standard
  const deleteStandard = async (standardId, standardName) => {
    try {
      await API.delete(
        `/standards/${standardId}?standardName=${encodeURIComponent(standardName || "")}`,
        { headers: { "x-org-type": orgType } }
      );
      setStandardsList((prev) => {
        const next = prev.filter(
          (s) => s._id !== standardId && s.name !== standardName
        );
        persistCache(next);
        return next;
      });
      toast.success(`ધોરણ "${standardName}" સફળતાપૂર્વક ડિલીટ થયું.`);
    } catch (err) {
      const msg = getGujaratiErrorMessage(err, "ધોરણ ડિલીટ કરવામાં સમસ્યા આવી.");
      toast.error(msg);
      throw err;
    }
  };

  const value = {
    standardsList,
    subjectsByStandard,
    standardNames,
    loading,
    refreshStandards: fetchStandards,
    addStandard,
    addSubject,
    removeSubject,
    deleteStandard,
  };

  return (
    <StandardContext.Provider value={value}>
      {children}
    </StandardContext.Provider>
  );
};

export const useStandards = () => {
  const context = useContext(StandardContext);
  if (!context) {
    throw new Error("useStandards must be used within a StandardProvider");
  }
  return context;
};
