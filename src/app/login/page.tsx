"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type LoginResponse = {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  accessToken?: string; // optional if you also set httpOnly cookie
  message?: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? ""; // e.g. https://api.yourdomain.com

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // include cookies so server can set an HttpOnly session/JWT cookie
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        // try to read error payload
        let message = `Login failed (${res.status})`;
        try {
          const j = await res.json();
          message = j?.message ?? j?.error ?? message;
        } catch {
          /* ignore */
        }
        throw new Error(message);
      }

      const data: LoginResponse = await res.json();

      // If your backend sets HttpOnly cookie, you don't need to store the token.
      // If you also return user info, you can cache it for quick UI usage (optional):
      if (data?.user) {
        localStorage.setItem("me", JSON.stringify(data.user));
      }

      router.replace("/"); 
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center text-green-950">
          EMR Login
        </h1>

        {error && (
          <p className="mb-4 text-red-600 text-center font-medium">{error}</p>
        )}

        <input
          type="username"
          placeholder="Username"
          value={username}
          autoComplete="username"
          onChange={(e) => setUsername(e.target.value)}
          required
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full px-4 py-2 mb-6 border border-gray-300 rounded-md"
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white py-2 rounded-md ${
            loading ? "bg-gray-400" : "bg-green-950 hover:bg-green-800"
          }`}
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <div className="mt-3 text-right">
          <Link
            href="/forgot-password"
            className="text-sm text-green-900 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <p className="mt-4 text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-green-950 font-medium hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}