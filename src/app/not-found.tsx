import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="px-4 py-20 text-center">
      <h1 className="text-xl font-semibold">This page does not exist</h1>
      <p className="mt-1 mb-5 text-muted">Check the address, or start again from the dashboard.</p>
      <ButtonLink href="/">Go to the dashboard</ButtonLink>
    </main>
  );
}
