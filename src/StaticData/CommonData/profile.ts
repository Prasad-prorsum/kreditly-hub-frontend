import {
  documentCatalog,
  type EntityType,
  type Role,
} from "@/StaticData/static-data";

import type { ProfileState } from "@/Store/session";

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "textarea";

export interface FieldDef {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: string[];
  entity?: EntityType;
    lockWhenVerified?: Boolean;
}

export interface SubSectionDef {
  id: string;
  title: string;
  entity?: EntityType;
  fields: FieldDef[];
}

export interface SectionDef {
  id: string;
  label: string;
  description: string;
  fields: FieldDef[];
  sections?: SubSectionDef[];
}
/*
|--------------------------------------------------------------------------
| Profile Sections
|--------------------------------------------------------------------------
*/

export const PROFILE_SECTIONS: SectionDef[] = [
  {
    id: "entity",
    label: "Entity Details",
    description: "Tell us whether you are applying as an individual or organization",
    fields: [
      {
        id: "occupation",
        label: "Occupation",
        type: "select",
        options: [
          "Salaried",
          "Self employed",
          "Professional",
          "Student",
          "Retired",
        ],
        entity: "individual",
        lockWhenVerified: true,
      },
      {
        id: "orgName",
        label: "Registered entity name",
        type: "text",
        placeholder: "Registered company name",
        entity: "organization",
        lockWhenVerified: true,
      },
      {
        id: "orgType",
        label: "Constitution",
        type: "select",
        options: [
          "Private Limited",
          "LLP",
          "Partnership",
          "Proprietorship",
          "Public Limited",
        ],
        entity: "organization",
        lockWhenVerified: true,
      },
      {
        id: "cin",
        label: "CIN / Registration number",
        type: "text",
        placeholder: "CIN / Registration number",
        entity: "organization",
        lockWhenVerified: true,
      },
    ],
  },
 
  {
    id: "user",
    label: "User Information",
    description: "Basic personal information and contact details",
    fields: [
      {
        id: "fullName",
        label: "Full name",
        type: "text",
        placeholder: "As per PAN",
        lockWhenVerified: true,
      },
      {
        id: "email",
        label: "Email",
        type: "email",
        placeholder: "you@example.com",
        lockWhenVerified: true,
      },
      {
        id: "phone",
        label: "Mobile number",
        type: "tel",
        placeholder: "10 digit mobile number",
        lockWhenVerified: true,
      },
      {
        id: "dob",
        label: "Date of birth",
        type: "date",
        entity: "individual",
        lockWhenVerified: true,
      },
      {
        id: "incorporationDate",
        label: "Date of incorporation",
        type: "date",
        entity: "organization",
        lockWhenVerified: true,
      },
      {
        id: "address",
        label: "Address",
        type: "textarea",
        placeholder: "Street, city, state, PIN",
        lockWhenVerified: true,
      },
    ],
  },
 
  {
    id: "kyc",
    label: "KYC",
    description: "Provide your identity and verification information",
 
    fields: [
      {
        id: "pan",
        label: "PAN",
        type: "text",
        placeholder: "ABCDE1234F",
        lockWhenVerified: true,
      },
      {
        id: "aadhaar",
        label: "Aadhaar number",
        type: "text",
        placeholder: "XXXX XXXX 1234",
        entity: "individual",
        lockWhenVerified: true,
      },
      {
        id: "gst",
        label: "GSTIN",
        type: "text",
        placeholder: "GST identification number",
        entity: "organization",
        lockWhenVerified: true,
      },
    ],
 
    sections: [
      {
        id: "investor",
        title: "Add new Investor",
        entity: "organization",
 
        fields: [
          {
            id: "investorFullName",
            label: "Investor name",
            type: "text",
            placeholder: "As per PAN",
            lockWhenVerified: true,
          },
          {
            id: "investorPan",
            label: "PAN",
            type: "text",
            placeholder: "ABCDE1234F",
            lockWhenVerified: true,
          },
          {
            id: "investorAadhaar",
            label: "Aadhaar number",
            type: "text",
            placeholder: "XXXX XXXX 1234",
            lockWhenVerified: true,
          },
          {
            id: "investorPhone",
            label: "Mobile number",
            type: "tel",
            placeholder: "10 digit mobile number",
            lockWhenVerified: true,
          },
        ],
      },
    ],
  },
 
  {
    id: "financial",
    label: "Financial Information",
    description: "Income, employment and existing financial obligations",
    fields: [
      {
        id: "monthlyIncome",
        label: "Monthly income",
        type: "number",
        placeholder: "85000",
      },
      {
        id: "employer",
        label: "Employer / Business name",
        type: "text",
        placeholder: "ABC Technologies Pvt Ltd",
      },
      {
        id: "existingEmi",
        label: "Existing EMI obligations",
        type: "number",
        placeholder: "15000",
      },
      {
        id: "loanPurpose",
        label: "Primary loan purpose",
        type: "select",
        options: [
          "Home Purchase",
          "Home Renovation",
          "Education",
          "Medical",
          "Business",
          "Personal",
          "Vehicle",
          "Other",
        ],
      },
    ],
  },
  // {
  //   id: "bank",
  //   label: "Bank Details",
  //   description: "Provide the bank account used for settlement and verification",
  //   fields: [
  //     {
  //       id: "accountHolder",
  //       label: "Account holder name",
  //       type: "text",
  //     },
  //     {
  //       id: "accountNumber",
  //       label: "Account number",
  //       type: "text",
  //     },
  //     {
  //       id: "ifsc",
  //       label: "IFSC code",
  //       type: "text",
  //       placeholder: "HDFC0000123",
  //     },
  //     {
  //       id: "bankName",
  //       label: "Bank name",
  //       type: "text",
  //     },
  //   ],
  // },
];

