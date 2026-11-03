"use client";

import { startTransition, useEffect, useState } from "react";

import { CertificatePlate } from "@/components/certificate/CertificatePlate";
import {
  CERTIFICATE_COPY,
  EMPTY_FORM_VALUES,
  FIELD_GROUPS,
  ID_NUMBER_MAX_LENGTH,
  calculateYearsOfService,
  formatIdNumber,
  isValidIdNumber,
  loadFormValues,
  saveFormValues,
  todayIsoValue,
} from "@/lib/certificate";
import type { CertificateFieldConfig, CertificateFormValues } from "@/types/certificate";

type ExportFormat = "png" | "pdf";

const inputClassName =
  "h-[38px] w-full rounded-md border border-line-strong bg-surface px-2.5 text-[13px] text-ink outline-none transition focus:border-accent focus:ring-[3px] focus:ring-accent-soft";

const inputErrorClassName = "border-red-500 focus:border-red-600 focus:ring-red-100";

function CertificateField({
  field,
  value,
  onChange,
}: {
  field: CertificateFieldConfig;
  value: string;
  onChange: (key: CertificateFieldConfig["key"], value: string) => void;
}): React.JSX.Element {
  const isIdNumber = field.key === "idNumber";
  const showIdHint = isIdNumber && value.length > 0 && !isValidIdNumber(value);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const next = isIdNumber ? formatIdNumber(event.target.value) : event.target.value;
    onChange(field.key, next);
  }

  return (
    <label className={`grid gap-1.5 ${field.fullWidth ? "col-span-2" : ""}`}>
      <span className="text-[11.5px] font-medium text-muted">{field.label}</span>
      <input
        id={field.key}
        className={`${inputClassName} ${showIdHint ? inputErrorClassName : ""}`}
        type={field.type}
        value={value}
        onChange={handleChange}
        aria-invalid={showIdHint || undefined}
        inputMode={isIdNumber ? "numeric" : undefined}
        maxLength={isIdNumber ? ID_NUMBER_MAX_LENGTH : undefined}
        placeholder={isIdNumber ? "###### #### ###" : undefined}
      />
      {showIdHint ? (
        <span className="text-[11px] text-red-600">Enter all 13 digits.</span>
      ) : null}
    </label>
  );
}

export function CertificateWorkspace(): React.JSX.Element {
  const [values, setValues] = useState<CertificateFormValues>(EMPTY_FORM_VALUES);
  const [restored, setRestored] = useState(false);
  const [pendingFormat, setPendingFormat] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const yearsOfService = calculateYearsOfService(values.engagementDate, values.retirementDate);

  useEffect(() => {
    const stored = loadFormValues();

    // Restoring after mount keeps server and client markup identical.
    startTransition(() => {
      setValues(stored ?? { ...EMPTY_FORM_VALUES, dateIssued: todayIsoValue() });
      setRestored(true);
    });
  }, []);

  useEffect(() => {
    if (restored) saveFormValues(values);
  }, [values, restored]);

  function updateField(key: CertificateFieldConfig["key"], value: string): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function certificateFileName(): string {
    const slug = values.recipientName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return slug ? `elm-certificate-${slug}` : "elm-certificate";
  }

  async function download(format: ExportFormat): Promise<void> {
    setPendingFormat(format);
    setExportError(null);

    try {
      const query = new URLSearchParams(Object.entries(values));
      const response = await fetch(`/api/export/${format}?${query.toString()}`);
      if (!response.ok) throw new Error(`Export failed (${response.status})`);

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${certificateFileName()}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoking immediately can abort the save in some browsers.
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Export failed");
    } finally {
      setPendingFormat(null);
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-[1560px] items-start gap-5 px-5 pt-5 pb-10 lg:grid-cols-[396px_minmax(0,1fr)]">
      <section className="rounded-[10px] border border-line bg-surface shadow-card">
        <div className="border-b border-line px-4.5 py-4">
          <h2 className="text-[13.5px] font-semibold">Recipient details</h2>
          <p className="mt-0.5 text-[11.5px] text-muted">The preview updates as you type.</p>
        </div>

        <div className="grid gap-5 p-4.5">
          {FIELD_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2.5 text-[10.5px] font-semibold tracking-[0.11em] text-faint uppercase">
                {group.label}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {group.fields.map((field) => (
                  <CertificateField
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    onChange={updateField}
                  />
                ))}
                {group.label === "Service" ? (
                  <label className="col-span-2 grid gap-1.5">
                    <span className="text-[11.5px] font-medium text-muted">Years of service</span>
                    <input
                      readOnly
                      aria-live="polite"
                      placeholder="Set both dates"
                      value={yearsOfService === null ? "" : String(yearsOfService)}
                      className={`${inputClassName} bg-sunken text-muted`}
                    />
                  </label>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <p className="border-t border-line px-4.5 py-3 text-[11.5px] text-muted">
          Signatories:{" "}
          <strong className="font-medium text-ink">
            {CERTIFICATE_COPY.signatures.map((signature) => signature.name).join(", ")}
          </strong>
        </p>
      </section>

      <section className="rounded-[10px] border border-line bg-surface shadow-card">
        <div className="flex items-center gap-2.5 border-b border-line px-4.5 py-4">
          <div>
            <h2 className="text-[13.5px] font-semibold">Certificate preview</h2>
            <p className="mt-0.5 text-[11.5px] text-muted">Exactly what gets exported.</p>
          </div>
          <span className="ml-1 grid h-[22px] place-items-center rounded border border-line bg-sunken px-2 text-[10.5px] font-medium tracking-[0.05em] text-muted uppercase">
            A4 Portrait
          </span>
          <div className="ml-auto flex items-center gap-2">
            {exportError ? (
              <span className="text-[11px] text-red-600">{exportError}</span>
            ) : null}
            <button
              type="button"
              onClick={() => download("png")}
              disabled={pendingFormat !== null}
              className="h-[34px] rounded-md border border-line-strong bg-surface px-3 text-[12.5px] font-medium text-ink transition hover:bg-sunken disabled:cursor-wait disabled:opacity-60"
            >
              {pendingFormat === "png" ? "Preparing..." : "Download PNG"}
            </button>
            <button
              type="button"
              onClick={() => download("pdf")}
              disabled={pendingFormat !== null}
              className="h-[34px] rounded-md border border-accent bg-accent px-3 text-[12.5px] font-medium text-white transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
            >
              {pendingFormat === "pdf" ? "Preparing..." : "Download PDF"}
            </button>
          </div>
        </div>

        <div className="grid place-items-center rounded-b-[10px] bg-sunken p-6">
          <CertificatePlate values={values} />
        </div>
      </section>
    </main>
  );
}
