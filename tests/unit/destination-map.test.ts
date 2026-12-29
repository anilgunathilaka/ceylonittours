import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mapPositionFor } from "@/lib/destination-map";
import { destinationCoordinates } from "@/lib/weather";

const svg = readFileSync("public/images/sri-lanka-map.svg", "utf8");

/** Corner points of a district outline in the map image */
function outline(id: string): [number, number][] {
  const d = new RegExp(`id="${id}"[^>]*?\\sd="([^"]+)"`).exec(svg)![1];
  const tokens = d.match(/[a-z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/gi)!;
  const points: [number, number][] = [];
  let [x, y, i, command] = [0, 0, 0, ""];
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) command = tokens[i++];
    if (/z/i.test(command)) continue;
    const relative = command === command.toLowerCase();
    const next = (from: number) => Number(tokens[i++]) + (relative ? from : 0);
    if (!/v/i.test(command)) x = next(x);
    if (!/h/i.test(command)) y = next(y);
    points.push([x, y]);
  }
  return points;
}

function contains(points: [number, number][], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const districts: Record<string, string> = {
  sigiriya: "matale",
  kandy: "kandy",
  ella: "badulla",
  galle: "galle",
  yala: "hambantota",
  mirissa: "matara",
  "nuwara-eliya": "nuwara-eliya",
  colombo: "colombo",
  trincomalee: "trincomalee",
  anuradhapura: "anuradhapura",
  polonnaruwa: "polonnaruwa",
  pinnawala: "kegalle",
  kithulgala: "kegalle",
  ambuluwawa: "kandy",
};

describe("home page map", () => {
  it("knows the district of every place with coordinates", () => {
    expect(Object.keys(districts).sort()).toEqual(Object.keys(destinationCoordinates).sort());
  });

  // Coastal towns sit on the outline itself, so allow a few map units around them
  it.each(Object.entries(districts))("puts %s in %s district", (place, district) => {
    const { x, y } = mapPositionFor(place)!;
    const near = [0, -6, 6].flatMap((dx) => [0, -6, 6].map((dy) => [(x / 100) * 450 + dx, (y / 100) * 793 + dy]));
    const coastal = ["galle", "mirissa", "colombo", "trincomalee", "yala"].includes(place);
    const points = outline(district);
    expect((coastal ? near : near.slice(0, 1)).some(([px, py]) => contains(points, px, py))).toBe(true);
  });

  it("finds places by their display name and leaves unknown ones to the admin's own position", () => {
    expect(mapPositionFor("Nuwara Eliya")).toEqual(mapPositionFor("nuwara-eliya"));
    expect(mapPositionFor("Somewhere new")).toBeUndefined();
  });
});
