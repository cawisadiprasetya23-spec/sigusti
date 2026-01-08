export async function readJsonResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();

  if (!contentType.includes("application/json")) {
    const snippet = text.slice(0, 200);
    throw new Error(
      `Response bukan JSON (status ${res.status}). Content-Type=${contentType}. Body starts: ${snippet}`
    );
  }

  return JSON.parse(text);
}