"use client";

import { useEffect, useState } from "react";
import { Dropdown } from "react-bootstrap";
import Image from "next/image";
import { useRouter } from "next/navigation";

const Profile = () => {
  const [user, setUser] = useState({ name: "", role: "", avatar: "" });
  const router = useRouter();

  useEffect(() => {
    // Ambil info user dari localStorage hasil login JWT
    const userStr =
      typeof window !== "undefined"
        ? localStorage.getItem("userData")
        : null;

    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);

        setUser({
          name: userObj.name || userObj.username || "Pengguna",
          role:
            userObj.role ||
            userObj.role_slug ||
            userObj.role_name ||
            "",
          avatar: userObj.avatar || "/images/administrator.jpg",
        });
      } catch {
        setUser({
          name: "Pengguna",
          role: "",
          avatar: "/images/administrator.jpg",
        });
      }
    }
  }, []);

  const avatarSrc =
    user?.avatar && String(user.avatar).trim() !== ""
      ? user.avatar
      : "/images/4dots.png";

  // 🔥 LOGOUT FINAL (JWT)
  const handleLogout = () => {
    localStorage.removeItem("authToken"); // token JWT
    localStorage.removeItem("userData");  // data user
    router.push("/authentication/sign-in");
  };

  return (
    <>
      <Dropdown className="admin-profile">
        <Dropdown.Toggle className="d-xxl-flex align-items-center bg-transparent border-0 text-start p-0 cursor">
          <div className="flex-shrink-0">
            <Image
              className="rounded-circle wh-40 administrator"
              src={avatarSrc}
              alt="admin"
              width={40}
              height={40}
            />
          </div>
          <div className="flex-grow-1 ms-2">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-none d-xxl-block">
                <div className="d-flex align-content-center">
                  <h3 className="fs-16 mb-0">{user.name}</h3>
                </div>
                <span className="fs-12 text-muted">{user.role}</span>
              </div>
            </div>
          </div>
        </Dropdown.Toggle>

        <Dropdown.Menu className="border-0 bg-white dropdown-menu-end">
          <div className="d-flex align-items-center info">
            <div className="flex-shrink-0">
              <Image
                className="rounded-circle wh-30 administrator"
                src={avatarSrc}
                alt="admin"
                width={30}
                height={30}
              />
            </div>
            <div className="flex-grow-1 ms-2">
              <h3 className="fw-medium fs-16 mb-0">{user.name}</h3>
              <span className="fs-12">{user.role}</span>
            </div>
          </div>

          <ul className="admin-link ps-0 mb-0 list-unstyled">
            <li>
              <a
                className="dropdown-item d-flex align-items-center text-body"
                href="/profile/"
              >
                <i className="material-symbols-outlined">account_circle</i>
                <span className="ms-2">Profil Saya</span>
              </a>
            </li>
            <li>
              <a
                className="dropdown-item d-flex align-items-center text-body"
                href="/settings/"
              >
                <i className="material-symbols-outlined">settings</i>
                <span className="ms-2">Pengaturan</span>
              </a>
            </li>
            <li>
              <button
                className="dropdown-item d-flex align-items-center text-body"
                onClick={handleLogout}
                style={{ background: "none", border: "none", width: "100%" }}
              >
                <i className="material-symbols-outlined">logout</i>
                <span className="ms-2">Logout</span>
              </button>
            </li>
          </ul>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
};

export default Profile;
