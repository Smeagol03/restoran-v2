import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { supabase } from "../../lib/supabase";
import { Turnstile } from "../../components/ui/Turnstile";

const registerSchema = zod
  .object({
    fullName: zod.string().min(3, "Nama lengkap minimal 3 karakter"),
    email: zod.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
    password: zod.string().min(6, "Password minimal 6 karakter"),
    confirmPassword: zod.string().min(6, "Konfirmasi password minimal 6 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

type RegisterFormValues = zod.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    if (!turnstileToken) {
      setError("Silakan selesaikan verifikasi keamanan (Turnstile).");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName, // Metadata ini akan diambil oleh trigger database
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError("Terjadi eror tidak terduga saat melakukan pendaftaran.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-500">ROMS v2.0</h1>
          <p className="mt-2 text-sm text-zinc-400">Daftar akun baru untuk mulai memesan</p>
        </div>

        {success ? (
          <div className="mt-6 rounded-lg bg-emerald-950/50 border border-emerald-800 p-4 text-center">
            <h3 className="text-emerald-400 font-bold">Pendaftaran Berhasil!</h3>
            <p className="text-xs text-zinc-400 mt-2">
              Silakan periksa kotak masuk email Anda untuk melakukan verifikasi akun sebelum masuk.
            </p>
            <Link
              to="/auth/login"
              className="mt-4 inline-block w-full rounded-lg bg-emerald-600 py-2 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              Kembali ke Halaman Masuk
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-6 rounded-lg bg-red-950/50 border border-red-800 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  {...register("fullName")}
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  placeholder="Nama Lengkap Anda"
                />
                {errors.fullName && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.fullName.message}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Email
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  placeholder="nama@email.com"
                />
                {errors.email && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.email.message}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Password
                </label>
                <input
                  type="password"
                  {...register("password")}
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  placeholder="Min. 6 karakter"
                />
                {errors.password && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.password.message}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  {...register("confirmPassword")}
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  placeholder="Ulangi password"
                />
                {errors.confirmPassword && (
                  <span className="text-xs text-red-500 mt-1 block">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>

              {/* Turnstile */}
              <Turnstile onTokenChange={setTurnstileToken} />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 py-2.5 text-sm font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                {isLoading ? "Memproses..." : "Daftar Akun Baru"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500">
              Sudah memiliki akun?{" "}
              <Link to="/auth/login" className="text-amber-500 hover:underline font-semibold">
                Masuk Sekarang
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};
