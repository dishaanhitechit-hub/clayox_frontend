"use client";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Ellipsis } from "lucide-react";

/** Actions that are needed now and then. Draws nothing when there are none. */
export function MoreMenu({ items }: {
  items: (false | { label: string; onClick: () => void })[];
}) {
  const shown = items.filter((item) => item !== false);
  if (shown.length === 0) return null;
  return (
    <Menu>
      <MenuButton aria-label="More actions"
        className="inline-flex size-10 items-center justify-center rounded-md text-muted hover:bg-canvas hover:text-ink lg:size-9">
        <Ellipsis className="size-5" aria-hidden />
      </MenuButton>
      <MenuItems anchor={{ to: "bottom end", gap: 4 }}
        className="z-30 min-w-44 rounded-md border border-line bg-surface p-1 shadow-lg outline-none">
        {shown.map(({ label, onClick }) => (
          <MenuItem key={label}>
            {/* The closing menu takes the focus back first, so that a dialog can then have it. */}
            <button type="button" onClick={() => { setTimeout(onClick, 30); }}
              className="block w-full rounded px-3 py-2 text-left text-sm data-focus:bg-canvas">{label}</button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
