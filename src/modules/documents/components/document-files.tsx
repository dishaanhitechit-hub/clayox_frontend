"use client";

import { Paperclip } from "lucide-react";
import { useRef, useState } from "react";

import { Table } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import type { Attachment } from "@/modules/documents/api";
import {
  useAddAttachment, useAttachments, useDownloadAttachment, useRemoveAttachment,
} from "@/modules/documents/hooks";
import { saveFile } from "@/utils/save-file";
import { formatDateTime, formatSize } from "@/utils/format";

export function DocumentFiles({ documentId, canEdit }: { documentId: string; canEdit: boolean }) {
  const query = useAttachments(documentId);
  const add = useAddAttachment(documentId);
  const remove = useRemoveAttachment(documentId);
  const download = useDownloadAttachment(documentId);
  const toast = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const [removing, setRemoving] = useState<Attachment | null>(null);
  const files = query.data;

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      await add.mutateAsync(file);
      toast.done(`${file.name} added.`);
    } catch (error) {
      toast.failed(error);
    }
  }

  async function open(file: Attachment) {
    try {
      saveFile(await download.mutateAsync(file.id), file.file_name);
    } catch (error) {
      toast.failed(error);
    }
  }

  return (
    <Section title="Files" actions={canEdit && (
      <>
        <input ref={picker} type="file" hidden aria-label="File to add"
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = ""; // so the same file can be chosen again
          }} />
        <Button busy={add.isPending} icon={<Paperclip className="size-4" aria-hidden />}
          onClick={() => picker.current?.click()}>{add.isPending ? "Adding…" : "Add file"}</Button>
      </>
    )}>
      {!files && query.isPending && <Loading />}
      {!files && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {files?.length === 0 && <EmptyState title="No files" />}
      {files && files.length > 0 && (
        <Table caption="Files" rows={files} rowKey={(file) => file.id} columns={[
          {
            header: "File", cell: (file) => (
              <>
                <button type="button" onClick={() => open(file)} title="Download"
                  className="text-left font-semibold break-all text-brand hover:underline">
                  {file.file_name}
                </button>
                <span className="block text-sm text-muted">{formatSize(file.size)}</span>
              </>
            ),
          },
          {
            header: "Added", wide: true, cell: (file) => (
              <>
                {file.uploaded_by.full_name}
                <span className="block text-sm text-muted">{formatDateTime(file.created_at)}</span>
              </>
            ),
          },
          { header: "Revision", wide: true, cell: (file) => file.revision_no },
          ...(canEdit ? [{
            header: "Action", align: "right" as const, cell: (file: Attachment) => (
              <Button look="quiet" aria-label={`Remove ${file.file_name}`}
                onClick={() => setRemoving(file)}>Remove</Button>
            ),
          }] : []),
        ]} />
      )}
      {removing && (
        <ConfirmDialog title={`Remove ${removing.file_name}?`} confirm="Remove" danger
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await remove.mutateAsync(removing.id);
            toast.done("File removed.");
          }}>
          Nobody can open it here any more. The history keeps a note that it was there.
        </ConfirmDialog>
      )}
    </Section>
  );
}
