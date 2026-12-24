import { INK, Sketch, cloud, crayon, curve, fill, ink, j, line, oval, poly, rect, reseed, rnd, scribble } from './draw.mjs'

const WOOD = '#d79f5f', WOOD_D = '#b87c42', RED = '#e2583a', YEL = '#f6c544', BLUE = '#6fb1cc', GRN = '#7fae52', NAVY = '#33607a'
const SKIN_A = '#b57a50', SKIN_B = '#c88d5f', SKIN_C = '#a86c45', HAIR = '#40291f'

const text = (x, y, size, s, extra = '') => `<text x="${x}" y="${y}" font-family="Playwrite" font-size="${size}" fill="${INK}" ${extra}>${s}</text>`

/** Face pointing right (dir 1) or left (dir -1). */
function face(s, x, y, dir, down = 0) {
  s.raw(`<circle cx="${x + dir * 3}" cy="${y - 1 + down}" r="1.5" fill="${INK}"/><circle cx="${x + dir * 10}" cy="${y - 1 + down}" r="1.5" fill="${INK}"/>`)
  s.ink(curve([[x + dir * 3, y + 5 + down], [x + dir * 7, y + 7.5 + down], [x + dir * 10, y + 5 + down]], false, 0), 1.4)
}

function windowIn(s, x, y, w, h) {
  s.add(rect(x, y, w, h), '#cfeaf0')
  s.add(cloud(x + w * 0.5, y + h * 0.95, w * 0.3, h * 0.2, 7), '#a9cc7c', 1.2)
  s.ink(line(x + w / 2, y, x + w / 2, y + h)).ink(line(x, y + h / 2, x + w, y + h / 2))
  s.add(rect(x - 5, y + h, w + 10, 6), WOOD)
}

function attic() {
  const s = new Sketch()
  s.add(poly([[84, 274], [350, 84], [616, 274]]), '#b9dfe4')
  for (const [x, y] of [[262, 170], [420, 160], [452, 206], [228, 212], [326, 118]]) s.ink(poly([[x, y - 5], [x + 1.5, y - 1], [x + 5, y], [x + 1.5, y + 1], [x, y + 5], [x - 1.5, y + 1], [x - 5, y], [x - 1.5, y - 1]], true, 0), 1, '#4b8a93')
  s.add(rect(96, 262, 508, 13), WOOD)
  // round window
  s.add(oval(350, 138, 21, 21, 0.02), '#fff0b0').ink(line(350, 117, 350, 159)).ink(line(329, 138, 371, 138))
  // books
  const shelf = s.items.length
  s.add(rect(446, 212, 88, 50), WOOD_D).add(rect(451, 217, 78, 40), '#8c5a30')
  let x = 453
  for (const [w, h, c, lean] of [[9, 34, RED, 0], [7, 30, YEL, 0], [11, 37, NAVY, 0], [8, 28, GRN, 0], [9, 33, '#f2e6c8', 0], [8, 36, BLUE, 0], [8, 32, RED, 7]]) {
    s.add(poly([[x + lean, 257 - h], [x + w + lean, 257 - h], [x + w, 257], [x, 257]], true, 0.5), c, 1.3)
    x += w + 0.8
  }
  s.add(oval(470, 204, 9, 8), YEL, 1.4).add(poly([[504, 212], [498, 194], [518, 194], [513, 212]], true, 0.4), RED, 1.4)
  s.add(cloud(508, 186, 13, 10, 8), GRN, 1.3)
  // bean bag and reader
  s.shift(shelf, -28, 0)
  const reader = s.items.length
  s.add(curve([[214, 262], [206, 236], [228, 212], [262, 206], [290, 222], [312, 244], [312, 262]], true), RED)
  s.ink(curve([[228, 250], [244, 254], [262, 250]]), 1.2)
  s.add(curve([[268, 236], [300, 222], [326, 214], [332, 222], [316, 238], [290, 250], [270, 252]], true, 0.4), NAVY)
  s.add(curve([[322, 216], [336, 216], [338, 240], [340, 258], [326, 259], [326, 238]], true, 0.4), NAVY)
  s.add(curve([[324, 254], [342, 252], [354, 259], [350, 264], [325, 264]], true, 0.3), YEL)
  s.add(curve([[246, 200], [262, 194], [278, 200], [286, 224], [284, 246], [256, 250], [244, 230]], true, 0.4), YEL)
  s.add(cloud(252, 176, 13, 14, 8), HAIR, 1.4).add(cloud(264, 160, 15, 11, 9), HAIR, 1.4)
  s.add(oval(266, 178, 15, 16, 0.02), SKIN_A)
  s.add(curve([[250, 176], [254, 162], [268, 158], [280, 166], [270, 170], [258, 174]], true, 0.3), HAIR, 1.2)
  face(s, 267, 179, 1, 2)
  s.add(poly([[298, 186], [318, 194], [314, 220], [296, 213]], true, 0.5), '#fff8e0').add(poly([[318, 194], [336, 183], [333, 209], [314, 220]], true, 0.5), BLUE)
  s.add(curve([[262, 208], [272, 206], [290, 216], [304, 210], [307, 216], [292, 226], [270, 222]], true, 0.3), YEL)
  s.add(oval(306, 212, 5, 5), SKIN_A, 1.4)
  s.shift(reader, 26, 2)
  // lantern
  s.ink(line(398, 119, 398, 146)).add(poly([[388, 162], [392, 146], [404, 146], [408, 162]], true, 0.4), YEL)
  return s
}

