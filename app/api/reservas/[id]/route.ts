import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

function mapReserva(r: Record<string, unknown>) {
  return {
    id: r.id,
    title: r.titulo,
    date: r.fecha,
    start: r.horaInicio,
    end: r.horaFin,
    environmentId: r.ambienteId,
    environmentName: r.ambienteNombre,
    floor: r.piso,
    reservationType: r.tipoReserva,
    academicSubtype: r.subtipoAcademico,
    academicFacultyId: r.facultyId,
    academicCourseId: r.courseId,
    academicScenarioId: r.scenarioId,
    status: r.estado,
    requester: r.solicitante,
    distributionPlan: r.distributionJson ? JSON.parse(r.distributionJson as string) : [],
    simulatedActors: r.actoresSimuladosJson ? JSON.parse(r.actoresSimuladosJson as string) : [],
    materialsItems: r.materialesJson ? JSON.parse(r.materialesJson as string) : [],
    simulatorsItems: r.simuladoresJson ? JSON.parse(r.simuladoresJson as string) : [],
    verification: r.verificacionJson ? JSON.parse(r.verificacionJson as string) : null,
    notes: r.notas,
    rescheduledTo: r.reprogramadaA,
    statusComment: r.comentarioEstado,
    createdAt: r.fechaCreacion,
    updatedAt: r.fechaActualizacion,
  };
}

function buildUpdateData(body: Record<string, unknown>) {
  const data: Record<string, unknown> = {};

  if (body.title !== undefined || body.titulo !== undefined) data.titulo = body.title ?? body.titulo;
  if (body.date !== undefined || body.fecha !== undefined) data.fecha = body.date ?? body.fecha;
  if (body.startTime !== undefined || body.start !== undefined) data.horaInicio = body.startTime ?? body.start;
  if (body.endTime !== undefined || body.end !== undefined) data.horaFin = body.endTime ?? body.end;
  if (body.reservationType !== undefined || body.tipoReserva !== undefined) data.tipoReserva = body.reservationType ?? body.tipoReserva;
  if (body.subtipoAcademico !== undefined) data.subtipoAcademico = body.subtipoAcademico;
  if (body.status !== undefined) data.estado = body.status;
  if (body.distributionPlan !== undefined) data.distributionJson = JSON.stringify(body.distributionPlan);
  if (body.academicFacultyId !== undefined) data.facultyId = body.academicFacultyId;
  if (body.academicCourseId !== undefined) data.courseId = body.academicCourseId;
  if (body.academicScenarioId !== undefined) data.scenarioId = body.academicScenarioId;
  if (body.environmentId !== undefined) data.ambienteId = body.environmentId;
  if (body.environmentName !== undefined) data.ambienteNombre = body.environmentName;
  if (body.floor !== undefined) data.piso = body.floor;
  if (body.requester !== undefined) data.solicitante = body.requester;
  if (body.simulatedActors !== undefined) data.actoresSimuladosJson = JSON.stringify(body.simulatedActors);
  if (body.materialsItems !== undefined) data.materialesJson = JSON.stringify(body.materialsItems);
  if (body.simulatorsItems !== undefined) data.simuladoresJson = JSON.stringify(body.simulatorsItems);
  if (body.verification !== undefined) data.verificacionJson = JSON.stringify(body.verification);
  if (body.notes !== undefined) data.notas = body.notes;
  if (body.rescheduledTo !== undefined) data.reprogramadaA = body.rescheduledTo;
  if (body.statusComment !== undefined) data.comentarioEstado = body.statusComment;

  data.fechaActualizacion = new Date();

  return data;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;
    const reserva = await prisma.reserva.findUnique({ where: { id } });

    if (!reserva) {
      return NextResponse.json({ message: "Reserva no encontrada" }, { status: 404 });
    }

    return NextResponse.json(mapReserva(reserva as unknown as Record<string, unknown>));
  } catch (err) {
    console.error("[GET /api/reservas/[id]]", err);
    return NextResponse.json({ message: "Error al obtener reserva", error: String(err) }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const data = buildUpdateData(body);

    const reserva = await prisma.reserva.update({ where: { id }, data });
    return NextResponse.json(mapReserva(reserva as unknown as Record<string, unknown>));
  } catch (err) {
    console.error("[PATCH /api/reservas/[id]]", err);
    return NextResponse.json({ message: "Error al actualizar reserva", error: String(err) }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
