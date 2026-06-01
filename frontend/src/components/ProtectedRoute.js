"use client";

import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (!u) router.push("/");
      setUser(u);
    });
    return () => unsub();
  }, []);

  if (user === undefined) return <p>Loading...</p>;

  return <>{children}</>;
}
