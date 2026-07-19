import { NextResponse } from "next/server";
import { INDEX_DEFINITIONS } from "@/lib/indices";
import type { IndicesApiResponse } from "@/lib/types";
import { fetchIndexSeries } from "@/lib/yahoo";

export const revalidate = 60;

export async function GET() {
  const indices = await Promise.all(
    INDEX_DEFINITIONS.map((definition) =>
      fetchIndexSeries(definition, {
        range: "1y",
        interval: "1d"
      })
    )
  );

  const body: IndicesApiResponse = {
    updatedAt: new Date().toISOString(),
    indices
  };

  return NextResponse.json(body, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300"
    }
  });
}
