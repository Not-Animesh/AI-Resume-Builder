import { LegalPage } from "@/components/legal-page";
import { SITE, UPDATED, pageMetadata, updatedLabel } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of service",
  description:
    "Read the terms and conditions for using ZenithAI and its resume-building services.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These terms explain the rules for using ZenithAI and the services we provide."
      updated={updatedLabel(UPDATED.terms)}
    >
      <section>
        <h2>Using ZenithAI</h2>
        <p>
          You may use {SITE.name} to create, edit, customize, and export
          resumes for personal or professional purposes, provided that you
          follow these terms and applicable laws.
        </p>
        <p>
          You are responsible for the information you enter into the service
          and for ensuring that your use of {SITE.name} is lawful.
        </p>
      </section>

      <section>
        <h2>Your account</h2>
        <p>
          Some features of {SITE.name} may require an account. If you create an
          account, you are responsible for keeping your login information
          secure and for activity carried out through your account.
        </p>
        <p>
          You must provide accurate information when required and must not use
          another person's account without permission.
        </p>
      </section>

      <section>
        <h2>Your content</h2>
        <p>
          You retain ownership of the resume content and other material that
          you create or provide through {SITE.name}. We do not claim ownership
          of your resume content.
        </p>
        <p>
          You are responsible for ensuring that you have the necessary rights
          and permissions for any text, images, logos, documents, or other
          material that you upload or include in a resume.
        </p>
      </section>

      <section>
        <h2>AI-assisted features</h2>
        <p>
          {SITE.name} may provide AI-assisted features designed to help you
          improve, rewrite, organize, or generate resume content.
        </p>
        <p>
          AI-generated suggestions may contain mistakes, omissions, or
          inaccurate information. You are responsible for reviewing AI
          generated content before using it in a resume, application, or other
          professional context.
        </p>
      </section>

      <section>
        <h2>Sharing and public content</h2>
        <p>
          If you choose to share a resume through a public link or another
          sharing feature, you are responsible for deciding what information
          you make available to other people.
        </p>
        <p>
          Do not use sharing features to distribute unlawful, misleading,
          abusive, infringing, or otherwise harmful material.
        </p>
      </section>

      <section>
        <h2>Prohibited use</h2>
        <p>You must not use {SITE.name} to:</p>
        <ul>
          <li>
            Violate any applicable law, regulation, or third-party rights.
          </li>
          <li>
            Upload or distribute malicious software, harmful code, or
            unauthorized content.
          </li>
          <li>
            Attempt to gain unauthorized access to accounts, systems, or
            services.
          </li>
          <li>
            Abuse, disrupt, overload, or interfere with the operation of the
            service.
          </li>
          <li>
            Impersonate another person or misrepresent your identity or
            affiliation.
          </li>
          <li>
            Use the service in a way that could reasonably harm other users or
            the service itself.
          </li>
        </ul>
      </section>

      <section>
        <h2>Paid features</h2>
        <p>
          {SITE.name} may introduce paid plans, subscriptions, or individual
          purchases in the future. If paid features become available, their
          applicable prices, billing terms, renewal rules, and cancellation
          conditions will be presented before purchase.
        </p>
        <p>
          Free features, trials, promotional offers, or pricing may change over
          time. Any applicable terms will be communicated when those features
          are introduced.
        </p>
      </section>

      <section>
        <h2>Service availability</h2>
        <p>
          We aim to keep {SITE.name} reliable and available, but we do not
          guarantee that the service will always be available, uninterrupted,
          secure, or free from errors.
        </p>
        <p>
          Features may be changed, suspended, or discontinued as the product
          develops.
        </p>
      </section>

      <section>
        <h2>Your responsibility for backups</h2>
        <p>
          You are responsible for keeping copies of important resume content
          and exported files. You should maintain your own backups of resumes
          that you cannot afford to lose.
        </p>
      </section>

      <section>
        <h2>No professional guarantee</h2>
        <p>
          {SITE.name} provides tools to help you create resumes. We do not
          guarantee interviews, employment, job offers, application success,
          recruiter responses, or any particular career outcome.
        </p>
        <p>
          You are responsible for reviewing your resume and deciding whether
          its content is accurate and appropriate for a particular application.
        </p>
      </section>

      <section>
        <h2>Disclaimer of warranties</h2>
        <p>
          To the extent permitted by applicable law, {SITE.name} is provided
          on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis,
          without warranties of any kind, whether express or implied.
        </p>
        <p>
          We do not guarantee that the service will be uninterrupted,
          error-free, completely secure, or suitable for every particular
          purpose.
        </p>
      </section>

      <section>
        <h2>Limitation of liability</h2>
        <p>
          To the maximum extent permitted by applicable law, {SITE.name} and
          its operators will not be responsible for indirect, incidental,
          special, consequential, or similar damages arising from your use of
          the service.
        </p>
        <p>
          This includes, where permitted by law, loss of data, loss of
          opportunities, interruption of service, or outcomes resulting from
          the use of a resume created through {SITE.name}.
        </p>
      </section>

      <section>
        <h2>Suspension or termination</h2>
        <p>
          We may suspend or terminate access to features or accounts when
          reasonably necessary to protect the service, its users, or our
          systems, or when these terms are violated.
        </p>
        <p>
          You may stop using {SITE.name} at any time.
        </p>
      </section>

      <section>
        <h2>Changes to these terms</h2>
        <p>
          These terms may be updated as {SITE.name} develops, including when
          new features, plans, or services are introduced.
        </p>
        <p>
          The updated version will be published on this page with a revised
          date. Your continued use of the service after an update constitutes
          acceptance of the revised terms to the extent permitted by law.
        </p>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          If you have questions about these terms or the use of {SITE.name},
          please contact us through the official project channels.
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