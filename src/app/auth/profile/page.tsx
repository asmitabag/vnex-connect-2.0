"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading,setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      setProfile(data);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div>Loading…</div>;
  if (!profile) return <div>Not signed in.</div>;

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <pre className="bg-gray-50 p-3 rounded border overflow-auto">{JSON.stringify(profile, null, 2)}</pre>
      <button className="border px-3 py-2" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div>
  );
}
