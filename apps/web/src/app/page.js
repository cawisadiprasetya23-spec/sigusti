import { redirect } from "next/navigation";

export default function Home() {
  // Next.js App Router: otomatis redirect pada render server atau client
  redirect("/authentication/sign-in");
  return null;
}