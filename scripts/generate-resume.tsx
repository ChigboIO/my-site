/**
 * Build-time résumé PDF generator.
 *
 * Reads the live data in `src/data/resume.ts` and renders a one-page, two-column
 * résumé that mirrors the curated design. Run with `npm run resume:pdf`.
 *
 * Output: public/Emmanuel-Chigbo-Resume.pdf (phone-less; override via argv[2]).
 * Pass `--full` to inject the phone from private/profile.local.json and write to
 * private/Emmanuel-Chigbo-Resume.pdf instead.
 * Pass `--single` to render the single-column, ATS-optimized variant instead
 * (writes ...-Resume-Single-Column.pdf). Combine with `--full` for the private copy.
 * Exits non-zero if the result is not exactly one page.
 */
import React from "react";
import fs from "node:fs";
import path from "node:path";
import {
  Document,
  Page,
  View,
  Text,
  Link,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import {
  RESUME_PROFILE,
  EXPERIENCE,
  SKILLS,
  EDUCATION,
  type ResumeCompany,
  type ResumePosition,
} from "../src/data/resume.ts";

const TEAL = "#004848";
const INK = "#222222";
const GRAY = "#5a5a5a";
const MUTED = "#6a6a6a";
const RULE = "#bcbcbc";
const DOT = "#9a9a9a";

const SIDEBAR_W = 130;
const GUTTER = 16;

const st = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingLeft: 28,
    paddingRight: 28,
    paddingBottom: 28,
    fontFamily: "Times-Roman",
    color: INK,
  },
  header: { marginBottom: 9 },
  name: { fontFamily: "Times-Bold", fontSize: 25, color: TEAL },
  title: { fontFamily: "Times-Italic", fontSize: 12.5, color: TEAL, marginTop: 2 },

  columns: { flexDirection: "row" },
  sidebar: { width: SIDEBAR_W, paddingRight: 4 },
  main: { flex: 1, marginLeft: GUTTER },

  sideH: { fontFamily: "Times-Bold", fontSize: 11, color: TEAL, letterSpacing: 1.2, textTransform: "uppercase", marginTop: 11 },
  rule: { borderBottomWidth: 0.7, borderBottomColor: RULE, marginTop: 2, marginBottom: 6 },

  label: { fontFamily: "Times-Bold", fontSize: 9.2, color: INK, marginTop: 5.5 },
  value: { fontFamily: "Times-Roman", fontSize: 9.2, color: INK, lineHeight: 1.2 },

  skillRow: { flexDirection: "row", marginTop: 3 },
  skillDash: { fontFamily: "Times-Roman", fontSize: 9.3, color: INK, width: 10 },
  skillText: { fontFamily: "Times-Roman", fontSize: 9.3, color: INK, flex: 1, lineHeight: 1.25 },

  eduRole: { fontFamily: "Times-Bold", fontSize: 9.6, color: INK, marginTop: 2 },
  eduSchool: { fontFamily: "Times-Italic", fontSize: 9.2, color: TEAL, marginTop: 1 },
  eduDate: { fontFamily: "Times-Roman", fontSize: 8.6, color: GRAY, marginTop: 1 },

  summary: {
    fontFamily: "Times-Roman",
    fontSize: 10,
    color: INK,
    textAlign: "justify",
    lineHeight: 1.28,
  },

  secHeadRow: { flexDirection: "row", alignItems: "flex-end", marginTop: 5 },
  secH: { fontFamily: "Times-Bold", fontSize: 11, color: TEAL, letterSpacing: 1.5, textTransform: "uppercase" },
  secRule: { borderBottomWidth: 0.7, borderBottomColor: RULE, marginTop: 3, marginBottom: 5 },

  roleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  roleLine: { flex: 1, paddingRight: 8, lineHeight: 1.18 },
  roleName: { fontFamily: "Times-Bold", fontSize: 11.5, color: INK },
  roleAt: { fontFamily: "Times-Roman", fontSize: 9.7, color: MUTED },
  roleCompany: { fontFamily: "Times-Italic", fontSize: 9.7, color: TEAL },
  roleDot: { fontFamily: "Times-Roman", fontSize: 9.7, color: DOT },
  // react-pdf has no real baseline alignment; with the row top-aligned, this
  // marginTop drops the date onto the role title's baseline (measured nudge).
  dateR: { fontFamily: "Times-Roman", fontSize: 9, color: GRAY, width: 96, textAlign: "right", marginTop: 2.25 },

  // Negative top pulls the company blurb up to hug the role line; the bottom
  // margin puts the "little space" after the blurb, before the body.
  note: { fontFamily: "Times-Italic", fontSize: 9, color: GRAY, marginTop: -3, marginBottom: 4 },
  grpL: { fontFamily: "Times-Bold", fontSize: 8, color: MUTED, marginTop: 3 },

  bulletRow: { flexDirection: "row", marginTop: 1.5 },
  bulletDot: { fontFamily: "Times-Roman", fontSize: 9.5, color: INK, width: 11 },
  bulletText: { fontFamily: "Times-Roman", fontSize: 9.5, color: INK, flex: 1, lineHeight: 1.26 },

  runin: { fontFamily: "Times-Roman", fontSize: 9.5, color: INK, marginTop: 3, lineHeight: 1.26 },
  runinLabel: { fontFamily: "Times-Bold", fontSize: 8, color: MUTED },

  // --- single-column (ATS) variant ---
  aHeader: { marginBottom: 2 },
  aName: { fontFamily: "Times-Bold", fontSize: 22, color: TEAL },
  aTitle: { fontFamily: "Times-Italic", fontSize: 11.5, color: TEAL, marginTop: 2 },
  scH: { fontFamily: "Times-Bold", fontSize: 11, color: TEAL, letterSpacing: 1.5, textTransform: "uppercase", marginTop: 5 },
  scRule: { borderBottomWidth: 0.7, borderBottomColor: RULE, marginTop: 2, marginBottom: 2.5 },
  aSummary: { fontFamily: "Times-Roman", fontSize: 9.6, color: INK, textAlign: "justify", lineHeight: 1.26 },
  infoBlock: { marginTop: 3 },
  infoRow: { flexDirection: "row", marginTop: 1.5 },
  infoLabel: { fontFamily: "Times-Bold", fontSize: 9.2, color: MUTED, width: 54 },
  infoVal: { fontFamily: "Times-Roman", fontSize: 9.6, color: INK },
  infoLink: { fontFamily: "Times-Roman", fontSize: 9.6, color: INK, textDecoration: "none" },
  skillsFlow: { fontFamily: "Times-Roman", fontSize: 9.5, color: INK, lineHeight: 1.25, marginTop: 1 },
});

