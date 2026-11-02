import { BROWSER_HEADERS } from "@/lib/scrape/fetch";

export const dynamic = "force-dynamic";

/**
 * Some CDNs refuse hotlinked images (referer checks) or need a browser UA.
 * The <img> tags try the direct URL first and fall back to this proxy.
 */
export async function GET(request: Request) {
  const target = new URL(request.url).searchParams.get("u");
  if (!target || !/^https?:\/\//i.test(target)) {
    return new Response("Bad request", { status: 400 });
  }
  let upstream: Response;
  try {
    const origin = new URL(target).origin;
    upstream = await fetch(target, {
      headers: {
        "User-Agent": BROWSER_HEADERS["User-Agent"],
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: origin + "/",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return new Response("Upstream failed", { status: 502 });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response("Upstream error", { status: 502 });
  }
  const type = upstream.headers.get("content-type") ?? "image/jpeg";
  if (!type.startsWith("image/")) {
    return new Response("Not an image", { status: 415 });
  }
  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
