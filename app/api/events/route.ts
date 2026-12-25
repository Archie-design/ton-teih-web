import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/neon";
import { conversionEvents } from "@/lib/db/schema";
import { CONVERSION_EVENTS, type ConversionEventName } from "@/lib/analytics";

const MAX_PATH_LENGTH = 200;
const PATH_PATTERN = /^\/[^?#\s]*$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function parseEvent(data: unknown) {
  if (typeof data !== "object" || data === null) return null;
  const { name, path, machineId } = data as Record<string, unknown>;

  if (!CONVERSION_EVENTS.includes(name as ConversionEventName)) return null;
  if (typeof path !== "string" || path.length > MAX_PATH_LENGTH || !PATH_PATTERN.test(path)) {
    return null;
  }
  if (machineId !== undefined && (typeof machineId !== "string" || !UUID_PATTERN.test(machineId))) {
    return null;
  }
  return { name: name as ConversionEventName, path, machineId: machineId as string | undefined };
}

// 不讀取也不儲存 IP、User-Agent 或任何可識別訪客的資料
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const event = parseEvent(await request.json().catch(() => null));
  if (!event) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  try {
    await getDb().insert(conversionEvents).values(event);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("POST /api/events error:", error);
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}
