"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const router = useRouter();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, session) => {
      const u = session?.user?.email || "";
      if (u && !u.endsWith("@vit.ac.in")) {
        await supabase.auth.signOut();
        alert("Only @vit.ac.in allowed.");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit() {
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    if (error) return setErr(error.message);
    router.push("/auth/profile");
  }

  async function googleSignIn() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) alert(error.message);
  }

  return (
    <div className="max-w-md space-y-2">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <input className="border p-2 w-full" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="border p-2 w-full" type="password" placeholder="Password" value={pwd} onChange={e=>setPwd(e.target.value)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Sign in</button>
      {err && <p className="text-red-600">{err}</p>}
      <hr/>
      <button className="border px-3 py-2" onClick={googleSignIn}>Sign in with Google</button>
    </div>
  );
}
