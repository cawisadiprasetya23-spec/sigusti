"use client";

import { Card } from "react-bootstrap";
import clsx from "clsx";

export default function StatCard({
  title,
  badge,
  value,
  iconClass,
  accent = "primary",
  variant = "gradient",
  titleColor = "dark",
  titleSize = "sm",
  mini = true, // default mini
}) {
  const titleSizeClass =
    titleSize === "sm" ? "fs-6" : titleSize === "lg" ? "fs-4" : "fs-5";

  return (
    <Card
      className={clsx(
        "shadow-sm border-0 h-100 rounded-3",
        variant === "gradient" && `bg-${accent}-gradient`,
        variant === "soft" && `bg-${accent}-subtle text-${accent}`,
        variant === "solid" && `bg-${accent} text-white`
      )}
      style={{
        minHeight: mini ? "90px" : "120px",
      }}
    >
      <Card.Body className={mini ? "p-2" : "p-3"}>
        <div className={clsx(titleSizeClass, `text-${titleColor}`, "fw-semibold")}>
          {title}
        </div>

        <div className={clsx("text-muted", mini ? "small mt-1" : "mt-2")}>
          {badge}
        </div>

        <div className="d-flex justify-content-between align-items-center mt-2">
          <div className={mini ? "fs-5 fw-bold" : "display-6 fw-bold"}>
            {value}
          </div>

          <i
            className={clsx(
              iconClass,
              mini ? "fs-3 opacity-75" : "fs-1 opacity-75"
            )}
          />
        </div>
      </Card.Body>
    </Card>
  );
}
