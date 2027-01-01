import { squares } from "@/lib/pixels";

// Little pixel stickers. Each letter is a shade, from a (ember) to e (cream).
const ICONS = {
  experience: `
............
....bbbb....
....b..b....
.eeeeeeeeee.
.dddddddddd.
.dccccccccd.
.bbbbeebbbb.
.cccceecccc.
.cccccccccc.
.cccccccccc.
.bbbbbbbbbb.
............`,
  projects: `
............
.ddddd......
.dccccddddd.
.dccccccccc.
.dccccccccc.
.eeeeeeeeee.
.dddddddddd.
.dddddddddd.
.cdddddddcd.
.dcdcdcdcdc.
.cccccccccc.
............`,
  uses: `
............
.eeeeeeeeee.
.daaaaaaaad.
.daeaaaaaad.
.daaeaaaaad.
.daeaaeeaad.
.daaaaaaaad.
.dddddddddd.
.....cc.....
..cccccccc..
.bbbbbbbbbb.
............`,
  resume: `
..dddddd....
..deeeedc...
..debbedcc..
..deeeeddd..
..debbbbed..
..deeeeeed..
..debbbbed..
..deeeeeed..
..debbeeed..
..deeeeccd..
..deeeeccd..
..dddddddd..`,
  contact: `
............
............
.eeeeeeeeee.
.ceeeeeeeec.
.dceeeeeecd.
.ddceeeecdd.
.dddceecddd.
.ddcdccdcdd.
.dcddddddcd.
.cddddddddc.
.bbbbbbbbbb.
............`,
  chat: `
............
.eeeeeeeee..
.ddddddddd..
.dbdddbddd..
.ddddddddd..
.ccccccccc..
..cc.eeeeee.
..c..dddddd.
.....dbdbdd.
.....cccccc.
........cc..
.........c..`,
};

export type IconName = keyof typeof ICONS;

const COLORS = { a: "#6b2408", b: "#c8420c", c: "#ff7a1a", d: "#ffb066", e: "#ffe9cf" };

export function PixelIcon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden className={`shrink-0 ${className}`}>
      {Object.entries(COLORS).map(([shade, color]) => (
        <path key={shade} d={squares(ICONS[name].trim().split("\n"), shade)} fill={color} />
      ))}
    </svg>
  );
}
