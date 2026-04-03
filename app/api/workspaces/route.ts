import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { badRequest, ok, unauthorized } from '@/lib/http';
import { getWorkspaceList, getWorkspaceRecord } from '@/lib/data';

const schema = z.object({
  title: z.string().min(1),
  objective: z.string().optional().nullable(),
  locale: z.enum(['pt', 'en']).default('pt')
});

export async function GET() {
  try {
    const user = await requireUser();
    const workspaces = await getWorkspaceList(user.id);
    return ok({ workspaces });
  } catch {
    return unauthorized();
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return badRequest('Invalid workspace');

    const workspace = await prisma.workspace.create({
      data: {
        title: parsed.data.title,
        objective: parsed.data.objective || null,
        locale: parsed.data.locale,
        userId: user.id,
        summary: null
      }
    });

    const full = await getWorkspaceRecord(workspace.id, user.id);
    return ok({ workspace: full });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') return unauthorized();
    return badRequest('Could not create workspace', 500);
  }
}
