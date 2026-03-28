import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/legal/terms')({
  component: TermsOfServicePage,
});

export function TermsOfServicePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <nav className="mb-8">
        <Link to="/" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
          ← Back to Home
        </Link>
      </nav>

      <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
      <p className="text-gray-500 text-sm mb-8">Last updated: 28 March 2026</p>

      <div className="prose prose-gray max-w-none space-y-8 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction</h2>
          <p>
            Welcome to <strong>Has the Dog Pooped?</strong> ("the Service", "we", "us", or "our"). By accessing or using
            the Service, you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms,
            please do not use the Service.
          </p>
          <p className="mt-2">
            These Terms constitute a legally binding agreement between you ("User", "you") and the operator of the
            Service, a private individual established in Finland. The Service is intended for personal, non-commercial
            use to track a dog's bathroom and feeding events.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Eligibility</h2>
          <p>
            You must be at least 13 years of age to use the Service. By using the Service, you represent and warrant
            that you meet this requirement. If you are under 18, you confirm that you have obtained permission from a
            parent or legal guardian.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Account and Access</h2>
          <p>
            Access to certain features of the Service requires authentication via a third-party identity provider
            (Google). You are responsible for maintaining the confidentiality of your account and for all activities
            that occur under it. You agree to notify us immediately of any unauthorised use of your account.
          </p>
          <p className="mt-2">
            We reserve the right to suspend or terminate your access to the Service at any time, with or without notice,
            if we reasonably believe you have violated these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Acceptable Use</h2>
          <p>You agree not to use the Service to:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Violate any applicable local, national, or international law or regulation;</li>
            <li>Transmit any unsolicited or unauthorised advertising or promotional material;</li>
            <li>Introduce viruses, malware, or other harmful material;</li>
            <li>Attempt to gain unauthorised access to any part of the Service or its infrastructure;</li>
            <li>Engage in any conduct that restricts or inhibits anyone's use or enjoyment of the Service.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">5. User Content</h2>
          <p>
            You may submit notes and other content when logging events ("User Content"). You retain ownership of your
            User Content. By submitting User Content, you grant us a limited licence to store and process it solely for
            the purpose of providing the Service to you.
          </p>
          <p className="mt-2">
            You are solely responsible for your User Content and must ensure it does not infringe any third-party rights
            or violate any applicable laws.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Intellectual Property</h2>
          <p>
            The Service and its original content, features, and functionality are and will remain the exclusive property
            of the operator and its licensors. You may not copy, modify, distribute, sell, or lease any part of the
            Service without our prior written consent.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Privacy and Data Protection</h2>
          <p>
            We process personal data in accordance with the EU General Data Protection Regulation (GDPR) (Regulation
            (EU) 2016/679). By using the Service, you acknowledge that we collect and process personal data as described
            in our Privacy Policy (where applicable).
          </p>
          <p className="mt-2">
            Under GDPR, you have the right to access, rectify, erase, restrict, and port your personal data, as well as
            the right to object to processing. To exercise any of these rights, please contact us using the details
            below.
          </p>
          <p className="mt-2">
            If you believe your data protection rights have been violated, you have the right to lodge a complaint with
            the Finnish Data Protection Ombudsman (<em>Tietosuojavaltuutetun toimisto</em>) at{' '}
            <a
              href="https://tietosuoja.fi/en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 hover:text-amber-700 underline"
            >
              tietosuoja.fi
            </a>
            , or with the supervisory authority in the EU member state where you reside.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Disclaimer of Warranties</h2>
          <p>
            The Service is provided on an "as is" and "as available" basis without warranties of any kind, either
            express or implied. To the fullest extent permitted by applicable law, we disclaim all warranties, including
            but not limited to implied warranties of merchantability, fitness for a particular purpose, and
            non-infringement.
          </p>
          <p className="mt-2">
            We do not warrant that the Service will be uninterrupted, error-free, or free of viruses or other harmful
            components.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by applicable law, we shall not be liable for any indirect, incidental,
            special, consequential, or punitive damages arising out of or related to your use of, or inability to use,
            the Service, even if we have been advised of the possibility of such damages.
          </p>
          <p className="mt-2">
            Nothing in these Terms limits or excludes our liability for death or personal injury caused by our
            negligence, fraud or fraudulent misrepresentation, or any other liability that cannot be excluded under
            applicable EU law.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Governing Law and Dispute Resolution</h2>
          <p>
            These Terms shall be governed by and construed in accordance with the laws of Finland, without regard to its
            conflict of law provisions.
          </p>
          <p className="mt-2">
            If you are a consumer resident in the EU, you also benefit from any mandatory consumer protection provisions
            of the law of the country in which you reside. Any dispute arising from these Terms shall first be attempted
            to be resolved amicably. If unresolved, Finnish consumers may refer the dispute to the Consumer Disputes
            Board (<em>Kuluttajariitalautakunta</em>) at{' '}
            <a
              href="https://www.kuluttajariita.fi/en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 hover:text-amber-700 underline"
            >
              kuluttajariita.fi
            </a>
            . Before filing a complaint, you should contact the Consumer Advisory Services (<em>Kuluttajaneuvonta</em>).
            EU consumers may also use the EU Online Dispute Resolution platform at{' '}
            <a
              href="https://ec.europa.eu/consumers/odr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 hover:text-amber-700 underline"
            >
              https://ec.europa.eu/consumers/odr
            </a>
            . You may also bring proceedings before the competent courts of the jurisdiction where you reside.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Changes to These Terms</h2>
          <p>
            We reserve the right to modify these Terms. When we make material changes, we will notify you by reasonable
            means (such as updating the "Last updated" date at the top of this page or notifying you via the Service) at
            least 30 days before the changes take effect. Continued use of the Service after the changes take effect
            constitutes your acceptance of the revised Terms. If you do not agree with the updated Terms, you must stop
            using the Service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Severability</h2>
          <p>
            If any provision of these Terms is found to be invalid or unenforceable by a court of competent
            jurisdiction, the remaining provisions shall continue in full force and effect.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">13. Contact</h2>
          <p>
            If you have any questions about these Terms, please contact us at{' '}
            <a href="mailto:support@jontzi.com" className="text-amber-600 hover:text-amber-700 underline">
              support@jontzi.com
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
