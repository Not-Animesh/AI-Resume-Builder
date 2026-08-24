import { LegalPage } from "@/components/legal-page";
import { UPDATED, pageMetadata, updatedLabel } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "ZenithAI does not use tracking or advertising cookies. Local browser storage may be used to save your resume and interface preferences.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="ZenithAI does not use tracking or advertising cookies."
      updated={updatedLabel(UPDATED.cookies)}
    >
      <section>
        <h2>What we store</h2>
        <p>
          ZenithAI may use <strong>local storage</strong> in your browser to
          save information needed for the application to work, such as the
          resume you are currently editing and your interface preferences.
        </p>
        <p>
          This information is stored locally on your device and is not
          automatically sent to ZenithAI's servers simply because you are
          editing your resume.
        </p>
      </section>

      <section>
        <h2>What we do not use</h2>
        <ul>
          <li>No advertising cookies.</li>
          <li>No retargeting cookies.</li>
          <li>No third-party tracking cookies.</li>
          <li>No social media tracking cookies.</li>
          <li>No cross-site advertising identifiers.</li>
        </ul>
      </section>

      <section>
        <h2>Third-party services</h2>
        <p>
          Some ZenithAI features may use third-party services in the future,
          particularly AI-powered features or other optional functionality.
          When a feature requires information to be sent to an external
          service, the relevant data handling will be explained before or
          during use of that feature.
        </p>
      </section>

      <section>
        <h2>Clearing local data</h2>
        <p>
          You can remove locally stored ZenithAI data through your browser's
          site-data settings. Removing this data may delete your saved resume
          and application preferences.
        </p>
        <p>
          Before clearing your browser data, export your resume if you want to
          keep a copy.
        </p>
      </section>

      <section>
        <h2>Changes to this policy</h2>
        <p>
          This policy may be updated as ZenithAI adds or changes features. Any
          significant changes will be reflected on this page.
        </p>
      </section>
    </LegalPage>
  );
}