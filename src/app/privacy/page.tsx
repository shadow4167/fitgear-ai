import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy – FitGear AI",
};

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: "32px 20px", lineHeight: 1.6 }}>
      <h1>FitGear AI Privacy Policy</h1>
      <p>Last updated: December 6, 2026</p>

      <h2>The short version</h2>
      <p>
        FitGear AI asks for a first name or nickname so it can greet you. That name is saved only on
        your device. It is never sent to us or to the AI. There are no online accounts, no email, no
        passwords, no ads, and no tracking.
      </p>

      <h2>What gets sent to the AI</h2>
      <p>
        When you use Find My Gear or the chat coach, your answers (like skill level, position, age
        division, budget, and the gear you want) and the messages you type are sent to Google&apos;s
        Gemini AI service so it can write a recommendation or reply. To answer questions about new
        gear, the coach may also look things up with Google Search. Your profile name is not
        included. Please don&apos;t type personal information like your full name, address, or phone
        number into the chat. Google handles this data under its own privacy policy.
      </p>

      <h2>What stays on your device</h2>
      <p>
        Your profile name, your password (stored only in scrambled form), your age group, level and position, the gear you save, Shootout game coins, the sticks you unlock, and whether you&apos;ve seen the
        game tutorial are saved only on your device. We never receive them. To change your name or
        delete your profile, tap your initials at the top of the home screen.
      </p>

      <h2>Store and web links</h2>
      <p>
        Product pages link to outside stores, and the coach may show links to websites it checked. If
        you tap one, you leave FitGear AI, and that site&apos;s own privacy policy applies.
      </p>

      <h2>Kids</h2>
      <p>
        FitGear AI is made for youth hockey players and their parents. We don&apos;t knowingly collect
        personal information from anyone, including children.
      </p>

      <h2>Changes</h2>
      <p>If this policy changes, we&apos;ll update this page and the date at the top.</p>

      <h2>Contact</h2>
      <p>
        Questions? Email <a href="mailto:neil.benjwal@icloud.com">neil.benjwal@icloud.com</a>.
      </p>
    </main>
  );
}
