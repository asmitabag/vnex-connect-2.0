"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/** ───────── Types ───────── */
type Role = "student" | "faculty" | "hospital";
interface Profile {
  id: string;
  full_name?: string | null;
  role?: Role | null;
}

interface ClinicSlot {
  id: number;
  staff_id: string;
  date: string;         // YYYY-MM-DD
  start_time: string;   // HH:MM
  end_time: string;     // HH:MM
  capacity: number;
}

interface ClinicBooking {
  id: number;
  slot_id: number;
  student_id: string;
  status: "booked" | "cancelled";
  created_at: string;
}

interface AnimalReport {
  id: number;
  reporter_id: string;
  image_url: string | null;
  location: string | null;
  status: "open" | "resolved";
  created_at: string;
}

/** ───────── Page ───────── */
export default function Medical() {
  // who am I?
  const [me, setMe] = useState<Profile | null>(null);

  // clinic slots & bookings
  const [slots, setSlots] = useState<ClinicSlot[]>([]);
  const [myBookings, setMyBookings] = useState<ClinicBooking[]>([]);

  // create-slot form (staff)
  const [date, setDate] = useState<string>("");
  const [startTime, setStart] = useState<string>("10:00");
  const [endTime, setEnd] = useState<string>("12:00");
  const [capacity, setCap] = useState<number>(1);

  // animal reports
  const [animals, setAnimals] = useState<AnimalReport[]>([]);
  const [animalImg, setAnimalImg] = useState<File | null>(null);
  const [animalLoc, setAnimalLoc] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      // profile
      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      setMe(prof as Profile | null);

      // clinic slots (everyone can read)
      const { data: slotRows } = await supabase
        .from("clinic_slots")
        .select("*")
        .order("date", { ascending: true })
        .order("start_time", { ascending: true });
      setSlots((slotRows ?? []) as ClinicSlot[]);

      // my bookings (RLS will scope to me)
      const { data: bookingRows } = await supabase
        .from("clinic_bookings")
        .select("*")
        .order("created_at", { ascending: false });
      setMyBookings((bookingRows ?? []) as ClinicBooking[]);

      // animal reports (hospital staff see all; students may see all or only open depending on RLS)
      const { data: arRows } = await supabase
        .from("animal_reports")
        .select("*")
        .order("created_at", { ascending: false });
      setAnimals((arRows ?? []) as AnimalReport[]);
    })();
  }, []);

  /** Upload helper for animal image */
  async function uploadAnimal(): Promise<string | null> {
    if (!animalImg) return null;
    const path = `animals/${Date.now()}_${animalImg.name}`;
    const { error } = await supabase.storage.from("vnex-files").upload(path, animalImg);
    if (error) throw error;
    const { data } = supabase.storage.from("vnex-files").getPublicUrl(path);
    return data.publicUrl ?? null;
  }

  /** Staff: create clinic slot */
  async function createSlot() {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return alert("Sign in first.");
    if (me?.role !== "hospital") return alert("Only hospital staff can create slots.");

    const { error } = await supabase.from("clinic_slots").insert({
      staff_id: user.id,
      date,
      start_time: startTime,
      end_time: endTime,
      capacity,
    });
    if (error) return alert(error.message);

    // refresh slots
    const { data: slotRows } = await supabase
      .from("clinic_slots")
      .select("*")
      .order("date", { ascending: true })
      .order("start_time", { ascending: true });
    setSlots((slotRows ?? []) as ClinicSlot[]);

    // reset form
    setDate("");
    setStart("10:00");
    setEnd("12:00");
    setCap(1);
  }

  /** Student: book a slot */
  async function book(slotId: number) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return alert("Sign in first.");

    const { error } = await supabase
      .from("clinic_bookings")
      .insert({ slot_id: slotId, student_id: user.id, status: "booked" });
    if (error) return alert(error.message);

    // refresh bookings
    const { data: bookingRows } = await supabase
      .from("clinic_bookings")
      .select("*")
      .order("created_at", { ascending: false });
    setMyBookings((bookingRows ?? []) as ClinicBooking[]);

    alert("Booked ✔");
  }

  /** Student: report injured animal */
  async function reportAnimal() {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return alert("Sign in first.");

    const image_url = await uploadAnimal();
    const { error } = await supabase
      .from("animal_reports")
      .insert({
        reporter_id: user.id,
        image_url,
        location: animalLoc || null,
        status: "open",
      });
    if (error) return alert(error.message);

    // refresh list
    const { data: arRows } = await supabase
      .from("animal_reports")
      .select("*")
      .order("created_at", { ascending: false });
    setAnimals((arRows ?? []) as AnimalReport[]);

    // reset form
    setAnimalImg(null);
    setAnimalLoc("");
    alert("Reported ✔");
  }

  /** Staff: mark report resolved */
  async function resolveAnimal(id: number) {
    if (me?.role !== "hospital") return;
    const { error } = await supabase
      .from("animal_reports")
      .update({ status: "resolved" })
      .eq("id", id);
    if (error) return alert(error.message);
    setAnimals(prev => prev.map(a => (a.id === id ? { ...a, status: "resolved" } : a)));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Medical</h1>

      {/* ── Clinic Slots & Booking ── */}
      <section className="space-y-2">
        <h2 className="font-semibold text-lg">Clinic Slots</h2>

        {me?.role === "hospital" && (
          <div className="border rounded p-3 flex flex-col gap-2">
            <div className="font-semibold">Create Slot (Hospital staff)</div>
            <input
              type="date"
              className="border p-2"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <div className="flex gap-2">
              <input
                type="time"
                className="border p-2"
                value={startTime}
                onChange={(e) => setStart(e.target.value)}
              />
              <input
                type="time"
                className="border p-2"
                value={endTime}
                onChange={(e) => setEnd(e.target.value)}
              />
              <input
                type="number"
                className="border p-2 w-24"
                value={capacity}
                onChange={(e) => setCap(Number(e.target.value))}
                min={1}
              />
            </div>
            <button className="bg-black text-white px-3 py-2 rounded" onClick={createSlot}>
              Add Slot
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-3">
          {slots.map((s) => (
            <div key={s.id} className="border rounded p-3">
              <div className="font-semibold">
                {s.date} • {s.start_time}–{s.end_time}
              </div>
              <div className="text-sm text-gray-500">Capacity: {s.capacity}</div>
              {me?.role !== "hospital" && (
                <button className="border px-3 py-1 mt-2" onClick={() => book(s.id)}>
                  Book
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Animal Reports ── */}
      <section className="space-y-2">
        <h2 className="font-semibold text-lg">Animal Injury Reports</h2>

        <div className="border rounded p-3 flex flex-col gap-2">
          <div className="font-semibold">Report injured animal (Students)</div>
          <input type="file" onChange={(e) => setAnimalImg(e.target.files?.[0] ?? null)} />
          <input
            className="border p-2"
            placeholder="Location details"
            value={animalLoc}
            onChange={(e) => setAnimalLoc(e.target.value)}
          />
          <button className="bg-black text-white px-3 py-2 rounded" onClick={reportAnimal}>
            Submit
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {animals.map((a) => (
            <div key={a.id} className="border rounded p-3">
              <div className="text-sm text-gray-500">
                {new Date(a.created_at).toLocaleString()}
              </div>
              {a.image_url && <img src={a.image_url} className="mt-2 rounded" alt="animal" />}
              <div className="mt-2">Location: {a.location || "-"}</div>
              <div>
                Status: <b>{a.status}</b>
              </div>
              {me?.role === "hospital" && a.status !== "resolved" && (
                <button
                  className="border px-3 py-1 mt-2"
                  onClick={() => resolveAnimal(a.id)}
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
