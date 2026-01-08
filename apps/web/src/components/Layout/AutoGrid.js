"use client";

import clsx from "clsx";

export default function AutoGrid({
  children,
  className,
  gap = "1rem",
  style,
}) {
  return (
    <div
      className={clsx("auto-grid", className)}
      style={{ gap, ...style }}
    >
      {children}
    </div>
  );
}
