// Hand-drawn pixel sprites: one character per pixel, "." is transparent.
const PALETTE = {
  k:'#0b0d1a', w:'#ffffff', r:'#e8392f', d:'#8b0000', y:'#f5c800', o:'#f97316',
  b:'#3ea3dd', B:'#1d5fa8', g:'#6f9fd0', l:'#cfe0f5', n:'#7a4a24', s:'#f2b98a', t:'#e0bc8c', c:'#5fd0e8', a:'#9aa3b5', G:'#2fae66'
};
const WORKER = [
  "....kkkkkk....","...kyyyyyyk...","..kyywyyyyyk..","..kyyyyyyyyk..",".kkkkkkkkkkkk.",
  "..kssssssssk..","..kskssssksk..","..kssssssssk..","...kssssssk...","..kbbbbbbbbk..",
  ".ksbbyyyybbsk.",".ksbbbbbbbbsk.","..kbbbbbbbbk..","..kBBBkkBBBk..","..kBBBkkBBBk..","..kkkk..kkkk.."
];
const SPRITES = {
  job: ["kkkkkkkkkkkkkk","kkwwwwwwwwwwkk","kwkwwwwwwwwkwk","kwwkwwwwwwkwwk","kwwwkwrrwkwwwk",
        "kwwwwkrrkwwwwk","kwwwwwkkwwwwwk","kwwwwwwwwwwwwk","kllllllllllllk","kkkkkkkkkkkkkk"],
  worker: WORKER,
  user: WORKER.map((row, i) => i < 5 ? row.replace(/[yw]/g, 'n') : row.replace(/b/g, 'r').replace(/y/g, 'w')),
  sidekiq: ["....kkkkkk..........","...krrrrrrk.........","..krrrrrrrrk........","kkkyyyyyyyyk........",
    ".kykssksskk.........","..kkssssssk.........","...kkrrrrkk.........","..krrrrrrrrkk.......",
    ".krrkrrrrrrrrkkkkk..",".krskrrrrrrrrrrrrwwk",".kkkkyyyyyrrrrrrrwwk","....krrrrrkkkkkkkkk.",
    "....krrrrk..........","....krrrk...........","....krrrk...........","....krrrk...........",
    "....kwwwwk..........","....kkkkkk.........."],
  solid: ["....kkkkkkkkkk....","..kkllllllllllkk..",".kllllllllllllllk.",".kbllllllllllllbk.",
    ".kbbbllllllllbbbk.",".kbbbbbbbbbbbbbbk.",".kbbwkbbbbbbwkbbk.","kkbbkkbbbbbbkkbbkk","kBkbbbbbbbbbbbbkBk",
    "kBkBkkkkkkkkkkBkBk","kBkbbbbkkkkbbbbkBk","kkkbbbbbbbbbbbbkkk",".kBkkkkkkkkkkkkBk.",".kbbbbbbbbbbbbbbk.",
    ".kkbbbbbbbbbbbbkk.","...kkkkkkkkkkkk...","....kBBk..kBBk....","....kkkk..kkkk...."],
  goodjob: ["......kkkkkkkk......","....kkggggggggkk....",".kkkggggggggggggkkk.","kllkggggggggggggkllk",
    "klllkggggggggggklllk","klllkgwkggggwkgklllk","klllkgkkggggkkgklllk","klllkggggggggggklllk",
    ".kllkgggkkkkgggkllk.","..kkkwwkggggkwwkkk..",".....kkkggggkkk.....",".......kggggk.......",
    ".......kggggk.......",".......kggggkkkk....","........kgggggggk...",".........kkkkkkk...."],
  thumb: ["....kkk.....","....kyyk....","....kyyk....","...kyyyk....","..kyyyykkkk.","kkkyyyyyyyyk",
    "kykyyyyyyyyk","kykyyyyyyyk.","kykyyyyyyyk.","kkkyyyyyyk..","..kkkkkkk..."],
  redis: ["...kkkkkkkkkk...",".kkrrrrrrrrrrkk.","krrrrrrwwrrrrrrk","krrrrrrrrrrrrrrk","kddrrrrrrrrrrddk","kkkddddddddddkkk",
    "krrkkkkkkkkkkrrk","krrrrrrrrrrrrrrk","kddrrrrrrrrrrddk","kkkddddddddddkkk","krrkkkkkkkkkkrrk","krrrrrrrrrrrrrrk",
    ".kkddddddddddkk.","...kkkkkkkkkk..."],
  clock: ["...kkkkkk...",".kkwwwwwwkk.",".kwwwkkwwwk.","kwwwwkkwwwwk","kwwwwkkwwwwk","kwwwwkkkkwwk","kwwwwkkkkwwk",
    "kwwwwwwwwwwk","kwwwwwwwwwwk",".kwwwwwwwwk.",".kkwwwwwwkk.","...kkkkkk..."],
  lock: ["...kkkkkk...","..kaaaaaak..",".kaakkkkaak.",".kak....kak.",".kak....kak.","kkkkkkkkkkkk","kyyyyyyyyyyk","kyyyykkyyyyk","kyyyykkyyyyk","kyyyyykyyyyk","kyyyyyyyyyyk","kkkkkkkkkkkk"],
  unlock: ["...kkkkkk...","..kaaaaaak..",".kaakkkkaak.",".kak....kkk.",".kak........","kkkkkkkkkkkk","kGGGGGGGGGGk","kGGGGkkGGGGk","kGGGGkkGGGGk","kGGGGGkGGGGk","kGGGGGGGGGGk","kkkkkkkkkkkk"],
  heart: ["..kkk..kkk..",".krrrkkrrrk.","krwrrrrrrrrk","krrrrrrrrrrk","krrrrrrrrrrk",".krrrrrrrrk.","..krrrrrrk..",
    "...krrrrk...","....krrk....",".....kk....."],
  tomb: ["...kkkkkk...",".kkaaaaaakk.",".kaaaaaaaak.","kaaaakkaaaak","kaakkkkkkaak","kaaaakkaaaak","kaaaakkaaaak",
    "kaaaakkaaaak","kaaaaaaaaaak","kaaaaaaaaaak","kaaaaaaaaaak","kkkkkkkkkkkk"],
  gem: ["..kkkkkkkk..",".krrwrrrrdk.","krrwrrrrrddk","kkkkkkkkkkkk",".krrrrrrddk.","..krrrrddk..",
    "...krrddk...","....krdk....",".....kk....."],
  gopher: [".kk.kkkk.kk.","kcckcccckcck",".kcccccccck.",".kwwwccwwwk.",".kwkwccwkwk.",".kwwwccwwwk.",
    ".kccckkccck.",".kcccwwccck.",".kcccccccck.",".kcccccccck.","..kkkkkkkk..","..ktk..ktk.."],
  crab: ["kk............kk","kokk........kkok","kook.k....k.kook","kookkwk..kwkkook",".kkokkkkkkkkokk.",
    "..kooooooooook..",".koooooooooooook".slice(0,14)+"k.",".koookkkkkkoook.","..kooooooooook..","...kkkkkkkkkk...","..k.k.k..k.k.k.."]
};
function drawSprites(root) {
  root.querySelectorAll('canvas[data-s]').forEach(cv => {
    const rows = SPRITES[cv.dataset.s], px = +cv.dataset.px || 8;
    const w = Math.max(...rows.map(r => r.length));
    cv.width = w; cv.height = rows.length;
    cv.style.width = w * px + 'px'; cv.style.height = rows.length * px + 'px';
    const g = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (PALETTE[ch]) { g.fillStyle = PALETTE[ch]; g.fillRect(x, y, 1, 1); }
    }));
  });
}
