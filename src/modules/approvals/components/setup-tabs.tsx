import { Tabs } from "@/components/ui/tabs";

export function SetupTabs() {
  return (
    <Tabs label="Approval setup" items={[
      { href: "/approval-setup", label: "Workflows" },
      { href: "/approval-setup/running", label: "Running approvals" },
    ]} />
  );
}
