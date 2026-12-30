import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delete your account | Srijo",
  description: "How to delete your Srijo: safeAI for kids account and data.",
};

const EMAIL = "admin@aicurioskids.in";

export default function DeleteAccountPage() {
  return (
    <section className="py-14">
      <div className="container-narrow prose-muted">
        <h1 className="text-3xl text-primary mb-6">Delete your Srijo account</h1>
        <p>
          This page is for <strong>Srijo : safeAI for kids</strong>, an app by AIcuriosKids. A parent
          or guardian can ask us to delete the account and its data.
        </p>

        <h2 className="text-xl text-primary mt-8 mb-3">How to request deletion</h2>
        <ol className="list-decimal pl-5 space-y-1 my-3">
          <li>Open your email and write to <a className="underline" href={`mailto:${EMAIL}?subject=Delete%20my%20Srijo%20account`}>{EMAIL}</a>.</li>
          <li>Send it from the email address registered on the account.</li>
          <li>Use the subject &quot;Delete my Srijo account&quot;.</li>
          <li>Reply to our verification email if we send one.</li>
        </ol>
        <p>We will delete the account within 30 days of verifying your request.</p>

        <h2 className="text-xl text-primary mt-8 mb-3">What we delete</h2>
        <ul className="list-disc pl-5 space-y-1 my-3">
          <li>Parent or guardian name and email address</li>
          <li>Child&apos;s name or nickname and class</li>
          <li>Chat messages, AI replies and reports</li>
          <li>Device and usage data linked to the account</li>
        </ul>

        <h2 className="text-xl text-primary mt-8 mb-3">What we keep</h2>
        <p>
          Payment and transaction records are kept for as long as tax and accounting law requires.
          Your deletion request itself may be kept as proof that we acted on it. Copies in backups
          and server logs are removed within 90 days.
        </p>

        <h2 className="text-xl text-primary mt-8 mb-3">Subscriptions</h2>
        <p>
          Deleting your account does not cancel a Google Play subscription. Cancel it in the Play
          Store under Payments and subscriptions to stop future charges.
        </p>
      </div>
    </section>
  );
}