function easelRoom() {
  const s = new Sketch()
  s.add(rect(97, 285, 277, 148), '#f7cfc6').add(rect(97, 420, 277, 14), WOOD)
  for (let x = 116; x < 370; x += 23) s.ink(line(x, 288, x, 418, 1), 1, '#e9a99c')
  windowIn(s, 114, 306, 48, 56)
  // easel
  s.ink(line(262, 300, 244, 424), 4, WOOD_D).ink(line(334, 300, 352, 424), 4, WOOD_D).ink(line(298, 296, 298, 306), 4, WOOD_D)
  s.add(rect(240, 304, 116, 86), '#fffdf0').add(rect(234, 390, 128, 6), WOOD)
  s.ink(line(298, 308, 298, 387, 0.8), 1).ink(line(243, 347, 353, 347, 0.8), 1)
  s.add(curve([[250, 336], [264, 318], [286, 320], [276, 336]], true), GRN, 1.3).add(oval(268, 327, 4, 3), '#fff8d0', 1.2)
  for (let i = 0; i < 5; i++) s.add(oval(311 + i * 7.5, 330 - Math.sin(i * 1.3) * 4, 5.4), i === 4 ? YEL : '#9ac65b', 1.2)
  s.ink(line(256, 354, 288, 354), 1.6, WOOD_D).add(curve([[271, 355], [278, 362], [277, 374], [271, 382], [265, 374], [264, 362]], true, 0.3), '#a8c98a', 1.3)
  s.add(curve([[326, 368], [312, 352], [304, 360], [312, 370], [308, 381], [320, 380]], true, 0.4), RED, 1.3).add(curve([[326, 368], [340, 352], [349, 360], [340, 370], [345, 381], [332, 380]], true, 0.4), YEL, 1.3).ink(line(326, 358, 326, 382), 2.2)
  // painter
  s.add(poly([[188, 392], [201, 392], [200, 424], [188, 424]], true, 0.6), NAVY).add(poly([[203, 392], [216, 392], [217, 424], [205, 424]], true, 0.6), NAVY)
  s.add(curve([[184, 424], [200, 422], [204, 428], [184, 429]], true, 0.2), RED, 1.4).add(curve([[204, 424], [218, 422], [225, 428], [204, 429]], true, 0.2), RED, 1.4)
  s.add(curve([[190, 356], [202, 351], [214, 356], [219, 376], [219, 396], [186, 396], [185, 376]], true, 0.4), '#8cc3a4')
  s.add(oval(202, 338, 15, 16, 0.02), SKIN_B)
  s.add(curve([[186, 338], [184, 324], [196, 315], [212, 317], [220, 328], [208, 327], [196, 330], [192, 340]], true, 0.5), HAIR, 1.3)
  face(s, 204, 339, 1, 0)
  s.add(curve([[204, 360], [213, 358], [228, 362], [240, 358], [242, 365], [228, 372], [208, 370]], true, 0.3), '#8cc3a4').add(oval(243, 361, 5), SKIN_B, 1.4)
  s.ink(line(241, 364, 262, 350, 0.4), 3, WOOD_D).add(oval(263, 349, 3.5, 3), RED, 1.2)
  for (const [x, c] of [[118, YEL], [138, BLUE], [156, RED]]) s.add(rect(x, 408, 14, 14, 0.5), '#fffdf0', 1.4).add(rect(x + 1, 408, 12, 5, 0.3), c, 1.1)
  return s
}

