import Image from "next/image";

import {
  CERTIFICATE_COPY,
  calculateYearsOfService,
  formatEngagementDate,
  formatIssuedDate,
  formatRetirementDate,
} from "@/lib/certificate";
import type { CertificateFormValues } from "@/types/certificate";

interface CertificatePlateProps {
  values: CertificateFormValues;
}

export function CertificatePlate({ values }: CertificatePlateProps): React.JSX.Element {
  const engagement = formatEngagementDate(values.engagementDate);
  const retirement = formatRetirementDate(values.retirementDate);
  const issued = formatIssuedDate(values.dateIssued);
  const yearsOfService = calculateYearsOfService(values.engagementDate, values.retirementDate);

  return (
    <article className="cert-plate">
      <Image
        className="cert-logo"
        src="/elm-logo.png"
        alt=""
        width={1395}
        height={2019}
        priority
      />

      {/* Decorative watermark sits behind all certificate text. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cert-watermark" src="/watermark-mark.png" alt="" aria-hidden="true" />

      <h2 className="cert-abs cert-title cert-title-line1">{CERTIFICATE_COPY.titleLines[0]}</h2>
      <h2 className="cert-abs cert-title cert-title-line2">{CERTIFICATE_COPY.titleLines[1]}</h2>

      <p className="cert-abs cert-awarded">{CERTIFICATE_COPY.presentedTo}</p>
      <p className="cert-abs cert-name">{values.recipientName}</p>
      <p className="cert-abs cert-id">{values.idNumber}</p>

      <p className="cert-abs cert-date-line cert-engagement">
        {CERTIFICATE_COPY.engagementLabel} {engagement}
      </p>
      <p className="cert-abs cert-date-line cert-retirement">
        {CERTIFICATE_COPY.retirementLabel} {retirement}
      </p>

      <p className="cert-abs cert-department cert-directorate">{values.directorateName}</p>
      <p className="cert-abs cert-department cert-section">{values.sectionName}</p>

      {yearsOfService !== null ? (
        <p className="cert-service-years" aria-label={`${yearsOfService} years of service`}>
          {yearsOfService}
        </p>
      ) : null}

      <div className="cert-abs cert-body">
        {CERTIFICATE_COPY.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="cert-abs cert-signatures">
        {CERTIFICATE_COPY.signatures.map((signature) => (
          <div className="cert-signature" key={signature.name}>
            <span className="cert-signature-line" />
            <span className="cert-signature-name">{signature.name}</span>
            <span className="cert-signature-role">{signature.role}</span>
          </div>
        ))}
      </div>

      <p className="cert-abs cert-quote">{CERTIFICATE_COPY.quote}</p>
      <p className="cert-abs cert-quote-attribution">{CERTIFICATE_COPY.quoteAttribution}</p>

      <Image
        className="cert-qr"
        src="/verify-qr.png"
        alt="QR code linking to emalahleni.gov.za"
        width={800}
        height={800}
        loading="eager"
      />

      <div className="cert-abs cert-issued">
        <span className="cert-issued-label">Date issued</span>
        <span className="cert-issued-date">{issued}</span>
      </div>
    </article>
  );
}
