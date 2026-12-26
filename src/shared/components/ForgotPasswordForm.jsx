import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { InputOTP, Label, REGEXP_ONLY_DIGITS } from '@heroui/react';
import Button from './Button.jsx';
import Input from './Input.jsx';
import { useToast } from '../hooks/useToast.jsx';

const DEMO_EMAIL = 'zakirya@example.com';
const DEMO_OTP = '123456';

export default function ForgotPasswordForm({ loginTo = '/login' }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email');
  const emailLocked = step !== 'email';

  function sendOtp(event) {
    event.preventDefault();
    if (!email.trim()) {
      push('Email is required.', 'warning');
      return;
    }
    setOtp('');
    setStep('otp');
    push(`Verification code sent to ${email.trim()}. Demo code: ${DEMO_OTP}`);
  }

  function verifyOtp(event) {
    event.preventDefault();
    if (otp.length !== 6) {
      push('Enter the 6-digit verification code.', 'warning');
      return;
    }
    if (otp !== DEMO_OTP) {
      push('The verification code is incorrect.', 'warning');
      return;
    }
    push('Code verified. Sign in with your account.');
    navigate(loginTo, { replace: true });
  }

  function changeEmail() {
    setStep('email');
    setOtp('');
  }

  return (
    <form className="w-full" onSubmit={step === 'email' ? sendOtp : verifyOtp}>
      <p className="text-xs font-semibold tracking-[0.16em] text-brand">ACCOUNT RECOVERY</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Forgot password</h2>
      <p className="mt-2 text-sm text-muted">
        {step === 'email'
          ? 'Enter your work email to receive a verification code.'
          : 'Enter the 6-digit code sent to your email.'}
      </p>

      <div className="mt-8 space-y-4">
        <div>
          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            disabled={emailLocked}
            onChange={(event) => setEmail(event.target.value)}
          />
          {emailLocked ? (
            <button type="button" className="mt-2 text-sm font-medium text-brand" onClick={changeEmail}>
              Change email
            </button>
          ) : null}
        </div>

        {step === 'otp' ? (
          <div>
            <Label className="mb-1.5 block text-sm font-medium text-ink">Verification code</Label>
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={setOtp}
              variant="secondary"
              pattern={REGEXP_ONLY_DIGITS}
              autoFocus
            >
              <InputOTP.Group>
                <InputOTP.Slot index={0} />
                <InputOTP.Slot index={1} />
                <InputOTP.Slot index={2} />
              </InputOTP.Group>
              <InputOTP.Separator />
              <InputOTP.Group>
                <InputOTP.Slot index={3} />
                <InputOTP.Slot index={4} />
                <InputOTP.Slot index={5} />
              </InputOTP.Group>
            </InputOTP>
            <p className="mt-2 text-xs text-muted">Demo code: {DEMO_OTP}</p>
          </div>
        ) : null}
      </div>

      <Button type="submit" className="mt-6 w-full">
        {step === 'email' ? 'Send code →' : 'Verify code →'}
      </Button>
      <Link to={loginTo} className="mt-4 block text-center text-sm font-medium text-brand">
        Back to sign in
      </Link>
    </form>
  );
}
