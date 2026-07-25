// src/emails/WelcomeEmail.jsx
// Email de bienvenue Verdora — trilingue (FR / EN / AR), react-email.
// npm install @react-email/components

import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Button,
  Hr,
  Link,
} from "@react-email/components";

/* ------------------------------------------------------------------ */
/* Contenu                                                             */
/* ------------------------------------------------------------------ */

const SITE_URL = "https://verdora.com";

const content = [
  {
    code: "fr",
    dir: "ltr",
    label: "Français",
    title: "Bienvenue chez Verdora",
    baseline: "L'encyclopédie vivante des plantes",
    lead: "Cultivez un intérieur qui respire la vie.",
    body: "Diagnostiquez, comprenez et accompagnez chacune de vos plantes. Intérieur, extérieur, espèces rares — tout est là.",
    steps: "Diagnostiquer · Comprendre · Accompagner",
    cta: "Ouvrir l'encyclopédie",
    footer: (email) =>
      `Vous recevez cet email car vous vous êtes abonné avec l'adresse ${email}.`,
    unsubscribe: "Se désabonner",
  },
  {
    code: "en",
    dir: "ltr",
    label: "English",
    title: "Welcome to Verdora",
    baseline: "The living encyclopedia of plants",
    lead: "Grow an indoor space that breathes with life.",
    body: "Diagnose, understand and care for every plant you own. Indoor, outdoor, rare species — it is all here.",
    steps: "Diagnose · Understand · Care",
    cta: "Open the encyclopedia",
    footer: (email) =>
      `You are receiving this email because you subscribed with the address ${email}.`,
    unsubscribe: "Unsubscribe",
  },
  {
    code: "ar",
    dir: "rtl",
    label: "العربية",
    title: "أهلاً بك في فيردورا",
    baseline: "الموسوعة الحيّة للنباتات",
    lead: "اصنع مساحةً داخليةً تنبض بالحياة.",
    body: "شخّص حالة نباتاتك، افهم احتياجاتها، ورافقها في كل مرحلة. نباتات داخلية وخارجية وأنواع نادرة — كل ذلك في مكان واحد.",
    steps: "التشخيص · الفهم · المرافقة",
    cta: "افتح الموسوعة",
    footer: (email) =>
      `وصلتك هذه الرسالة لأنك اشتركت في نشرتنا بالبريد ${email}.`,
    unsubscribe: "إلغاء الاشتراك",
  },
];

/* ------------------------------------------------------------------ */
/* Composant                                                           */
/* ------------------------------------------------------------------ */

export function WelcomeEmail({ email = "", unsubscribeUrl = `${SITE_URL}/unsubscribe` }) {
  return (
    <Html lang="fr" dir="ltr">
      <Head />
      <Preview>
        L&apos;encyclopédie vivante des plantes — The living encyclopedia of plants —
        الموسوعة الحيّة للنباتات
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* En-tête commun aux trois langues */}
          <Section style={header}>
            <Text style={wordmark}>VERDORA</Text>
            <Text style={leaf}>🌿</Text>
          </Section>

          {content.map((t, i) => (
            <Section key={t.code} dir={t.dir} style={block(t.dir)}>
              <Text style={langLabel(t.dir)}>{t.label}</Text>

              <Heading as="h1" style={h1(t.dir, t.code)}>
                {t.title}
              </Heading>

              <Text style={baseline(t.dir, t.code)}>{t.baseline}</Text>
              <Text style={lead(t.dir, t.code)}>{t.lead}</Text>
              <Text style={bodyText(t.dir, t.code)}>{t.body}</Text>

              <Text style={steps(t.dir, t.code)}>{t.steps}</Text>

              <Section style={{ textAlign: "center", margin: "28px 0 4px" }}>
                <Button style={button} href={`${SITE_URL}/?lang=${t.code}`}>
                  {t.cta}
                </Button>
              </Section>

              {i < content.length - 1 && <Hr style={hr} />}
            </Section>
          ))}

          <Hr style={hrStrong} />

          {/* Pied de page trilingue */}
          {content.map((t) => (
            <Text key={t.code} dir={t.dir} style={footer(t.dir, t.code)}>
              {t.footer(email)}{" "}
              <Link href={unsubscribeUrl} style={footerLink}>
                {t.unsubscribe}
              </Link>
            </Text>
          ))}
        </Container>
      </Body>
    </Html>
  );
}

export default WelcomeEmail;

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const SANS = "Arial, Helvetica, sans-serif";
const ARABIC = "'Segoe UI', Tahoma, Arial, sans-serif"; // pile sûre pour l'arabe
const GREEN = "#2f4a3c";

const font = (code) => (code === "ar" ? ARABIC : SANS);
const align = (dir) => (dir === "rtl" ? "right" : "left");

const main = {
  backgroundColor: "#f6f6f4",
  fontFamily: SANS,
  margin: 0,
  padding: "24px 0",
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px",
  maxWidth: "480px",
};

const header = { textAlign: "center", marginBottom: "8px" };

const wordmark = {
  color: GREEN,
  fontSize: "16px",
  fontWeight: "bold",
  letterSpacing: "6px",
  margin: "0",
};

const leaf = { fontSize: "20px", margin: "6px 0 0" };

const block = (dir) => ({
  direction: dir,
  textAlign: align(dir),
  margin: "0",
});

const langLabel = (dir) => ({
  color: "#b3bdb6",
  fontSize: "10px",
  letterSpacing: "2px",
  textTransform: "uppercase",
  textAlign: align(dir),
  margin: "32px 0 4px",
});

const h1 = (dir, code) => ({
  color: GREEN,
  fontFamily: font(code),
  fontSize: "24px",
  fontWeight: "300",
  lineHeight: "32px",
  textAlign: align(dir),
  margin: "0 0 6px",
});

const baseline = (dir, code) => ({
  color: GREEN,
  fontFamily: font(code),
  fontSize: "13px",
  fontStyle: code === "ar" ? "normal" : "italic",
  letterSpacing: "0.5px",
  textAlign: align(dir),
  margin: "0 0 20px",
});

const lead = (dir, code) => ({
  color: "#333",
  fontFamily: font(code),
  fontSize: "17px",
  lineHeight: code === "ar" ? "30px" : "26px",
  textAlign: align(dir),
  margin: "0 0 10px",
});

const bodyText = (dir, code) => ({
  color: "#555",
  fontFamily: font(code),
  fontSize: "15px",
  lineHeight: code === "ar" ? "28px" : "24px",
  textAlign: align(dir),
  margin: "0 0 16px",
});

const steps = (dir, code) => ({
  color: GREEN,
  fontFamily: font(code),
  fontSize: "12px",
  letterSpacing: code === "ar" ? "0" : "1px",
  textTransform: code === "ar" ? "none" : "uppercase",
  textAlign: align(dir),
  margin: "0",
});

const button = {
  backgroundColor: GREEN,
  borderRadius: "2px",
  color: "#ffffff",
  display: "inline-block",
  fontFamily: SANS,
  fontSize: "13px",
  letterSpacing: "1px",
  padding: "12px 28px",
  textDecoration: "none",
};

const hr = { borderColor: "#eeeeee", margin: "28px 0 0" };
const hrStrong = { borderColor: "#e0e4e1", margin: "36px 0 20px" };

const footer = (dir, code) => ({
  color: "#999",
  direction: dir,
  fontFamily: font(code),
  fontSize: "11px",
  lineHeight: code === "ar" ? "20px" : "18px",
  textAlign: align(dir),
  margin: "0 0 8px",
});

const footerLink = { color: "#999", textDecoration: "underline" };