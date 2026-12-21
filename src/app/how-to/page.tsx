import Link from "next/link";

const steps = [
  {
    number: 1,
    heading: "Tap \"Rebuild Loop\"",
    body: "On the main screen you'll see your card. When your Loop app needs updating \u2014 or if the expiry date is getting close \u2014 just tap the big blue \"Rebuild Loop\" button. That's all you need to do at this stage.",
    note: null,
  },
  {
    number: 2,
    heading: "Wait about 30 minutes",
    body: "The app is now being built in the cloud. You don't need to keep LoopDater open \u2014 the build happens automatically in the background. You'll see the status change to \"Building\u2026\" and then \"Ready\" once it's done.",
    note: "The page refreshes itself every 30 seconds, so you can just leave it open if you want to watch the progress.",
  },
  {
    number: 3,
    heading: "Open TestFlight on your iPhone",
    body: "Once the status shows \"Ready\", open the TestFlight app on your iPhone. You should see a new version of Loop waiting to install. Tap Install.",
    note: "If you don't see a new version straight away, wait a few more minutes \u2014 it can take a little while for Apple to process the build before it appears in TestFlight.",
  },
  {
    number: 4,
    heading: "You're done!",
    body: "Your Loop app is now updated. All your settings, pump connection, and CGM stay exactly as they were — nothing gets reset. The build will be valid for 90 days, and this page will show you when it's time to update again.",
    note: null,
  },
];

export default function HowToPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/80 px-4 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link
            href="/"
            className="text-sm text-blue-400 underline underline-offset-2 hover:text-blue-300"
          >
            ← Back
          </Link>
          <span className="text-base font-semibold text-slate-300">
            LoopDater
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            How to update your Loop app
          </h2>
          <p className="mt-3 leading-relaxed text-slate-400">
            Updating Loop takes just a few minutes of your time. The rest
            happens automatically. Here&apos;s all you need to do.
          </p>

          {/* Before you start */}
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800 p-5">
            <h3 className="text-lg font-semibold text-slate-100">Before you start</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Make sure you have these two things on your iPhone — you only need to set them up once.
            </p>
            <div className="mt-4 flex flex-col gap-4">

              <div className="flex items-start gap-4">
                <span className="text-2xl">✈️</span>
                <div>
                  <p className="text-sm font-medium text-slate-200">TestFlight installed</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-400">
                    TestFlight is Apple&apos;s free app for installing beta and developer apps.
                    You need it to install Loop on your phone.
                  </p>
                  <a
                    href="https://apps.apple.com/us/app/testflight/id899247664"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-sm text-blue-400 underline underline-offset-2 hover:text-blue-300"
                  >
                    Download TestFlight from the App Store →
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="text-2xl">📩</span>
                <div>
                  <p className="text-sm font-medium text-slate-200">Accepted your TestFlight invitation</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-400">
                    Tobias will send you an email invitation to join the Loop app in TestFlight.
                    Open that email on your iPhone and tap <strong className="text-slate-300">Accept</strong> — you only need to do this once.
                    After that, Loop will appear in your TestFlight app and you can install updates any time.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Steps */}
          <div className="mt-8 flex flex-col gap-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-700 bg-slate-800 p-5"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-snug text-slate-100">
                      {step.heading}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {step.body}
                    </p>
                    {step.note && (
                      <p className="mt-3 rounded-xl border border-slate-600 bg-slate-700/50 px-3 py-2 text-xs leading-relaxed text-slate-400">
                        💡 {step.note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800 p-5">
            <h3 className="text-lg font-semibold text-slate-100">
              Common questions
            </h3>
            <div className="mt-4 flex flex-col gap-5">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Do I need to delete the old Loop app first?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  No — and please don&apos;t! Installing from TestFlight updates
                  the existing app. All your settings stay exactly the same.
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Will my pump disconnect when I update?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  No. Your pump and CGM stay connected through the update as
                  long as the same Apple Developer account is used — which it
                  always is here.
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">
                  How often do I need to update?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  TestFlight builds expire after 90 days. LoopDater shows you
                  exactly how many days you have left — you&apos;ll see the
                  number turn red when it&apos;s getting close.
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Something looks wrong — what do I do?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  If the status shows &ldquo;Failed&rdquo; or something unexpected happens,
                  just contact Tobias. Don&apos;t worry — your current Loop app
                  on your phone keeps working while the new build is sorted out.
                </p>
              </div>
            </div>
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
