"use client";

import { startTransition, useEffect, useRef, useState } from "react";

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

const FORM_PANEL_WIDTH_KEY = "elm-certificate:form-panel-width";
const DEFAULT_FORM_WIDTH = 396;
const MIN_FORM_WIDTH = 320;
const MAX_FORM_WIDTH = 720;
const MIN_PREVIEW_WIDTH = 360;
const GRID_GAP = 20;
const SPLITTER_WIDTH = 10;
const HORIZONTAL_PADDING = 40;
const KEYBOARD_STEP = 24;

function loadFormPanelWidth(): number | null {
  try {
    const raw = window.localStorage.getItem(FORM_PANEL_WIDTH_KEY);
    if (!raw) return null;

    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveFormPanelWidth(width: number): void {
  try {
    window.localStorage.setItem(FORM_PANEL_WIDTH_KEY, String(Math.round(width)));
  } catch {
    // A lost panel width is harmless.
  }
}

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
    <label className={`form-field grid gap-1.5 ${field.fullWidth ? "form-field--full" : ""}`}>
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
  const [formWidth, setFormWidth] = useState(DEFAULT_FORM_WIDTH);
  const [dragging, setDragging] = useState(false);

  const workspaceRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLElement | null>(null);

  const yearsOfService = calculateYearsOfService(values.engagementDate, values.retirementDate);

  useEffect(() => {
    const stored = loadFormValues();
    const storedWidth = loadFormPanelWidth();

    // Restoring after mount keeps server and client markup identical.
    startTransition(() => {
      setValues(stored ?? { ...EMPTY_FORM_VALUES, dateIssued: todayIsoValue() });
      if (storedWidth !== null) setFormWidth(storedWidth);
      setRestored(true);
    });
  }, []);

  useEffect(() => {
    if (restored) saveFormValues(values);
  }, [values, restored]);

  function updateField(key: CertificateFieldConfig["key"], value: string): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  /** Keeps the form panel between its minimum and the space the preview needs. */
  function clampFormWidth(width: number): number {
    const workspace = workspaceRef.current;
    const available = (workspace?.clientWidth ?? MAX_FORM_WIDTH) - HORIZONTAL_PADDING;
    const maxByPreview = available - SPLITTER_WIDTH - GRID_GAP * 2 - MIN_PREVIEW_WIDTH;
    const upper = Math.max(MIN_FORM_WIDTH, Math.min(MAX_FORM_WIDTH, maxByPreview));

    return Math.round(Math.min(Math.max(width, MIN_FORM_WIDTH), upper));
  }

  function applyFormWidth(width: number): void {
    const next = clampFormWidth(width);
    setFormWidth(next);
    saveFormPanelWidth(next);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>): void {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>): void {
    if (!dragging) return;

    const formLeft = formRef.current?.getBoundingClientRect().left;
    if (formLeft === undefined) return;

    setFormWidth(clampFormWidth(event.clientX - formLeft));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>): void {
    if (!dragging) return;

    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
    saveFormPanelWidth(formWidth);
  }

  function handleSplitterKeyDown(event: React.KeyboardEvent<HTMLButtonElement>): void {
    const deltas: Record<string, number> = {
      ArrowLeft: -KEYBOARD_STEP,
      ArrowRight: KEYBOARD_STEP,
    };

    if (event.key === "Home") {
      event.preventDefault();
      applyFormWidth(MIN_FORM_WIDTH);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      applyFormWidth(MAX_FORM_WIDTH);
      return;
    }

    const delta = deltas[event.key];
    if (delta === undefined) return;

    event.preventDefault();
    applyFormWidth(formWidth + delta);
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
    <main
      ref={workspaceRef}
      style={{ "--form-width": `${formWidth}px` } as React.CSSProperties}
      className={`workspace mx-auto w-full max-w-[1800px] items-start px-5 pt-5 pb-10 ${
        dragging ? "cursor-col-resize select-none" : ""
      }`}
    >
      <section
        ref={formRef}
        className="workspace__form min-w-0 rounded-[10px] border border-line bg-surface shadow-card"
      >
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
              <div className="form-fields">
                {group.fields.map((field) => (
                  <CertificateField
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    onChange={updateField}
                  />
                ))}
                {group.label === "Service" ? (
                  <label className="form-field form-field--full grid gap-1.5">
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

      <button
        type="button"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize the form and certificate preview panels"
        aria-valuemin={MIN_FORM_WIDTH}
        aria-valuemax={MAX_FORM_WIDTH}
        aria-valuenow={formWidth}
        data-dragging={dragging}
        className="workspace__splitter"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => applyFormWidth(DEFAULT_FORM_WIDTH)}
        onKeyDown={handleSplitterKeyDown}
      />

      <section className="min-w-0 rounded-[10px] border border-line bg-surface shadow-card">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-4.5 py-4">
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

        <div className="grid place-items-center rounded-b-[10px] bg-sunken p-6 2xl:p-10">
          <CertificatePlate values={values} />
        </div>
      </section>
    </main>
  );
}
