// Project statuses for the admin dashboard forms. Values are exactly what the backend stores and
// accepts (Project model enum / projectSchemaValidate) — keep the two in step.
export const PROJECT_STATUSES = ["pending", "ongoing", "completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  pending: "Pending",
  ongoing: "Ongoing",
  completed: "Completed",
};

// Options for a status <Select>: value "ongoing", label "Ongoing", …
export const projectStatusOptions = PROJECT_STATUSES.map((value) => ({ value, label: PROJECT_STATUS_LABELS[value] }));

// The stored value for a status in any casing ("Ongoing" → "ongoing"); undefined when unknown, so
// a form shows its placeholder instead of an option that can't be saved.
export function normaliseProjectStatus(status: unknown): ProjectStatus | undefined {
  const s = typeof status === "string" ? status.trim().toLowerCase() : "";
  return (PROJECT_STATUSES as readonly string[]).includes(s) ? (s as ProjectStatus) : undefined;
}

export const projectStatusLabel = (status: unknown) => {
  const s = normaliseProjectStatus(status);
  return s ? PROJECT_STATUS_LABELS[s] : typeof status === "string" && status ? status : "—";
};
