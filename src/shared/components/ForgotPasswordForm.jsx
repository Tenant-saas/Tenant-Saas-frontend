import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Button from './Button.jsx';
import Input from './Input.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { useConfirmPasswordReset, useRequestPasswordReset } from '../../queries/auth/auth.queries.js';

const STEPS = {
  EMAIL: 'email',
  OTP: 'otp',
  PASSWORD: 'password',
};

const OTP_LENGTH = 6;

function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, index) => value[index] || '');

  function focusInput(index) {
    inputsRef.current[index]?.focus();
  }

  function handleChange(index, event) {
    const input = event.target.value.replace(/\D/g, '');
    if (!input) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }
    const next = [...digits];
    for (let offset = 0; offset < input.length && index + offset < OTP_LENGTH; offset += 1) {
      next[index + offset] = input[offset];
    }
    onChange(next.join(''));
    focusInput(Math.min(index + input.length, OTP_LENGTH - 1));
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      focusInput(index - 1);
    }
  }

  function handlePaste(event) {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    onChange(pasted);
    focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink">One-time password</span>
      <div className="flex gap-2" onPaste={handlePaste}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputsRef.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={OTP_LENGTH}
            disabled={disabled}
            value={digit}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onFocus={(event) => event.target.select()}
            className="h-12 w-full min-w-0 rounded-xl border border-line bg-white text-center text-lg font-semibold text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-[#f4f6fb] disabled:text-muted"
          />
        ))}
      </div>
    </div>
  );
}

function PasswordField({ label, name, value, onChange, show, onToggleShow, autoComplete, hint }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-ink">{label}</span>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
          onClick={onToggleShow}
        >
          {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      <Input
        name={name}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={onChange}
      />
      {hint ? <p className={`mt-1.5 text-xs ${hint.type === 'error' ? 'text-red-500' : 'text-emerald-600'}`}>{hint.text}</p> : null}
    </div>
  );
}

const STEP_COPY = {
  [STEPS.EMAIL]: {
    eyebrow: 'ACCOUNT RECOVERY',
    title: 'Forgot password',
    text: 'Enter your work email to receive a one-time password.',
  },
  [STEPS.OTP]: {
    eyebrow: 'VERIFY OTP',
    title: 'Check your email',
    text: 'We sent a 6-digit code to your email. Enter it below.',
  },
  [STEPS.PASSWORD]: {
    eyebrow: 'NEW PASSWORD',
    title: 'Set a new password',
    text: 'Choose a new password of at least 10 characters.',
  },
};

export default function ForgotPasswordForm({ loginTo = '/login' }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const resetMutation = useRequestPasswordReset();
  const confirmMutation = useConfirmPasswordReset();

  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const copy = STEP_COPY[step];
  const isPending = resetMutation.isPending || confirmMutation.isPending;
  const passwordsMismatch =
    step === STEPS.PASSWORD && confirmPassword.length > 0 && password !== confirmPassword;
  const passwordsMatch =
    step === STEPS.PASSWORD && password.length > 0 && password === confirmPassword;

  function sendOtp(event) {
    event.preventDefault();
    if (!email.trim()) {
      push('Email is required.', 'warning');
      return;
    }

    resetMutation.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          setStep(STEPS.OTP);
          push('OTP sent. Check your email.');
        },
        onError: (error) => {
          push(error.message || 'Unable to send the OTP.', 'warning');
        },
      },
    );
  }

  function verifyOtp(event) {
    event.preventDefault();
    if (!otp.trim()) {
      push('OTP is required.', 'warning');
      return;
    }
    setStep(STEPS.PASSWORD);
  }

  function resetPassword(event) {
    event.preventDefault();
    if (!password || !confirmPassword) {
      push('Please fill in both password fields.', 'warning');
      return;
    }
    if (password.length < 10) {
      push('Password must be at least 10 characters.', 'warning');
      return;
    }
    if (password !== confirmPassword) {
      push('Passwords do not match.', 'warning');
      return;
    }

    confirmMutation.mutate(
      { email: email.trim(), otp: otp.trim(), password },
      {
        onSuccess: () => {
          push('Password updated. Sign in with the new password.');
          navigate(loginTo, { replace: true });
        },
        onError: (error) => {
          push(error.message || 'Unable to reset the password.', 'warning');
        },
      },
    );
  }

  function handleSubmit(event) {
    if (step === STEPS.EMAIL) return sendOtp(event);
    if (step === STEPS.OTP) return verifyOtp(event);
    return resetPassword(event);
  }

  function changeEmail() {
    setStep(STEPS.EMAIL);
    setOtp('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  return (
    <form className="w-full" onSubmit={handleSubmit}>
      <p className="text-xs font-semibold tracking-[0.16em] text-brand">{copy.eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{copy.title}</h2>
      <p className="mt-2 text-sm text-muted">{copy.text}</p>

      <div className="mt-8 space-y-4">
        <div>
          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            disabled={step !== STEPS.EMAIL}
            onChange={(event) => setEmail(event.target.value)}
          />
          {step !== STEPS.EMAIL ? (
            <button type="button" className="mt-2 text-sm font-medium text-brand" onClick={changeEmail}>
              Change email
            </button>
          ) : null}
        </div>

        {step !== STEPS.EMAIL ? (
          <OtpInput value={otp} onChange={setOtp} disabled={step === STEPS.PASSWORD} />
        ) : null}

        {step === STEPS.PASSWORD ? (
          <>
            <PasswordField
              label="New password"
              name="password"
              autoComplete="new-password"
              value={password}
              show={showPassword}
              onToggleShow={() => setShowPassword((value) => !value)}
              onChange={(event) => setPassword(event.target.value)}
            />
            <PasswordField
              label="Confirm new password"
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              show={showConfirmPassword}
              onToggleShow={() => setShowConfirmPassword((value) => !value)}
              onChange={(event) => setConfirmPassword(event.target.value)}
              hint={
                passwordsMismatch
                  ? { type: 'error', text: 'Passwords do not match.' }
                  : passwordsMatch
                    ? { type: 'success', text: 'Passwords match.' }
                    : null
              }
            />
          </>
        ) : null}
      </div>

      <Button type="submit" className="mt-6 w-full" disabled={isPending}>
        {step === STEPS.EMAIL
          ? resetMutation.isPending
            ? 'Sending…'
            : 'Send OTP →'
          : step === STEPS.OTP
            ? 'Verify OTP →'
            : confirmMutation.isPending
              ? 'Updating…'
              : 'Reset password →'}
      </Button>
      <Link to={loginTo} className="mt-4 block text-center text-sm font-medium text-brand">
        Back to sign in
      </Link>
    </form>
  );
}
