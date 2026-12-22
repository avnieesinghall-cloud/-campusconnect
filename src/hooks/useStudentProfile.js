import { useEffect, useState } from "react";

const defaultProfile = {
  name: "Avni Singhal",
  avatar: "",
  studentId: "CC-2026-00124",
  email: "avni.singhal@example.com",
  course: "B.Tech CSE",
  department: "Computer Science & Engineering",
  semester: "5th Semester",
  cgpa: "7.0",
  graduation: "2028",
};

function readStudentProfile() {
  try {
    const placement = JSON.parse(
      localStorage.getItem("ccStudentProfile") || "null"
    );
    const saved = JSON.parse(
      localStorage.getItem("ccStudentFullProfile") || "null"
    );

    return {
      ...defaultProfile,
      ...(placement
        ? {
            name: placement.studentName || defaultProfile.name,
            studentId: placement.studentId || defaultProfile.studentId,
            email: placement.email || defaultProfile.email,
            course: placement.course || defaultProfile.course,
            cgpa: placement.cgpa || defaultProfile.cgpa,
            semester: placement.semester || defaultProfile.semester,
            graduation: placement.graduation || defaultProfile.graduation,
          }
        : {}),
      ...(saved && typeof saved === "object" ? saved : {}),
    };
  } catch {
    return defaultProfile;
  }
}

export function useStudentProfile() {
  const [profile, setProfile] = useState(readStudentProfile);

  useEffect(() => {
    const syncProfile = () => setProfile(readStudentProfile());

    window.addEventListener("campusconnect-profile-updated", syncProfile);
    window.addEventListener("storage", syncProfile);
    window.addEventListener("focus", syncProfile);

    return () => {
      window.removeEventListener("campusconnect-profile-updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("focus", syncProfile);
    };
  }, []);

  const initials = (profile.name || "Student")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return { profile, initials };
}
