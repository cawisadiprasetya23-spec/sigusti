"use client";

import { useSession } from "next-auth/react";
import { Modal, Spinner } from "react-bootstrap";
import SuratMasukForm from "./SuratMasukForm";

export default function SuratMasukModalWrapper({
  show,
  onClose,
  onSubmit,
  editData,
  oldFile,
}) {
  const { data: session, status } = useSession();

  const isReady = status === "authenticated" && !!session?.backendToken;

  if (!isReady) {
    return show ? (
      <Modal show centered>
        <Modal.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </Modal.Body>
      </Modal>
    ) : null;
  }

  return (
    <SuratMasukForm
      show={show}
      onClose={onClose}
      onSubmit={onSubmit}
      editData={editData}
      oldFile={oldFile}
    />
  );
}
