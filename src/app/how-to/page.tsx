import Link from "next/link";

const steps = [
  {
    number: 1,
    heading: "Create a GitHub account (if you don't have one)",
    body: (
      <>
        <p>
          Go to{" "}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            github.com
          </a>{" "}
          and sign up for a free account. You&apos;ll use this to host and build
          the Loop app in the cloud — no coding required.
        </p>
        <p className="mt-2">
          The developer (Tobias) also needs a paid{" "}
          <strong className="text-slate-300">Apple Developer account</strong>{" "}
          ($99/year) to sign the app. This is probably already set up.
        </p>
      </>
    ),
  },
  {
    number: 2,
    heading: "Set up a GitHub Organisation",
    body: (
      <>
        <p>
          Go to{" "}
          <a
            href="https://github.com/organizations/new"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            github.com/organizations/new
          </a>{" "}
          and create a free organisation — for example{" "}
          <span className="font-mono text-slate-300">&quot;tobro-se&quot;</span>.
          This is where all the Loop app forks will live. You only do this once.
        </p>
      </>
    ),
  },
  {
    number: 3,
    heading: "Fork LoopWorkspace for each person",
    body: (
      <>
        <p>
          Go to{" "}
          <a
            href="https://github.com/LoopKit/LoopWorkspace"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            github.com/LoopKit/LoopWorkspace
          </a>{" "}
          and click <strong className="text-slate-300">Fork</strong>. Fork it
          into your organisation, not your personal account.
        </p>
        <p className="mt-2">
          Give it a clear name like{" "}
          <span className="font-mono text-slate-300">LoopWorkspace-Emma</span>{" "}
          or{" "}
          <span className="font-mono text-slate-300">LoopWorkspace-Sarah</span>.
          Repeat this step for each family member who needs Loop.
        </p>
      </>
    ),
  },
  {
    number: 4,
    heading: "Add shared secrets to the organisation",
    body: (
      <>
        <p>
          In your organisation, go to{" "}
          <strong className="text-slate-300">
            Settings → Secrets and variables → Actions
          </strong>{" "}
          and add the following secrets. You get these values from your Apple
          Developer account — the Loop docs walk you through it step by step.
        </p>
        <ul className="mt-3 space-y-1.5">
          {[
            "FASTLANE_ISSUER_ID",
            "FASTLANE_KEY_ID",
            "FASTLANE_KEY",
            "MATCH_PASSWORD",
            "GH_PAT (your GitHub Personal Access Token with repo + workflow scopes)",
          ].map((secret) => (
            <li key={secret} className="flex items-start gap-2">
              <span className="mt-0.5 text-blue-500">•</span>
              <span className="font-mono text-slate-300 text-xs leading-relaxed">
                {secret}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          These secrets are shared automatically with all forks in the
          organisation — you only set them once.
        </p>
      </>
    ),
  },
  {
    number: 5,
    heading: "Configure each fork",
    body: (
      <>
        <p>
          Open each LoopWorkspace fork in the organisation. Follow the Loop
          browser build guide to run{" "}
          <strong className="text-slate-300">&quot;Add Identifiers&quot;</strong>,{" "}
          <strong className="text-slate-300">&quot;Create Certificates&quot;</strong>,
          and the other one-time setup actions.
        </p>
        <p className="mt-2">
          Full instructions:{" "}
          <a
            href="https://loopkit.github.io/loopdocs/browser/prepare-fork/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            loopkit.github.io/loopdocs/browser/prepare-fork/
          </a>
        </p>
      </>
    ),
  },
  {
    number: 6,
    heading: "Add each person to TestFlight",
    body: (
      <>
        <p>
          In{" "}
          <a
            href="https://appstoreconnect.apple.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            App Store Connect
          </a>
          , go to your Loop app → TestFlight. Create a group for each person and
          invite them by email.
        </p>
        <p className="mt-2">
          Each person installs the{" "}
          <strong className="text-slate-300">TestFlight app</strong> on their
          iPhone and taps the link in the invitation email to accept. They&apos;ll
          use TestFlight to install Loop updates going forward.
        </p>
      </>
    ),
  },
  {
    number: 7,
    heading: "Configure LoopDater",
    body: (
      <>
        <p>
          In your LoopDater project, set the following environment variables in
          your{" "}
          <span className="font-mono text-slate-300">.env.local</span> file (or
          in your deployment settings on Vercel):
        </p>
        <ul className="mt-3 space-y-1.5">
          {[
            "GITHUB_PAT — your GitHub Personal Access Token",
            "GITHUB_ORG — the name of your organisation (e.g. tobro-se)",
            "LOOP_USERS — a JSON array, one entry per person",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-0.5 text-blue-500">•</span>
              <span className="font-mono text-slate-300 text-xs leading-relaxed">
                {item}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          Each entry in <span className="font-mono text-slate-300">LOOP_USERS</span>{" "}
          needs an <span className="font-mono text-slate-300">id</span>,{" "}
          <span className="font-mono text-slate-300">name</span>,{" "}
          <span className="font-mono text-slate-300">repo</span> (fork name),{" "}
          <span className="font-mono text-slate-300">workflow</span> (workflow file name),
          and <span className="font-mono text-slate-300">email</span> (TestFlight email).
        </p>
        <p className="mt-3">
          Run locally with{" "}
          <span className="font-mono text-slate-300">npm run dev</span>, or
          deploy to{" "}
          <a
            href="https://vercel.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            Vercel
          </a>{" "}
          (free tier works great).
        </p>
      </>
    ),
  },
  {
    number: 8,
    heading: "Share the link",
    body: (
      <>
        <p>
          Share the LoopDater URL with your family members. They can now trigger
          a fresh Loop build themselves — no GitHub knowledge needed, just one
          tap on <strong className="text-slate-300">&quot;Rebuild Loop&quot;</strong>.
        </p>
        <p className="mt-2">
          The build takes about <strong className="text-slate-300">30 minutes</strong>.
          Once it&apos;s done, they open the{" "}
          <strong className="text-slate-300">TestFlight app</strong> on their
          iPhone and tap <strong className="text-slate-300">Install</strong> to
          get the latest version.
        </p>
      </>
    ),
  },
];

const usefulLinks = [
  { label: "Loop Documentation", href: "https://loopkit.github.io/loopdocs/" },
  {
    label: "Browser Build Overview",
    href: "https://loopkit.github.io/loopdocs/browser/bb-overview/",
  },
  {
    label: "Prepare Fork",
    href: "https://loopkit.github.io/loopdocs/browser/prepare-fork/",
  },
  {
    label: "TestFlight Install",
    href: "https://loopkit.github.io/loopdocs/browser/phone-install/",
  },
  {
    label: "LoopDater on GitHub",
    href: "https://github.com/tobro-se/LoopDater",
  },
];

export default function HowToPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 py-5 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-3xl flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            ← Back to dashboard
          </Link>
          <h1 className="text-base font-semibold text-slate-300">LoopDater</h1>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-3xl">
          {/* Title */}
          <h2 className="text-3xl font-bold tracking-tight text-white">
            How to get started
          </h2>
          <p className="mt-3 text-slate-400 leading-relaxed">
            This guide walks you through setting up Loop for your family —
            from creating accounts to building the app in the cloud. Most of
            these steps are one-time setup. Once everything is in place, family
            members can update their own Loop app with a single tap.
          </p>

          {/* Steps */}
          <div className="mt-8 flex flex-col gap-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className="bg-slate-800 rounded-2xl border border-slate-700 p-5"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-slate-100 leading-snug">
                      {step.heading}
                    </h3>
                    <div className="mt-2 text-sm text-slate-400 leading-relaxed">
                      {step.body}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Useful links */}
          <div className="mt-8 bg-slate-800 rounded-2xl border border-slate-700 p-5">
            <h3 className="text-lg font-semibold text-slate-100">
              Useful links
            </h3>
            <ul className="mt-3 space-y-2">
              {usefulLinks.map((link) => (
                <li key={link.href} className="flex items-center gap-2">
                  <span className="text-blue-500">→</span>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-4 py-5">
        <p className="mx-auto max-w-3xl text-center text-xs text-slate-500">
          Always verify your Loop app is working correctly after an update. This
          tool triggers builds only — not a medical device.
        </p>
      </footer>
    </div>
  );
}
