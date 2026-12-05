"use client";

import { redirect, usePathname } from "next/navigation";

export default function RootPage() {
  const path = usePathname();
  if (path === "/") {
    redirect("/not-found");
  }
  redirect(" /"); // Probably `byums-mentoring.byu.edu` root
}
