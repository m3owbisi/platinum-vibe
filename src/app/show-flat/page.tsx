import Link from "next/link";
import { BHKS } from "@/lib/tours";

// Relative to /show-flat/ itself: Link resolves against the location, not the portable <base>.
export default function ShowFlat() {
  return (
    <main className="tour-pick">
      <h1>Show Flat</h1>
      <nav aria-label="BHK">
        {BHKS.map((b) => <Link key={b.id} href={`${b.id}/`} prefetch={false}>{b.label}</Link>)}
      </nav>
    </main>
  );
}
