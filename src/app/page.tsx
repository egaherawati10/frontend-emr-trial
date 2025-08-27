import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const user = session?.user; // ← aman, pakai optional chaining

  return (
    <main>
      <HomeClient />
    </main>
  );
}