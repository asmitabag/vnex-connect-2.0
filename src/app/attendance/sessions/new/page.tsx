"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

function code(n = 8) {
  const C = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: n }, () => C[Math.floor(Math.random() * C.length)]).join("");
}

export default function NewSession() {
  const [courseId, setCourseId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [room, setRoom] = useState("");
  const [starts, setStarts] = useState("");
  const [ends, setEnds] = useState("");
  const [geofence, setGeo] = useState(""); // "lat,lon,radiusM"
  const [secret, setSecret] = useState(code());

  async function submit() {
    const { error } = await supabase.from("class_sessions").insert({
      course_id: Number(courseId),
      title,
      room,
      starts_at: new Date(starts).toISOString(),
      ends_at: new Date(ends).toISOString(),
      geofence,
      qr_secret: secret,
    });
    if (error) return alert(error.message);
    alert("Session created");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">New Class Session</h1>
      <input className="border p-2 w-full" placeholder="Course ID (number)" value={courseId} onChange={e => setCourseId(e.target.value as any)} />
      <input className="border p-2 w-full" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Room" value={room} onChange={e => setRoom(e.target.value)} />
      <input type="datetime-local" className="border p-2 w-full" value={starts} onChange={e => setStarts(e.target.value)} />
      <input type="datetime-local" className="border p-2 w-full" value={ends} onChange={e => setEnds(e.target.value)} />
      <input className="border p-2 w-full" placeholder='Geofence "lat,lon,radiusM" (optional)' value={geofence} onChange={e => setGeo(e.target.value)} />
      <div className="border p-2">Code: <b className="font-mono">{secret}</b></div>
      <a className="underline" href={`/attendance/checkin/${secret}`} target="_blank">Open Check-in Link</a>
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Create</button>
    </div>
  );
}
