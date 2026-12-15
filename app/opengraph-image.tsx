import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Adeline Wen — Researcher & Builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Warm-paper editorial card in the site's own type: Fraunces and ink, nothing else.
export default async function OpengraphImage() {
  const fraunces = await readFile(join(process.cwd(), "app/og-assets/fraunces-340.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#f7f5f1",
          color: "#15130f",
          fontFamily: "Fraunces",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 6, color: "#6b675f" }}>
          <span>RESEARCHER · DEVELOPER</span>
          <span>SEATTLE · 2026</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 300, letterSpacing: -3, lineHeight: 1 }}>
            Adeline Wen
          </div>
          <div style={{ fontSize: 32, color: "#6b675f", marginTop: 22 }}>
            UW CAIS Lab · independent developer of arenafi.org
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#6b675f" }}>
          <span>hascidb.org · arenafi.org</span>
          <span style={{ color: "#15130f" }}>adelinewen.com</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Fraunces", data: fraunces, weight: 300, style: "normal" }],
    }
  );
}
