import "./globals.css";
import Providers from "./providers";
import Link from "next/link";

export const metadata = { title: "VNEX Connect" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <nav className="flex flex-wrap gap-4 p-3 border-b">
            <Link href="/">Home</Link>
            <Link href="/auth/signin">Sign in</Link>
            <Link href="/auth/signup">Sign up</Link>
            <Link href="/events">Events</Link>
            <Link href="/complaints">Complaints</Link>
            <Link href="/lost-found">Lost & Found</Link>
            <Link href="/cabs">Cabs</Link>
            <Link href="/notes">Notes</Link>
            <Link href="/attendance">Attendance</Link>
            <Link href="/office-hours">Office Hours</Link>
            <Link href="/medical">Medical</Link>
            <Link href="/achievements">Achievements</Link>
          </nav>
          <main className="p-4 max-w-6xl mx-auto">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
