"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Row, Col, Form } from "react-bootstrap";
import Link from "next/link";
import Image from "next/image";
import { AuthService } from "@/lib/services/AuthService"; // ← TAMBAHKAN INI

const SignInForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // 🔥 LOGIN KE BACKEND JWT
    const res = await AuthService.login({
      username,
      password,
    });

    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Login gagal. Username atau password salah.");
      return;
    }

    // 🔥 SIMPAN TOKEN & USER
    localStorage.setItem("authToken", res.data.token);
    localStorage.setItem("userData", JSON.stringify(res.data.user));

    // 🔥 REDIRECT KE DASHBOARD
    router.push("/dashboard/surat");
  };

  return (
    <div className="auth-main-content m-auto m-1230 px-3">
      <Row className="align-items-center">
        <Col lg={6} className="d-none d-lg-block">
          <Image
            src="/images/login.jpg"
            className="rounded-3"
            alt="login"
            width={646}
            height={804}
          />
        </Col>
        <Col lg={6}>
          <div className="mw-480 ms-lg-auto">
            <div className="d-inline-block mb-4">
              <Image
                src="/images/bkpsdm/logo-big-bkpsdm.svg"
                className="rounded-3 for-light-logo"
                alt="login"
                width={100}
                height={26}
              />
              <Image
                src="/images/white-logo.svg"
                className="rounded-3 for-dark-logo"
                alt="login"
                width={100}
                height={26}
              />
            </div>
            <h3 className="fs-28 mb-2">Selamat Datang Kembali!</h3>
            <p className="fw-medium fs-16 mb-4">
              Masuk ke akun SIPANDAI Anda
            </p>

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <label className="label text-secondary">Username</label>
                <Form.Control
                  type="text"
                  className="h-55"
                  placeholder="Username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoFocus
                  autoComplete="username"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <label className="label text-secondary">Password</label>
                <Form.Control
                  type="password"
                  className="h-55"
                  placeholder="Type password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Link href='/authentication/forgot-password/' className="fw-medium text-primary text-decoration-none">
                  Lupa Password ?
                </Link>
              </Form.Group>

              {error && (
                <div className="alert alert-danger mb-4">{error}</div>
              )}

              <Form.Group className="mb-4">
                <button
                  type="submit"
                  className="btn btn-primary fw-medium py-2 px-3 w-100"
                  disabled={loading}
                >
                  <div className="d-flex align-items-center justify-content-center py-1">
                    <span className="material-symbols-outlined fs-20 text-white me-2">
                      login
                    </span>
                    <span>{loading ? "Memproses..." : "Sign In"}</span>
                  </div>
                </button>
              </Form.Group>

              <Form.Group>
                <p>
                  Jangan Lupakan Akun Anda.
                </p>
              </Form.Group>
            </Form>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default SignInForm;
