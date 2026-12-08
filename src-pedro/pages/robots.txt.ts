import type { APIRoute } from "astro";
import { PEDRO_PUBLIC_LAUNCH, robotsTxtPedro } from "../config/lancamento";

export const GET: APIRoute = () =>
  new Response(robotsTxtPedro(PEDRO_PUBLIC_LAUNCH), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
