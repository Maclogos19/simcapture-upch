import { NextResponse } from "next/server";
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

function buildCreateData(body: Record<string, unknown>) {
  return {
    titulo: String(body.title ?? body.titulo ?? ""),
    fecha: String(body.date ?? body.fecha ?? ""),
    horaInicio: String(body.startTime ?? body.start ?? body.horaInicio ?? ""),
    horaFin: String(body.endTime ?? body.end ?? body.horaFin ?? ""),
    tipoReserva: String(body.reservationType ?? body.tipoReserva ?? ""),
    subtipoAcademico: body.subtipoAcademico ? String(body.subtipoAcademico) : null,
    estado: String(body.status ?? "PROGRAMADA"),
    distributionJson: body.distributionPlan ? JSON.stringify(body.distributionPlan) : null,
    facultyId: body.academicFacultyId ? String(body.academicFacultyId) : null,
    courseId: body.academicCourseId ? String(body.academicCourseId) : null,
    scenarioId: body.academicScenarioId ? String(body.academicScenarioId) : null,
    ambienteId: String(body.environmentId ?? ""),
    ambienteNombre: String(body.environmentName ?? ""),
    piso: String(body.floor ?? ""),
    solicitante: String(body.requester ?? body.solicitante ?? ""),
    actoresSimuladosJson: body.simulatedActors ? JSON.stringify(body.simulatedActors) : null,
    materialesJson: body.materialsItems ? JSON.stringify(body.materialsItems) : null,
    simuladoresJson: body.simulatorsItems ? JSON.stringify(body.simulatorsItems) : null,
    verificacionJson: body.verification ? JSON.stringify(body.verification) : null,
    notas: body.notes ? String(body.notes) : null,
    reprogramadaA: body.rescheduledTo ? String(body.rescheduledTo) : null,
    comentarioEstado: body.statusComment ? String(body.statusComment) : null,
  };
}

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { message: "No autenticado", records: [] },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const estado = searchParams.get("estado");
    const fecha = searchParams.get("fecha");
    const q = searchParams.get("q");
    const limit = Number(searchParams.get("limit") ?? 100);
    const page = Number(searchParams.get("page") ?? 1);

    const filters: Record<string, unknown>[] = [];

    if (estado && estado !== "ALL") filters.push({ estado });
    if (fecha) filters.push({ fecha });
    if (q) {
      filters.push({
        OR: [
          { titulo: { contains: q, mode: "insensitive" } },
          { solicitante: { contains: q, mode: "insensitive" } },
          { notas: { contains: q, mode: "insensitive" } },
        ],
      });
    }

    if (session.rol === "TEACHER" || session.rol === "INSTRUCTOR") {
      const escenariosDocente = await prisma.escenarioDocente.findMany({
        where: { docenteId: session.id },
        include: { Escenario: { select: { id: true, cursoId: true } } },
      });
      const scenarioIds = escenariosDocente.map((e: any) => e.escenarioId);
      const courseIds = [...new Set(escenariosDocente.map((e: any) => e.Escenario.cursoId).filter(Boolean))];

      const orConditions: Record<string, unknown>[] = [];
      if (scenarioIds.length > 0) orConditions.push({ scenarioId: { in: scenarioIds } });
      if (courseIds.length > 0) orConditions.push({ courseId: { in: courseIds } });
      if (orConditions.length > 0) filters.push({ OR: orConditions });
    } else {
      filters.push({
        solicitante: {
          contains: `${session.nombre} ${session.apellido}`,
          mode: "insensitive",
        },
      });
    }

    const where: Record<string, unknown> =
      filters.length > 1 ? { AND: filters } : filters[0] ?? {};

    const [records, total] = await Promise.all([
      prisma.reserva.findMany({
        where,
        orderBy: [{ fecha: "desc" }, { horaInicio: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.reserva.count({ where }),
    ]);

    return NextResponse.json({
      records: records.map((r: any) => mapReserva(r as Record<string, unknown>)),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    });
  } catch (err) {
    console.error("[GET /api/reservas]", err);
    return NextResponse.json(
      { message: "Error al obtener reservas", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const data = buildCreateData(body);

    const reserva = await prisma.reserva.create({ data });

    return NextResponse.json(
      mapReserva(reserva as unknown as Record<string, unknown>),
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/reservas]", err);
    return NextResponse.json(
      { message: "Error al crear reserva", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