function mathRoom() {
  const s = new Sketch()
  s.add(rect(384, 285, 220, 148), '#d3e5b0').add(rect(384, 420, 220, 14), WOOD)
  for (let y = 300; y < 415; y += 20) for (let x = 396 + (y % 40 ? 10 : 0); x < 600; x += 26) s.ink(line(x, y, x + 4, y + 1, 0.4), 1.2, '#a3c26d')
  s.add(rect(446, 298, 98, 62), '#fffdf0')
  s.raw(text(462, 325, 17, '23 × 14') + text(480, 349, 17, '= 322'))
  s.add(oval(494, 299, 3), RED, 1.2)
  // globe on a shelf
  s.add(rect(554, 346, 46, 6), WOOD).add(oval(577, 327, 14), BLUE).add(curve([[569, 320], [577, 316], [581, 324], [575, 331], [570, 328]], true), GRN, 1.1).ink(curve([[588, 314], [595, 328], [586, 342], [577, 343]])).ink(line(570, 345, 584, 345))
  // desk
  s.ink(line(470, 392, 466, 422), 4, WOOD_D).ink(line(584, 392, 588, 422), 4, WOOD_D)
  s.add(rect(458, 384, 138, 9), WOOD)
  s.add(poly([[486, 383], [490, 375], [520, 380], [520, 384]], true, 0.4), '#fffdf0', 1.4).add(poly([[520, 380], [549, 374], [553, 383], [520, 384]], true, 0.4), '#fffdf0', 1.4)
  s.ink(line(568, 366, 565, 348), 2, RED).ink(line(573, 366, 575, 346), 2, YEL).ink(line(577, 366, 583, 351), 2, NAVY).add(rect(564, 364, 16, 20, 0.6), RED, 1.4)
  // chair and cat
  s.ink(line(408, 340, 408, 422), 4, WOOD_D).ink(line(444, 394, 446, 422), 4, WOOD_D).add(rect(404, 389, 46, 7), WOOD).ink(line(408, 360, 414, 390), 2, WOOD_D)
  s.add(curve([[414, 389], [412, 372], [422, 358], [434, 358], [444, 372], [444, 389]], true, 0.4), '#f0a04b')
  s.ink(curve([[415, 386], [401, 384], [396, 370], [402, 362]]), 5, '#d98632')
  s.add(poly([[419, 348], [418, 331], [430, 339]], true, 0.3), '#f0a04b').add(poly([[434, 339], [446, 331], [445, 348]], true, 0.3), '#f0a04b').add(oval(432, 349, 15, 12.5, 0.02), '#f0a04b')
  s.raw(`<circle cx="427" cy="349" r="1.4" fill="${INK}"/><circle cx="437" cy="349" r="1.4" fill="${INK}"/>`).ink(curve([[427, 353], [429.5, 355.5], [432, 353], [434.5, 355.5], [437, 353]], false, 0), 1.2).ink(line(441, 351, 453, 349, 0.2), 1).ink(line(441, 354, 453, 355, 0.2), 1).ink(line(423, 351, 411, 349, 0.2), 1).ink(line(423, 354, 411, 355, 0.2), 1)
  s.ink(line(420, 372, 426, 371), 1.4).ink(line(421, 379, 427, 378), 1.4)
  return s
}

