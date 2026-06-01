"use client";

import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Logout() {
  const router = useRouter();

  useEffect(() => {
    signOut(auth).then(() => {
      router.push("/login");
    });
  }, [router]);

  return <p>Logging out...</p>;
}
