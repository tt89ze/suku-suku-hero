// All paths share the hero's 200-unit coordinate space. The shirt hem meets the
// pants at y=235, and every ankle meets the shoe layer at y=270.
export const clothingArtwork = {
  boy: {
    bodyExtra: 2,
    shirts: [
      {
        body: '<path d="M72 165q27 22 56 0l23 15 5 18-19 10-6-12 4 41H66l3-41-6 12-19-10 6-18Z"/><path d="M107 192h15v12l-7 4-8-4Z" fill="#fff2cf" fill-opacity=".45"/><path d="m48 194 15 7m89-7-15 7" stroke="#fff2cf" fill="none"/>',
        sleeve: '<path d="m46 122 40 8" stroke="#fff2cf" stroke-width="4" fill="none"/>',
      },
      {
        body: '<path d="M73 165h54l23 14 6 20-18 9-7-11 4 40H65l4-40-7 11-18-9 6-20Z"/><path d="m82 165 18 10 18-10-1 17-10 4-7-11-7 11-10-4Z" fill="#fff2cf"/><path d="M100 180v20m-53-5 17 7m89-7-17 7" fill="none"/><circle cx="103" cy="191" r="1.5" fill="#fff2cf" stroke="none"/>',
        sleeve: '<path d="m46 119 41 9m-43 2 42 8" stroke="#273a35" fill="none"/>',
      },
      {
        body: '<path d="M73 164q27 19 54 0l24 15 18 31-18 12-19-26 3 41H66l3-41-18 26-19-12 17-31Z"/><path d="M75 170q25 22 50 0m-58 58h67m-97-22 17 12m109-12-15 12" fill="none" stroke="#fff2cf"/><path d="M90 195h20l-1 17H91Z" fill="#fff2cf" fill-opacity=".45"/>',
        sleeve: '<path d="m46 112 42 9m-47 14 45 9m-47 0 46 9" fill="none" stroke="#fff2cf"/>',
      },
      {
        body: '<path d="M71 165 100 183 129 165 150 179 155 201 137 209 132 195 135 237H65l3-42-5 14-19-8 6-22Z"/><path d="m50 185 15 7m-16 4 14 6m87-17-15 7m16 4-14 6M77 225l46-16" fill="none" stroke="#fff2cf" stroke-width="4"/>',
        sleeve: '<path d="m46 116 41 8m-43 2 42 8" fill="none" stroke="#fff2cf" stroke-width="4"/>',
      },
    ],
    pants: [
      '<path d="M67 230h66l-3 27h-25l-5-13-5 13H71Z"/><path d="m72 237 10 8m46-8-10 8" fill="none"/>',
      '<path d="M68 229h64l4 24-30 4-6-12-5 12-31-4Z"/><path d="m69 240-2 12m6-10-1 10m59-12 2 12m-6-10 1 10" stroke="#fff2cf" fill="none"/>',
      '<path d="M66 229h68l-9 43h-20l-5-25-5 25H75Z"/><path d="M79 241l4 23m38-23-4 23" fill="none"/>',
      '<path d="M65 229h70l-4 25-7 18h-19l-5-25-5 25H76l-7-18Z"/><path d="m69 242 16 2 1 11H73Zm62 0-16 2-1 11h13Z" fill="#fff2cf" fill-opacity=".35"/>',
    ],
    shoes: [
      '<path d="M76 270q9 5 18 0l2 15H62q-3-11 14-15Zm48 0q-9 5-18 0l-2 15h34q3-11-14-15Z"/><path d="M65 281h30m10 0h30m-57-6h8m28 0h8" stroke="#fff2cf" fill="none"/>',
      '<path d="m75 269 19 2 3 13-34 1q-6-6 5-10Zm50 0-19 2-3 13 34 1q6-6-5-10Z"/><path d="m69 278 13 2 7-6m42 4-13 2-7-6" stroke="#fff2cf" fill="none"/>',
      '<path d="M76 271q10 3 17-1l4 14q-20 5-35 0 1-9 14-13Zm48 0q-10 3-17-1l-4 14q20 5 35 0-1-9-14-13Z"/><path d="M74 274q7 7 17 2m35-2q-7 7-17 2" fill="none"/>',
      '<path d="M75 266h20l2 19H62v-7l12-6Zm50 0h-20l-2 19h35v-7l-12-6Z"/><path d="M63 282h33m8 0h33m-59-12h11m22 0h11" stroke="#fff2cf" fill="none"/>',
    ],
    extras: [
      '',
      '<path d="M57 107h7m32 3q4-4 8 0m32-3h7" fill="none"/><rect x="63" y="100" width="33" height="24" rx="7" fill="#d0ebec" fill-opacity=".14"/><rect x="104" y="100" width="33" height="24" rx="7" fill="#d0ebec" fill-opacity=".14"/>',
      '<path d="M85 157q15 9 30 0l-2 9-12 5-14-4Z" fill="#e8886c"/><path d="m101 164 16 7-12 3-3 8-7-12Z" fill="#e8886c"/>',
      '<g data-hero-layer="watch" transform="translate(173 202) rotate(29)" stroke-width="2"><rect x="-10" y="-4" width="20" height="8" rx="3" fill="#458c81"/><circle r="6.5" fill="#ffdc75"/><circle r="4.4" fill="#fff7dd" stroke="none"/><path d="M0-2.8V0l2.1 1.2" fill="none" stroke-width="1.3"/></g>',
    ],
  },
  girl: {
    bodyExtra: 3,
    shirts: [
      {
        body: '<path d="M73 165q25 20 54 0l22 11 8 16-18 11-10-10 7 44H64l7-44-10 10-18-11 8-16Z"/><path d="M82 171q18 15 36 0m-47 61q29-6 58 0" fill="none" stroke="#fff2cf"/><circle cx="82" cy="202" r="4" fill="#fff2cf"/>',
        sleeve: '<path d="M45 126q9-3 19 0t23 3" stroke="#fff2cf" stroke-width="4" fill="none"/>',
      },
      {
        body: '<path d="M74 164h52l26 15 5 18-18 10-9-12 7 42H63l7-42-9 12-18-10 5-18Z"/><path d="M82 166q8 17 18 7 10 10 18-7-4 21-18 12-14 9-18-12Z" fill="#fff2cf"/><path d="M100 181v18m-51-7 14 7m88-7-14 7" fill="none"/><circle cx="100" cy="191" r="2" fill="#fff2cf" stroke="none"/>',
        sleeve: '<path d="m46 118 41 9m-44 7 42 8" stroke="#fff2cf" stroke-width="3" fill="none"/>',
      },
      {
        body: '<path d="M74 165q26 18 52 0 18 5 24 15l20 27q-7 10-20 12l-20-26 6 40q-36 8-72 0l6-40-20 26q-13-2-20-12l20-27q6-10 24-15Z"/><path d="M81 171q19 16 38 0m-52 55q33 6 66 0m-97-21 18 10m110-10-18 10" stroke="#fff2cf" fill="none"/><path d="M91 202q9-9 18 0l-9 10Z" fill="#fff2cf" opacity=".7"/>',
        sleeve: '<path d="M44 123q12 0 20 6t21 5m-43 2q10-1 20 6t23 5" fill="none" stroke="#fff2cf"/>',
      },
      {
        body: '<path d="M73 164q26 18 53 0l23 16 7 21-18 9-8-14 4 42H66l4-42-8 14-18-9 7-21Z"/><path d="M79 171 100 190l20-19m-20 19v43M66 222q34-13 68 0M50 191l14 7m86-7-14 7" fill="none" stroke="#fff2cf" stroke-width="4"/><path d="M112 192h9v10h-9Z" fill="#fff2cf"/>',
        sleeve: '<path d="m46 121 41 8m-18-5-3 26" fill="none" stroke="#fff2cf" stroke-width="4"/>',
      },
    ],
    pants: [
      '<path d="M68 230h64l3 24q-10 6-29 4l-6-13-6 13q-19 2-29-4Z"/><path d="M69 250q12 6 23 4m39-4q-12 6-23 4" fill="none"/>',
      '<path d="M68 229h64l4 16q-7 12-29 14l-7-13-7 13q-22-2-29-14Z"/><path d="M65 246q12 10 27 9m43-9q-12 10-27 9" fill="none" stroke="#fff2cf" stroke-width="3"/>',
      '<path d="M67 229h66q3 11 13 24-22 7-46 6-24 1-46-6 10-13 13-24Z"/><path d="m81 238-6 11m44-11 6 11" fill="none" opacity=".5"/><path d="M62 251q38 9 76 0" fill="none" stroke="#fff2cf" stroke-width="2.5"/>',
      '<path d="M67 228h66q1 18 18 39-17 7-51 6-34 1-51-6 17-21 18-39Z"/><path d="M71 251q29 6 58 0m-48 4-4 11m42-11 4 11" fill="none" opacity=".5"/><path d="M58 265q42 10 84 0" fill="none" stroke="#fff2cf" stroke-width="2.5"/>',
    ],
    shoes: [
      '<path d="M75 270q10 8 19 0l3 14q-18 4-35 0-2-9 13-14Zm50 0q-10 8-19 0l-3 14q18 4 35 0 2-9-13-14Z"/><path d="M65 281q13 3 29 0m12 0q16 3 29 0m-59-5 11 2m37-2-11 2" fill="none" stroke="#fff2cf"/>',
      '<path d="M75 267q10 6 18 2l4 14-34 2q-6-6 12-18Zm50 0q-10 6-18 2l-4 14 34 2q6-6-12-18Z"/><path d="m68 281 21-7m43 7-21-7" stroke="#fff2cf" stroke-width="4" fill="none"/>',
      '<path d="M75 270q9 3 19 0l3 14H63q-4-10 12-14Zm50 0q-9 3-19 0l-3 14h34q4-10-12-14Z"/><path d="M74 274q8 4 18 0m34 0q-8 4-18 0" fill="none" stroke="#fff2cf" stroke-width="4"/>',
      '<path d="M74 265q10 4 21 0l2 19q-16 4-35 0l1-8 11-4Zm52 0q-10 4-21 0l-2 19q16 4 35 0l-1-8-11-4Z"/><path d="m77 270 13 2m33-2-13 2m-45 9 30 1m40-1-30 1" stroke="#fff2cf" fill="none"/>',
    ],
    extras: [
      '',
      '<path d="M135 67q-6-15-14-9-3 8 10 13-11 3-6 9 6 4 12-7 5 10 11 7 5-8-8-10 13-5 9-12-7-6-14 9Z" fill="#f4a4bb" stroke-width="2.5"/><path d="m135 65 3 10" stroke="#fff2cf" stroke-width="3"/>',
      '<path d="M43 81Q96 32 153 69l4 12Q100 47 46 93Z" fill="#ac94d1"/><path d="M128 64q-15-15-16-3 0 8 13 8-1 10 9 11l-1-13q11 4 12-3-1-9-17 0Z" fill="#f4a4bb" stroke-width="2.5"/>',
      '<path d="M77 197q-7-7 0-10 4-1 6 3 4-5 8-2 5 6-8 13Z" fill="#f9aabb" stroke-width="2.5"/>',
    ],
  },
};
