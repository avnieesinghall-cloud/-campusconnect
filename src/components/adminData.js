const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const getEvents = () => read("ccAdminEvents", [
  { id: 1, title: "Annual Tech Fest 2026", date: "2026-12-28", time: "10:00 AM", venue: "Main Auditorium", category: "Technology", capacity: 500, registrations: 324, status: "Upcoming" },
  { id: 2, title: "Campus Cultural Night", date: "2027-01-12", time: "05:00 PM", venue: "Open Air Theatre", category: "Cultural", capacity: 300, registrations: 180, status: "Upcoming" },
  { id: 3, title: "AI & Innovation Workshop", date: "2027-01-20", time: "11:00 AM", venue: "Seminar Hall", category: "Workshop", capacity: 100, registrations: 76, status: "Upcoming" }
]);

export const saveEvents = (data) => {
  localStorage.setItem("ccAdminEvents", JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("ccAdminEventsUpdated"));
};

export const getPlacements = () => read("ccAdminPlacements", [
  { id: 1, company: "Google", role: "Software Engineer Intern", package: "₹ 1,25,000/month", eligibility: "7.0 CGPA", deadline: "2027-01-15", type: "Internship" },
  { id: 2, company: "Microsoft", role: "Frontend Developer", package: "₹ 18 LPA", eligibility: "7.5 CGPA", deadline: "2027-01-22", type: "Full-time" },
  { id: 3, company: "Amazon", role: "SDE Intern", package: "₹ 80,000/month", eligibility: "7.0 CGPA", deadline: "2027-02-01", type: "Internship" }
]);

export const savePlacements = (data) => {
  localStorage.setItem("ccAdminPlacements", JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("ccAdminPlacementsUpdated"));
};

const sampleStudents = [
  { id: "CC-2026-00124", name: "Avni Singhal", email: "avni.singhal@example.com", course: "B.Tech CSE", year: "2nd Year", cgpa: "7.0", status: "Active" },
  { id: "CC-2026-00125", name: "Aarav Sharma", email: "aarav@example.com", course: "B.Tech IT", year: "2nd Year", cgpa: "8.2", status: "Active" },
  { id: "CC-2026-00126", name: "Isha Verma", email: "isha@example.com", course: "B.Tech CSE", year: "3rd Year", cgpa: "9.1", status: "Active" },
  { id: "CC-2026-00127", name: "Rohan Mehta", email: "rohan@example.com", course: "BBA", year: "1st Year", cgpa: "7.8", status: "Inactive" }
];

export const getStudents = () => {
  const savedStudents = read("ccAdminStudents", sampleStudents);
  const registeredUsers = read("campusconnectUsers", []);

  const studentsByEmail = new Map(
    savedStudents.map((student) => [
      student.email?.toLowerCase(),
      student
    ])
  );

  registeredUsers.forEach((user) => {
    const email = user.email?.trim().toLowerCase();
    if (!email) return;

    const existing = studentsByEmail.get(email);

    studentsByEmail.set(email, {
      ...existing,
      id: user.studentId?.trim() || existing?.id || `CC-${Date.now()}`,
      name: user.name?.trim() || existing?.name || "Student",
      email: user.email.trim(),
      course: existing?.course || "Not provided",
      year: existing?.year || "Not provided",
      cgpa: existing?.cgpa || "—",
      status: existing?.status || "Active"
    });
  });

  return Array.from(studentsByEmail.values());
};

export const saveStudents = (data) => {
  localStorage.setItem("ccAdminStudents", JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("ccAdminStudentsUpdated"));
};
export const getStudentActivity = () =>
  read("ccStudentActivityLog", []);

export const addStudentActivity = (student, action, details = "") => {
  const entries = getStudentActivity();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    studentId: student?.id || "Unknown",
    studentName: student?.name || "Student",
    action,
    details,
    timestamp: new Date().toISOString()
  };

  localStorage.setItem(
    "ccStudentActivityLog",
    JSON.stringify([entry, ...entries].slice(0, 200))
  );

  window.dispatchEvent(new CustomEvent("ccStudentActivityUpdated"));
};