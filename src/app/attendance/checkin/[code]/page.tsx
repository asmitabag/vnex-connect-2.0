"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { loadModels, videoDescriptor, cosine } from "@/lib/face";

function parseGeo(g?: string | null) {
  if (!g) return null;
  const [a, b, c] = g.split(",").map(s => s.trim());
  const lat = parseFloat(a), lon = parseFloat(b), r = parseFloat(c);
  if (Number.isFinite(lat) && Number.isFinite(lon) && Number.isFinite(r)) return { lat, lon, r };
  return null;
}

function dist(a: number, b: number, c: number, d: number) {
  const R = 6371000, toR = (x: number) => x * Math.PI / 180;
  const d1 = toR(c - a), d2 = toR(d - b);
  const A = Math.sin(d1 / 2) ** 2 + Math.cos(toR(a)) * Math.cos(toR(c)) * Math.sin(d2 / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(A));
}

export default function Checkin() {
  const { code } = useParams<{ code: string }>();
  const v = useRef<HTMLVideoElement>(null);
  const [msg, setMsg] = useState("Loading…");
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    (async () => {
      await loadModels();

      const { data } = await supabase
        .from("class_sessions")
        .select("*")
        .eq("qr_secret", code)
        .maybeSingle();

      if (!data) return setMsg("Invalid code");
      setSession(data);

      const s = await navigator.mediaDevices.getUserMedia({ video: true });
      if (v.current) { v.current.srcObject = s; await v.current.play(); }
      setMsg("Align face and click Check-in");
    })().catch(e => setMsg(e.message));

    return () => {
      const s = v.current?.srcObject as MediaStream | undefined;
      s?.getTracks()?.forEach(t => t.stop());
    };
  }, [code]);

  async function go() {
    try {
      const now = new Date();
      if (now < new Date(session.starts_at) || now > new Date(session.ends_at))
        return setMsg("Not in session window");

      const gf = parseGeo(session.geofence);
      if (gf && navigator.geolocation) {
        setMsg("Checking location…");
        const pos = await new Promise<GeolocationPosition>((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 8000 })
        );
        const d = dist(gf.lat, gf.lon, pos.coords.latitude, pos.coords.longitude);
        if (d > gf.r) return setMsg(`Outside geofence (${Math.round(d)}m > ${gf.r}m)`);
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setMsg("Sign in first");

      const { data: emb } = await supabase.from("face_embeddings").select("*").eq("user_id", user.id).maybeSingle();
      if (!emb) return setMsg("Enroll face first");

      const desc = await videoDescriptor(v.current!);
      if (!desc) return setMsg("No face detected");

      const sim = cosine(Array.from(desc), emb.embedding);
      const threshold = 0.55; // tweak if needed
      if (sim < threshold) return setMsg(`No match (${sim.toFixed(3)} < ${threshold})`);

      const { error } = await supabase.from("attendance").insert({
        session_id: session.id,
        student_id: user.id,
        similarity: sim
      });
      if ((error as any)?.code === "23505") return setMsg("Already checked in");
      if (error) return setMsg(error.message);

      setMsg("Present ✔");
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">Check-in</h1>
      <div className="text-sm">Code: <span className="font-mono">{code}</span></div>
      <video ref={v} className="w-full rounded border" />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={go}>Check-in</button>
      <div>{msg}</div>
    </div>
  );
}
