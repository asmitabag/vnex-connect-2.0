"use client";

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function Achievements() {
  // fetch only the signed-in student's achievements
  const q = useQuery({
    queryKey: ["achievements"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("achievements")
        .select("*")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">My Achievements</h1>
        <a className="underline" href="/achievements/new">Add new</a>
      </div>

      {q.isLoading && <div>Loading…</div>}
      {!q.isLoading && (!q.data || q.data.length === 0) && (
        <div className="text-sm text-gray-600">No achievements yet. Click “Add new”.</div>
      )}

      {q.data?.map((a: any) => (
        <div key={a.id} className="border rounded p-3">
          <div className="font-semibold">{a.title}</div>
          <div className="text-sm text-gray-500">{a.date || "-"}</div>
          {a.event && <div className="text-sm">Event: {a.event}</div>}
          {a.result && <div className="text-sm">Result: {a.result}</div>}
          {a.proof_url && (
            <a className="text-blue-600 underline" href={a.proof_url} target="_blank">
              Proof
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
