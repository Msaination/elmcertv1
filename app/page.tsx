import { CertificateWorkspace } from "@/components/certificate/CertificateWorkspace";

export default function Home(): React.JSX.Element {
  return (
    <>
      <header className="flex h-[60px] items-center gap-3.5 border-b border-line bg-surface px-5.5">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-[11px] font-semibold tracking-[0.06em] text-white">
          ELM
        </span>
        <div>
          <h1 className="text-[15px] font-semibold tracking-[-0.01em]">ELM Certificate</h1>
          <p className="mt-0.5 text-xs text-muted">
            Retirement certificates for Emalahleni Local Municipality
          </p>
        </div>
        <span className="ml-auto inline-flex h-[26px] items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 text-[11.5px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Saved in this browser only
        </span>
      </header>

      <CertificateWorkspace />
    </>
  );
}
