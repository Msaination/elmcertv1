import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";

import { CertificateWorkspace } from "@/components/certificate/CertificateWorkspace";

async function CopyrightYear(): Promise<React.JSX.Element> {
  // Reading the clock is request-time work, so it cannot happen during prerender.
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export default function Home(): React.JSX.Element {
  return (
    <>
      <header className="flex min-h-[64px] flex-wrap items-center gap-x-4 gap-y-2 bg-[#0c9444] px-5.5 py-2 text-white">
        <Image
          src="/emalahleni-logo.png"
          alt="Emalahleni Local Municipality"
          width={204}
          height={250}
          priority
          className="h-11 w-auto"
        />

        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold tracking-[-0.01em]">ELM Certificate</h1>
          <p className="mt-0.5 hidden text-xs text-white/80 sm:block">
            Retirement certificates for Emalahleni Local Municipality
          </p>
        </div>

        <p className="hidden max-w-[26rem] text-[11.5px] leading-snug text-white/85 md:block">
          <span className="font-semibold">Municipal Vision:</span> To be the centre of excellence
          and innovation
        </p>

        <span className="ml-auto hidden h-[26px] items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-2.5 text-[11.5px] text-white sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          Saved in this browser only
        </span>
      </header>

      <CertificateWorkspace />

      <footer className="mt-auto border-t border-line bg-surface px-5 py-4 text-center text-[11.5px] leading-relaxed text-muted">
        <p>
          &copy;{" "}
          <Suspense fallback={null}>
            <CopyrightYear />
          </Suspense>{" "}
          Emalahleni Local Municipality.
        </p>
        <p>All rights reserved.</p>
      </footer>
    </>
  );
}
