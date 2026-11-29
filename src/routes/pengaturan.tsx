import { createFileRoute } from "@tanstack/react-router";
import { SettingsScreen } from "@/components/finance/settings-screen";
import { AppShell } from "@/components/finance/shell";

export const Route = createFileRoute("/pengaturan")({
  component: () => (
    <AppShell>
      <SettingsScreen />
    </AppShell>
  ),
});
