"""Builds the ELM Certificate proposal as a Word document."""

from datetime import datetime
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

GREEN = RGBColor(0x00, 0x58, 0x26)
GREY = RGBColor(0x5F, 0x6B, 0x62)
DARK = RGBColor(0x16, 0x21, 0x1A)
SHADE_HEADER = "E6EFE8"
SHADE_ALT = "F7F9F7"

OUT = Path(__file__).resolve().parent.parent / "docs" / "ELM-Certificate-Proposal.docx"


def shade(cell, hex_fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    fill = OxmlElement("w:shd")
    fill.set(qn("w:val"), "clear")
    fill.set(qn("w:color"), "auto")
    fill.set(qn("w:fill"), hex_fill)
    tc_pr.append(fill)


def set_cell_text(cell, text, bold=False, size=10, color=DARK, align=None):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    paragraph.paragraph_format.space_before = Pt(3)
    paragraph.paragraph_format.space_after = Pt(3)
    if align is not None:
        paragraph.alignment = align
    run = paragraph.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.name = "Calibri"


def add_table(doc, headers, rows, widths=None, right_align_last=False):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    for index, header in enumerate(headers):
        cell = table.rows[0].cells[index]
        set_cell_text(cell, header, bold=True, size=10, color=GREEN)
        shade(cell, SHADE_HEADER)

    for row_index, row in enumerate(rows):
        cells = table.add_row().cells
        for col_index, value in enumerate(row):
            align = None
            if right_align_last and col_index == len(row) - 1:
                align = WD_ALIGN_PARAGRAPH.RIGHT
            set_cell_text(cells[col_index], str(value), size=10, align=align)
            if row_index % 2 == 1:
                shade(cells[col_index], SHADE_ALT)

    if widths:
        for row in table.rows:
            for index, width in enumerate(widths):
                row.cells[index].width = Cm(width)
        for index, width in enumerate(widths):
            table.columns[index].width = Cm(width)

    doc.add_paragraph()
    return table


def heading(doc, text, level=1):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(16 if level == 1 else 10)
    paragraph.paragraph_format.space_after = Pt(4)
    run = paragraph.add_run(text)
    run.bold = True
    run.font.size = Pt(14 if level == 1 else 11.5)
    run.font.color.rgb = GREEN if level == 1 else DARK
    run.font.name = "Calibri"
    return paragraph


def body(doc, text, size=10.5, space_after=6, bold=False, color=DARK):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(space_after)
    paragraph.paragraph_format.line_spacing = 1.15
    run = paragraph.add_run(text)
    run.font.size = Pt(size)
    run.bold = bold
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return paragraph


def bullet(doc, text, size=10.5):
    paragraph = doc.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.line_spacing = 1.12
    run = paragraph.add_run(text)
    run.font.size = Pt(size)
    run.font.name = "Calibri"
    return paragraph


def numbered(doc, text, size=10.5):
    paragraph = doc.add_paragraph(style="List Number")
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.line_spacing = 1.12
    run = paragraph.add_run(text)
    run.font.size = Pt(size)
    run.font.name = "Calibri"
    return paragraph


doc = Document()

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(10.5)
style.font.color.rgb = DARK

section = doc.sections[0]
section.top_margin = Cm(2.2)
section.bottom_margin = Cm(2.2)
section.left_margin = Cm(2.4)
section.right_margin = Cm(2.4)

# ----------------------------------------------------------------- cover page
title = doc.add_paragraph()
title.paragraph_format.space_before = Pt(90)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run("PROPOSAL")
run.font.size = Pt(11)
run.font.bold = True
run.font.color.rgb = GREY
run.font.name = "Calibri"

name = doc.add_paragraph()
name.alignment = WD_ALIGN_PARAGRAPH.CENTER
name.paragraph_format.space_before = Pt(6)
run = name.add_run("ELM Certificate")
run.font.size = Pt(34)
run.font.bold = True
run.font.color.rgb = GREEN
run.font.name = "Calibri"

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run("Retirement Certificate Generator")
run.font.size = Pt(15)
run.font.color.rgb = GREY
run.font.name = "Calibri"

doc.add_paragraph()
rule = doc.add_paragraph()
rule.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = rule.add_run("_" * 46)
run.font.color.rgb = RGBColor(0xC9, 0xDC, 0xCD)
run.font.size = Pt(11)

doc.add_paragraph()
meta = doc.add_table(rows=5, cols=2)
meta.alignment = WD_TABLE_ALIGNMENT.CENTER
meta_rows = [
    ("Prepared for", "Emalahleni Local Municipality, Human Resources"),
    ("Prepared by", "Sipho Nzilwane, Application Developer"),
    ("Date", "5 November 2026"),
    ("Proposal reference", "ELM-CERT-2026-01"),
    ("Valid until", "5 December 2026"),
]
for index, (label, value) in enumerate(meta_rows):
    set_cell_text(meta.rows[index].cells[0], label, bold=True, size=10, color=GREEN)
    set_cell_text(meta.rows[index].cells[1], value, size=10)
    meta.rows[index].cells[0].width = Cm(4.2)
    meta.rows[index].cells[1].width = Cm(9)

doc.add_page_break()

# --------------------------------------------------------------- 1. summary
heading(doc, "1. Executive summary")
body(
    doc,
    "Emalahleni Local Municipality currently produces every retirement certificate by hand in "
    "Canva: open the master design, retype the recipient's name, ID number, dates, directorate "
    "and section, then export. Each certificate takes several minutes, is vulnerable to typing "
    "and layout errors, and depends on one person having Canva access.",
)
body(
    doc,
    "ELM Certificate replaces that routine with a single screen. The user types the seven "
    "recipient details once and the finished certificate renders live beside the form. A single "
    "click produces a print-resolution PNG and a print-ready A4 PDF that match the preview "
    "exactly.",
)
body(
    doc,
    "A working system has already been built and validated against the municipality's supplied "
    "design. This proposal sets out the scope, the investment required to complete and hand it "
    "over, and the options available for ongoing support.",
)

# ---------------------------------------------------------- 2. background
heading(doc, "2. Background and problem")
body(doc, "The current process has four recurring problems:")
bullet(doc, "Time. Rebuilding each certificate by hand takes minutes per recipient and repeats identically every time.")
bullet(doc, "Accuracy. Names, ID numbers and dates are retyped, so transcription errors reach printed documents.")
bullet(doc, "Consistency. Small layout differences creep in between certificates, which undermines the formal document.")
bullet(doc, "Handover. Only a person with the Canva file and account can issue a certificate, so the task cannot be delegated or automated.")

# ------------------------------------------------------------ 3. solution
heading(doc, "3. Proposed solution")
body(
    doc,
    "A browser-based generator that runs the municipality's own certificate design and produces "
    "print-accurate output. It requires no design software, no login and no server-side database. "
    "Everything the user enters stays in their own browser.",
)

# --------------------------------------------------------------- 4. scope
heading(doc, "4. Scope of work")
body(doc, "The following is delivered as part of this proposal.")

add_table(
    doc,
    ["Component", "Included"],
    [
        (
            "Certificate design",
            "Recreated to match the supplied artwork: green and gold frame, centred municipal logo, "
            "SERVICE EXCELLENCE / RECOGNITION headline, directorate in bold caps above section in "
            "regular caps, two signature blocks, quote with attribution.",
        ),
        (
            "Recipient form",
            "Full name, ID number, engagement date, retirement date, directorate, section and date issued.",
        ),
        (
            "ID number handling",
            "Accepts 13 digits only and groups them 6-4-3 automatically. Non-numeric input and excess "
            "digits are rejected with an inline warning.",
        ),
        (
            "Years of service",
            "Calculated automatically from the engagement and retirement dates, and displayed inside "
            "the certificate's watermark seal.",
        ),
        (
            "Live preview",
            "The real template, not a mockup, scaled to the window and updating as the user types.",
        ),
        (
            "PNG export",
            "A4 at 300 DPI (2480 x 3508 px), suitable for print and for social media.",
        ),
        (
            "PDF export",
            "Single-page A4 portrait with zero margins, rendered so that every PDF viewer shows the "
            "same result.",
        ),
        (
            "QR authenticity seal",
            "A QR code on every certificate linking to the municipality's website.",
        ),
        (
            "Workspace",
            "Draggable split view between form and preview, responsive down to mobile, with a branded "
            "header and footer.",
        ),
        (
            "Form persistence",
            "The last used values are remembered in the browser, so the form is never empty on reload.",
        ),
        (
            "Documentation",
            "A project README covering setup, architecture and configuration.",
        ),
    ],
    widths=[4.0, 12.2],
)

# ---------------------------------------------------------- 5. out of scope
heading(doc, "5. Not included")
body(doc, "The following are explicitly excluded. Any of these can be quoted separately.")
bullet(doc, "User accounts, authentication or cloud-synchronised settings.")
bullet(doc, "A server-side database or permanent record of issued certificates.")
bullet(doc, "Public verification pages with per-certificate reference numbers.")
bullet(doc, "Bulk generation from a CSV upload.")
bullet(doc, "A template picker or multiple certificate designs.")
bullet(doc, "A brand settings panel for editing signatory names, logo or colours in the interface.")
bullet(doc, "Certificate history list with re-download.")

# -------------------------------------------------------- 6. effort estimate
heading(doc, "6. Effort estimate")
add_table(
    doc,
    ["Work package", "Hours"],
    [
        ("Discovery, artwork analysis and layout measurement", "5"),
        ("Certificate plate: frame, logo, typography, watermark, numeral, QR seal", "14"),
        ("Form logic: ID grouping, dates, years of service, persistence", "7"),
        ("Export pipeline: PNG at 300 DPI, A4 PDF, font loading, browser recovery", "9"),
        ("Resizable workspace and responsive layout", "5"),
        ("Header, footer and branding", "3"),
        ("Documentation, quality assurance and build hardening", "5"),
        ("Total", "48"),
    ],
    widths=[12.6, 3.6],
    right_align_last=True,
)

# -------------------------------------------------------------- 7. pricing
heading(doc, "7. Investment")
body(
    doc,
    "Three options are offered. All figures are in South African Rand and exclude VAT and "
    "third-party hosting.",
)

add_table(
    doc,
    ["Option", "Includes", "Price"],
    [
        (
            "1. Core build",
            "The delivered application, deployment configuration and README. Source code remains "
            "with the developer; the municipality receives a working deployment.",
            "R 40,000",
        ),
        (
            "2. Complete handover (recommended)",
            "Option 1 plus full source code transfer, a walkthrough session for HR staff, and "
            "three months of defect support.",
            "R 55,000",
        ),
        (
            "3. Extended package",
            "Option 2 plus a certificate history list, a brand settings panel, and one additional "
            "certificate design.",
            "R 78,000",
        ),
    ],
    widths=[3.4, 9.8, 3.0],
    right_align_last=True,
)

body(doc, "Recommended option: 2. It reflects the specialist work in the print-accurate rendering pipeline and the pixel-exact recreation of the municipal design, and it leaves the municipality independent of the developer.", size=10, color=GREY)

# ---------------------------------------------------- 8. running costs
heading(doc, "8. Ongoing running costs")
add_table(
    doc,
    ["Item", "Cost"],
    [
        ("Hosting, entry tier (Chromium requires adequate memory)", "Approximately US$7 per month"),
        ("Hosting, standard tier if usage grows", "Approximately US$25 per month"),
        ("Domain name, if a new one is required", "Approximately R150 per year"),
        ("Routine maintenance and updates", "2 to 4 hours per month, optional"),
    ],
    widths=[10.2, 6.0],
)

# ----------------------------------------------------------- 9. timeline
heading(doc, "9. Timeline")
add_table(
    doc,
    ["Phase", "Duration"],
    [
        ("Final design sign-off with HR", "2 to 3 working days"),
        ("Production deployment and browser hardening", "3 to 5 working days"),
        ("Handover session and documentation review", "1 working day"),
        ("Total, from approval to handover", "Approximately 2 weeks"),
    ],
    widths=[12.6, 3.6],
)

# -------------------------------------------------------- 10. assumptions
heading(doc, "10. Assumptions")
bullet(doc, "The certificate design, logo and QR destination supplied are final and approved by the municipality.")
bullet(doc, "Certificate wording, signatures and titles are confirmed by HR before deployment.")
bullet(doc, "The municipality provides a hosting account or approves the proposed hosting provider.")
bullet(doc, "Recipients' personal data remains within the browser; the municipality accepts that no central record is kept.")
bullet(doc, "Feedback is consolidated through a single nominated contact to avoid conflicting changes.")

# ---------------------------------------------- 11. client responsibilities
heading(doc, "11. Municipality responsibilities")
bullet(doc, "Nominate one contact person for approvals and feedback.")
bullet(doc, "Provide the approved certificate design, logo and vision statement in final form.")
bullet(doc, "Confirm the signatory names and titles that appear on the certificate.")
bullet(doc, "Provide access to the hosting account and domain where required.")
bullet(doc, "Test the completed system with real recipient data before accepting delivery.")

# --------------------------------------------- 12. warranty and support
heading(doc, "12. Warranty and support")
body(
    doc,
    "Defects in the delivered scope are corrected at no charge for 30 days after handover. "
    "Option 2 extends this to three months. Support excludes new features, design changes after "
    "sign-off, and failures caused by third-party hosting changes.",
)

# ------------------------------------------------------ 13. change requests
heading(doc, "13. Change requests")
body(
    doc,
    "Work outside the scope in section 4 is handled as a written change request. Each request is "
    "estimated in hours before work begins, at an agreed hourly rate, and added to the project "
    "schedule only once approved in writing.",
)

# --------------------------------------------------------- 14. intellectual property
heading(doc, "14. Intellectual property")
body(
    doc,
    "Under options 2 and 3, all source code and documentation transfer to the municipality on final "
    "payment. Under option 1, the municipality receives a perpetual licence to use the deployed "
    "application while source code ownership remains with the developer. Certificate artwork, "
    "logos and municipal names remain the property of the municipality at all times.",
)

# ------------------------------------------------------------- 15. acceptance
heading(doc, "15. Acceptance")
body(
    doc,
    "Acceptance is confirmed when the municipality has tested the form, live preview, PNG export "
    "and PDF export with sample recipients, and the outputs match the approved design.",
)

signature = doc.add_table(rows=3, cols=2)
signature.style = "Table Grid"
for col, label in enumerate(["For Emalahleni Local Municipality", "For the developer"]):
    set_cell_text(signature.rows[0].cells[col], label, bold=True, size=10, color=GREEN)
    shade(signature.rows[0].cells[col], SHADE_HEADER)
set_cell_text(signature.rows[1].cells[0], "Name and position:", size=10)
set_cell_text(signature.rows[1].cells[1], "Name and position:", size=10)
set_cell_text(signature.rows[2].cells[0], "Signature and date:", size=10)
set_cell_text(signature.rows[2].cells[1], "Signature and date:", size=10)
for row in signature.rows:
    row.cells[0].width = Cm(8.1)
    row.cells[1].width = Cm(8.1)
for cell in signature.rows[1].cells + signature.rows[2].cells:
    cell.paragraphs[0].paragraph_format.space_before = Pt(22)

doc.add_paragraph()
body(doc, "This proposal is valid until 5 December 2026.", size=9.5, color=GREY)

# ------------------------------------------------------------ page furniture
def add_page_number(paragraph):
    run = paragraph.add_run()
    field_begin = OxmlElement("w:fldChar")
    field_begin.set(qn("w:fldCharType"), "begin")
    instruction = OxmlElement("w:instrText")
    instruction.set(qn("xml:space"), "preserve")
    instruction.text = "PAGE"
    field_end = OxmlElement("w:fldChar")
    field_end.set(qn("w:fldCharType"), "end")
    run._r.append(field_begin)
    run._r.append(instruction)
    run._r.append(field_end)
    run.font.size = Pt(9)
    run.font.color.rgb = GREY
    run.font.name = "Calibri"


footer = section.footer
footer_paragraph = footer.paragraphs[0]
footer_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
footer_paragraph.paragraph_format.space_before = Pt(4)
brand = footer_paragraph.add_run("ELM Certificate  |  Proposal ELM-CERT-2026-01  |  Page ")
brand.font.size = Pt(9)
brand.font.color.rgb = GREY
brand.font.name = "Calibri"
add_page_number(footer_paragraph)

header = section.header
header_paragraph = header.paragraphs[0]
header_paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
head_run = header_paragraph.add_run("Emalahleni Local Municipality")
head_run.font.size = Pt(9)
head_run.font.color.rgb = GREY
head_run.font.name = "Calibri"

# Keep the cover page free of the running header and page number.
section.different_first_page_header_footer = True

OUT.parent.mkdir(parents=True, exist_ok=True)

props = doc.core_properties
props.title = "ELM Certificate - Proposal"
props.subject = "Retirement certificate generator for Emalahleni Local Municipality"
props.author = "Sipho Nzilwane"
props.category = "Proposal"
props.comments = "Proposal reference ELM-CERT-2026-01"
props.created = datetime(2026, 11, 5, 9, 0)
props.modified = datetime(2026, 11, 5, 9, 0)
props.last_modified_by = "Sipho Nzilwane"
props.revision = 1

doc.save(OUT)
print(f"Saved {OUT} ({OUT.stat().st_size / 1024:.0f} KB)")
