import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/finance/dashboard";
import { AppShell } from "@/components/finance/shell";

export const Route = createFileRoute("/")({
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});
