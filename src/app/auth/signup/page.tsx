"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"student" | "faculty" | "hospital">("student");
  const [regNo, setRegNo] = useState("");
  const [err, setErr] = useState("");

  async function submit() {
    setErr("");
    if (!email.endsWith("@vit.ac.in")) return setErr("Use your @vit.ac.in email.");
    const { data, error } = await supabase.auth.signUp({ email, password: pwd });
    if (error) return setErr(error.message);
    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        email,
        full_name: fullName,
        role,
        reg_no: role === "student" ? regNo : null,
      });
      alert("Check email to verify, then sign in.");
    }
  }

  async function googleSignIn() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) alert(error.message);
  }

  return (
    <div className="max-w-md space-y-2">
      <h1 className="text-2xl font-bold">Create account</h1>
      <input className="border p-2 w-full" placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)} />
      <select className="border p-2 w-full" value={role} onChange={e=>setRole(e.target.value as any)}>
        <option value="student">Student</option>
        <option value="faculty">Faculty</option>
        <option value="hospital">Hospital Staff</option>
      </select>
      {role==="student" && <input className="border p-2 w-full" placeholder="Reg No" value={regNo} onChange={e=>setRegNo(e.target.value)} />}
      <input className="border p-2 w-full" placeholder="Email (@vit.ac.in)" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Password" type="password" value={pwd} onChange={e=>setPwd(e.target.value)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Sign up</button>
      {err && <p className="text-red-600">{err}</p>}
      <hr/>
      <button className="border px-3 py-2" onClick={googleSignIn}>Sign in with Google (@vit.ac.in)</button>
    </div>
  );
}
