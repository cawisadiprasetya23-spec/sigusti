"use client";
import { useState } from "react";
import { Form, Button } from "react-bootstrap";

export default function SuratKeluarTemplateForm() {
  const [template, setTemplate] = useState("");

  const handleChange = (e) => setTemplate(e.target.value);

  const handleSave = (e) => {
    e.preventDefault();
    // Simpan ke backend
    alert("Template berhasil disimpan (dummy)");
  };

  return (
    <Form onSubmit={handleSave}>
      <Form.Group>
        <Form.Label>Template Surat (HTML/CKEditor/Handlebars)</Form.Label>
        <Form.Control as="textarea" rows={8} value={template} onChange={handleChange} />
      </Form.Group>
      <Button type="submit" className="mt-2">Simpan Template</Button>
    </Form>
  );
}