import Link from "next/link";
import { Lantern } from "@/components/art";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-20 text-center">
      <Lantern id="nf-lantern" className="h-48 w-16 animate-float" />
      <h1 className="mt-6 text-4xl font-medium">Page not found</h1>
      <p className="mt-2 text-muted">The page you’re looking for may have been moved or archived.</p>
      <Link href="/" className="btn-primary mt-8">Back home</Link>
    </div>
  );
}
