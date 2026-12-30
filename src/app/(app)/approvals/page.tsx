import type { Metadata } from "next";

import { Inbox } from "@/modules/approvals/components/inbox";

export const metadata: Metadata = { title: "Approvals" };

// Not inside CompanyPage: the inbox covers all companies of the person.
export default function Page() {
  return <Inbox />;
}
