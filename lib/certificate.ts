import type { CertificateFieldGroup, CertificateFormValues } from "@/types/certificate";

export const LAST_FORM_STORAGE_KEY = "elm-certificate:last-form";

/** Today in the user's local timezone, as the `YYYY-MM-DD` an input expects. */
export function todayIsoValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const ID_NUMBER_GROUPS = [6, 4, 3] as const;
export const ID_NUMBER_DIGITS = ID_NUMBER_GROUPS.reduce((total, size) => total + size, 0);
export const ID_NUMBER_MAX_LENGTH = ID_NUMBER_DIGITS + ID_NUMBER_GROUPS.length - 1;

/** Keeps only 13 digits and groups them as `###### #### ###`. */
export function formatIdNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, ID_NUMBER_DIGITS);
  const groups: string[] = [];

  let offset = 0;
  for (const size of ID_NUMBER_GROUPS) {
    const group = digits.slice(offset, offset + size);
    if (group) groups.push(group);
    offset += size;
  }

  return groups.join(" ");
}

export function isValidIdNumber(value: string): boolean {
  return /^\d{6} \d{4} \d{3}$/.test(value);
}

export const EMPTY_FORM_VALUES: CertificateFormValues = {
  recipientName: "",
  idNumber: "",
  engagementDate: "",
  retirementDate: "",
  directorateName: "",
  sectionName: "",
  dateIssued: "",
};

export const CERTIFICATE_COPY = {
  titleLines: ["SERVICE EXCELLENCE", "RECOGNITION"],
  presentedTo: "Presented to",
  engagementLabel: "Engagement date",
  retirementLabel: "Retirement date",
  body: [
    "The municipality applauds the dedication and effort you have demonstrated during your time with us. Through the years, your talent and efforts have contributed to our success.",
    "We hope you enjoy your future with lots of time to enjoy your hobbies, friends, and family as much as we've enjoyed having you.",
  ],
  signatures: [
    { name: "H.S Mayisela", role: "Municipal Manager" },
    { name: "Cllr. V.J Nhlapho", role: "Executive Mayor" },
  ],
  quote: "Opportunity is missed by most people because it is dressed in overalls and looks like work.",
  quoteAttribution: "- Thomas Edison",
} as const;

export const FIELD_GROUPS: CertificateFieldGroup[] = [
  {
    label: "Person",
    fields: [
      { key: "recipientName", label: "Full name", type: "text", fullWidth: true },
      { key: "idNumber", label: "ID number", type: "text", fullWidth: true },
    ],
  },
  {
    label: "Service",
    fields: [
      { key: "engagementDate", label: "Engagement date", type: "date" },
      { key: "retirementDate", label: "Retirement date", type: "date" },
      { key: "directorateName", label: "Directorate", type: "text" },
      { key: "sectionName", label: "Section", type: "text" },
    ],
  },
  {
    label: "Issue",
    fields: [{ key: "dateIssued", label: "Date issued", type: "date" }],
  },
];

/** Parses a `YYYY-MM-DD` input value as a calendar date, avoiding timezone drift. */
function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-ZA", { ...options, timeZone: "UTC" }).format(date);
}

/** Whole years served between two dates, or null when either is missing or out of order. */
export function calculateYearsOfService(
  engagementDate: string,
  retirementDate: string,
): number | null {
  const start = parseIsoDate(engagementDate);
  const end = parseIsoDate(retirementDate);
  if (!start || !end || end <= start) return null;

  let years = end.getUTCFullYear() - start.getUTCFullYear();
  const anniversary = new Date(
    Date.UTC(end.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()),
  );
  if (anniversary > end) years -= 1;

  return years;
}

/** Engagement dates follow the template's `YYYY/MM/DD` form. */
export function formatEngagementDate(value: string): string {
  const date = parseIsoDate(value);
  if (!date) return "";

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

/** Retirement dates follow the template's `DD/MM/YYYY` form. */
export function formatRetirementDate(value: string): string {
  const date = parseIsoDate(value);
  if (!date) return "";

  return formatDate(date, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** The issued date reads as full prose, for example `30 September 2026`. */
export function formatIssuedDate(value: string): string {
  const date = parseIsoDate(value);
  if (!date) return "";

  return formatDate(date, { day: "2-digit", month: "long", year: "numeric" });
}

export function loadFormValues(): CertificateFormValues | null {
  try {
    const raw = window.localStorage.getItem(LAST_FORM_STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;

    return { ...EMPTY_FORM_VALUES, ...(parsed as Partial<CertificateFormValues>) };
  } catch {
    return null;
  }
}

export function saveFormValues(values: CertificateFormValues): void {
  try {
    window.localStorage.setItem(LAST_FORM_STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Storage can be unavailable (private mode, quota). Losing the draft is acceptable.
  }
}
