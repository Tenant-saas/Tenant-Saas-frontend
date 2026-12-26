import { KeyRound, MailCheck } from 'lucide-react';
import ForgotPasswordForm from '../../shared/components/ForgotPasswordForm.jsx';
import ToastHost from '../../shared/components/ToastHost.jsx';

const FEATURES = [
  { icon: MailCheck, title: 'Confirm your email', text: 'We send a one-time code to the address on the account.' },
  { icon: KeyRound, title: 'Enter the OTP', text: 'The email stays locked while you enter the verification code.' },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-end justify-center gap-0.5 rounded-3xl bg-brand-bright px-1.5 pb-1.5 shadow-[0_8px_18px_rgba(88,102,237,0.35)]">
        <span className="h-3 w-1.5 rounded-sm bg-white" />
        <span className="h-4.5 w-1.5 rounded-sm bg-white" />
        <span className="h-6 w-1.5 rounded-sm bg-white" />
      </div>
      <div>
        <p className="text-[22px] font-bold tracking-tight text-white">tenantSaaS</p>
        <p className="text-xs text-[#b7c6e4]">Platform console</p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="h-screen overflow-y-auto bg-white">
      <div className="grid min-h-full lg:grid-cols-2">
        <section className="relative flex min-h-[42vh] flex-col justify-between overflow-hidden bg-navy px-6 py-7 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-12">
          <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-brand-bright/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[44px_44px]" />

          <div className="relative">
            <BrandMark />
          </div>

          <div className="relative my-8 max-w-xl lg:my-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs font-semibold text-[#d7f6ee]">
              <span className="h-2 w-2 rounded-full bg-[#3dcea8]" />
              Password recovery
            </div>
            <h1 className="mt-5 text-[34px] font-semibold tracking-tight sm:text-5xl sm:leading-[1.08]">
              Recover access to the platform console
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#c5d2ea] sm:text-base">
              Start with your work email. After the code is sent, the email stays locked and the OTP fields open.
            </p>

            <div className="mt-8 hidden space-y-3 lg:block">
              {FEATURES.map((feature) => {
                const FeatureIcon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-3 rounded-2xl border border-white/8 bg-white/6 px-4 py-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                      <FeatureIcon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{feature.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[#c5d2ea]">{feature.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="relative hidden text-xs text-[#9eb0d0] lg:block">Frontend demonstration for the tenantSaaS panels.</p>
        </section>

        <section className="relative flex min-h-[58vh] items-center justify-center bg-[#f7f9fd] px-6 py-8 sm:px-10 lg:min-h-screen lg:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(70,84,217,0.08),transparent_32%)]" />
          <div className="relative w-full max-w-105">
            <ForgotPasswordForm />
            <p className="mt-4 text-center text-xs text-muted">Frontend demonstration only. No live email is sent.</p>
          </div>
        </section>
      </div>
      <ToastHost />
    </div>
  );
}
