import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { supabase } from "../../lib/supabase";

const resetSchema = zod
  .object({
    password: zod.string().min(6, "Password baru minimal 6 karakter"),
    confirmPassword: zod.string().min(6, "Konfirmasi password minimal 6 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

type ResetFormValues = zod.infer<typeof resetSchema>;

export const ResetPassword: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (values: ResetFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (updateError) {
        setError(updateError.message);
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError("Terjadi eror tidak terduga saat mencoba mengatur ulang kata sandi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-500">Kata Sandi Baru</h1>
          <p className="mt-2 text-sm text-zinc-400">Atur ulang kata sandi baru untuk akun Anda</p>
        </div>

        {success ? (
          <div className="mt-6 rounded-lg bg-emerald-950/50 border border-emerald-800 p-4 text-center">
            <h3 className="text-emerald-400 font-bold">Kata Sandi Berhasil Diperbarui!</h3>
            <p className="text-xs text-zinc-400 mt-2">
              Kata sandi Anda telah berhasil diubah. Silakan masuk kembali menggunakan kata sandi baru Anda.
            </p>
            <Link
              to="/auth/login"
              className="mt-4 inline-block w-full rounded-lg bg-emerald-600 py-2 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              Masuk Sekarang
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
                  Password Baru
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
                  Ulangi Password
                </label>
                <input
                  type="password"
                  {...register("confirmPassword")}
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  placeholder="Konfirmasi password baru"
                />
                {errors.confirmPassword && (
                  <span className="text-xs text-red-500 mt-1 block">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 py-2.5 text-sm font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                {isLoading ? "Memproses..." : "Perbarui Kata Sandi"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
