import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { supabase } from "../../lib/supabase";

const forgotSchema = zod.object({
  email: zod.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
});

type ForgotFormValues = zod.infer<typeof forgotSchema>;

export const ForgotPassword: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (resetError) {
        setError(resetError.message);
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError("Terjadi eror tidak terduga saat mencoba mengirim permintaan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-500">Lupa Password</h1>
          <p className="mt-2 text-sm text-zinc-400">Masukkan email Anda untuk menerima instruksi pemulihan</p>
        </div>

        {success ? (
          <div className="mt-6 rounded-lg bg-emerald-950/50 border border-emerald-800 p-4 text-center">
            <h3 className="text-emerald-400 font-bold">Email Pemulihan Terkirim!</h3>
            <p className="text-xs text-zinc-400 mt-2">
              Silakan periksa kotak masuk email Anda untuk mengeklik tautan atur ulang kata sandi Anda.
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
                  Email Terdaftar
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

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 py-2.5 text-sm font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                {isLoading ? "Memproses..." : "Kirim Tautan Atur Ulang"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500">
              Ingat password Anda?{" "}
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
