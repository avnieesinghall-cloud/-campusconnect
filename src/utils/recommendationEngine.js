import { loadAllEvents } from "../pages/Events";
import { loadAllJobs } from "../pages/Placements";

const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

export const getStudentRecommendationProfile = () => {
  const profile = readStorage("ccStudentFullProfile", {});
  const placementProfile = readStorage("ccStudentProfile", {});
  const session = readStorage("campusconnectSession", {});

  return {
    name: profile.name || placementProfile.studentName || session.name || "Student",
    course: profile.course || placementProfile.course || "",
    cgpa: Number(profile.cgpa || placementProfile.cgpa || 0),
    semester: profile.semester || placementProfile.semester || "",
    skills: readStorage("ccStudentSkills", []),
  };
};

const getEventDate = (event) => {
  const monthMap = {
    JAN: "01", FEB: "02", MAR: "03", APR: "04",
    MAY: "05", JUN: "06", JUL: "07", AUG: "08",
    SEP: "09", OCT: "10", NOV: "11", DEC: "12",
  };

  const month = monthMap[String(event.month || "").toUpperCase()];
  if (!month || !event.year || !event.date) return null;

  const date = new Date(
    `${event.year}-${month}-${String(event.date).padStart(2, "0")}T00:00:00`
  );

  return Number.isNaN(date.getTime()) ? null : date;
};

const getDaysUntil = (date) => {
  if (!date) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.ceil((date - today) / (1000 * 60 * 60 * 24));
};

export const getRecommendedEvents = (limit = 3) => {
  const profile = getStudentRecommendationProfile();
  const registered = readStorage("ccStudentEventRegistrations", []);

  const interests = [
    ...(Array.isArray(profile.skills) ? profile.skills : []),
    profile.course,
  ]
    .filter(Boolean)
    .map((item) => item.toLowerCase());

  return loadAllEvents()
    .map((event) => {
      const date = getEventDate(event);
      const daysUntil = getDaysUntil(date);

      const searchableText = [
        event.title,
        event.category,
        event.description,
        event.organizer,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchedInterests = interests.filter((interest) =>
        searchableText.includes(interest)
      );

      let score = 45 + Math.min(matchedInterests.length * 15, 45);

      if (registered.includes(event.id)) score = 0;
      if (daysUntil === null || daysUntil < 0) score = 0;
      if (daysUntil !== null && daysUntil <= 7) score += 5;

      return {
        ...event,
        daysUntil,
        matchScore: Math.min(score, 100),
        matchReasons: matchedInterests,
        isRegistered: registered.includes(event.id),
      };
    })
    .filter((event) => event.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore || a.daysUntil - b.daysUntil)
    .slice(0, limit);
};

export const getRecommendedPlacements = (limit = 3) => {
  const profile = getStudentRecommendationProfile();

  const studentSkills = (Array.isArray(profile.skills) ? profile.skills : [])
    .map((skill) => skill.toLowerCase());

  return loadAllJobs()
    .map((job) => {
      const requiredSkills = Array.isArray(job.skills) ? job.skills : [];

      const matchedSkills = requiredSkills.filter((skill) =>
        studentSkills.includes(skill.toLowerCase())
      );

      const requiredCgpa = Number(job.cgpa) || 0;
      const isEligible = profile.cgpa >= requiredCgpa;

      const skillScore = requiredSkills.length
        ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
        : 50;

      const cgpaScore = requiredCgpa
        ? Math.min(100, Math.round((profile.cgpa / requiredCgpa) * 100))
        : 100;

      const matchScore = isEligible
        ? Math.round(cgpaScore * 0.6 + skillScore * 0.4)
        : Math.min(49, Math.round(cgpaScore * 0.6 + skillScore * 0.4));

      return {
        ...job,
        isEligible,
        matchedSkills,
        matchScore,
      };
    })
    .filter((job) => job.isEligible)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
};

export const getRecommendationSummary = () => {
  const profile = getStudentRecommendationProfile();
  const jobs = loadAllJobs();

  return {
    studentName: profile.name,
    eligiblePlacements: jobs.filter(
      (job) => profile.cgpa >= (Number(job.cgpa) || 0)
    ).length,
    totalPlacements: jobs.length,
    savedSkills: profile.skills.length,
  };
};
