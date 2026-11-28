"use client";

import { useState, type ComponentProps } from "react";

type Props = Omit<ComponentProps<"input">, "type" | "className" | "children"> & {
  label: string;
};

export default function FilePicker({ label, onChange, ...input }: Props) {
  const [names, setNames] = useState<string[]>([]);

  return (
    <label className="flex min-w-0 cursor-pointer flex-wrap items-center gap-x-3 gap-y-2 has-[:disabled]:cursor-default has-[:disabled]:opacity-60">
      <span className="relative inline-flex rounded border border-neutral-500 px-3 py-2 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2">
        {label}
        <input
          {...input}
          type="file"
          aria-label={label}
          className="absolute inset-0 h-full w-full cursor-inherit opacity-0"
          onChange={(event) => {
            setNames(Array.from(event.currentTarget.files ?? [], (file) => file.name));
            onChange?.(event);
          }}
        />
      </span>
      {names.length > 0 && <span className="min-w-0 break-all" aria-live="polite">{names.join(", ")}</span>}
    </label>
  );
}