function kitchen() {
  const s = new Sketch()
  s.add(rect(97, 445, 229, 158), '#fbe08a').add(rect(97, 590, 229, 14), '#c8dfe2')
  for (let x = 114; x < 326; x += 19) s.ink(line(x, 591, x - 6, 603, 0.4), 1.1, '#7aa3aa')
  // shelf
  s.add(rect(108, 494, 78, 6), WOOD)
  for (const [x, w, h, c] of [[112, 15, 22, '#f2a65a'], [130, 13, 17, GRN], [147, 16, 25, '#f7e9c4'], [167, 13, 18, RED]]) s.add(rect(x, 493 - h, w, h, 0.6), c, 1.4).add(rect(x + 1, 489 - h, w - 2, 5, 0.3), WOOD_D, 1.2)
  // lamp
  s.ink(line(218, 445, 218, 470)).add(curve([[198, 490], [204, 474], [218, 469], [232, 474], [238, 490]], true, 0.3), RED)
  // fridge
  s.add(poly([[262, 594], [262, 486], [267, 480], [311, 480], [316, 486], [316, 594]], true, 0.6), '#a9d2d6').ink(line(262, 522, 316, 522)).ink(line(270, 505, 270, 515), 2.6).ink(line(270, 530, 270, 552), 2.6)
  s.add(rect(282, 532, 25, 28), '#fffdf0', 1.3).add(oval(294, 544, 5), YEL, 1.1).add(poly([[285, 557], [292, 549], [298, 554], [304, 551], [304, 558]], true, 0.3), GRN, 1)
  // table, ice, timer
  s.ink(line(122, 552, 118, 594), 4.5, WOOD_D).ink(line(240, 552, 245, 594), 4.5, WOOD_D)
  s.add(rect(110, 545, 142, 9), WOOD)
  for (const [x, k] of [[122, 1], [164, 0.6]]) {
const e = 19 * k, l = x + 7, y = 536
    s.add(poly([[l, y - e], [l + 6, y - e - 6], [l + 6 + e, y - e - 6], [l + e, y - e]], true, 0.3), '#f2fbfd', 1.3).add(poly([[l + e, y - e], [l + 6 + e, y - e - 6], [l + 6 + e, y - 6], [l + e, y]], true, 0.3), '#a9d8e4', 1.3).add(poly([[l, y - e], [l + e, y - e], [l + e, y], [l, y]], true, 0.3), '#d3eef4', 1.3)
    s.add(curve([[x, 530], [x + 32, 530], [x + 27, 543], [x + 5, 543]], true, 0.3), x === 122 ? BLUE : '#fffdf0')
  }
  s.add(oval(222, 531, 12), '#fffdf0').add(rect(219, 514, 6, 5, 0.3), RED, 1.3).ink(line(222, 531, 222, 523, 0.2), 1.5).ink(line(222, 531, 228, 533, 0.2), 1.5)
  // stool
  s.ink(line(178, 576, 174, 595), 3, WOOD_D).ink(line(196, 576, 200, 595), 3, WOOD_D).add(oval(187, 574, 16, 4.5), RED)
  return s
}

