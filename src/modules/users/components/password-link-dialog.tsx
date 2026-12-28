"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert } from "@/components/ui/states";
import type { PasswordLink } from "@/modules/users/api";
import { formatDateTime } from "@/utils/format";

/** The only time this link can be seen: the API stores just its hash. */
export function PasswordLinkDialog({ name, link, onClose }: {
  name: string; link: PasswordLink | null; onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!link) {
    return (
      <Dialog title={`${name} can sign in`} onClose={onClose}
        description="This person already has a Clayox account, so no password link is needed. They sign in with their usual password.">
        <div className="flex justify-end"><Button look="primary" onClick={onClose}>Done</Button></div>
      </Dialog>
    );
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setFailed(true); // not allowed: the person can still select the text
    }
  }

  return (
    <Dialog title="Send this password link" onClose={onClose}
      description={<>Send it to {name} yourself. They use it to choose their password.</>}>
      <label className="mb-1 block text-sm font-semibold" htmlFor="password-link">
        One-time link
      </label>
      <textarea id="password-link" data-autofocus readOnly rows={3} value={link.url}
        onFocus={(event) => event.target.select()}
        className="w-full rounded-md border border-field bg-canvas px-3 py-2 text-sm break-all" />
      <p className="mt-1 text-sm text-muted">Works once, until {formatDateTime(link.expires_at)}.</p>
      <Alert tone="warn" className="mt-3">
        You cannot see this link again after closing. Anyone who has it can set the password.
      </Alert>
      {failed && <p role="alert" className="mt-2 text-sm">Copying is not allowed here. Select the link and copy it.</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onClose}>Close</Button>
        <Button look="primary" onClick={() => copy(link.url)}
          icon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}>
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
    </Dialog>
  );
}
