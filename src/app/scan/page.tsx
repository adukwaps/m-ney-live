import { getScanSession } from "@/lib/scan-auth";
import { ScanConsoleClient } from "@/components/ScanConsoleClient";

export const dynamic = "force-dynamic";

export default async function ScanPage() {
  const session = await getScanSession();

  return (
    <main className="min-h-screen bg-[#050507] text-[#f4f4f6]">
      <ScanConsoleClient initialAuthenticated={session.authenticated} />
    </main>
  );
}
