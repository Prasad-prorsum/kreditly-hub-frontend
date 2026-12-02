import { Card, Pill } from "@/CoreComponents/primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/Styles/utils";
import {
  fieldKey,
  fieldsFor,
  isFieldEditable,
  type FieldDef,
  type SectionDef,
} from "@/StaticData/CommonData/profile";
import type { EntityType } from "@/StaticData/static-data";
import { useState } from "react";


interface ProfileFormProps {
role?: string;
entity: EntityType;
section: SectionDef;
fields: Record<string, string>;
onFieldChange: (key: string, value: string) => void;
onEntitySelect?: (entity: EntityType) => void;
onSave?: () => void;
onBack?: () => void;
showBack?: boolean;
saveLabel?: string;
showCard?: boolean;
isEditing?: boolean;

  profileStatus?: string;
}

export function ProfileForm({
  role,
  entity,
  section,
  fields,
  onFieldChange,
  onEntitySelect,
  onSave,
  onBack,
  showBack = false,
  saveLabel = "Save & Continue",
  showCard = true,
  isEditing = false,
  profileStatus,
}: ProfileFormProps) {
const sectionFields = fieldsFor(section, entity);

const additionalSections = (section.sections || []).filter(
  (subSection) =>
    subSection.entity === entity &&
    entity === "organization"
);

const investorFields = additionalSections.flatMap((item) =>
  item.fields.map((field) => ({
    ...field,
    sectionId: section.id,
  }))
);

const [investors, setInvestors] = useState([1]);

const handleAddInvestor = () => {
  if (investors.length < 3) {
    setInvestors((prev) => [...prev, Math.max(...prev) + 1]);
  }
};

const handleRemoveInvestor = (investorId: number) => {
  if (investorId === 1) return;

   section.fields.forEach((field) => {
    const fieldId = `${field.id}_${investorId}`;
    const key = fieldKey(section.id, fieldId);

    onFieldChange(key, "");
  });

  setInvestors((prev) =>
    prev.filter((id) => id !== investorId)
  );
};

const allFields = [
  ...sectionFields.map((field) => ({
    ...field,
    sectionId: section.id,
  })),
  ...investorFields,
];
  const complete = allFields.every((f) => {
  const val =
    fields[fieldKey(f.sectionId, f.id)] ??
    fields[f.id] ??
    "";

  return val.trim().length > 0;
});

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {section.label}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {section.description}
          </p>
        </div>

        <Pill tone={complete ? "success" : "warning"}>
          {complete ? "Complete" : "Pending"}
        </Pill>
      </div>

      {/* Entity selector */}
     {section.id === "entity" && onEntitySelect && !isEditing && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-foreground">
            Select entity type
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onEntitySelect("individual")}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                entity === "individual"
                  ? "border-primary bg-primary-soft"
                  : "border-border hover:bg-muted"
              )}
            >
              <p className="text-sm font-medium text-foreground">
                Individual
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Personal profile and financial information
              </p>
            </button>

            <button
              type="button"
              onClick={() => onEntitySelect("organization")}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                entity === "organization"
                  ? "border-primary bg-primary-soft"
                  : "border-border hover:bg-muted"
              )}
            >
              <p className="text-sm font-medium text-foreground">
                Organization
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Company and business information
              </p>
            </button>
          </div>
        </div>
      )}

   <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {sectionFields.map((field) => {
  const key = fieldKey(section.id, field.id);
  const val = fields[key] ?? fields[field.id] ?? "";
 const editable = isFieldEditable(field, profileStatus);
 
  return (
    <FieldControl
      key={field.id}
      field={field}
      name={key}
      value={val}
      disabled={!editable}
      onChange={(name, value) => {
        onFieldChange(name, value);
        onFieldChange(field.id, value);
      }}
    />
  );
})}
      </div>


{/* Organization Investor Section */}
 
{/* Organization Investor Section */}
{section.sections
  ?.filter(
    (subSection) =>
      subSection.entity === "organization" &&
      entity === "organization"
  )
  .map((subSection) => (
    <div key={subSection.id} className="mt-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold">
          {subSection.title}
        </h3>
 
        {investors.length < 3 && (
          <button
            type="button"
            onClick={handleAddInvestor}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium
                       text-primary border border-primary rounded-md
                       hover:bg-primary hover:text-white transition-colors"
          >
            <span className="text-lg leading-none">+</span>
            Add Investor
          </button>
        )}
      </div>
 
    {investors.map((investorId, index) => (
  <div key={investorId} className="mb-6">
    {/* Existing investor heading and controls remain */}
 
    <div className="grid gap-4 sm:grid-cols-2">
      {subSection.fields.map((field) => {
        const fieldId =
          investorId === 1
            ? field.id
            : `${field.id}_${investorId}`;
 
        const key = fieldKey(section.id, fieldId);
 
        const val =
          fields[key] ??
          (investorId === 1 ? fields[field.id] : "") ??
          "";
 
        const isExistingInvestor = investorId === 1;
 
        const editable = isExistingInvestor
          ? isFieldEditable(field, profileStatus)
          : true;
 
        return (
          <FieldControl
            key={`${field.id}-${investorId}`}
            field={{
              ...field,
              required: isExistingInvestor ? true : field.required,
            }}
            name={key}
            value={val}
            disabled={!editable}
            onChange={(name, value) => {
              onFieldChange(name, value);
 
              if (isExistingInvestor) {
                onFieldChange(field.id, value);
              }
            }}
          />
        );
      })}
    </div>
  </div>
))}
    </div>
  ))}
 
      {(onSave || onBack) && (
        <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
          <div>
            {showBack && onBack && (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
              >
                Back
              </Button>
            )}
          </div>
 
          {onSave && (
            <Button
              type="button"
              onClick={onSave}
            >
              {saveLabel}
            </Button>
          )}
        </div>
      )}
    </>
  );
 
 

  if (!showCard) {
    return <div>{content}</div>;
  }

  return <Card className="p-6">{content}</Card>;
}


function FieldControl({
  field,
  name,
  value,
  onChange,
  disabled = false,
}: {
  field: FieldDef;
  name: string;
  value: string;
  onChange: (key: string, value: string) => void;
  disabled?: boolean;
}) {
  const wide = field.type === "textarea";

  return (
    <div className={cn("space-y-1.5", wide && "sm:col-span-2")}>
      <Label htmlFor={name} className="text-xs">
        {field.label}
        <span className="ml-1 text-destructive">*</span>
      </Label>

      {field.type === "textarea" ? (
        <Textarea
          id={name}
          value={value}
          placeholder={field.placeholder}
          disabled={disabled}
          onChange={(e) => onChange(name, e.target.value)}
        />
      ) : field.type === "select" ? (
        <select
          id={name}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(name, e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Select…</option>

          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <Input
          id={name}
          type={field.type}
          value={value}
          placeholder={field.placeholder}
          disabled={disabled}
          onChange={(e) => onChange(name, e.target.value)}
        />
      )}
    </div>
  );
}


export default ProfileForm;