/*
|--------------------------------------------------------------------------
| Wizard order
|--------------------------------------------------------------------------
*/

export const PROFILE_STEP_ORDER = [
  "entity",

  "user",
  "kyc",
  "financial",
  // "bank",
  "documents",
] as const;

export function isFieldEditable(
  field: FieldDef,
  profileStatus?: string,
): boolean {
  const isVerified =
    profileStatus?.trim().toLowerCase() === "verified";
console.log(" profileStatus ----> "+ profileStatus);
  return !(field.lockWhenVerified && isVerified);
}
 

export type ProfileStepId = (typeof PROFILE_STEP_ORDER)[number];

/*
|--------------------------------------------------------------------------
| Section helpers
|--------------------------------------------------------------------------
*/

export function sectionsForRole(_role?: Role | string): SectionDef[] {
  return PROFILE_SECTIONS;
}

export function sectionForId(
  sectionId: string,
): SectionDef | undefined {
  return PROFILE_SECTIONS.find(
    (section) => section.id === sectionId,
  );
}

/*
|--------------------------------------------------------------------------
| Entity-aware fields
|--------------------------------------------------------------------------
*/

export function fieldsFor(
  section: SectionDef,
  entity: EntityType,
): FieldDef[] {
  return section.fields.filter(
    (field) => !field.entity || field.entity === entity,
  );
}

/*
|--------------------------------------------------------------------------
| Field key helper
|--------------------------------------------------------------------------
*/

export function fieldKey(
  sectionId: string,
  fieldId: string,
): string {
  return `${sectionId}.${fieldId}`;
}

export function isSectionComplete(
  section: SectionDef,
  profile: ProfileState
): boolean {
  const mainFields = fieldsFor(section, profile.entity);

  const additionalFields = (section.sections ?? [])
    .filter(
      (item) => !item.entity || item.entity === profile.entity
    )
    .flatMap((item) => item.fields);

  const allFields = [...mainFields, ...additionalFields];

  if (allFields.length === 0) return true;

  return allFields.every((field) => {
    const val = (
      profile.fields[fieldKey(section.id, field.id)] ??
      profile.fields[field.id] ??
      ""
    ).trim();

    return val.length > 0;
  });
}
/*
|--------------------------------------------------------------------------
| Document helpers
|--------------------------------------------------------------------------
*/

export function documentsFor(
  roles: Role[],
  entity: EntityType,
) {
  return documentCatalog.filter((document) => {
    const roleMatch =
      !document.roles?.length ||
      document.roles.some((role) => roles.includes(role));

    const entityMatch =
      !document.entity ||
      document.entity.includes(entity);

    return roleMatch && entityMatch;
  });
}

export function documentOwner(docRoles: Role[]): "shared" | Role {
  return docRoles.length > 1 ? "shared" : (docRoles[0] as Role);
}

/*
|--------------------------------------------------------------------------
| Local field value helper
|--------------------------------------------------------------------------
*/

export function getFieldValue(
  profile: ProfileState,
  sectionId: string,
  fieldId: string,
): string {
  const value =
    profile.fields?.[fieldKey(sectionId, fieldId)] ??
    profile.fields?.[fieldId];

  if (value === undefined || value === null) {
    return "";
  }

  return String(value);
}

export interface Completion {
  percent: number;
  doneSections: number;
  totalSections: number;
  doneDocs: number;
  totalDocs: number;
  missing: string[];
}

export function completionFor(role: Role, roles: Role[], profile: ProfileState): Completion {
  const sections = sectionsForRole(role);
  const docs = documentsFor(roles.length ? roles : [role], profile.entity).filter(
    (d) => d.roles.includes(role) || d.roles.length > 1,
  );

 const allFields = sections.flatMap((section) => {
  const mainFields = fieldsFor(section, profile.entity);

  const additionalFields = (section.sections ?? [])
    .filter(
      (item) => !item.entity || item.entity === profile.entity
    )
    .flatMap((item) => item.fields);

  return [...mainFields, ...additionalFields].map((field) => ({
    section,
    field,
  }));
});
  const doneFields = allFields.filter(
    ({ section, field }) =>
      (profile.fields[fieldKey(section.id, field.id)] ?? profile.fields[field.id] ?? "").trim().length > 0,
  ).length;
  const doneDocs = docs.filter((d) => !!profile.documents[d.id]).length;

  const total = allFields.length + docs.length;
  const done = doneFields + doneDocs;

  return {
    percent: total === 0 ? 100 : Math.round((done / total) * 100),
    doneSections: sections.filter((s) => isSectionComplete(s, profile)).length,
    totalSections: sections.length,
    doneDocs,
    totalDocs: docs.length,
    missing: [
      ...allFields
        .filter(({ section, field }) => !(profile.fields[fieldKey(section.id, field.id)] ?? profile.fields[field.id] ?? "").trim())
        .map(({ section, field }) => `${section.label}: ${field.label}`),
      ...docs.filter((d) => !profile.documents[d.id]).map((d) => d.label),
    ],
  };
}
