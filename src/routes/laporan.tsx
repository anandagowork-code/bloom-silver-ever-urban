import { createFileRoute } from "@tanstack/react-router";
import { ReportsScreen } from "@/components/finance/reports-screen";
import { AppShell } from "@/components/finance/shell";

export const Route = createFileRoute("/laporan")({
  component: () => (
    <AppShell>
      <ReportsScreen />
    </AppShell>
  ),
});
