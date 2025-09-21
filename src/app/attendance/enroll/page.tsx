"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { loadModels, videoDescriptor } from "@/lib/face";

export default function Enroll() {
  const v = useRef<HTMLVideoElement>(null);
  const [msg, setMsg] = useState("Allow camera, center face");

  useEffect(() => {
    (async () => {
      await loadModels();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (v.current) { v.current.srcObject = stream; await v.current.play(); }
    })().catch(e => setMsg("Camera error: " + e.message));

    return () => {
      const s = v.current?.srcObject as MediaStream | undefined;
      s?.getTracks()?.forEach(t => t.stop());
    };
  }, []);

  async function save() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Sign in first");

    const desc = await videoDescriptor(v.current!);
    if (!desc) return setMsg("No face detected");

    const embedding = Array.from(desc);
    const { error } = await supabase
      .from("face_embeddings")
      .upsert({ user_id: user.id, embedding, dim: embedding.length });

    if (error) return setMsg(error.message);
    setMsg("Enrolled!");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">Face Enrollment</h1>
      <video ref={v} className="w-full rounded border" />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={save}>Enroll</button>
      <div>{msg}</div>
    </div>
  );
}
