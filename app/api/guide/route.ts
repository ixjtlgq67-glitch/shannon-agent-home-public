import { buildAnswer } from "@/lib/shannon/ask";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { question?: string };
  try {
    body = (await request.json()) as { question?: string };
  } catch {
    return Response.json({ error: "Ask a full question." }, { status: 400 });
  }
  const question = String(body.question ?? "").trim();
  if (question.length < 3) return Response.json({ error: "Ask a full question." }, { status: 400 });
  try {
    const reply = await buildAnswer(question);
    return Response.json(reply);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Shannon could not answer that.";
    return Response.json({ error: message }, { status: 500 });
  }
}
