'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from './button';
import { Input } from './input';
import { useAuth } from '@/hooks/useAuth';
import {
  AppleIcon,
  AtSignIcon,
  ChevronLeftIcon,
  GithubIcon,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

export function FloatingPaths({ position }: { position: number }) {
  const paths = Array.from({ length: 16 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 10 * position} -${189 + i * 12}C-${
      380 - i * 10 * position
    } -${189 + i * 12} -${312 - i * 10 * position} ${216 - i * 12} ${
      152 - i * 10 * position
    } ${343 - i * 12}C${616 - i * 10 * position} ${470 - i * 12} ${
      684 - i * 10 * position
    } ${875 - i * 12} ${684 - i * 10 * position} ${875 - i * 12}`,
    width: 0.75 + i * 0.04,
    duration: 20 + ((i * 5) % 10),
    delay: -((i * 3) % 14),
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        className="h-full w-full text-zinc-400/20"
        viewBox="0 0 696 316"
        fill="none"
      >
        <title>Background Paths</title>
        <defs>
          <style>{`
            @keyframes apexFloatPath {
              0% {
                stroke-dashoffset: 1200;
                opacity: 0.12;
              }
              50% {
                opacity: 0.35;
              }
              100% {
                stroke-dashoffset: 0;
                opacity: 0.12;
              }
            }
            .apex-path-anim {
              stroke-dasharray: 600 600;
              animation: apexFloatPath linear infinite;
              will-change: stroke-dashoffset;
            }
          `}</style>
        </defs>
        {paths.map((path) => (
          <path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            className="apex-path-anim"
            style={{
              animationDuration: `${path.duration}s`,
              animationDelay: `${path.delay}s`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}

export const GoogleIcon = (props: React.ComponentProps<'svg'>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <g>
      <path d="M12.479,14.265v-3.279h11.049c0.108,0.571,0.164,1.247,0.164,1.979c0,2.46-0.672,5.502-2.84,7.669   C18.744,22.829,16.051,24,12.483,24C5.869,24,0.308,18.613,0.308,12S5.869,0,12.483,0c3.659,0,6.265,1.436,8.223,3.307L18.392,5.62   c-1.404-1.317-3.307-2.341-5.913-2.341C7.65,3.279,3.873,7.171,3.873,12s3.777,8.721,8.606,8.721c3.132,0,4.916-1.258,6.059-2.401   c0.927-0.927,1.537-2.251,1.777-4.059L12.479,14.265z" />
    </g>
  </svg>
);

export const AuthSeparator = () => {
  return (
    <div className="flex w-full items-center justify-center my-2">
      <div className="bg-zinc-800 h-px w-full" />
      <span className="text-zinc-500 px-3 text-xs uppercase tracking-wider font-semibold">
        OR
      </span>
      <div className="bg-zinc-800 h-px w-full" />
    </div>
  );
};

export function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/dashboard';

  const { signInWithPassword, signInDemo } = useAuth();

  const [email, setEmail] = useState('candidate@apex.ai');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await signInWithPassword(email, password || 'password123', redirectTarget);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to sign in. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleSocialSignIn = (provider: string) => {
    setIsSubmitting(true);
    signInDemo(redirectTarget);
  };

  return (
    <main className="relative md:h-screen md:overflow-hidden lg:grid lg:grid-cols-2 bg-[#000000] text-zinc-100 selection:bg-zinc-100 selection:text-black">
      {/* LEFT: Black & Off-white Ambient Panel with Flowing Paths */}
      <div className="bg-[#080808] relative hidden h-full flex-col border-r border-zinc-850 border-zinc-800/80 p-10 lg:flex overflow-hidden">
        <div className="from-[#000000] absolute inset-0 z-10 bg-gradient-to-t to-transparent opacity-95" />
        
        {/* Top Logo */}
        <div className="z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white border border-zinc-700 flex items-center justify-center overflow-hidden p-0.5 shadow-md">
            <Image
              src="/images/apex-logo.png"
              alt="APEX Logo"
              width={32}
              height={32}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight text-white leading-none">
              APEX
            </span>
            <span className="text-[9.5px] uppercase tracking-widest font-semibold text-zinc-400 mt-1">
              Career Intelligence Platform
            </span>
          </div>
        </div>

        {/* Bottom Testimonial */}
        <div className="z-10 mt-auto pb-4">
          <blockquote className="space-y-3 border-l-2 border-zinc-500 pl-4">
            <p className="text-xl font-light text-zinc-200 leading-snug">
              &ldquo;APEX benchmarked my systems architecture gaps against Tier-1 rubrics and gave me the exact blueprint to pass my Staff SWE loop.&rdquo;
            </p>
            <footer className="font-mono text-xs tracking-wider text-zinc-400 uppercase">
              ~ Staff Systems Architect, Tier-1 Tech
            </footer>
          </blockquote>
        </div>

        {/* Flowing animated lines (Zero-lag pure CSS compositor) */}
        <div className="absolute inset-0">
          <FloatingPaths position={1} />
          <FloatingPaths position={-1} />
        </div>
      </div>

      {/* RIGHT: Login & Sign-in Interface (Crisp Black & Off-White) */}
      <div className="relative flex min-h-screen flex-col justify-center p-6 sm:p-10 lg:p-14 bg-[#000000] overflow-y-auto">
        {/* Subtle monochrome ambient glow */}
        <div
          aria-hidden
          className="absolute inset-0 isolate contain-strict -z-10 opacity-20 pointer-events-none"
        >
          <div className="bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,rgba(255,255,255,0.06)_0,rgba(255,255,255,0.02)_50%,transparent_80%)] absolute top-0 right-0 h-[480px] w-[340px] -translate-y-20 rounded-full blur-2xl" />
        </div>

        {/* Back to Home Button */}
        <Link
          href="/"
          className="absolute top-7 left-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700"
        >
          <ChevronLeftIcon className="size-4" />
          <span>Home</span>
        </Link>

        <div className="mx-auto w-full max-w-sm space-y-5">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 lg:hidden pt-8">
            <div className="w-8 h-8 rounded-full bg-white border border-zinc-700 flex items-center justify-center overflow-hidden p-0.5">
              <Image
                src="/images/apex-logo.png"
                alt="APEX Logo"
                width={28}
                height={28}
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xl font-bold tracking-tight text-white">APEX</p>
          </div>

          {/* Heading */}
          <div className="flex flex-col space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Sign In or Join Now!
            </h1>
            <p className="text-zinc-400 text-sm">
              Login or create your APEX candidate account.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Social Logins */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleSocialSignIn('Google')}
              disabled={isSubmitting}
              className="w-full h-11 px-4 inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-[#0d0d0d] hover:bg-zinc-900 hover:border-zinc-700 text-zinc-200 hover:text-white text-sm font-medium transition-all active:scale-[0.98] cursor-pointer"
            >
              <GoogleIcon className="size-4 me-2.5 shrink-0" />
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => handleSocialSignIn('Apple')}
              disabled={isSubmitting}
              className="w-full h-11 px-4 inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-[#0d0d0d] hover:bg-zinc-900 hover:border-zinc-700 text-zinc-200 hover:text-white text-sm font-medium transition-all active:scale-[0.98] cursor-pointer"
            >
              <AppleIcon className="size-4 me-2.5 shrink-0" />
              Continue with Apple
            </button>
            <button
              type="button"
              onClick={() => handleSocialSignIn('GitHub')}
              disabled={isSubmitting}
              className="w-full h-11 px-4 inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-[#0d0d0d] hover:bg-zinc-900 hover:border-zinc-700 text-zinc-200 hover:text-white text-sm font-medium transition-all active:scale-[0.98] cursor-pointer"
            >
              <GithubIcon className="size-4 me-2.5 shrink-0" />
              Continue with GitHub
            </button>
          </div>

          {/* Separator */}
          <AuthSeparator />

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-zinc-400 text-start text-xs">
              Enter your email address to sign in or create an account
            </p>

            {/* Email input with AtSignIcon */}
            <div className="relative">
              <Input
                placeholder="your.email@example.com"
                className="ps-9 bg-[#0d0d0d] border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white/20"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="text-zinc-400 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3">
                <AtSignIcon className="size-4" aria-hidden="true" />
              </div>
            </div>

            {/* Password input with toggle */}
            <div className="relative">
              <Input
                placeholder="Password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ps-9 pe-10 bg-[#0d0d0d] border-zinc-800 text-white placeholder:text-zinc-500 focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white/20"
              />
              <div className="text-zinc-400 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3">
                <Lock className="size-4" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 end-0 pe-3 flex items-center text-zinc-400 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {/* Crisp Off-White / Black Action Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 px-4 mt-2 inline-flex items-center justify-center rounded-xl bg-white text-black hover:bg-zinc-200 font-semibold text-sm shadow-[0_0_25px_rgba(255,255,255,0.12)] transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer border border-white"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Continue With Email'}</span>
            </button>
          </form>

          {/* Terms Footer */}
          <p className="text-zinc-400 pt-4 text-xs leading-relaxed text-center sm:text-start">
            By clicking continue, you agree to our{' '}
            <Link
              href="#"
              className="text-zinc-200 hover:text-white underline underline-offset-4"
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="#"
              className="text-zinc-200 hover:text-white underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
