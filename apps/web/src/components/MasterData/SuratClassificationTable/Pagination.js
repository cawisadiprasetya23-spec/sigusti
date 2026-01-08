"use client";

import Link from "next/link";


export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalData,
  pageSize,
}) {
  return (
    <div className="d-flex justify-content-center justify-content-sm-between align-items-center text-center flex-wrap gap-2 showing-wrap mt-3">
      <span className="fs-12 fw-medium">
        Showing {pageSize} of {totalData} Results
      </span>

      <nav aria-label="Page navigation example">
        <ul className="pagination mb-0 justify-content-center">

          {/* PREV */}
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button
              className="page-link icon"
              onClick={() => onPageChange(currentPage - 1)}
            >
              <span className="material-symbols-outlined">
                keyboard_arrow_left
              </span>
            </button>
          </li>

          {/* PAGE NUMBERS */}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <li
              key={page}
              className={`page-item ${page === currentPage ? "active" : ""}`}
            >
              <button
                className="page-link"
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            </li>
          ))}

          {/* NEXT */}
          <li
            className={`page-item ${
              currentPage === totalPages ? "disabled" : ""
            }`}
          >
            <button
              className="page-link icon"
              onClick={() => onPageChange(currentPage + 1)}
            >
              <span className="material-symbols-outlined">
                keyboard_arrow_right
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
