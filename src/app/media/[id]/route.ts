import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const row = db().prepare("SELECT mime, data FROM media WHERE id = ?").get(Number((await params).id));
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.data as Uint8Array), {
    headers: {
      "Content-Type": String(row.mime),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
