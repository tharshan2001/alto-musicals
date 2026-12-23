import { Visit } from "@/components/visit";
import { content } from "@/lib/db";

export const metadata = { title: "Visit us" };

export default function Page() {
  return <Visit c={content()} as="h1" />;
}
