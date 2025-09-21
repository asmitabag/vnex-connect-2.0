"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewAchievement() {
  const [title, setTitle] = useState("");
  const [event, setEvent] = useState("");
  const [result, setResult] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [date, setDate] = useState("");

  async function submit() {
    // must be signed in; RLS allows students to insert their own rows
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Please sign in first.");

    if (!title.trim()) return alert("Title is required.");

    const { error } = await supabase.from("achievements").insert({
      student_id: user.id,
      title,
      event: event || null,
      result: result || null,
      proof_url: proofUrl || null,
      date: date || null,
    });

    if (error) return alert(error.message);

    alert("Achievement saved!");
    // clear form
    setTitle("");
    setEvent("");
    setResult("");
    setProofUrl("");
    setDate("");
  }

  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-2xl font-bold">New Achievement</h1>

      <input
        className="border p-2 w-full"
        placeholder="Title (e.g., Hackathon Winner)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        className="border p-2 w-full"
        placeholder="Event/Context (e.g., IEEE Hackathon 2025)"
        value={event}
        onChange={(e) => setEvent(e.target.value)}
      />

      <input
        className="border p-2 w-full"
        placeholder="Result/Outcome (e.g., 1st Place)"
        value={result}
        onChange={(e) => setResult(e.target.value)}
      />

      <input
        className="border p-2 w-full"
        placeholder="Proof URL (drive/certificate link)"
        value={proofUrl}
        onChange={(e) => setProofUrl(e.target.value)}
      />

      <input
        type="date"
        className="border p-2 w-full"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>
        Save
      </button>
    </div>
  );
}
