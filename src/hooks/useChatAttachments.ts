// Whether the chat composer may offer file attachments. Asked once per page; until the server
// answers (or if it can't be reached) attachments are treated as unavailable, so nobody picks a
// file that could only fail when sent.
import { useEffect, useState } from "react";
import { getChatUploadConfig } from "@/app/api/backend/chat";

export const ATTACH_LABEL = "Attach a file";
export const ATTACH_UNAVAILABLE_LABEL = "File attachments aren't available yet";

export function useChatAttachments() {
  const [available, setAvailable] = useState<boolean | null>(null); // null: not known yet
  useEffect(() => {
    let active = true;
    getChatUploadConfig()
      .then((res) => active && setAvailable(res.success === true && res.data?.attachments === true))
      .catch(() => active && setAvailable(false));
    return () => {
      active = false;
    };
  }, []);
  return {
    attachmentsAvailable: available === true,
    attachLabel: available === false ? ATTACH_UNAVAILABLE_LABEL : ATTACH_LABEL,
  };
}
