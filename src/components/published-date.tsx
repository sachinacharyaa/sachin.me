"use client";

import { formatDate } from "@/lib/utils";
import { useEffect, useState } from "react";

export function PublishedDate({ date }: { date: string }) {
  const [label, setLabel] = useState(() => formatDate(date));

  useEffect(() => {
    setLabel(formatDate(date));
  }, [date]);

  return (
    <time
      dateTime={date}
      suppressHydrationWarning
      className="font-sans text-sm text-neutral-600 dark:text-neutral-400"
    >
      {label}
    </time>
  );
}
