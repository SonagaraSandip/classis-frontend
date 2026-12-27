export const VALID_ORG_TYPES = ["tuition", "school"];

export const ORG_CONFIG = {
  tuition: {
    type: "tuition",
    labelGu: "ટ્યુશન",
    labelEn: "Tuition",
    name: "જય માતાજી ટ્યુશન ક્લાસીસ", // Edit this to update your tuition name
    subtitle: "શિક્ષણ એ જ ઉત્કર્ષ અને સફળતાની ચાવી",
    tagline: "વિદ્યાર્થી દૈનિક / સાપ્તાહિક ટેસ્ટ પરિણામ અહેવાલ",
    cardDescription: "ટ્યુશન ક્લાસના વિદ્યાર્થીઓ, ધોરણ, વિષય, ટેસ્ટ, માર્ક્સ અને PDF મેનેજ કરો",
  },
  school: {
    type: "school",
    labelGu: "શાળા",
    labelEn: "School",
    name: "શ્રી શાયોના વિદ્યાલય - બોટાદ", // Edit this to set your school name
    subtitle: "શૈક્ષણિક મૂલ્યાંકન અહેવાલ",
    tagline: "વિદ્યાર્થી ટેસ્ટ પરિણામ પત્રક",
    cardDescription: "શાળાના વિદ્યાર્થીઓ, ધોરણ, વિષય, ટેસ્ટ, માર્ક્સ અને PDF મેનેજ કરો",
  },
};

export const isValidOrgType = (value) =>
  typeof value === "string" && VALID_ORG_TYPES.includes(value);

export const getOrgConfig = (orgType) =>
  isValidOrgType(orgType) ? ORG_CONFIG[orgType] : null;

export const getOtherOrgType = (orgType) =>
  orgType === "tuition" ? "school" : "tuition";

export const orgPath = (orgType, subPath = "") => {
  const safeOrg = isValidOrgType(orgType) ? orgType : "tuition";
  if (!subPath || subPath === "/") return `/${safeOrg}`;
  return `/${safeOrg}${subPath.startsWith("/") ? subPath : `/${subPath}`}`;
};
