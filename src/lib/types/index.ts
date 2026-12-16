export interface Lesson {
  id: string;
  slug: string;
  title: string;
  videoUrl: string;
  content: string;
  duration: number;
  /** Optional cover for lesson cards (falls back to academy placeholder). */
  coverImage?: string;
  /** Per-lesson instructor when set in admin. */
  instructor?: CourseInstructor;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseInstructor {
  name: string;
  /** Role and employers, e.g. "Lead Data Scientist @JULO | Ex. GOJEK, UNILEVER." */
  credentials: string;
  /** Optional portrait; defaults to academy avatar in the UI. */
  avatarUrl?: string;
}

/** Catalog instructor card on the course overview. */
export interface CourseInstructorCard {
  id: string;
  name: string;
  role: string;
  company: string;
  image: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  /**
   * Cohort sessions count used by the marketing/landing UI.
   * (Optional because not all course data needs it.)
   */
  sessions?: number;
  /** Display price on landing cards, e.g. "$499" or "Free". */
  priceLabel?: string;
  /** Optional crossed-out “was” price on marketing cards. */
  priceCompareLabel?: string;
  /** Average rating (e.g. 4.8); shown with reviewCount when both set. */
  rating?: number;
  reviewCount?: number;
  /** Enrolled learners; marketing copy on cards. */
  studentCount?: number;
  level: "beginner" | "intermediate" | "advanced";
  modules: Module[];
  /** Short bullets for the course overview banner. */
  outcomes?: string[];
  /** Plan benefits near the buy CTA (e.g. lifetime access). */
  includedBenefits?: string[];
  /** Instructors teaching this course (ordered). */
  instructors?: CourseInstructorCard[];
  /** Legacy single-instructor fields from lms_courses (optional). */
  instructor?: CourseInstructor;
}

export type PracticeAssignmentDifficulty = "intermediate" | "advanced";

export interface PracticeAssignmentTask {
  id: string;
  title: string;
  difficulty: PracticeAssignmentDifficulty;
  context: string;
  question: string;
  whyItMatters: string;
  hint: string;
}

/** Self-paced practice assignment (e.g. TheLook Reboot). Not graded. */
export interface PracticeAssignment {
  id: string;
  courseId: string;
  title: string;
  background: string;
  mission: string;
  tablesNote: string;
  deliverables: string;
  setupGuideTitle: string;
  setupGuideUrl: string;
  tasks: PracticeAssignmentTask[];
}