function livingRoom() {
  const s = new Sketch()
  s.add(rect(336, 445, 268, 158), '#f9d6a4').add(rect(336, 590, 268, 14), WOOD)
  for (let x = 352; x < 600; x += 30) for (let y = 460 + (x % 60 ? 0 : 14); y < 585; y += 28) s.ink(curve([[x, y], [x + 3, y - 4], [x + 6, y]], false, 0.2), 1.2, '#e0ab68')
  s.add(oval(446, 597, 82, 5.5, 0.02), RED, 1.4)
  windowIn(s, 540, 468, 48, 54)
  // pictures
  s.add(rect(368, 466, 38, 30), YEL).add(rect(373, 471, 28, 20), '#e6f2ef', 1.2).ink(poly([[375, 489], [383, 477], [389, 485], [394, 480], [400, 489]], false, 0.4), 1.3)
  // floor lamp
  s.ink(line(362, 594, 362, 526), 2.6).add(poly([[347, 527], [354, 506], [371, 506], [378, 527]], true, 0.5), '#ffe9a0').ink(line(352, 595, 373, 595), 2.6)
  // armchair
  s.add(curve([[404, 592], [400, 540], [408, 506], [432, 498], [458, 502], [466, 530], [468, 592]], true, 0.5), '#5f9c94')
  // parent
  s.add(curve([[424, 536], [436, 530], [452, 534], [460, 556], [458, 576], [424, 576]], true, 0.4), '#f7f0dc')
  s.add(curve([[430, 562], [456, 558], [486, 560], [491, 568], [488, 592], [476, 592], [474, 577], [434, 580]], true, 0.4), NAVY)
  s.add(curve([[474, 589], [490, 588], [499, 594], [497, 597], [474, 597]], true, 0.2), WOOD_D, 1.4)
  s.add(cloud(430, 520, 12, 17, 9, 0.2), HAIR, 1.4)
  s.add(oval(440, 514, 15, 16, 0.02), SKIN_C)
  s.add(curve([[424, 516], [424, 502], [438, 494], [453, 500], [455, 507], [442, 505], [432, 510], [428, 522]], true, 0.4), HAIR, 1.3)
  face(s, 441, 515, 1, 1)
  s.raw(`<circle cx="444.500" cy="515" r="4.300" fill="none" stroke="${INK}" stroke-width="1.100"/><circle cx="452" cy="515" r="4" fill="none" stroke="${INK}" stroke-width="1.100"/>`.replace(/00"/g, '"'))
  s.add(poly([[466, 520], [490, 514], [496, 546], [472, 551]], true, 0.6), '#fffdf0').ink(line(472, 527, 487, 523, 0.3), 1).ink(line(473, 533, 489, 529, 0.3), 1).ink(line(475, 539, 484, 537, 0.3), 1)
  s.add(curve([[434, 542], [444, 540], [456, 550], [470, 544], [473, 550], [458, 561], [438, 554]], true, 0.3), '#f7f0dc').add(oval(473, 545, 5), SKIN_C, 1.4)
  s.add(curve([[400, 592], [398, 562], [410, 556], [424, 562], [424, 592]], true, 0.4), '#6fb0a7')
  // side table, tea, plant
  s.ink(line(522, 560, 522, 594), 3.5, WOOD_D).ink(line(512, 595, 532, 595), 3).add(oval(522, 558, 19, 4.5), WOOD).add(rect(514, 543, 14, 13, 0.6), RED, 1.4).ink(curve([[528, 546], [534, 549], [528, 553]]), 1.5)
  s.ink(curve([[519, 538], [516, 533], [521, 528], [518, 522]]), 1.1)
  s.add(poly([[560, 572], [586, 572], [582, 595], [564, 595]], true, 0.6), '#e98d5a')
  for (const [x, y] of [[552, 548], [560, 538], [573, 533], [586, 540], [594, 550]]) s.add(curve([[573, 572], [(573 + x) / 2 - 5, (572 + y) / 2], [x, y], [(573 + x) / 2 + 5, (572 + y) / 2 + 4]], true, 0.3), GRN, 1.3)
  return s
}

const ROOMS = [
  ['attic', attic, [84, 84, 532, 192]],
  ['easel', easelRoom, [96, 284, 280, 152]],
  ['math', mathRoom, [382, 284, 224, 152]],
  ['kitchen', kitchen, [96, 444, 232, 162]],
  ['living', livingRoom, [334, 444, 272, 162]],
]

export function house() {
  let defs = '', out = ''
  reseed(41)
  // chimney and smoke
  out += ink(curve([[497, 96], [488, 78], [505, 64], [494, 44], [510, 28], [504, 10]]), 2) + ink(curve([[510, 92], [506, 78], [520, 66], [514, 50]]), 1.5)
  out += crayon(rect(480, 108, 44, 84), '#d9694a') + crayon(rect(474, 100, 56, 12), '#e88962')
  for (const [x, y] of [[484, 124], [502, 124], [492, 134], [508, 144], [486, 146]]) out += ink(line(x, y, x + 12, y, 0.4), 1.2)
  // walls
  out += crayon(poly([[84, 276], [616, 276], [614, 612], [86, 612]]), '#f3dfb0', 2.6)
  for (const [name, draw, box] of ROOMS) {
    reseed(100 + name.length * 13)
    const s = draw()
    const [x, y, w, h] = box
    if (name === 'living') {
      out += `<g>${s.print(true)}${fill(rect(x + 3, y + 2, w - 6, h - 4, 0), 'url(#grain)')}</g>`
      continue
    }
    const shape = name === 'attic' ? `M84 274L350 84L616 274Z` : `M${x + 2} ${y + 2}h${w - 4}v${h - 4}h${4 - w}Z`
    defs += `<mask id="m-${name}" maskUnits="userSpaceOnUse" x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}"><path class="scribble s-${name}" pathLength="100" d="${scribble(x, y, w, h)}" fill="none" stroke="#fff" stroke-width="23" stroke-linejoin="round"/></mask>`
    out += `<g>${s.print(false)}</g><g mask="url(#m-${name})">${s.print(true)}${fill(shape, 'url(#grain)')}</g>`
  }
  reseed(77)
  // beams over the room edges, then the roof
  out += ink(line(86, 280, 614, 280), 7, '#8f6237') + ink(line(90, 439, 610, 439), 7, '#8f6237') + ink(line(379, 282, 379, 437), 6, '#8f6237') + ink(line(331, 442, 331, 606), 6, '#8f6237')
  const roof = poly([[28, 298], [350, 50], [672, 298], [646, 304], [350, 80], [54, 304]])
  out += crayon(roof, '#3f7f8f', 2.6)
  for (let i = 1; i < 15; i++) {
    const t = i / 15
    out += ink(line(28 + 322 * t, 298 - 248 * t, 54 + 296 * t, 304 - 224 * t, 0.6), 1.3) + ink(line(672 - 322 * t, 298 - 248 * t, 646 - 296 * t, 304 - 224 * t, 0.6), 1.3)
  }
  out += ink(line(76, 610, 624, 611), 3.4)
  // grass and hollyhocks at the foot of the walls
  for (let x = 66; x < 640; x += 9 + rnd() * 16) out += ink(curve([[x, 618], [x + j(4), 606], [x + j(8), (x > 86 && x < 612 ? 604 : 594) + j(5)]], false, 0), 1.8, rnd() > 0.5 ? '#3f7a45' : INK)
  for (const [x, h, c] of [[72, 92, RED], [58, 66, YEL], [630, 100, '#f29bb0'], [645, 72, RED], [618, 58, YEL]]) {
    out += ink(curve([[x, 618], [x + 3, 618 - h / 2], [x - 1, 618 - h]], false, 0), 2, '#3f7a45')
    for (let k = 0; k < 4; k++) { const b = cloud(x + j(4), 618 - h + k * 14, 7.5, 7, 6); out += `<g transform="translate(1.5 1)">${fill(b, c)}</g>` + ink(b, 1.2) }
    out += fill(oval(x + 9, 608 - h / 4, 8, 4), '#6fa04d') + ink(oval(x + 9, 608 - h / 4, 8, 4), 1.1)
  }
  return { defs, out }
}

export function oak() {
  reseed(23)
  let s = ''
  const bark = '#a87648'
  s += crayon(curve([[330, 800], [352, 700], [350, 560], [322, 440], [300, 330], [360, 320], [400, 420], [420, 330], [470, 320], [462, 480], [470, 640], [500, 800]], true, 2), bark, 2.6)
  s += crayon(curve([[338, 470], [250, 380], [150, 330], [156, 318], [262, 352], [352, 420]], true, 1.5), bark, 2.2)
  for (const p of [[[372, 760], [384, 640], [376, 520]], [[420, 780], [428, 650], [420, 500], [432, 420]], [[400, 700], [406, 600], [398, 520]], [[450, 760], [446, 680], [450, 600]]]) s += ink(curve(p), 1.7)
  // swing
  s += `<g class="swing">${ink(line(196, 344, 190, 640), 2.2)}${ink(line(256, 372, 252, 640), 2.2)}${crayon(rect(178, 638, 88, 11), '#e2583a', 2)}</g>`
  const G = ['#6f9f45', '#8fba57', '#a9cb68', '#5d8d42']
  for (const [x, y, rx, ry, c] of [
    [420, 90, 150, 110, 3], [250, 120, 130, 96, 0], [120, 230, 104, 76, 3], [330, 250, 130, 76, 0], [470, 230, 110, 100, 1],
    [90, 300, 72, 46, 1], [200, 190, 110, 70, 1], [340, 110, 110, 70, 2], [230, 296, 78, 44, 2], [420, 320, 96, 50, 3],
  ]) {
    s += crayon(cloud(x, y, rx, ry, 13), G[c], 2)
    for (let i = 0; i < 9; i++) {
      const a = x + j(rx * 0.75), b = y + j(ry * 0.7)
      s += ink(curve([[a, b], [a + 6, b - 6], [a + 12, b], [a + 18, b - 6], [a + 24, b]], false, 0.8), 1.4)
    }
  }
  return s
}

function pine(x, y, h, c) {
  const w = h * 0.36
  return ink(line(x, y, x, y - h * 0.2), 2) + crayon(poly([[x - w, y - h * 0.15], [x, y - h], [x + w, y - h * 0.15]]), c, 1.4)
}
const bush = (x, y, r, c) => ink(line(x, y + r, x, y), 2) + crayon(cloud(x, y - r * 0.4, r, r * 0.9, 9), c, 1.4)

export function land() {
  reseed(5)
  let s = ''
  const hill = (pts, c, w = 1.8) => {
    const d = curve(pts, false, 0)
    const area = d + `L1700 1500L-100 1500Z`
    return fill(area, c) + fill(area, 'url(#grain)') + ink(d, w)
  }
  s += hill([[-60, 190], [120, 120], [260, 160], [430, 80], [620, 170], [800, 110], [980, 165], [1180, 70], [1380, 150], [1660, 100]], '#a7cfd8', 1.4)
  s += hill([[-60, 250], [180, 190], [420, 240], [700, 180], [960, 235], [1240, 180], [1660, 230]], '#c9dd95')
  for (const [x, y, h] of [[150, 204, 44], [176, 200, 58], [206, 204, 40], [668, 192, 46], [694, 188, 34], [1090, 212, 50], [1116, 206, 36]]) s += pine(x, y, h, '#5f9468')
  for (const [x, y, r, c] of [[330, 226, 18, '#8db75c'], [366, 232, 13, '#f3b7c0'], [860, 214, 17, '#8db75c'], [896, 222, 12, '#a9cb68'], [500, 226, 12, '#a9cb68']]) s += bush(x, y, r, c)
  s += hill([[-60, 330], [240, 300], [560, 336], [900, 290], [1240, 300], [1660, 330]], '#a5c969', 2)
  // footpath from the house to the bottom of the page
  s += `<g>${crayon(curve([[1000, 352], [1040, 352], [980, 440], [800, 540], [770, 680], [860, 860], [640, 860], [600, 680], [690, 530], [930, 430]], true, 0), '#f6e3ad', 1.6)}</g>`
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 1600, y = 360 + rnd() * 560
    s += ink(`M${Math.round(x)} ${Math.round(y)}l-4 -11m5 11l2 -14m-1 14l8 -10`, 1.5, '#4f8547')
  }
  return s
}

/** A strip of poppies, daisies and long grass. */
export function meadow() {
  reseed(61)
  let s = ''
  for (let x = -10; x < 1620; x += 6) {
    const h = 34 + rnd() * 56 + 18 * Math.sin(x / 130)
    s += ink(`M${x} 170q${Math.round(j(6))} ${-Math.round(h / 2)} ${Math.round(j(18))} ${-Math.round(h)}`, 2.2, ['#4f8547', '#6fa04d', '#8db75c', INK][Math.floor(rnd() * 3.4)])
  }
  for (let x = 20; x < 1600; x += 30 + rnd() * 62) {
    const y = 48 + rnd() * 62, k = rnd()
    s += ink(curve([[x + j(8), 170], [x + j(5), (y + 170) / 2], [x, y]], false, 0), 2, '#3f7a45')
    if (k < 0.4) {
      s += fill(cloud(x, y, 17, 13, 5, 0.3), RED) + fill(cloud(x, y, 17, 13, 5, 0.3), 'url(#grain)') + ink(cloud(x, y, 17, 13, 5, 0.3), 1.6) + fill(oval(x, y + 1, 4.5), INK)
    } else if (k < 0.78) {
      for (let a = 0; a < 9; a++) {
        const t = (a / 9) * 6.28
        const d = curve([[x, y], [x + Math.cos(t - 0.25) * 11, y + Math.sin(t - 0.25) * 10], [x + Math.cos(t) * 16, y + Math.sin(t) * 14], [x + Math.cos(t + 0.25) * 11, y + Math.sin(t + 0.25) * 10]], true, 0.4)
        s += `<path d="${d}" fill="#fffefa" stroke="${INK}" stroke-width="1.2"/>`
      }
      s += fill(oval(x, y, 5), YEL) + ink(oval(x, y, 5), 1.2)
    } else {
      s += fill(cloud(x, y, 9, 8, 6), YEL) + ink(cloud(x, y, 9, 8, 6), 1.4)
    }
  }
  return s
}

export function sun() {
  reseed(9)
  let s = crayon(oval(80, 80, 40, 40, 0.03), '#ffd65a', 2)
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * 6.28, r = 62 + j(4)
    s += ink(line(80 + Math.cos(t) * 50, 80 + Math.sin(t) * 50, 80 + Math.cos(t) * r, 80 + Math.sin(t) * r, 0.8), 2, '#c98a12')
  }
  return s
}
export const cloudShape = (n) => { reseed(n); const d = cloud(100, 50, 84, 28, 9, 0.5); return `<g>${fill(d, '#fffefa')}${ink(d, 1.8)}</g>` }

