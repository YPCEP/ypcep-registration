import { PostHogProvider } from "@/lib/providers/PostHogProvider";
import { ReactNode } from "react";

export default function FormsLayout({ children }: { children: ReactNode }) {
  return <PostHogProvider>{children}</PostHogProvider>;
}
