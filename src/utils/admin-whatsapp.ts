import {
  formatRegistrationPackage,
  type RegistrationPackage,
  type RegistrationSource,
} from "@/constants/registration-offers";

const SOURCE_LABELS: Record<RegistrationSource, string> = {
  workshop_promo: "Workshop",
  social: "Social",
};

export function getAdminWhatsAppNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP?.trim() ?? "";
  if (!raw) {
    return null;
  }

  const digits = raw.replace(/\D/g, "");
  return digits.length > 0 ? digits : null;
}

function buildWhatsAppUrl(text: string): string | null {
  const adminNumber = getAdminWhatsAppNumber();
  if (!adminNumber) {
    return null;
  }
  return `https://wa.me/${adminNumber}?text=${encodeURIComponent(text)}`;
}

export function buildPaymentWhatsAppUrl(input: {
  programName: string;
  participantName: string;
  phone: string;
  selectedPackage: RegistrationPackage;
  packagePrice: number;
  source: RegistrationSource;
  friendName?: string | null;
  friendPhone?: string | null;
}): string | null {
  const packageLabel = formatRegistrationPackage(input.selectedPackage);
  const sourceLabel = SOURCE_LABELS[input.source];
  const friendName = input.friendName?.trim() || null;
  const friendPhone = input.friendPhone?.trim() || null;
  const includeFriend =
    input.selectedPackage === "bareng_teman" &&
    Boolean(friendName) &&
    Boolean(friendPhone);

  const text = [
    "Halo Admin Digica,",
    `Saya sudah registrasi ${input.programName}.`,
    `Promo: ${sourceLabel}`,
    `Nama: ${input.participantName}`,
    `No.Hp: ${input.phone}`,
    `Pilihan: ${packageLabel}`,
    ...(includeFriend
      ? [`Nama teman: ${friendName}`, `No.Hp teman: ${friendPhone}`]
      : []),
    "",
    "Saya mau minta detail pembayaran dong.",
    "",
    "Terima kasih.",
  ].join("\n");

  return buildWhatsAppUrl(text);
}

/** Soft inquiry template — learner fills name + question in WhatsApp. */
export function buildSimpleInquiryWhatsAppUrl(): string | null {
  return buildWhatsAppUrl(
    [
      "Halo Admin Digica,",
      "Saya [nama kamu] ingin bertanya [pertanyaan kamu].",
      "",
      "Terima Kasih.",
    ].join("\n"),
  );
}

export function buildInquiryWhatsAppUrl(input: {
  programName: string;
}): string | null {
  void input;
  return buildSimpleInquiryWhatsAppUrl();
}

export function buildLegalInquiryWhatsAppUrl(): string | null {
  return buildWhatsAppUrl(
    [
      "Hello Digica Academy,",
      "",
      "I would like to make a privacy or data request regarding my account.",
      "",
      "Thank you.",
    ].join("\n"),
  );
}

export function buildGeneralWhatsAppUrl(): string | null {
  return buildSimpleInquiryWhatsAppUrl();
}

/** Password reset via admin WhatsApp (SMTP not configured). */
export function buildPasswordResetWhatsAppUrl(input?: {
  email?: string | null;
}): string | null {
  const email = input?.email?.trim() || null;
  const text = [
    "Halo Admin Digica,",
    "Saya ingin reset password akun LMS Digica Academy.",
    ...(email ? [`Email akun: ${email}`] : []),
    "",
    "Mohon bantuannya.",
    "",
    "Terima kasih.",
  ].join("\n");

  return buildWhatsAppUrl(text);
}

/** Learner asks to buy a recorded course plan (1 plan = 1 course). Admin grants entitlement after payment. */
export function buildCoursePurchaseWhatsAppUrl(input: {
  courseTitle: string;
  participantName?: string | null;
  email?: string | null;
  priceLabel?: string | null;
  customOfferMessage?: string | null;
}): string | null {
  const name = input.participantName?.trim() || null;
  const email = input.email?.trim() || null;
  const price = input.priceLabel?.trim() || null;
  const custom = input.customOfferMessage?.trim() || null;

  const text = [
    "Halo Admin Digica,",
    `Saya mau beli plan course: ${input.courseTitle}.`,
    ...(price ? [`Harga: ${price}`] : []),
    ...(name ? [`Nama: ${name}`] : []),
    ...(email ? [`Email akun: ${email}`] : []),
    ...(custom ? ["", custom] : []),
    "",
    "Mohon info detail pembayaran dan aktivasi akses recording-nya.",
    "",
    "Terima kasih.",
  ].join("\n");

  return buildWhatsAppUrl(text);
}

/** Floating help FAB on the live programs / bootcamp catalog. */
export function buildProgramsCatalogHelpWhatsAppUrl(): string | null {
  return buildSimpleInquiryWhatsAppUrl();
}

/** Floating help FAB on the courses catalog page. */
export function buildCoursesCatalogHelpWhatsAppUrl(): string | null {
  return buildSimpleInquiryWhatsAppUrl();
}

/** Floating help FAB on a course detail / practice page. */
export function buildCourseHelpWhatsAppUrl(input: {
  courseTitle: string;
  courseSlug: string;
}): string | null {
  const title = input.courseTitle.trim() || input.courseSlug.trim();
  return buildWhatsAppUrl(
    [
      `Halo Admin Digica, Saya [nama kamu] ingin bertanya mengenai course: ${title}. [pertanyaan kamu], Mohon bantuannya.`,
      "",
      "Terima kasih.",
    ].join("\n"),
  );
}

/** Entitled learner: video missing or playback URL broken. */
export function buildLessonVideoIssueWhatsAppUrl(input: {
  courseTitle: string;
  courseSlug: string;
  lessonTitle: string;
  lessonSlug: string;
  moduleTitle?: string | null;
}): string | null {
  const courseTitle = input.courseTitle.trim() || input.courseSlug;
  const courseSlug = input.courseSlug.trim();
  const lessonTitle = input.lessonTitle.trim() || input.lessonSlug;
  const lessonSlug = input.lessonSlug.trim();
  const moduleTitle = input.moduleTitle?.trim() || null;

  return buildWhatsAppUrl(
    [
      "Hi Digica,",
      "I have access to this course, but this lesson’s video is missing or the link isn’t working.",
      `Course: ${courseTitle}`,
      ...(moduleTitle ? [`Module: ${moduleTitle}`] : []),
      `Lesson: ${lessonTitle}`,
      ...(courseSlug && lessonSlug
        ? [`Page: /courses/${courseSlug}/lesson/${lessonSlug}`]
        : []),
      "",
      "Could you please check it?",
      "",
      "Thanks!",
    ].join("\n"),
  );
}

export function buildCheckInLinkHelpWhatsAppUrl(input?: {
  programName?: string | null;
}): string | null {
  const programName = input?.programName?.trim();
  const text = programName
    ? [
        "Halo Admin Digica,",
        `Saya membuka link absensi untuk ${programName}, tapi sepertinya linknya tidak sesuai / tidak bisa dipakai.`,
        "",
        "Boleh minta link absensi yang benar?",
      ].join("\n")
    : [
        "Halo Admin Digica,",
        "Saya membuka link absensi, tapi sepertinya linknya tidak sesuai / tidak bisa dipakai.",
        "",
        "Boleh minta link absensi yang benar?",
      ].join("\n");

  return buildWhatsAppUrl(text);
}
