"use client";

const Footer = () => {
  return (
    <>
      <div className="flex-grow-1"></div>

      <footer className="footer-area bg-white text-center rounded-top-7">
        <p className="fs-14">
          © {new Date().getFullYear()} —{" "}
          <span className="text-primary-div">Sistem Surat Menyurat</span>{" "}
          BKPSDM Kabupaten Tolitoli.<br />
          Developed by{" "}
          <a
            href="mailto:it.bkpsdm@kabupaten-contoh.go.id"
            className="text-decoration-none text-primary"
          >
            Tim IT BKPSDM@Jack
          </a>
        </p>
      </footer>
    </>
  );
};

export default Footer;