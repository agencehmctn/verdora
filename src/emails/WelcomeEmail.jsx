// src/emails/WelcomeEmail.jsx
// Template de l'email de bienvenue, en React (react-email).
// npm install @react-email/components

import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
  Section,
} from "@react-email/components";

export function WelcomeEmail({ email }) {
  return (
    <Html lang="fr">
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Bienvenue chez Verdora 🌿</Heading>
          <Text style={text}>
            Merci de vous être abonné à notre newsletter. Vous recevrez
            désormais nos nouveautés, nos arrivages de plantes et nos conseils
            directement dans votre boîte mail.
          </Text>
          <Section style={{ textAlign: "center", margin: "32px 0" }}>
            <Button style={button} href="https://verdora.com">
              Découvrir nos pépinières
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            Vous recevez cet email car vous vous êtes abonné avec l&apos;adresse{" "}
            {email}. Vous pouvez vous désabonner à tout moment.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: "#f6f6f4", fontFamily: "Arial, sans-serif" };
const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px",
  maxWidth: "480px",
};
const h1 = { color: "#2f4a3c", fontSize: "24px", fontWeight: "300" };
const text = { color: "#444", fontSize: "15px", lineHeight: "24px" };
const button = {
  backgroundColor: "#2f4a3c",
  color: "#fff",
  padding: "12px 28px",
  fontSize: "13px",
  textDecoration: "none",
  letterSpacing: "1px",
  textTransform: "uppercase",
};
const hr = { borderColor: "#eee", margin: "28px 0" };
const footer = { color: "#999", fontSize: "12px", lineHeight: "18px" };