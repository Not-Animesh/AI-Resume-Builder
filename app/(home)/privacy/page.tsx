import { LegalPage } from "@/components/legal-page";
import { SITE, UPDATED, pageMetadata, updatedLabel } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "Learn how ZenithAI handles resume data, shared resumes, uploaded files and your privacy.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="The short version: your resume stays on your device unless you deliberately choose to share it."
      updated={updatedLabel(UPDATED.privacy)}
    >
      <section>
        <h2>What we collect</h2>
        <p>
          {SITE.name} is designed to keep your resume data under your control.
          The information you enter into the builder is stored in your browser
          and is not uploaded simply because you are creating or editing a
          resume.
        </p>
        <p>
          Some features may require information to leave your device. When
          that happens, we will explain what information is being used and why
          before the feature requires it.
        </p>
      </section>

      <section>
        <h2>Where your resume is stored</h2>
        <p>
          Your resume is stored in your browser on your own device. It remains
          available in that browser until you clear the stored data or use an
          available reset or delete option in the builder.
        </p>
        <p>
          Because browser storage is tied to your device and browser, your
          resume may not automatically appear when you move to another device,
          browser, or private browsing session.
        </p>
      </section>

      <section>
        <h2>Sharing a resume</h2>
        <p>
          If you choose to create or use a resume sharing feature, the
          information required to provide that feature may be transmitted to
          our services. Sharing is an intentional action and is separate from
          simply creating or editing a resume in the builder.
        </p>
        <p>
          Treat a shared resume link as public to anyone who has access to the
          link. Avoid including information in a shared resume that you do not
          want the recipient to see.
        </p>
      </section>

      <section>
        <h2>Photos and files</h2>
        <p>
          Photos and other files that you add to your resume are processed as
          part of your resume data. Where possible, processing happens directly
          in your browser.
        </p>
        <p>
          If a feature requires a file to be transmitted to a service, we will
          use it only for the purpose required by that feature.
        </p>
      </section>

      <section>
        <h2>Exporting</h2>
        <p>
          PDF and text exports are generated from your resume in the builder.
          Exporting a resume does not require you to create an account.
        </p>
      </section>

      <section>
        <h2>Fonts and third-party services</h2>
        <p>
          {SITE.name} may use third-party services where they are necessary to
          provide specific functionality. Depending on the service, those
          providers may process technical information such as your IP address,
          browser information, or requests made to their systems.
        </p>
        <p>
          We aim to limit third-party services and only use them when they
          provide a necessary part of the product.
        </p>
      </section>

      <section>
        <h2>Hosting and technical logs</h2>
        <p>
          Like most websites, our hosting and infrastructure providers may
          automatically receive standard technical information when you visit
          or interact with the site. This can include information such as IP
          address, browser type, device information, timestamps, and requested
          pages.
        </p>
        <p>
          Technical logs may be used for security, reliability, debugging, and
          abuse prevention.
        </p>
      </section>

      <section>
        <h2>Your control</h2>
        <ul>
          <li>
            Edit and manage your resume directly from your own browser.
          </li>
          <li>
            Delete locally stored resume information using the controls
            provided by the builder or your browser.
          </li>
          <li>
            Choose whether to use optional features that transmit information
            outside your device.
          </li>
          <li>
            Avoid entering sensitive information that is not necessary for
            your resume.
          </li>
        </ul>
      </section>

      <section>
        <h2>Changes to this policy</h2>
        <p>
          We may update this privacy policy as {SITE.name} evolves, including
          when we introduce new features or services. The date shown at the
          top of this page indicates when the policy was most recently
          updated.
        </p>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          If you have questions about this privacy policy or how {SITE.name}
          handles your information, please contact us through the official
          project channels.
        </p>
        <p>
          You can also visit the{" "}
          <a
            className="underline"
            href={SITE.repo}
            target="_blank"
            rel="noreferrer"
          >
            ZenithAI GitHub repository
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}