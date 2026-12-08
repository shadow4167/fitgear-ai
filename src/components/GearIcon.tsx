import type { ReactNode } from "react";
import type { EquipId } from "@/types/fitgear";

type IconId = EquipId | "puck";

const WHITE = { fill: "#fff" };
const BLUE = { fill: "var(--fg-brand)" };
const LIGHT = { fill: "#BFD6F6", stroke: "none" };
const THIN = { strokeWidth: 1.6 };
const THIN_WHITE = { strokeWidth: 1.6, stroke: "#fff" };

export const GEAR_TILE_BG = "radial-gradient(circle at 50% 42%, #fff 0, rgba(255,255,255,0) 62%), linear-gradient(145deg, #EDF5FD, #D6E6F8)";

const ICONS: Record<IconId, ReactNode> = {
  helmet: (
    <>
      <path {...WHITE} d="M7 27C7 15 15 7 26 7c9 0 15 6 15 14v5H29l-3 7H13c-3.5 0-6-2.5-6-6Z" />
      <path {...LIGHT} d="M9.4 22C11 14 17 9.2 26 9.2c5 0 9 2 11.2 5.3C30 13 17 15 9.4 22Z" />
      <path {...BLUE} fillOpacity={0.16} d="M29 26h12.5L40 38c-5 .8-10-.2-13.5-3.500L29 26Z" />
      <path {...THIN} d="M33.5 26.5 32 37.500M38 26.500l-1.200 11.500M27.800 30.500h13.200M26.800 34.500h13.700" />
      <circle {...BLUE} cx="18" cy="25" r="2.600" />
      <path {...THIN} d="M20 13.500h8M22 17.500h8" />
    </>
  ),
  skates: (
    <>
      <path {...WHITE} d="M15 6h10l1 13c6 1.500 11 4 13 8 1 2.500 1 5 0 6H9l1-13 5-14Z" />
      <path {...LIGHT} d="M10.300 30.800h28.900c.300-.800.300-1.800 0-2.800H10.500l-.200 2.800Z" />
      <path {...BLUE} stroke="none" d="M15.600 7.200h8.300l.300 4.300h-9.900l1.300-4.300Z" />
      <path {...THIN} d="M20 15.500h5.500M20.500 19.500h6M23 23.500l5.500 1.200" />
      <path d="M13 33v4.500M36 33v4.500" />
      <path d="M6 40.500h34c2.500 0 4-1.500 4-3.500" />
    </>
  ),
  stick: (
    <>
      <path strokeWidth={3.4} d="M37 4.500 17.500 34.500" />
      <path {...THIN_WHITE} d="M33.800 9.400l2.600 1.700M31.600 12.800l2.600 1.700" />
      <path {...BLUE} d="M19.500 33.200c-1.500 3.800-4 5-8 5.300l-6.500.500c-1.500.100-2.500 1.100-2.300 2.600.200 1.400 1.300 2.100 2.800 2l9-.600c5-.400 8.500-2.500 10.500-7.500l-5.500-2.300Z" />
      <path {...THIN_WHITE} d="M9 39v4.700M13 38.600v4.800" />
      <ellipse {...WHITE} cx="35" cy="38" rx="7" ry="3" />
      <path {...WHITE} d="M28 38v3c0 1.700 3.100 3 7 3s7-1.300 7-3v-3" />
    </>
  ),
  gloves: (
    <>
      <path {...WHITE} d="M13 27V13c0-3.500 2.500-6 6-6h10c3.500 0 6 2.500 6 6v14H13Z" />
      <path {...LIGHT} d="M14.200 19h19.600v6.800H14.200Z" />
      <path {...THIN} d="M20.300 7.500V19M27.700 7.500V19M13.500 19h21" />
      <path {...WHITE} d="M35 15.500c3.500-.500 6 1.500 6 5s-2.500 6-6 6.500" />
      <path {...BLUE} d="M11.500 27h25l2 14.500h-29l2-14.500Z" />
      <path {...THIN_WHITE} d="M11 33.500h26" />
    </>
  ),
  shoulder: (
    <>
      <path
        {...BLUE}
        d="M16.500 11.500C10 9.500 4 13 3.500 20.500c3.500 3.500 9 3.500 13.500.500l-.500-9.500ZM31.500 11.500c6.500-2 12.500 1.500 13 9-3.500 3.500-9 3.500-13.500.500l.500-9.500Z"
      />
      <path {...WHITE} d="M16 10.500c2 3.500 5 5 8 5s6-1.500 8-5l2 3-1 23c-6 3.500-12 3.500-18 0l-1-23 2-3Z" />
      <path {...LIGHT} d="M17.400 27.500h13.200l-.300 7.900c-4.200 2.100-8.400 2.100-12.600 0l-.300-7.900Z" />
      <path {...THIN} d="M24 15.500v22.500M17 27.500h14M17.500 21.500h13" />
    </>
  ),
  pants: (
    <>
      <path {...WHITE} d="M10 7h28l3 34H27.500L24 23l-3.500 18H7l3-34Z" />
      <path {...BLUE} stroke="none" d="M10.900 8.200h26.200l.500 5.300H10.400l.500-5.300Z" />
      <path {...LIGHT} d="M9.700 22h9.600l-2.400 12.500H8.600L9.700 22ZM28.700 22h9.600l1.100 12.500h-8.300L28.700 22Z" />
      <path {...THIN} d="M10 13.500h28M24 13.500V23M22 10.500h4" />
    </>
  ),
  elbow: (
    <>
      <path {...WHITE} d="M15 5h18l1.500 12h-21L15 5Z" />
      <path {...WHITE} d="M15.500 31h17L31 43.500H17L15.500 31Z" />
      <path {...LIGHT} d="M14.800 10.500h18.400l.500 4.300H14.300l.500-4.300Z" />
      <circle {...BLUE} cx="24" cy="24" r="10" />
      <circle {...THIN_WHITE} cx="24" cy="24" r="5" />
      <path {...THIN} d="M17 37h14M14.700 10.500h18.600" />
    </>
  ),
  shin: (
    <>
      <path {...WHITE} d="M15.500 19h17l-2 22c-4.300 2.700-8.700 2.700-13 0l-2-22Z" />
      <path {...LIGHT} d="M16.800 26h14.400l-.700 7.500H17.500L16.800 26Z" />
      <circle {...BLUE} cx="24" cy="13" r="9" />
      <circle {...THIN_WHITE} cx="24" cy="13" r="4.200" />
      <path {...THIN} d="M24 22.500v20M16.700 26h14.600M17.400 33.500h13.200" />
    </>
  ),
  puck: (
    <>
      <path {...BLUE} d="M7 21v8c0 4.400 7.600 8 17 8s17-3.600 17-8v-8" />
      <ellipse {...WHITE} cx="24" cy="21" rx="17" ry="7.500" />
      <ellipse {...THIN} cx="24" cy="21" rx="10" ry="4" />
    </>
  ),
};

export default function GearIcon({ id, size }: { id: IconId; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="var(--fg-brand-deep)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[id]}
    </svg>
  );
}

export function GearTile({ id, size }: { id: IconId; size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        background: GEAR_TILE_BG,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <GearIcon id={id} size={Math.round(size * 0.72)} />
    </div>
  );
}
