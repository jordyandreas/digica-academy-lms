export type IssuedCertificate = {
  id: string;
  courseId: string;
  courseTitle: string;
  completedAt: string;
  issuedAt: string | null;
  certificateStoragePath: string;
  certificateFileName: string | null;
};
