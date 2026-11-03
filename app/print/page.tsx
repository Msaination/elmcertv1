import { Suspense } from "react";

import { CertificatePlate } from "@/components/certificate/CertificatePlate";
import { EMPTY_FORM_VALUES } from "@/lib/certificate";
import type { CertificateFormValues } from "@/types/certificate";

type PrintSearchParams = Record<string, string | string[] | undefined>;

function readValues(params: PrintSearchParams): CertificateFormValues {
  const values: CertificateFormValues = { ...EMPTY_FORM_VALUES };

  for (const key of Object.keys(EMPTY_FORM_VALUES) as (keyof CertificateFormValues)[]) {
    const raw = params[key];
    if (typeof raw === "string") values[key] = raw;
  }

  return values;
}

async function PlateFromSearchParams({
  searchParams,
}: {
  searchParams: Promise<PrintSearchParams>;
}): Promise<React.JSX.Element> {
  const values = readValues(await searchParams);
  return <CertificatePlate values={values} />;
}

export default function PrintPage({
  searchParams,
}: {
  searchParams: Promise<PrintSearchParams>;
}): React.JSX.Element {
  return (
    <main className="print-page">
      <Suspense>
        <PlateFromSearchParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