function Bullet({ children }: { children: string }) {
  return (
    <View style={st.bulletRow}>
      <Text style={st.bulletDot}>•</Text>
      <Text style={st.bulletText}>{clean(children)}</Text>
    </View>
  );
}

function cityOf(location?: string): string {
  return (location ?? "").split(" · ")[0];
}

// Standard Times (WinAnsi) lacks the U+2192 arrow glyph; render it as ASCII.
function clean(t: string): string {
  return t.replace(/\u2192/g, "->");
}

function dateOf(p: ResumePosition): string {
  return `${p.startDate} - ${p.endDate ?? "Present"}`;
}

function PositionBody({ position }: { position: ResumePosition }) {
  if (position.groups?.length) {
    return (
      <>
        {position.groups.map((g, i) => {
          const label = g.pdfLabel ?? g.label;
          const highlights = g.pdfHighlights ?? g.highlights;
          return highlights.length === 1 ? (
            <Text key={i} style={st.runin}>
              <Text style={st.runinLabel}>{label.toUpperCase()}</Text>
              {"  \u2014  "}
              {clean(highlights[0])}
            </Text>
          ) : (
            <View key={i}>
              <Text style={st.grpL}>{label.toUpperCase()}</Text>
              {highlights.map((h, j) => (
                <Bullet key={j}>{h}</Bullet>
              ))}
            </View>
          );
        })}
      </>
    );
  }
  const highlights = position.pdfHighlights ?? position.highlights ?? [];
  return (
    <>
      {highlights.map((h, j) => (
        <Bullet key={j}>{h}</Bullet>
      ))}
    </>
  );
}

