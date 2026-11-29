import { createFileRoute } from "@tanstack/react-router";
import { HistoryScreen } from "@/components/finance/history-screen";
import { AppShell } from "@/components/finance/shell";

export const Route = createFileRoute("/riwayat")({
  component: () => (
    <AppShell>
      <HistoryScreen />
    </AppShell>
  ),
});
