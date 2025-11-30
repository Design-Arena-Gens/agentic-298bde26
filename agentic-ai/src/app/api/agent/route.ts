import { NextResponse } from "next/server";
import { z } from "zod";
import { runAgent } from "@/lib/agent";

const RequestSchema = z.object({
  prompt: z.string().min(10, "Prompt must be at least 10 characters long."),
});

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { prompt } = RequestSchema.parse(json);

    const result = await runAgent(prompt);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Invalid prompt." },
        { status: 400 }
      );
    }

    console.error("Agent execution failed", error);

    return NextResponse.json(
      { error: "Agent run failed. Check server logs for details." },
      { status: 500 }
    );
  }
}