export function logo() {
  reseed(3)
  return crayon(poly([[9, 20], [31, 20], [30, 36], [10, 36]]), '#f6c544', 2) + crayon(poly([[4, 21], [20, 5], [36, 21]]), '#3f7f8f', 2) + crayon(rect(17, 26, 7, 10, 0.4), '#e2583a', 1.6)
}

/** Maya's lab notes: two ice cubes, two melting times. */
export function labNotes() {
  reseed(88)
  let s = ''
  const bowl = (x, k, c) => {
    const e = 74 * k, cx = x + 65, foot = 158, l = cx - e * 0.62, sk = e * 0.36
    let o = crayon(oval(cx, 134, 66, 17, 0.01), '#fffefa', 2)
    o += crayon(oval(cx, 140, 40 + (1 - k) * 14, 8, 0.02), '#bfe3ec', 1.2, '#4b8a93')
    o += crayon(poly([[l, foot - e], [l + sk, foot - e - sk], [l + sk + e, foot - e - sk], [l + e, foot - e]]), '#f2fbfd', 1.8)
    o += crayon(poly([[l + e, foot - e], [l + sk + e, foot - e - sk], [l + sk + e, foot - sk], [l + e, foot]]), '#a9d8e4', 1.8)
    o += crayon(poly([[l, foot - e], [l + e, foot - e], [l + e, foot], [l, foot]]), '#d3eef4', 1.8)
    o += ink(line(l + e * 0.2, foot - e * 0.8, l + e * 0.2, foot - e * 0.55), 1.6, '#4b8a93')
    return o + crayon(curve([[x - 1, 134], [x + 25, 147], [x + 65, 151], [x + 105, 147], [x + 131, 134], [x + 116, 176], [x + 88, 194], [x + 42, 194], [x + 14, 176]], true, 0.8), c, 2.2)
  }
  s += bowl(30, 0.62, '#f6c544') + bowl(226, 1, '#6fb1cc')
  s += `<g transform="translate(8 4) scale(.42)">${sun()}</g>`
  reseed(89)
  s += text(34, 226, 17, 'in the sun', 'transform="rotate(-2 34 226)"') + text(34, 252, 17, '9 minutes') + text(236, 226, 17, 'in the shade') + text(236, 252, 17, '21 minutes', 'transform="rotate(1.5 236 252)"')
  return s
}

