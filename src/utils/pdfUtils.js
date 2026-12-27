export const hasNumericRoll = (student) =>
  student &&
  typeof student.rollNumber === "number" &&
  Number.isFinite(student.rollNumber);

export const formatRollNumber = (rollNumber) =>
  typeof rollNumber === "number" && Number.isFinite(rollNumber)
    ? String(rollNumber)
    : "-";

export const compareStudentsByRoll = (a, b) => {
  const aHas = hasNumericRoll(a);
  const bHas = hasNumericRoll(b);

  if (aHas && bHas) {
    if (a.rollNumber !== b.rollNumber) {
      return a.rollNumber - b.rollNumber;
    }
    return String(a?.name || "").localeCompare(String(b?.name || ""), "gu-IN");
  }
  if (aHas) return -1;
  if (bHas) return 1;
  return String(a?.name || "").localeCompare(String(b?.name || ""), "gu-IN");
};

// Helper to compare and sort standards: "બાલ મંદિર" first, then Std 1, 2, 3, ..., 10
export const compareStandards = (stdA = "", stdB = "") => {
  const a = String(stdA).trim();
  const b = String(stdB).trim();

  // Bal Mandir / KG should always come first
  const isBalA = /બાલ|bal|kg|nursery/i.test(a);
  const isBalB = /બાલ|bal|kg|nursery/i.test(b);
  if (isBalA && !isBalB) return -1;
  if (!isBalA && isBalB) return 1;

  // Extract numbers from standards (e.g. "ધોરણ 1" -> 1, "ધોરણ 10" -> 10)
  const numA = parseInt(a.replace(/\D/g, ""), 10);
  const numB = parseInt(b.replace(/\D/g, ""), 10);

  if (!isNaN(numA) && !isNaN(numB)) {
    if (numA !== numB) return numA - numB;
  } else if (!isNaN(numA)) {
    return -1;
  } else if (!isNaN(numB)) {
    return 1;
  }

  return a.localeCompare(b, "gu-IN", { numeric: true });
};

// Convert raw marks → class-wise structure
export const buildClassWiseDataWithAbsent = (
  { tests = [], marks = [], students = [] },
  orgType = null
) => {
  const result = {};

  const sortedTests = [...tests].sort((t1, t2) =>
    compareStandards(t1.standard, t2.standard)
  );

  sortedTests.forEach((test) => {
    const standard = test.standard;
    if (!result[standard]) result[standard] = [];

    const classStudents = students.filter(
      (student) => student.standard === standard
    );

    if (orgType === "school") {
      classStudents.sort(compareStudentsByRoll);
    }

    classStudents.forEach((student) => {
      const mark = marks.find(
        (m) =>
          m.studentId &&
          student._id &&
          (m.studentId._id || m.studentId).toString() === student._id.toString() &&
          m.testId &&
          test._id &&
          (m.testId._id || m.testId).toString() === test._id.toString()
      );

      result[standard].push({
        studentId: student._id,
        rollNumber: hasNumericRoll(student) ? student.rollNumber : null,
        name: student.name,
        subject: mark?.subject || "-",
        marks: mark
          ? mark.status === "ABSENT"
            ? "ABSENT"
            : `${mark.obtainedMarks} / ${mark.totalMarks}`
          : "-",
        markId: mark?._id || null,
        testDate: test.testDate,
      });
    });
  });

  return result;
};
