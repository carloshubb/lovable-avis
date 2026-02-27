import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-playfair font-semibold mb-4">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: November 14, 2025</p>

        <div className="space-y-8 text-foreground/80">
          <section>
            <p className="leading-relaxed">
              Welcome to <strong>QuickAvis</strong>. Your privacy is important to us. This Privacy Policy explains how we collect, use, disclose, and protect your information when you use our website <strong>quickavis.fr</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">1. Information We Collect</h2>
            
            <h3 className="text-xl font-playfair font-semibold mb-3 mt-4">1.1 Personal Information</h3>
            <p className="leading-relaxed mb-4">We may collect personal information that you voluntarily provide to us, such as:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Name</li>
              <li>Email address</li>
              <li>Username or account information</li>
              <li>Any details submitted through contact forms or review submissions</li>
            </ul>

            <h3 className="text-xl font-playfair font-semibold mb-3 mt-4">1.2 Usage Data</h3>
            <p className="leading-relaxed mb-4">We automatically collect certain information when you visit the website, including:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>IP address</li>
              <li>Browser type and version</li>
              <li>Pages visited and time spent</li>
              <li>Device information</li>
              <li>Referring URLs</li>
            </ul>

            <h3 className="text-xl font-playfair font-semibold mb-3 mt-4">1.3 Cookies and Tracking Technologies</h3>
            <p className="leading-relaxed">
              We may use cookies, web beacons, and similar tracking technologies to enhance user experience and analyze website performance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">2. How We Use Your Information</h2>
            <p className="leading-relaxed mb-4">We use collected data to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide and improve our services</li>
              <li>Manage user accounts</li>
              <li>Communicate with you, including sending updates or responding to inquiries</li>
              <li>Analyze website usage for optimization</li>
              <li>Ensure website security and prevent fraud</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">3. Sharing of Information</h2>
            <p className="leading-relaxed mb-4">We may share information in the following cases:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Service providers:</strong> For hosting, analytics, or email delivery</li>
              <li><strong>Legal requirements:</strong> To comply with applicable laws or governmental requests</li>
              <li><strong>Business transfers:</strong> In the event of a merger, acquisition, or sale of assets</li>
            </ul>
            <p className="leading-relaxed mt-4">We do <strong>not</strong> sell your personal data.</p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">4. Cookies and Tracking Technologies</h2>
            <p className="leading-relaxed">
              You may choose to accept or decline cookies. You can modify your browser settings to disable cookies; however, disabling them may affect website functionality.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">5. Data Retention</h2>
            <p className="leading-relaxed">
              We retain your information only as long as necessary for the purposes outlined in this Privacy Policy or as required by law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">6. Your Rights</h2>
            <p className="leading-relaxed mb-4">Depending on your location, you may have the right to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Access your personal data</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your data</li>
              <li>Object to or limit data processing</li>
              <li>Request data portability</li>
            </ul>
            <p className="leading-relaxed mt-4">For users in the EU, these rights are granted under the GDPR.</p>
            <p className="leading-relaxed mt-4">To exercise your rights, contact us using the information below.</p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">7. Security</h2>
            <p className="leading-relaxed">
              We implement reasonable technical and organizational measures to protect your information. However, no system is completely secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">8. Third‑Party Links</h2>
            <p className="leading-relaxed">
              Our website may contain links to third‑party websites. We are not responsible for the privacy practices or content of external sites.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">9. Children's Privacy</h2>
            <p className="leading-relaxed">
              Our services are not directed to children under 13 (or under the age required by local law), and we do not knowingly collect information from minors.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">10. Changes to This Privacy Policy</h2>
            <p className="leading-relaxed">
              We may update this Privacy Policy periodically. Changes will be posted on this page with an updated "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">11. Contact Us</h2>
            <p className="leading-relaxed">
              If you have any questions about this Privacy Policy or how your data is handled, contact us at:
            </p>
            <p className="leading-relaxed mt-4">
              <strong>QuickAvis</strong><br />
              Email: <a href="mailto:contact@quickavis.fr" className="text-primary hover:underline">contact@quickavis.fr</a><br />
              Website: quickavis.fr
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-accent/30 mt-20">
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-sm text-foreground/60">© 2025 QuickAvis. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Privacy;
