import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">
        <Link href="/" className="text-accent hover:underline">
          Back to the leaderboard
        </Link>
      </p>
    </div>
  );
}
