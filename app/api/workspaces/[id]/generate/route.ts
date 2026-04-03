import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { badRequest, ok, unauthorized } from "@/lib/http";
import { getWorkspaceRecord } from "@/lib/data";
import { generateWorkspaceIntelligence } from "@/lib/ai";

export async function POST(
  _: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const workspace = await getWorkspaceRecord(id, user.id);
    if (!workspace) return badRequest("Not found", 404);

    const result = await generateWorkspaceIntelligence(
      workspace,
      workspace.locale
    );

    await prisma.workspace.update({
      where: { id: workspace.id },
      data: {
        summary: result.summary,
      },
    });

    await prisma.question.deleteMany({
      where: { workspaceId: workspace.id },
    });

    await prisma.question.createMany({
      data: result.questions.map((question) => ({
        workspaceId: workspace.id,
        text: question.text,
        hint: question.hint,
        stage: question.stage,
      })),
    });

    await prisma.planVersion.create({
      data: {
        workspaceId: workspace.id,
        title: result.plan.title,
        summary: result.plan.summary,
        phasesJson: JSON.stringify(result.plan.phases),
        source: result.plan.source,
      },
    });

    const full = await getWorkspaceRecord(workspace.id, user.id);
    return ok({ workspace: full });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return unauthorized();
    }

    console.error("GENERATE POST ERROR:", error);
    return badRequest("Could not generate plan", 500);
  }
}