function Entry({
  company,
  position,
  spacing = 9,
}: {
  company: ResumeCompany;
  position: ResumePosition;
  spacing?: number;
}) {
  return (
    <View style={{ marginBottom: spacing }} wrap={false}>
      <View style={st.roleRow}>
        <Text style={st.roleLine}>
          <Text style={st.roleName}>{position.role}</Text>
          <Text style={st.roleAt}> at </Text>
          <Text style={st.roleCompany}>{company.company}</Text>
          <Text style={st.roleDot}>{"  \u00b7  "}</Text>
          <Text style={st.roleCompany}>{cityOf(position.location)}</Text>
        </Text>
        <Text style={st.dateR}>{dateOf(position)}</Text>
      </View>
      {company.note ? <Text style={st.note}>{company.note}</Text> : null}
      <PositionBody position={position} />
    </View>
  );
}

function Contact({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      {href ? (
        <Link src={href} style={st.value}>
          {value}
        </Link>
      ) : (
        <Text style={st.value}>{value}</Text>
      )}
    </View>
  );
}

function Resume({ phone }: { phone?: string }) {
  const p = RESUME_PROFILE;
  const entries: { company: ResumeCompany; position: ResumePosition }[] =
    EXPERIENCE.flatMap(c => c.positions.map(position => ({ company: c, position })));

  return (
    <Document title={`${p.name} - Resume`} author={p.name}>
      <Page size="A4" style={st.page}>
        <View style={st.header}>
          <Text style={st.name}>{p.name}</Text>
          <Text style={st.title}>{p.title}</Text>
        </View>

        <View style={st.columns}>
          <View style={st.sidebar}>
            <Text style={st.sideH}>Contact</Text>
            <View style={st.rule} />
            <Contact label="Email" value={p.email} href={`mailto:${p.email}`} />
            {phone ? (
              <Contact label="Phone" value={phone} href={`tel:+1${phone.replace(/\D/g, "")}`} />
            ) : null}
            <Contact label="GitHub" value={p.github.label} href={p.github.url} />
            <Contact label="LinkedIn" value={p.linkedin.label} href={p.linkedin.url} />
            <Contact label="Address" value={p.address} />

            <Text style={st.sideH}>Skills</Text>
            <View style={st.rule} />
            {SKILLS.map((s, i) => (
              <View key={i} style={st.skillRow}>
                <Text style={st.skillDash}>–</Text>
                <Text style={st.skillText}>{s}</Text>
              </View>
            ))}

            <Text style={st.sideH}>Education</Text>
            <View style={st.rule} />
            {EDUCATION.map((c, i) =>
              c.positions.map((pos, j) => (
                <View key={`${i}-${j}`}>
                  <Text style={st.eduRole}>{pos.role}</Text>
                  <Text style={st.eduSchool}>{c.company}</Text>
                  <Text style={st.eduDate}>{dateOf(pos)}</Text>
                </View>
              ))
            )}
          </View>

          <View style={st.main}>
            <Text style={[st.secH, { marginTop: 11 }]}>Summary</Text>
            <View style={st.secRule} />
            <Text style={st.summary}>{clean(p.summary)}</Text>
            <View style={st.secHeadRow}>
              <Text style={st.secH}>Experience</Text>
            </View>
            <View style={st.secRule} />
            {entries.map(({ company, position }, i) => (
              <Entry key={i} company={company} position={position} />
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Text style={st.scH}>{children}</Text>
      <View style={st.scRule} />
    </>
  );
}

// Single-column, ATS-optimized variant. Linear reading order avoids the
// column-interleaving that simple résumé parsers hit with the two-column layout.
// Order: name/title -> personal info (grid) -> summary -> experience ->
// education -> skills (horizontal flow). Reuses the shared Entry/Bullet blocks.
function SingleColumnResume({ phone }: { phone?: string }) {
  const p = RESUME_PROFILE;
  const entries: { company: ResumeCompany; position: ResumePosition }[] =
    EXPERIENCE.flatMap(c => c.positions.map(position => ({ company: c, position })));
  const contacts: { label: string; value: string; href?: string }[] = [
    { label: "Email", value: p.email, href: `mailto:${p.email}` },
    ...(phone
      ? [{ label: "Phone", value: phone, href: `tel:+1${phone.replace(/\D/g, "")}` }]
      : []),
    { label: "GitHub", value: p.github.label, href: p.github.url },
    { label: "LinkedIn", value: p.linkedin.label, href: p.linkedin.url },
    { label: "Location", value: p.address },
  ];

  return (
    <Document title={`${p.name} - Resume`} author={p.name}>
      <Page size="A4" style={st.page}>
        <View style={st.aHeader}>
          <Text style={st.aName}>{p.name}</Text>
          <Text style={st.aTitle}>{p.title}</Text>
        </View>

        <SectionHeader>Contact</SectionHeader>
        <View style={st.infoBlock}>
          {contacts.map((c, i) => (
            <View key={i} style={st.infoRow}>
              <Text style={st.infoLabel}>{c.label}</Text>
              {c.href ? (
                <Link src={c.href} style={st.infoLink}>
                  {c.value}
                </Link>
              ) : (
                <Text style={st.infoVal}>{c.value}</Text>
              )}
            </View>
          ))}
        </View>

        <SectionHeader>Summary</SectionHeader>
        <Text style={st.aSummary}>{clean(p.summary)}</Text>

        <SectionHeader>Experience</SectionHeader>
        {entries.map(({ company, position }, i) => (
          <Entry key={i} company={company} position={position} spacing={8} />
        ))}

        <SectionHeader>Education</SectionHeader>
        {EDUCATION.map((c, i) =>
          c.positions.map((pos, j) => (
            <View
              key={`${i}-${j}`}
              style={i === 0 && j === 0 ? undefined : { marginTop: 6 }}
            >
              <View style={st.roleRow}>
                <Text style={st.roleLine}>
                  <Text style={st.roleName}>{pos.role}</Text>
                  <Text style={st.roleDot}>{"  \u00b7  "}</Text>
                  <Text style={st.roleCompany}>{c.company}</Text>
                </Text>
                <Text style={st.dateR}>{dateOf(pos)}</Text>
              </View>
            </View>
          ))
        )}

        <SectionHeader>Skills</SectionHeader>
        <Text style={st.skillsFlow}>{SKILLS.join("  \u00b7  ")}</Text>
      </Page>
    </Document>
  );
}

// The phone number lives only in the gitignored private file and is injected
// solely into the --full variant; the public PDF never receives it.
function loadPrivatePhone(): string | undefined {
  try {
    const v = JSON.parse(
      fs.readFileSync("private/profile.local.json", "utf8")
    ).phone;
    return typeof v === "string" && v.trim() ? v.trim() : undefined;
  } catch {
    return undefined;
  }
}

// Two variants are generated from the same résumé data:
//   default  -> public, phone-less; written under public/ (served by the site)
//   --full   -> includes phone from private/profile.local.json; written under
//               private/ (gitignored, never published)
// An explicit output path may be passed as a positional arg to override the default.
const args = process.argv.slice(2);
const full = args.includes("--full");
const single = args.includes("--single");
const explicitOut = args.find(a => !a.startsWith("--"));
const baseName = single
  ? "Emmanuel-Chigbo-Resume-Single-Column.pdf"
  : "Emmanuel-Chigbo-Resume.pdf";
const out = explicitOut ?? `${full ? "private" : "public"}/${baseName}`;

const phone = full ? loadPrivatePhone() : undefined;
if (full && !phone) {
  console.warn(
    "warning: --full requested but no phone found in private/profile.local.json " +
      "(copy private/profile.local.example.json). Generating without phone."
  );
}

// Safety: the phone-inclusive variant must never be written into a public path.
if (full) {
  const rel = path.relative(path.resolve("private"), path.resolve(out));
  const insidePrivate = rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
  if (!insidePrivate) {
    console.error(
      `ERROR: refusing to write the full (phone-inclusive) resume outside private/ (got ${out}).`
    );
    process.exit(1);
  }
}

fs.mkdirSync(path.dirname(out), { recursive: true });
const buf = await renderToBuffer(
  single ? <SingleColumnResume phone={phone} /> : <Resume phone={phone} />
);
fs.writeFileSync(out, buf);

const pages = (buf.toString("latin1").match(/\/Type\s*\/Page(?![s])/g) || []).length;
const layout = single ? "single-column" : "two-column";
const variant = full
  ? `${layout}, full${phone ? ", with phone" : ", NO phone (missing private file)"}`
  : `${layout}, public, phone-less`;
console.log(
  `wrote ${out} (${buf.length} bytes, ${pages} page${pages === 1 ? "" : "s"}, ${variant})`
);
if (pages !== 1) {
  console.error(`ERROR: expected exactly 1 page, got ${pages}.`);
  process.exit(1);
}
