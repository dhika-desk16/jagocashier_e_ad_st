
import { useState, type FormEvent } from 'react';
import {
    Eye,
    EyeOff,
    LockKeyhole,
    UserRound,
} from 'lucide-react';

import loginBackground from '@/assets/images/login_bg_4.jpg';
import logoMark from '@/assets/images/logo_secondary.svg';
import { useAuth } from '@/features/auth/useAuth';

export default function LoginPage() {
    const { login } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            await login({ username, password });
        } catch (error: unknown) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'response' in error
            ) {
                const response = (
                    error as {
                        response?: {
                            data?: {
                                message?: string;
                            };
                        };
                    }
                ).response;

                setError(
                    response?.data?.message ??
                    'Username atau password salah.'
                );
            } else {
                setError('Tidak dapat terhubung ke server.');
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="flex min-h-screen w-full bg-white">

            <section
                className="relative hidden min-h-screen w-[66.67%] overflow-hidden bg-cover bg-center bg-no-repeat lg:flex"
                style={{
                    backgroundImage: `url(${loginBackground})`,
                }}
            >
           
                {/* <div className="absolute inset-0 bg-black/[0.04]" /> */}
            </section>

            <section className="flex min-h-screen w-full items-center justify-center px-6 py-12 lg:w-[33.33%] lg:px-10">

                <div className="w-full max-w-[310px]">

                    <div className="mb-9 flex flex-col items-center">

                        <div
                            className="mb-5 h-[48px] w-[48px] bg-[#ff8f44]"
                            style={{
                                mask: `url("${logoMark}") center / contain no-repeat`,
                                WebkitMask: `url("${logoMark}") center / contain no-repeat`,
                                maskMode: 'alpha',
                            }}
                        />

                        <h2 className="text-[25px] font-semibold tracking-tight text-[#171717]">
                            JagoCashier
                        </h2>

                        <p className="mt-1.5 text-[13px] text-[#929292]">
                            Masuk untuk melanjutkan
                        </p>

                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-[14px]"
                    >

                        <div className="relative">
                            <UserRound
                                size={19}
                                strokeWidth={1.7}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#858585]"
                            />

                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                placeholder="Username"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                required
                                disabled={isSubmitting}
                                className="h-[44px] w-full border border-[#dedede] bg-[#fafafa] pl-10 pr-3 text-[14px] text-[#333] outline-none transition focus:border-[#ff812d] focus:bg-white disabled:opacity-60"
                            />
                        </div>

                        <div className="relative">
                            <LockKeyhole
                                size={19}
                                strokeWidth={1.7}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#858585]"
                            />

                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                                disabled={isSubmitting}
                                className="h-[44px] w-full border border-[#dedede] bg-[#fafafa] pl-10 pr-11 text-[14px] text-[#333] outline-none transition focus:border-[#ff812d] focus:bg-white disabled:opacity-60"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((previous) => !previous)}
                                aria-label={
                                    showPassword
                                        ? 'Sembunyikan password'
                                        : 'Tampilkan password'
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#858585] transition hover:text-[#ff781f]"
                            >
                                {showPassword ? (
                                    <EyeOff size={19} strokeWidth={1.7} />
                                ) : (
                                    <Eye size={19} strokeWidth={1.7} />
                                )}
                            </button>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="text-[12px] leading-relaxed text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                !username.trim() ||
                                !password
                            }
                            className="mt-1 h-[34px] w-full bg-[#ff852e] text-[13px] font-semibold text-white transition hover:bg-[#f47720] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? 'Memproses...' : 'Masuk'}
                        </button>

                    </form>
                </div>
            </section>
        </main>
    );
}
