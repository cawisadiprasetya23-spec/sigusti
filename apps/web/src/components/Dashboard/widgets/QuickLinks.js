"use client";

import Link from "next/link";
import { Card } from "react-bootstrap";

export default function QuickLinks({ title, links }) {
  return (
    <Card className="bg-white border-0 rounded-3">
      <Card.Body>
        <div className="fw-semibold mb-2">{title}</div>
        <div className="d-flex flex-wrap gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-outline-primary btn-sm">
              {l.label}
            </Link>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}