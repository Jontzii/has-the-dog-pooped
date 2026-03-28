import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/legal/privacy')({
  component: PrivacyPolicyPage,
});

export function PrivacyPolicyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <nav className="mb-8">
        <Link to="/" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
          ← Back to Home
        </Link>
      </nav>

      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-gray-500 text-sm mb-8">Last updated: 28 March 2026</p>

      <div className="prose prose-gray max-w-none space-y-8 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction</h2>
          <p>
            Welcome to <strong>Has the Dog Pooped?</strong> ("the Service", "we", "us", or "our"). This Privacy Policy
            explains how we collect, use, store, and protect your personal data when you use the Service, in accordance
            with the EU General Data Protection Regulation (GDPR) (Regulation (EU) 2016/679) and applicable Finnish data
            protection legislation.
          </p>
          <p className="mt-2">
            The Service is operated by a private individual established in Finland. By using the Service, you
            acknowledge that you have read and understood this Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Data Controller</h2>
          <p>
            The data controller responsible for your personal data is the operator of the Service, a private individual
            based in Finland. For questions or requests regarding your personal data, please contact us at{' '}
            <a href="mailto:support@jontzi.com" className="text-amber-600 hover:text-amber-700 underline">
              support@jontzi.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Personal Data We Collect</h2>
          <p>We collect and process the following categories of personal data:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>Account information:</strong> name, email address, and profile picture provided by Google when you
              sign in using Google OAuth;
            </li>
            <li>
              <strong>User content:</strong> notes and event data you submit when logging your dog's bathroom breaks and
              feeding events;
            </li>
            <li>
              <strong>Session data:</strong> session tokens used to keep you signed in.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Purpose and Legal Basis for Processing</h2>
          <p>We process your personal data for the following purposes and on the following legal bases:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>Providing the Service:</strong> to authenticate you, maintain your session, and store your event
              data (legal basis: performance of a contract, Art. 6(1)(b) GDPR);
            </li>
            <li>
              <strong>Improving the Service:</strong> to diagnose technical issues and understand usage patterns in
              order to improve reliability (legal basis: legitimate interest, Art. 6(1)(f) GDPR). We have assessed that
              this interest does not override your fundamental rights. You have the right to object to this processing
              at any time by contacting us;
            </li>
            <li>
              <strong>Legal obligations:</strong> to comply with applicable laws and regulations (legal basis: legal
              obligation, Art. 6(1)(c) GDPR).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Sharing and Transfers</h2>
          <p>
            We do not sell your personal data. We may share your data with the following categories of recipients only
            as necessary to provide the Service:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>Authentication provider:</strong> Google, for the purpose of authenticating your identity;
            </li>
            <li>
              <strong>Hosting providers:</strong> third-party infrastructure services that host the Service and store
              your data.
            </li>
          </ul>
          <p className="mt-2">
            Some of our hosting and authentication providers (such as Google) may process data outside the European
            Economic Area (EEA). Where such transfers occur, we ensure that appropriate safeguards are in place, such as
            Standard Contractual Clauses (SCCs) approved by the European Commission or an adequacy decision by the
            Commission, to protect your data in accordance with Chapter V of the GDPR.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Data Retention</h2>
          <p>
            We retain your personal data for as long as your account is active or as needed to provide the Service. If
            you delete your account, we will delete or anonymise your personal data within 30 days, unless we are
            required by law to retain it for a longer period. Session data is deleted automatically when your session
            expires.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Your Rights</h2>
          <p>Under the GDPR, you have the following rights regarding your personal data:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>Right of access:</strong> request a copy of the personal data we hold about you;
            </li>
            <li>
              <strong>Right to rectification:</strong> request correction of inaccurate or incomplete data;
            </li>
            <li>
              <strong>Right to erasure:</strong> request deletion of your personal data ("right to be forgotten");
            </li>
            <li>
              <strong>Right to restrict processing:</strong> request that we limit how we use your data;
            </li>
            <li>
              <strong>Right to data portability:</strong> receive your data in a structured, commonly used,
              machine-readable format;
            </li>
            <li>
              <strong>Right to object:</strong> object to processing based on legitimate interests;
            </li>
            <li>
              <strong>Right to withdraw consent:</strong> where processing is based on consent, you may withdraw it at
              any time without affecting the lawfulness of prior processing.
            </li>
          </ul>
          <p className="mt-2">
            To exercise any of these rights, please contact us at{' '}
            <a href="mailto:support@jontzi.com" className="text-amber-600 hover:text-amber-700 underline">
              support@jontzi.com
            </a>
            . We will respond to your request within one month, as required by the GDPR.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Data Security</h2>
          <p>
            We implement appropriate technical and organisational measures to protect your personal data against
            unauthorised access, alteration, disclosure, or destruction. However, no method of transmission over the
            Internet or electronic storage is completely secure, and we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Cookies and Session Storage</h2>
          <p>
            The Service uses a session cookie (<code>htdp_session</code>) that is essential for keeping you signed in.
            This cookie is strictly necessary for the operation of the Service and does not require consent under the
            ePrivacy Directive. We do not use any analytics or advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Children's Privacy</h2>
          <p>
            The Service is not intended for children under 13 years of age. We do not knowingly collect personal data
            from children under 13. If you become aware that a child under 13 has provided us with personal data, please
            contact us and we will take steps to delete such information.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. When we make material changes, we will notify you by
            reasonable means (such as updating the "Last updated" date at the top of this page or notifying you via the
            Service) at least 30 days before the changes take effect. We encourage you to review this Privacy Policy
            periodically. Continued use of the Service after changes take effect constitutes your acceptance of the
            updated Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Supervisory Authority</h2>
          <p>
            If you believe that your data protection rights have been violated, you have the right to lodge a complaint
            with the Finnish Data Protection Ombudsman (<em>Tietosuojavaltuutetun toimisto</em>) at{' '}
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
          <h2 className="text-xl font-semibold text-gray-900 mb-3">13. Contact</h2>
          <p>
            If you have any questions about this Privacy Policy or our data practices, please contact us at{' '}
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
