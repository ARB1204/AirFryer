// Copyright (c) 2026 Arnaud B. — Licence GNU GPL-3.0
(function (root) {
  'use strict';

  var BACKGROUNDS = {
    plat: 'linear-gradient(145deg, #1A334D 0%, #223B52 56%, #0E1722 100%)',
    soupe: 'linear-gradient(145deg, #753D17 0%, #4E2618 58%, #25130D 100%)',
    poisson: 'linear-gradient(145deg, #17445E 0%, #1C3E58 55%, #0D2030 100%)',
    crevettes: 'linear-gradient(145deg, #682B2E 0%, #2C3D52 56%, #151E2A 100%)',
    viande: 'linear-gradient(145deg, #5F203A 0%, #411B2B 56%, #1E0E16 100%)',
    porc: 'linear-gradient(145deg, #6D3323 0%, #49221B 56%, #22110F 100%)',
    volaille: 'linear-gradient(145deg, #664319 0%, #394022 56%, #1A1F13 100%)',
    oeufs: 'linear-gradient(145deg, #705216 0%, #433E1C 56%, #1E1D11 100%)',
    legumes: 'linear-gradient(145deg, #254D23 0%, #3E3D1E 56%, #162114 100%)',
    salade: 'linear-gradient(145deg, #1F522F 0%, #295936 54%, #112819 100%)',
    fromage: 'linear-gradient(145deg, #6E4E1B 0%, #4E331B 56%, #23180F 100%)',
    burger: 'linear-gradient(145deg, #642E1B 0%, #4A2919 56%, #22130D 100%)',
    pizza: 'linear-gradient(145deg, #73251E 0%, #52281B 56%, #25130F 100%)',
    cake: 'linear-gradient(145deg, #6B2E47 0%, #502D2D 56%, #23141A 100%)',
    chocolat: 'linear-gradient(145deg, #4B241B 0%, #311716 56%, #170B0C 100%)',
    millefeuille: 'linear-gradient(145deg, #66431C 0%, #4E2938 56%, #22131B 100%)',
    pain: 'linear-gradient(145deg, #663D1B 0%, #452917 56%, #20130C 100%)',
    beurre: 'linear-gradient(145deg, #66511C 0%, #413A1C 56%, #1F1C10 100%)',
    boisson: 'linear-gradient(145deg, #6A2442 0%, #451F39 56%, #1E101B 100%)'
  };

  var SVGS = {
    viande: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="60" rx="34" ry="20" fill="#FAF6F2" stroke="#1B3A5C" stroke-width="2.2" />'
      + '<ellipse cx="48" cy="59" rx="26" ry="14" fill="#E8D9CE" />'
      + '<path d="M24 54C24 41 38 35 54 37C67 39 74 47 72 57C70 66 56 71 42 69C30 67 24 62 24 54Z" fill="#7D303A" stroke="#4D1A22" stroke-width="2.2" />'
      + '<path d="M28 50C31 41 44 38 56 40C65 42 69 47 67 54C65 60 54 64 43 62C33 60 27 56 28 50Z" fill="#A6444B" />'
      + '<path d="M35 48L46 57M45 44L56 54M55 43L63 50" stroke="#5A1E26" stroke-width="2.4" stroke-linecap="round" />'
      + '<circle cx="59" cy="39" r="5" fill="#F2E2C4" stroke="#8C6239" stroke-width="1.8" />'
      + '<path d="M26 37C31 32 39 30 46 33" stroke="#4C7434" stroke-width="2.5" stroke-linecap="round" />'
      + '<ellipse cx="34" cy="32" rx="4" ry="2" transform="rotate(-25 34 32)" fill="#6C9A4C" />'
      + '<ellipse cx="41" cy="30" rx="4" ry="2" transform="rotate(-12 41 30)" fill="#4C7434" />'
      + '</svg>',

    porc: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="62" rx="34" ry="18" fill="#FAF6F2" stroke="#A6543A" stroke-width="2.2" />'
      + '<path d="M22 54C22 42 35 35 50 36C64 37 74 44 74 55C74 63 63 68 48 68C32 68 22 63 22 54Z" fill="#C26A4A" stroke="#7A3A24" stroke-width="2.2" />'
      + '<ellipse cx="33" cy="53" rx="9" ry="12" fill="#E6A58A" stroke="#8C4730" stroke-width="1.8" />'
      + '<path d="M44 38C47 45 47 58 44 66M55 38C58 45 58 58 55 66M65 42C67 48 67 57 65 63" stroke="#8C4730" stroke-width="2" stroke-linecap="round" />'
      + '<path d="M52 29C58 24 67 25 71 30C65 34 56 34 52 29Z" fill="#6C9A4C" stroke="#4C7434" stroke-width="1.8" />'
      + '<path d="M42 32C46 27 52 27 56 31" stroke="#4C7434" stroke-width="2" stroke-linecap="round" />'
      + '</svg>',

    volaille: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="64" rx="34" ry="17" fill="#FAF6F2" stroke="#BA7216" stroke-width="2.2" />'
      + '<path d="M26 56C25 43 36 33 50 35C61 36 69 44 68 54C67 63 57 68 45 68C34 68 27 63 26 56Z" fill="#D48B3B" stroke="#8A5216" stroke-width="2.2" />'
      + '<path d="M64 47L77 41" stroke="#F6EFE6" stroke-width="6" stroke-linecap="round" />'
      + '<circle cx="79" cy="39" r="3.8" fill="#F6EFE6" stroke="#B8A99A" stroke-width="1.6" />'
      + '<circle cx="76" cy="44" r="3.5" fill="#F6EFE6" stroke="#B8A99A" stroke-width="1.6" />'
      + '<path d="M35 45C42 40 52 40 58 45" stroke="#F6D08A" stroke-width="2.5" stroke-linecap="round" />'
      + '<path d="M22 60A9 9 0 0 1 36 53L29 63Z" fill="#F6D55C" stroke="#B88B1E" stroke-width="1.6" />'
      + '<path d="M39 30C42 24 49 24 52 29C47 32 42 32 39 30Z" fill="#5D8C42" />'
      + '</svg>',

    poisson: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M32 23C32 18 36 18 36 13M48 20C48 15 52 15 52 10M64 23C64 18 68 18 68 13" stroke="#63ACD6" stroke-width="2.5" stroke-linecap="round" />'
      + '<path d="M16 50C26 32 52 30 68 50C52 70 26 68 16 50Z" fill="#3B82A8" stroke="#1E4D68" stroke-width="2.2" />'
      + '<path d="M65 50L82 35V65L65 50Z" fill="#2F6F94" stroke="#1E4D68" stroke-width="2.2" stroke-linejoin="round" />'
      + '<path d="M28 45C36 42 46 42 54 46" stroke="#A6D8F2" stroke-width="2.2" stroke-linecap="round" />'
      + '<circle cx="29" cy="48" r="3.2" fill="#FFFFFF" />'
      + '<circle cx="29" cy="48" r="1.4" fill="#1E4D68" />'
      + '<path d="M40 42C44 47 44 53 40 58M49 43C52 47 52 53 49 57" stroke="#CBE9FA" stroke-width="2.2" stroke-linecap="round" />'
      + '<path d="M20 74C27 70 34 78 41 74C48 70 55 78 62 74C69 70 74 74 78 74" stroke="#2F6F94" stroke-width="2.5" stroke-linecap="round" />'
      + '</svg>',

    crevettes: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="60" rx="32" ry="19" fill="#FAF6F2" stroke="#C85A44" stroke-width="2.2" />'
      + '<path d="M36 62C25 58 23 44 31 35C39 27 54 27 62 36C67 42 66 51 60 55C55 58 49 55 49 49C49 45 53 42 56 44" stroke="#E06D53" stroke-width="11" stroke-linecap="round" />'
      + '<path d="M36 62C25 58 23 44 31 35C39 27 54 27 62 36C67 42 66 51 60 55" stroke="#F6A48C" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 6" />'
      + '<path d="M34 62L24 68L29 58Z" fill="#C85A44" />'
      + '<circle cx="57" cy="44" r="1.8" fill="#2B1917" />'
      + '<path d="M62 42C69 39 74 42 78 46M61 46C68 46 73 49 76 54" stroke="#C85A44" stroke-width="1.6" stroke-linecap="round" />'
      + '<circle cx="48" cy="54" r="7" fill="#F8DE6B" stroke="#BA8E1E" stroke-width="1.8" />'
      + '<path d="M48 48V60M42 54H54" stroke="#FFF9D9" stroke-width="1.4" />'
      + '</svg>',

    oeufs: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<circle cx="48" cy="52" r="32" fill="#FAF6F2" stroke="#BA7216" stroke-width="2.2" />'
      + '<path d="M24 52C22 41 32 32 45 34C54 31 68 35 71 46C74 56 66 67 54 67C46 71 33 69 27 62C24 59 24 55 24 52Z" fill="#FFFFFF" stroke="#E2D4C4" stroke-width="2" />'
      + '<circle cx="44" cy="49" r="11" fill="#F4B426" stroke="#C98212" stroke-width="2" />'
      + '<path d="M39 45A6 6 0 0 1 46 43" stroke="#FFF4C2" stroke-width="2.4" stroke-linecap="round" />'
      + '<circle cx="59" cy="57" r="7" fill="#F4B426" stroke="#C98212" stroke-width="1.8" />'
      + '<path d="M27 64L42 70M56 31L70 38" stroke="#4C7434" stroke-width="3.2" stroke-linecap="round" />'
      + '<circle cx="35" cy="58" r="1.8" fill="#4C7434" />'
      + '<circle cx="54" cy="44" r="1.8" fill="#4C7434" />'
      + '</svg>',

    legumes: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<rect x="16" y="46" width="64" height="24" rx="12" fill="#FAF6F2" stroke="#4C7434" stroke-width="2.2" />'
      + '<path d="M12 53H18M78 53H84" stroke="#4C7434" stroke-width="3" stroke-linecap="round" />'
      + '<circle cx="33" cy="45" r="11" fill="#D95D42" stroke="#8C2F1E" stroke-width="2" />'
      + '<circle cx="50" cy="42" r="12" fill="#639644" stroke="#3B6326" stroke-width="2" />'
      + '<circle cx="65" cy="46" r="10" fill="#E8A634" stroke="#9C6816" stroke-width="2" />'
      + '<circle cx="42" cy="50" r="8" fill="#F2E7CF" stroke="#9E8B6C" stroke-width="1.8" />'
      + '<circle cx="57" cy="51" r="7" fill="#822F50" stroke="#4F1A30" stroke-width="1.8" />'
      + '<path d="M46 28C48 23 54 23 56 28" stroke="#4C7434" stroke-width="2.4" stroke-linecap="round" />'
      + '</svg>',

    salade: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M16 48H80C79 66 66 76 48 76C30 76 17 66 16 48Z" fill="#FAF6F2" stroke="#4C7434" stroke-width="2.2" />'
      + '<circle cx="34" cy="42" r="12" fill="#6C9A4C" stroke="#3D6326" stroke-width="2" />'
      + '<circle cx="50" cy="38" r="14" fill="#83B85D" stroke="#3D6326" stroke-width="2" />'
      + '<circle cx="65" cy="43" r="11" fill="#4C7434" stroke="#2D4A1C" stroke-width="2" />'
      + '<path d="M36 46C36 37 44 32 49 36C52 40 48 48 41 48C38 48 36 47 36 46Z" fill="#D4E89E" stroke="#4C7434" stroke-width="1.8" />'
      + '<circle cx="42" cy="42" r="3" fill="#7D4A2E" />'
      + '<circle cx="60" cy="44" r="5" fill="#D94A4A" stroke="#8C2424" stroke-width="1.6" />'
      + '<circle cx="29" cy="45" r="4.5" fill="#D94A4A" stroke="#8C2424" stroke-width="1.6" />'
      + '<rect x="36" y="76" width="24" height="4" rx="2" fill="#4C7434" />'
      + '</svg>',

    fromage: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="68" rx="34" ry="12" fill="#E8DFD3" stroke="#9E876C" stroke-width="2" />'
      + '<path d="M20 56L54 28L76 46V64H20V56Z" fill="#F2C14E" stroke="#A67618" stroke-width="2.2" stroke-linejoin="round" />'
      + '<path d="M20 56H76" stroke="#A67618" stroke-width="2" />'
      + '<circle cx="38" cy="50" r="4.5" fill="#D99B26" />'
      + '<circle cx="56" cy="44" r="3.5" fill="#D99B26" />'
      + '<circle cx="62" cy="59" r="3" fill="#D99B26" />'
      + '<circle cx="32" cy="60" r="2.6" fill="#D99B26" />'
      + '<circle cx="71" cy="64" r="7" fill="#7C4D30" stroke="#4F2E1A" stroke-width="1.8" />'
      + '</svg>',

    burger: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M20 44C20 29 33 22 48 22C63 22 76 29 76 44H20Z" fill="#D99148" stroke="#8C521C" stroke-width="2.2" />'
      + '<circle cx="38" cy="31" r="1.8" fill="#FFF6DC" />'
      + '<circle cx="48" cy="28" r="1.8" fill="#FFF6DC" />'
      + '<circle cx="58" cy="32" r="1.8" fill="#FFF6DC" />'
      + '<circle cx="43" cy="37" r="1.8" fill="#FFF6DC" />'
      + '<circle cx="54" cy="37" r="1.8" fill="#FFF6DC" />'
      + '<path d="M18 48C23 44 29 52 34 48C39 44 45 52 50 48C55 44 61 52 66 48C71 44 75 49 78 48" stroke="#5A9642" stroke-width="4.5" stroke-linecap="round" />'
      + '<path d="M22 52H74L64 60L54 53L42 60L30 53L22 52Z" fill="#F4C144" stroke="#B88214" stroke-width="1.6" />'
      + '<rect x="19" y="54" width="58" height="12" rx="6" fill="#6E3328" stroke="#421C16" stroke-width="2.2" />'
      + '<path d="M21 66H75V71C75 75 71 78 66 78H30C25 78 21 75 21 71V66Z" fill="#D99148" stroke="#8C521C" stroke-width="2.2" />'
      + '</svg>',

    pizza: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M48 16L78 72C60 80 36 80 18 72L48 16Z" fill="#F4C554" stroke="#A86E18" stroke-width="2.2" stroke-linejoin="round" />'
      + '<path d="M17 69C36 78 60 78 79 69" stroke="#C97B36" stroke-width="8" stroke-linecap="round" />'
      + '<circle cx="48" cy="40" r="6" fill="#C84638" stroke="#7E241C" stroke-width="1.6" />'
      + '<circle cx="37" cy="56" r="5.5" fill="#C84638" stroke="#7E241C" stroke-width="1.6" />'
      + '<circle cx="58" cy="57" r="5.5" fill="#C84638" stroke="#7E241C" stroke-width="1.6" />'
      + '<ellipse cx="48" cy="54" rx="5" ry="3" fill="#4C7434" />'
      + '<circle cx="42" cy="45" r="3" fill="#FFFDF7" />'
      + '<circle cx="55" cy="47" r="3" fill="#FFFDF7" />'
      + '</svg>',

    soupe: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M32 28C32 22 36 22 36 16M48 25C48 19 52 19 52 13M64 28C64 22 68 22 68 16" stroke="#C87A32" stroke-width="2.8" stroke-linecap="round" />'
      + '<path d="M16 42H80C80 62 67 74 48 74C29 74 16 62 16 42Z" fill="#FAF6F2" stroke="#1B3A5C" stroke-width="2.2" />'
      + '<ellipse cx="48" cy="42" rx="30" ry="8" fill="#E69A3A" stroke="#A66418" stroke-width="2" />'
      + '<path d="M36 42C41 38 52 38 58 42C52 45 43 45 38 43" stroke="#FFF6E2" stroke-width="2.5" stroke-linecap="round" />'
      + '<rect x="44" y="39" width="6" height="5" rx="1.5" fill="#C97B36" />'
      + '<rect x="52" y="41" width="5" height="4" rx="1.2" fill="#C97B36" />'
      + '<rect x="34" y="74" width="28" height="5" rx="2.5" fill="#1B3A5C" />'
      + '</svg>',

    cake: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<rect x="20" y="42" width="56" height="30" rx="7" fill="#F2D08A" stroke="#A86E24" stroke-width="2.2" />'
      + '<path d="M20 49C25 55 32 55 37 49C42 55 49 55 54 49C59 55 66 55 71 49C73 51 74 52 76 50V42C76 38 72 35 68 35H28C24 35 20 38 20 42V49Z" fill="#FAF6F2" stroke="#A86E24" stroke-width="2" />'
      + '<circle cx="48" cy="27" r="7" fill="#822F50" stroke="#521A30" stroke-width="1.8" />'
      + '<circle cx="37" cy="31" r="4.5" fill="#C94662" />'
      + '<path d="M48 20C50 15 55 15 57 18" stroke="#4C7434" stroke-width="2.4" stroke-linecap="round" />'
      + '<rect x="14" y="72" width="68" height="5" rx="2.5" fill="#1B3A5C" />'
      + '</svg>',

    chocolat: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<ellipse cx="48" cy="70" rx="34" ry="11" fill="#FAF6F2" stroke="#5C3422" stroke-width="2" />'
      + '<path d="M26 42H70L65 68H31L26 42Z" fill="#5A3022" stroke="#381C13" stroke-width="2.2" stroke-linejoin="round" />'
      + '<ellipse cx="48" cy="42" rx="22" ry="7" fill="#764230" stroke="#381C13" stroke-width="2" />'
      + '<path d="M36 44C39 54 44 58 49 50C53 58 58 54 60 44" fill="#3B1E14" />'
      + '<rect x="52" y="24" width="16" height="16" rx="2.5" transform="rotate(14 52 24)" fill="#4D271B" stroke="#2C140C" stroke-width="1.8" />'
      + '<circle cx="38" cy="35" r="2.2" fill="#E8D2B4" />'
      + '<circle cx="45" cy="38" r="2.2" fill="#E8D2B4" />'
      + '</svg>',

    millefeuille: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<rect x="18" y="28" width="60" height="9" rx="3.5" fill="#FAF6F2" stroke="#8A5420" stroke-width="2" />'
      + '<path d="M22 32.5H74" stroke="#6E3B26" stroke-width="2" stroke-dasharray="6 5" />'
      + '<rect x="20" y="38" width="56" height="11" rx="2.5" fill="#F8E49E" />'
      + '<rect x="18" y="49" width="60" height="8" rx="3" fill="#D48B3B" stroke="#8A5420" stroke-width="1.8" />'
      + '<rect x="20" y="57" width="56" height="11" rx="2.5" fill="#F8E49E" />'
      + '<rect x="18" y="68" width="60" height="8" rx="3" fill="#B87028" stroke="#7A4414" stroke-width="1.8" />'
      + '</svg>',

    pain: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M16 58C16 38 29 27 48 27C67 27 80 38 80 58C80 68 73 72 62 72H34C23 72 16 68 16 58Z" fill="#D48B3B" stroke="#8A4E16" stroke-width="2.2" />'
      + '<path d="M32 36L39 50M47 33L54 49M62 36L68 50" stroke="#FAF0D7" stroke-width="3.2" stroke-linecap="round" />'
      + '<circle cx="28" cy="54" r="1.6" fill="#FAF0D7" />'
      + '<circle cx="43" cy="57" r="1.6" fill="#FAF0D7" />'
      + '<circle cx="59" cy="56" r="1.6" fill="#FAF0D7" />'
      + '<circle cx="71" cy="55" r="1.6" fill="#FAF0D7" />'
      + '</svg>',

    beurre: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M22 48H74C73 64 62 73 48 73C34 73 23 64 22 48Z" fill="#FAF6F2" stroke="#9C7A24" stroke-width="2.2" />'
      + '<ellipse cx="48" cy="48" rx="26" ry="8" fill="#F6DC78" stroke="#B88E24" stroke-width="2" />'
      + '<path d="M37 46C42 40 53 40 59 46" stroke="#FFF9DF" stroke-width="2.8" stroke-linecap="round" />'
      + '<path d="M62 24L52 44" stroke="#B88E24" stroke-width="3.2" stroke-linecap="round" />'
      + '<circle cx="43" cy="47" r="1.8" fill="#4C7434" />'
      + '<circle cx="51" cy="45" r="1.8" fill="#4C7434" />'
      + '<circle cx="48" cy="50" r="1.8" fill="#4C7434" />'
      + '<rect x="34" y="73" width="28" height="4.5" rx="2.2" fill="#9C7A24" />'
      + '</svg>',

    boisson: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<path d="M30 28H66L61 74C60.5 77 58 79 55 79H41C38 79 35.5 77 35 74L30 28Z" fill="#FAF6F2" stroke="#1B3A5C" stroke-width="2.2" stroke-linejoin="round" />'
      + '<path d="M32.5 44H63.5L60 73C59.7 75 58 76.5 56 76.5H40C38 76.5 36.3 75 36 73L32.5 44Z" fill="#C4507A" />'
      + '<ellipse cx="48" cy="44" rx="15.5" ry="4" fill="#DE799E" />'
      + '<path d="M56 16L49 44" stroke="#4C7434" stroke-width="3" stroke-linecap="round" />'
      + '<path d="M36 30C33 24 39 20 44 25C41 29 38 31 36 30Z" fill="#5D8C42" />'
      + '<circle cx="44" cy="57" r="3" fill="#F8D2E0" opacity="0.6" />'
      + '<circle cx="53" cy="64" r="2.2" fill="#F8D2E0" opacity="0.6" />'
      + '</svg>',

    plat: '<svg class="tk-dish-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">'
      + '<circle cx="48" cy="50" r="31" fill="#FAF6F2" stroke="#1B3A5C" stroke-width="2.2" />'
      + '<circle cx="48" cy="50" r="22" fill="#F3ECE6" stroke="#8FA9C4" stroke-width="1.6" />'
      + '<path d="M34 53C37 40 49 34 60 37C58 50 49 60 34 53Z" fill="#4C7434" />'
      + '<path d="M38 51L54 42" stroke="#C8E4A8" stroke-width="2.2" stroke-linecap="round" />'
      + '<circle cx="56" cy="57" r="5.5" fill="#D98B38" stroke="#965618" stroke-width="1.6" />'
      + '<circle cx="41" cy="60" r="4" fill="#1B3A5C" />'
      + '</svg>'
  };

  var KW_SOUP = ['soupe', 'veloute', 'potage', 'bouillon', 'bisque', 'gaspacho', 'minestrone', 'consomme', 'chowder'];
  var KW_DRINK = ['smoothie', 'cocktail', 'boisson', 'vin de ', 'infusion', 'the glace', 'latte', 'chocolat chaud', 'limonade', 'jus de ', 'milkshake', 'shake', 'tisane', 'cafe'];
  var KW_BURGER = ['burger', 'hamburger', 'cheeseburger', 'kebab', 'tacos', 'sandwich', 'wrap de boeuf', 'chaffle'];
  var KW_PIZZA = ['pizza', 'calzone', 'focaccia', 'flammekueche', 'tarte flambee'];
  var KW_SALAD = ['salade', 'poke bowl', 'bowl', 'lettuce wrap', 'tartare', 'taboule', 'coleslaw', 'carpaccio'];
  var KW_CHEESE = ['quiche', 'halloumi', 'crottin', 'roquefort', 'camembert', 'mont d or', 'mont dor', 'reblochon', 'munster', 'chevre', 'parmesan', 'mozzarella', 'fromage frais', 'fromage rape', 'raclette', 'fondue au fromage', 'tartiflette'];
  var KW_SAUCE = ['sauce', 'mayonnaise', 'mayo', 'pesto', 'hummus', 'houmous', 'beurre', 'aioli', 'vinaigrette', 'confit', 'tapenade', 'guacamole', 'terrine', 'rillettes', 'moutarde', 'yaourt', ' dip '];
  var KW_CHOC = ['chocolat', 'cacao', 'brownie', 'truffe', 'ganache', 'nutella', 'moelleux au choc', 'fondant au choc'];
  var KW_PASTRY = ['millefeuille', 'creme brulee', 'creme caramel', 'panna cotta', 'tiramisu', 'cheesecake', 'flan', 'eclair', 'profiterole', 'galette des rois'];
  var KW_CAKE = ['gateau', 'geteau', 'muffin', 'cupcake', 'financier', 'cookie', 'biscuit', 'clafoutis', 'madeleine', 'sorbet', 'glace a ', 'glace au ', 'glace vanille', 'crumble', 'noatmeal', 'bavarois', 'charlotte', 'fraisier', 'mousse aux fruits', 'mousse au citron', 'framboise', 'pommes roties', 'pomme rotie'];
  var KW_BREAD = ['pain', 'baguette', 'brioche', 'viennoiserie', 'croissant', 'etuve', 'lever une pate', 'cracker', 'farine', 'crepe', 'pancake', 'gaufre', 'tortilla', 'naan', 'blini', 'crouton', 'pate brisee', 'pate feuilletee'];
  var KW_SHRIMP = ['crevette', 'gambas', 'homard', 'langoustine', 'moule', 'saint-jacques', 'fruits de mer', 'calamar', 'poulpe', 'crabe', 'scampi', 'shrimp', 'prawn'];
  var KW_FISH = ['saumon', 'cabillaud', 'truite', 'thon', 'sardine', 'hareng', 'dorade', 'sole', 'colin', 'merlu', 'maquereau', 'anchois', 'poisson', 'sashimi', 'rouget', ' bar ', 'espadon', 'morue', 'halibut', 'mahi', 'salmon', 'tuna', ' cod '];
  var KW_EGGS = [' oeuf', ' egg ', ' eggs', 'omelette', 'frittata', 'benedict', 'brouille', 'cocotte', 'petit dejeuner', 'breakfast'];
  var KW_POULTRY = ['poulet', 'chicken', 'dinde', 'volaille', 'aile de poulet', 'ailes de poulet', 'pilon', 'nugget', 'cordon bleu', 'blanc de poulet', 'filet de poulet', 'turkey'];
  var KW_PORK = ['porc', 'pork', 'bacon', 'jambon', 'saucisse', 'chorizo', 'lardon', 'smokies', 'chipolata', 'boudin', 'travers', 'echine', 'filet mignon', 'pulled pork', ' ham '];
  var KW_RED_MEAT = ['boeuf', 'beef', 'agneau', 'agnneau', 'veau', 'viande', 'steak', 'bourguignon', 'boulette', 'canard', 'magret', 'gigot', 'entrecote', 'bavette', 'lapin', 'gibier', 'bolognaise', 'hache', 'lamb', 'duck', 'meatball'];
  var KW_VEG = ['frite', 'pommes de terre', 'pomme de terre', 'patate', 'grenaille', 'carotte', 'artichaut', 'kale', 'herbes sechees', 'courgette', 'poivron', 'chou', 'brocoli', 'poireau', 'aubergine', 'asperge', 'champignon', 'epinard', 'ratatouille', 'gratin', 'legume', 'celeri', 'fenouil', 'haricot', 'tomate', 'avocat', 'risotto de chou'];

  var KW_SAVORY_CAKE = ['crevette', 'saumon', 'thon', 'jambon', 'olive', 'fromage', 'bacon'];
  var KW_SAVORY_TART = ['truite', 'saumon', 'thon', 'jambon', 'oignon', 'poireau', 'chevre', 'fromage', 'tomate', 'lardons'];

  function normalizeText(value) {
    if (value === null || value === undefined) {
      return '';
    }
    var text = String(value).toLowerCase();
    text = text.replace(/œ/g, 'oe').replace(/æ/g, 'ae');
    if (typeof text.normalize === 'function') {
      text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    text = text.replace(/['’`]/g, ' ');
    text = text.replace(/\s+/g, ' ').trim();
    return text;
  }

  function hasAny(haystack, keywords) {
    for (var i = 0; i < keywords.length; i++) {
      if (haystack.indexOf(keywords[i]) !== -1) {
        return true;
      }
    }
    return false;
  }

  function resolveKey(item) {
    if (!item) {
      return 'plat';
    }

    var rawTitle = '';
    var categories = [];
    var explicitIllustration = '';

    if (typeof item === 'string') {
      var trimmed = item.trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(SVGS, trimmed)) {
        return trimmed;
      }
      rawTitle = item;
    } else if (typeof item === 'object') {
      rawTitle = item.name || item.title || '';
      if (Array.isArray(item.category)) {
        categories = item.category;
      } else if (typeof item.category === 'string' && item.category) {
        categories = [item.category];
      }
      if (typeof item.illustration === 'string' && item.illustration) {
        explicitIllustration = item.illustration.trim().toLowerCase();
      }
    }

    var title = ' ' + normalizeText(rawTitle) + ' ';

    // 1. Priorité au titre (avec ordre optimisé pour les plats et usages AirFryer)
    if (hasAny(title, KW_SOUP)) return 'soupe';
    if (hasAny(title, KW_DRINK)) return 'boisson';
    if (hasAny(title, KW_PIZZA)) return 'pizza';
    if (hasAny(title, KW_BURGER)) return 'burger';
    if (hasAny(title, KW_CHOC)) return 'chocolat';
    if (hasAny(title, KW_PASTRY)) return 'millefeuille';
    if (hasAny(title, KW_SHRIMP)) return 'crevettes';
    if (hasAny(title, KW_FISH)) return 'poisson';
    if (hasAny(title, KW_SALAD)) return 'salade';
    if (hasAny(title, KW_EGGS)) return 'oeufs';
    if (hasAny(title, KW_POULTRY)) return 'volaille';
    if (hasAny(title, KW_PORK)) return 'porc';
    if (hasAny(title, KW_RED_MEAT)) return 'viande';
    if (hasAny(title, KW_CHEESE)) return 'fromage';
    if (hasAny(title, KW_CAKE)) return 'cake';
    if (title.indexOf('cake') !== -1 && !hasAny(title, KW_SAVORY_CAKE)) return 'cake';
    if (hasAny(title, KW_BREAD)) return 'pain';
    if (hasAny(title, KW_SAUCE)) return 'beurre';
    if (title.indexOf('tarte') !== -1) {
      return hasAny(title, KW_SAVORY_TART) ? 'fromage' : 'millefeuille';
    }
    if (hasAny(title, KW_VEG)) return 'legumes';

    // 2. Repli catégorie sûr pour les préréglages personnalisés
    for (var c = 0; c < categories.length; c++) {
      var catNorm = normalizeText(categories[c]);
      if (catNorm === 'gateaux') return 'cake';
    }

    // 3. Illustration explicite si valide, sinon plat
    if (explicitIllustration && Object.prototype.hasOwnProperty.call(SVGS, explicitIllustration)) {
      return explicitIllustration;
    }

    return 'plat';
  }

  function getBackground(key) {
    if (typeof key === 'string') {
      var k = key.trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(BACKGROUNDS, k)) {
        return BACKGROUNDS[k];
      }
    }
    return BACKGROUNDS.plat;
  }

  function getSvg(key) {
    if (typeof key === 'string') {
      var k = key.trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(SVGS, k)) {
        return SVGS[k];
      }
    }
    return SVGS.plat;
  }

  function getForItem(item) {
    var key = resolveKey(item);
    return {
      key: key,
      background: getBackground(key),
      svg: getSvg(key)
    };
  }

  root.AirFryerIllustrations = {
    normalizeText: normalizeText,
    resolveKey: resolveKey,
    getBackground: getBackground,
    getSvg: getSvg,
    getForItem: getForItem
  };
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