/** Evening: the same house from outside, lamps on. */
export function evening() {
  reseed(52)
  let s = ''
  const L = '#9fc3c0'
  const hill = (pts, c) => { const d = curve(pts, false, 0); const a = d + 'L1700 700L-100 700Z'; return fill(a, c) + fill(a, 'url(#grain)', 'opacity=".22"') + ink(d, 1.8, L, 'opacity=".6"') }
  s += hill([[-60, 200], [200, 130], [480, 190], [800, 110], [1100, 180], [1380, 120], [1660, 180]], '#24505c')
  s += hill([[-60, 270], [300, 220], [700, 262], [1100, 210], [1660, 270]], '#1f4a4a')
  const g = (d, c, w = 2) => fill(d, c) + fill(d, 'url(#grain)', 'opacity=".25"') + ink(d, w, '#0f2a30')
  s += g(rect(1054, 98, 18, 46), '#7d4238')
  s += g(rect(940, 140, 150, 92), '#8d7c5c') + g(poly([[920, 146], [1015, 66], [1110, 146]]), '#2c5f70')
  for (const [x, y, w, h] of [[958, 158, 26, 26], [1002, 158, 26, 26], [1046, 158, 26, 26], [958, 198, 26, 24], [1046, 198, 26, 24]]) s += g(rect(x, y, w, h, 0.6), '#ffd977', 1.6) + ink(line(x + w / 2, y, x + w / 2, y + h, 0.3), 1.4, '#0f2a30') + ink(line(x, y + h / 2, x + w, y + h / 2, 0.3), 1.4, '#0f2a30')
  s += g(rect(1003, 196, 24, 38, 0.6), '#b2503c') + g(oval(1015, 116, 9), '#ffd977', 1.6)
  s += g(rect(1196, 170, 16, 66), '#5b4636') + g(cloud(1204, 128, 66, 56, 12), '#2f6347') + g(cloud(1180, 150, 40, 30, 9), '#3a7350')
  for (let i = 0; i < 70; i++) { const x = rnd() * 1600, y = 290 + rnd() * 160; s += ink(`M${Math.round(x)} ${Math.round(y)}l-4 -11m5 11l2 -14m-1 14l8 -10`, 1.4, '#4b8a78') }
  return s
}
export function moon() {
  reseed(15)
  const d = curve([[60, 14], [34, 30], [28, 60], [46, 86], [74, 90], [54, 72], [48, 46]], true, 0.4)
  let s = fill(d, '#ffe39a') + fill(d, 'url(#grain)', 'opacity=".4"')
  return s
}
