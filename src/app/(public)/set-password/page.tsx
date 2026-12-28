import type { Metadata } from "next";

import { SetPassword } from "@/modules/authentication/components/set-password";

export const metadata: Metadata = { title: "Choose your password" };

export default function Page() {
  return <SetPassword />;
}
