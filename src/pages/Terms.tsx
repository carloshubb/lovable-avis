import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Terms = () => {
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
        <h1 className="text-4xl md:text-5xl font-playfair font-semibold mb-4">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="space-y-8 text-foreground/80">
          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Agreement to Terms</h2>
            <p className="leading-relaxed">
              By accessing or using QuickAvis, you agree to be bound by these Terms of Service and all 
              applicable laws and regulations. If you do not agree with any of these terms, you are 
              prohibited from using or accessing this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Use License</h2>
            <p className="leading-relaxed mb-4">
              Permission is granted to temporarily access QuickAvis for personal or commercial use. 
              This is the grant of a license, not a transfer of title, and under this license you may not:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose without authorization</li>
              <li>Attempt to decompile or reverse engineer any software</li>
              <li>Remove any copyright or other proprietary notations</li>
              <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">User Accounts</h2>
            <p className="leading-relaxed mb-4">
              When you create an account with us, you must provide accurate and complete information. 
              You are responsible for:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Maintaining the security of your account and password</li>
              <li>All activities that occur under your account</li>
              <li>Notifying us immediately of any unauthorized use</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Service Description</h2>
            <p className="leading-relaxed">
              QuickAvis provides a customer review and engagement platform. We reserve the right to modify 
              or discontinue, temporarily or permanently, the service with or without notice. We shall not 
              be liable to you or any third party for any modification, suspension, or discontinuance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Payment Terms</h2>
            <p className="leading-relaxed mb-4">
              If you choose to purchase a paid subscription:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>You agree to pay all fees associated with your chosen plan</li>
              <li>Fees are non-refundable except as required by law</li>
              <li>We reserve the right to change our pricing with advance notice</li>
              <li>Subscriptions automatically renew unless cancelled</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Prohibited Activities</h2>
            <p className="leading-relaxed mb-4">You agree not to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Use the service for any illegal purpose</li>
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe upon the rights of others</li>
              <li>Transmit any viruses or malicious code</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Engage in any automated use of the system</li>
              <li>Interfere with the proper working of the service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Intellectual Property</h2>
            <p className="leading-relaxed">
              The service and its original content, features, and functionality are owned by QuickAvis 
              and are protected by international copyright, trademark, patent, trade secret, and other 
              intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Limitation of Liability</h2>
            <p className="leading-relaxed">
              In no event shall QuickAvis be liable for any indirect, incidental, special, consequential, 
              or punitive damages resulting from your use or inability to use the service. Our total 
              liability shall not exceed the amount paid by you in the last 12 months.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Termination</h2>
            <p className="leading-relaxed">
              We may terminate or suspend your account immediately, without prior notice, for any reason, 
              including breach of these Terms. Upon termination, your right to use the service will 
              immediately cease.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Governing Law</h2>
            <p className="leading-relaxed">
              These Terms shall be governed by and construed in accordance with applicable laws, 
              without regard to its conflict of law provisions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Changes to Terms</h2>
            <p className="leading-relaxed">
              We reserve the right to modify these terms at any time. We will notify users of any 
              material changes. Your continued use of the service after such modifications constitutes 
              acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-playfair font-semibold mb-4">Contact Information</h2>
            <p className="leading-relaxed">
              If you have any questions about these Terms, please contact us at contact@quickavis.fr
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

export default Terms;
