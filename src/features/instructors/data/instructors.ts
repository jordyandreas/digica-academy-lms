/**
 * Landing-page fallback catalog.
 * Course-detail instructors come from Supabase (`lms_instructors` +
 * `lms_course_instructors`) via the admin dashboard.
 */

export type InstructorId =
  | "stephanie"
  | "darren"
  | "sherin"
  | "katia"
  | "liliek";

export type InstructorProfile = {
  id: InstructorId;
  name: string;
  role: string;
  company: string;
  image: string;
};

export const INSTRUCTORS: Record<InstructorId, InstructorProfile> = {
  stephanie: {
    id: "stephanie",
    name: "Stephanie",
    role: "Data Science Lead",
    company: "JULO | Ex. GOJEK & UNILEVER",
    image: "/images/instructors/stephanie.jpg",
  },
  darren: {
    id: "darren",
    name: "Darren",
    role: "Data Scientist",
    company: "DANA",
    image: "/images/instructors/darren-portrait.jpg",
  },
  sherin: {
    id: "sherin",
    name: "Sherin Widya Sari",
    role: "Senior Data Scientist",
    company: "Gojek",
    image: "/images/instructors/sherin-widya-sari.jpg",
  },
  katia: {
    id: "katia",
    name: "Katia Evelyn Husen",
    role: "Data Scientist (Analytics)",
    company: "Grab",
    image: "/images/instructors/katia-evelyn-husen.jpg",
  },
  liliek: {
    id: "liliek",
    name: "Liliek Darmawan",
    role: "Product Data Specialist",
    company: "Traveloka",
    image: "/images/instructors/liliek-darmawan.jpg",
  },
};

/** Homepage lead + team grid (same people as the seeded catalog). */
export const LANDING_LEAD_INSTRUCTOR_ID: InstructorId = "stephanie";

export const LANDING_TEAM_INSTRUCTOR_IDS: readonly InstructorId[] = [
  "darren",
  "sherin",
  "katia",
  "liliek",
] as const;
