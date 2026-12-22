/** The two phone apps: one for clients, one for the owner. Both install from the website, no app store needed. */
export function appManifest(kind: "client" | "admin") {
  const client = kind === "client";
  const base = client ? "/client" : "/admin";
  return Response.json(
    {
      id: base,
      name: client ? "Ojaskaraa Builders – My Home" : "Ojaskaraa Admin",
      short_name: client ? "Ojaskaraa" : "Ojas Admin",
      description: client
        ? "See the photos, progress and payments of your home. तपाईंको घरको काम, फोटो र भुक्तानी हेर्नुहोस्।"
        : "Look after client homes, messages and the website.",
      start_url: base,
      scope: base,
      display: "standalone",
      lang: client ? "ne" : "en",
      background_color: client ? "#faf6ee" : "#2b1d3f",
      theme_color: "#faf6ee",
      icons: [192, 512].flatMap((size) => [
        { src: `/app/${kind}-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" },
        { src: `/app/${kind}-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "maskable" },
      ]),
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}
