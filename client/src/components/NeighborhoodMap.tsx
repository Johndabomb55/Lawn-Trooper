// Reviewed Athens–Limestone street centerlines, layer 8. No household pins.
import { routeOffer } from "@shared/routeMembership";
const lines: Record<number, string> = {
  30: "M-68,173 -70,178 -84,202",
  2420: "M-24,-92 -25,-84 -32,-42 -38,-5",
  2421: "M-38,-5 -67,167 -68,173",
  2425: "M-357,87 -293,89 -265,90 -236,91 -210,93 -201,94 -198,94 -190,96 -184,98 -178,100 -174,103 -168,107 -164,110 -155,119 -143,130 -138,134 -132,137 -118,146 -87,163 -68,173",
  2426: "M-68,173 -46,185 -35,191 -22,199 -10,207 18,227 51,252",
  2427: "M51,252 105,292 107,294 109,296",
  2428: "M109,296 112,292 113,291 114,291 116,290 118,289 121,289 172,289",
  2429: "M172,289 205,289",
  2430: "M205,289 234,289",
  2431: "M234,289 271,291 284,292",
  2553: "M51,-90 52,7",
  2554: "M51,252 51,372",
  2555: "M113,29 112,200",
  2556: "M112,200 112,285 109,296",
  2557: "M109,296 110,299 112,311 112,347 113,371 110,375",
  2558: "M176,42 176,200",
  2559: "M176,200 173,278 172,289",
  2560: "M209,199 207,268 205,289",
  2561: "M112,200 134,199 176,200",
  2562: "M176,200 209,199",
  2563: "M209,199 237,200",
  2564: "M237,200 269,199 275,200 279,202 283,204 289,209 304,223 312,229",
  2565: "M51,26 113,29",
  2566: "M113,29 122,30 144,31 161,35 170,38 176,42",
  2567: "M237,200 237,212 237,231 234,289",
  2845: "M-139,364 -136,314",
  2959: "M390,51 368,102 343,159 320,210 312,229",
  3505: "M176,42 180,45 184,48 189,52 195,58 202,65 207,71 212,77 216,82 221,88 226,96 230,103 234,109 237,116 237,125 237,136 237,143 237,149 237,158 237,168 237,176 237,184 237,191 237,198 237,200",
  3597: "M-84,202 -108,191 -113,190 -115,190 -117,195 -135,285 -84,288 -80,287 -60,217 -62,214 -84,202",
  3999: "M284,292 276,311 263,341 257,354 253,365 246,379",
  4000: "M312,229 297,262 287,285 284,292",
  4420: "M-38,-5 52,7",
  4421: "M51,26 51,34 51,210 51,252",
  4422: "M52,7 51,26",
  4425: "M-297,-30 -281,-31 -260,-30 -236,-29 -223,-28 -191,-25 -50,-6 -38,-5",
  4426: "M169,23 390,51",
  4427: "M52,7 169,23",
};
export default function NeighborhoodMap() {
  return (
    <details className="rounded-xl border border-[#c8cfbf] px-4">
      <summary className="cursor-pointer py-3 font-semibold">
        See the neighborhood map
      </summary>
      <p className="mb-3 text-sm">
        We’re visiting homes around Crestview, Morningview, Ryan, Shaw, Hoffman,
        Spring and parts of East Washington in Athens. If you’re nearby, send
        your address and John will check.
      </p>
      <svg
        viewBox="9 0 307 320"
        className="mx-auto mb-3 max-h-80 w-full rounded-xl bg-[#edf0e6]"
        role="img"
        aria-label="Approximate neighborhood streets in Athens, Alabama. The highlighted streets are a guide. John reviews each address."
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {Object.entries(lines).map(([id, d]) => (
            <path key={id} d={d} stroke="#cbd2c6" strokeWidth="2" />
          ))}
          {routeOffer.segments.map(([id, name]) => (
            <path
              key={id}
              d={lines[id]}
              stroke={name === "crestview" ? "#983931" : "#285936"}
              strokeWidth="4"
            />
          ))}
        </g>
        <g fontSize="11" fontWeight="bold" fill="#183c2c">
          <text transform="translate(43 150) rotate(-90)">Shaw</text>
          <text transform="translate(104 165) rotate(-90)">Hoffman</text>
          <text transform="translate(168 165) rotate(-90)" fill="#8b302a">
            Crestview
          </text>
          <text x="120" y="191">
            Ryan
          </text>
          <text x="113" y="19">
            Spring
          </text>
          <text transform="translate(200 282) rotate(-90)">Morningview</text>
          <text transform="translate(249 274) rotate(-90)">Spring</text>
          <text x="126" y="310">
            E Washington
          </text>
        </g>
      </svg>
    </details>
  );
}
