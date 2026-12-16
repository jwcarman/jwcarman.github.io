import type { APIRoute } from 'astro';
import { robotsTxt } from '../lib/agents';

export const GET: APIRoute = ({ site }) =>
  new Response(robotsTxt((site?.toString() ?? 'https://jwcarman.org/').replace(/\/$/, '')), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
