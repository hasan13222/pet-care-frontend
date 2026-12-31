import Link from "next/link";
import { Button } from "@/components/ui/button";

/** A page that only has a message, with a way back. */
const StatusPage = ({ title, message }: { title: string; message: string }) => (
  <main className="mx-auto flex min-h-[70svh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
    <h1 className="text-2xl font-semibold">{title}</h1>
    <p className="text-muted">{message}</p>
    <Button asChild className="mt-3">
      <Link href="/">Go to Home</Link>
    </Button>
  </main>
);

export default StatusPage;
