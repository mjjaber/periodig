'use strict';
/* All game content lives here: elements, rock layers, recipes, upgrades, jobs.
   Element line: symbol|name|mass|category|colour|common oxidation states|fact
   Categories: a alkali metal, e alkaline earth, t transition metal, p post-transition metal,
   m metalloid, n nonmetal, h halogen, g noble gas, l lanthanide, c actinide, u superheavy */
const CATS = {
  a: ['Alkali metal', '#ff8a5c'], e: ['Alkaline earth metal', '#ffc24d'], t: ['Transition metal', '#6fb7e8'],
  p: ['Post-transition metal', '#8fd0c0'], m: ['Metalloid', '#b9c95a'], n: ['Nonmetal', '#7ddc86'],
  h: ['Halogen', '#e6e05a'], g: ['Noble gas', '#c79bf2'], l: ['Lanthanide', '#f49ac1'],
  c: ['Actinide', '#ff7b8f'], u: ['Superheavy element', '#c9ced6']
};
const RAW = `H|Hydrogen|1.008|n|#bfe9ff|1,-1|The lightest element. It makes up most of the ordinary matter in the universe.
He|Helium|4.0026|g|#ffd9a8|0|Discovered in sunlight before it was found on Earth. It never freezes at normal pressure.
Li|Lithium|6.94|a|#ff5f7a|1|The lightest metal. It floats on oil and stores charge in phone batteries.
Be|Beryllium|9.0122|e|#a8e0b8|2|Stiff, light and transparent to X-rays. The James Webb telescope mirrors are made of it.
B|Boron|10.81|m|#8f7a5a|3|Added to glass, it makes cookware that survives sudden heat changes.
C|Carbon|12.011|n|#5b6470|4,-4,2,-2|Pencil graphite and diamond are both pure carbon. Only the arrangement of atoms differs.
N|Nitrogen|14.007|n|#7fa8ff|-3,5,3|About 78% of the air you breathe. Its triple bond is very hard to break.
O|Oxygen|15.999|n|#8fdcff|-2,-1|The most common element in Earth's crust by mass, locked inside rock.
F|Fluorine|18.998|h|#e8f58a|-1|The most electronegative element. It pulls electrons harder than any other.
Ne|Neon|20.180|g|#ff6a4d|0|Glows red-orange when current passes through it. Other sign colours use other gases.
Na|Sodium|22.990|a|#ffd257|1|A soft metal that reacts violently with water, yet half of table salt.
Mg|Magnesium|24.305|e|#e9f0f2|2|Sits at the centre of every chlorophyll molecule. It burns with a blinding white flame.
Al|Aluminium|26.982|p|#c8d6df|3|The most common metal in the crust. It was once more precious than gold.
Si|Silicon|28.085|m|#7f8ea3|4,-4|The base of computer chips, and with oxygen, of sand and quartz.
P|Phosphorus|30.974|n|#ff8f6b|5,-3,3|Holds the backbone of DNA together. It was first isolated from urine in 1669.
S|Sulfur|32.06|n|#ffe23d|-2,6,4|The yellow crust around volcanoes. Its compounds give rotten eggs their smell.
Cl|Chlorine|35.45|h|#b6e86a|-1|A toxic green gas alone, but harmless once it takes an electron and becomes chloride.
Ar|Argon|39.95|g|#b58cff|0|Its name means lazy in Greek. It is almost 1% of air and reacts with almost nothing.
K|Potassium|39.098|a|#c98cff|1|Your nerves fire by moving potassium and sodium ions. It burns with a lilac flame.
Ca|Calcium|40.078|e|#f5e9d0|2|Builds bones, shells, chalk, marble and cement.
Sc|Scandium|44.956|t|#d9e3d2|3|A pinch of it makes aluminium much stronger for aircraft and bike frames.
Ti|Titanium|47.867|t|#a9b8c9|4,3|As strong as many steels at just over half the weight. Bone bonds to it well.
V|Vanadium|50.942|t|#6fa0a8|5,3,4|Its ions turn water violet, green, blue or yellow depending on their charge.
Cr|Chromium|51.996|t|#cfe3ea|3,6,2|Gives rubies their red and emeralds their green, and stops steel rusting.
Mn|Manganese|54.938|t|#b88a92|2,4,7|Railway tracks contain it, because it toughens steel against wear.
Fe|Iron|55.845|t|#b9694a|3,2|The most common element in the whole Earth by mass. It carries oxygen in your blood.
Co|Cobalt|58.933|t|#3f6be0|2,3|Has coloured glass deep blue for thousands of years. It is the heart of vitamin B12.
Ni|Nickel|58.693|t|#b7c4a0|2,3|Earth's core is mostly iron and nickel. Many meteorites are too.
Cu|Copper|63.546|t|#e8813f|2,1|One of the few metals that is not grey. It carries electricity in most wiring.
Zn|Zinc|65.38|t|#a9c3cf|2|Coats steel to protect it, corroding first so that the steel does not.
Ga|Gallium|69.723|p|#b7cbe8|3|Melts in your hand, at just under 30 °C.
Ge|Germanium|72.630|m|#9aa58c|4,2|Mendeleev predicted it, with its properties, 15 years before it was found.
As|Arsenic|74.922|m|#8d9a78|3,5,-3|An infamous poison, and also an ingredient of fast microchips.
Se|Selenium|78.971|n|#c2524a|-2,4,6|Named after the Moon. Its grey form conducts better when light hits it.
Br|Bromine|79.904|h|#b5381f|-1|One of only two elements that are liquid at room temperature.
Kr|Krypton|83.798|g|#d7f0ff|0|From 1960 to 1983 the metre was defined by a krypton wavelength of light.
Rb|Rubidium|85.468|a|#d9486e|1|Catches fire in air. Rubidium clocks help satellites and phone networks keep time.
Sr|Strontium|87.62|e|#ff4a3d|2|The source of deep red in fireworks.
Y|Yttrium|88.906|t|#c7d3c0|3|One of four elements named after the same village, Ytterby in Sweden.
Zr|Zirconium|91.224|t|#d2c6a8|4|Barely absorbs neutrons, so it wraps the fuel in nuclear reactors.
Nb|Niobium|92.906|t|#8fa6d6|5,3|Becomes superconducting in the cold. MRI magnets are wound from its alloys.
Mo|Molybdenum|95.95|t|#a3abb5|4,6|Bacteria that turn air into plant food depend on it.
Tc|Technetium|98|t|#8ff0c6|7,4|The lightest element with no stable form. Hospitals use it to image the body.
Ru|Ruthenium|101.07|t|#b8b4c9|4,3|A tiny amount makes platinum and palladium much harder.
Rh|Rhodium|102.91|t|#f0dfe6|3|One of the rarest metals. It cleans exhaust gas inside catalytic converters.
Pd|Palladium|106.42|t|#dcd8cc|2,4|Can soak up hundreds of times its own volume of hydrogen.
Ag|Silver|107.87|t|#eef3f7|1|Conducts electricity and heat better than any other metal.
Cd|Cadmium|112.41|t|#e8c94a|2|Its sulfide is a brilliant yellow pigment that Monet used. It is toxic.
In|Indium|114.82|p|#b9c0e8|3|Soft enough to mark paper. With tin and oxygen it makes touchscreens work.
Sn|Tin|118.71|p|#d5dcdf|4,2|Mixed with copper it started the Bronze Age. A bent bar of it makes a crying sound.
Sb|Antimony|121.76|m|#a9b0c9|3,5,-3|Ancient Egyptians used its black sulfide as eye makeup.
Te|Tellurium|127.60|m|#c9b8a0|-2,4,6|One of the few elements that gold readily bonds with in nature.
I|Iodine|126.90|h|#7a4bb0|-1,5|Dark crystals that give a violet vapour. Your thyroid needs it.
Xe|Xenon|131.29|g|#8fb8ff|0,2,4,6|In 1962 it proved that noble gases can react. It also powers ion thrusters in space.
Cs|Caesium|132.91|a|#ffd98a|1|Its vibrations define the second in atomic clocks. It is a pale gold metal.
Ba|Barium|137.33|e|#a8e05a|2|Makes green fireworks. Its insoluble sulfate shows the gut on X-rays.
La|Lanthanum|138.91|l|#dfe8c8|3|Gives its name to the lanthanides. It improves camera lens glass.
Ce|Cerium|140.12|l|#f0b85a|3,4|The most common rare earth, more abundant than tin. Lighter flints contain it.
Pr|Praseodymium|140.91|l|#9fd64a|3|Its name means green twin. It filters yellow glare in glassblowers' goggles.
Nd|Neodymium|144.24|l|#b88be8|3|Makes the strongest common magnets, found in headphones and wind turbines.
Pm|Promethium|145|l|#6bffb8|3|Has no stable form. Under a kilogram is thought to exist in the crust at any time.
Sm|Samarium|150.36|l|#f0dc9a|3,2|Its magnets keep working at temperatures that would weaken neodymium ones.
Eu|Europium|151.96|l|#ff5a78|3,2|Glows red under UV light. Euro banknotes use it against forgery.
Gd|Gadolinium|157.25|l|#cdd8ea|3|Helps doctors see detail in MRI scans.
Tb|Terbium|158.93|l|#5fe87a|3|Gives screens and lamps a bright green glow.
Dy|Dysprosium|162.50|l|#e8d06b|3|Its name means hard to get. It keeps electric car magnets strong when hot.
Ho|Holmium|164.93|l|#ffb07a|3|Has the highest magnetic moment of any natural element.
Er|Erbium|167.26|l|#ff9fc0|3|Boosts the light signals in the optical cables that carry the internet.
Tm|Thulium|168.93|l|#8fc8ff|3|One of the rarest stable rare earths. It powers some portable X-ray sources.
Yb|Ytterbium|173.05|l|#dfe3b0|3,2|Runs some of the most precise clocks ever built.
Lu|Lutetium|174.97|l|#c8d0d8|3|The last and densest lanthanide. One form of it is used to treat cancer.
Hf|Hafnium|178.49|t|#b0b8b0|4|Used in the tiny insulating layers inside modern processors.
Ta|Tantalum|180.95|t|#8b93b0|5|Resists almost all acids. Phones store charge in tantalum capacitors.
W|Tungsten|183.84|t|#8e959c|6,4|Has the highest melting point of any metal, 3422 °C.
Re|Rhenium|186.21|t|#a7a3b8|7,4,3|One of the last stable elements found. Jet engine blades rely on it.
Os|Osmium|190.23|t|#7f9cc0|4,8,3|The densest natural element, about twice as dense as lead.
Ir|Iridium|192.22|t|#e8e4f0|4,3|A worldwide layer of it marks the asteroid strike that ended the dinosaurs.
Pt|Platinum|195.08|t|#e3e6e0|2,4|Speeds up reactions without being used up. That is what a catalyst does.
Au|Gold|196.97|t|#ffc62e|3,1|Never rusts. One gram can be beaten into a sheet of about one square metre.
Hg|Mercury|200.59|t|#cfd8e0|2,1|The only metal that is liquid at room temperature. It is toxic.
Tl|Thallium|204.38|p|#8fcf8f|1,3|Named after the green line in its spectrum. It is very poisonous.
Pb|Lead|207.2|p|#6d7488|2,4|Dense enough to block X-rays. The word plumbing comes from its Latin name.
Bi|Bismuth|208.98|p|#e08bd0|3,5|Forms rainbow staircase crystals. It is so weakly radioactive that it seems stable.
Po|Polonium|209|m|#ff9d6b|4,2,-2|Found by Marie and Pierre Curie and named after Poland.
At|Astatine|210|h|#9a5bd0|-1|The rarest natural element. The whole crust holds less than a few tens of grams.
Rn|Radon|222|g|#7dffb0|0|A radioactive gas that seeps from rock and can collect in cellars.
Fr|Francium|223|a|#ff6fae|1|Its longest-lived form halves in 22 minutes. No visible piece has ever been made.
Ra|Radium|226|e|#8dffd2|2|Once painted on watch dials to make them glow, until it harmed the painters.
Ac|Actinium|227|c|#8fd8ff|3|Glows blue in the dark because its radiation excites the air.
Th|Thorium|232.04|c|#b9c4b0|4|Its half-life is about the age of the universe. It could fuel reactors.
Pa|Protactinium|231.04|c|#e0c8a0|5,4|So scarce that almost all supplies were once refined from tonnes of uranium waste.
U|Uranium|238.03|c|#a6e34a|4,6|The heaviest element found in large amounts in nature. Its decay helps heat Earth.
Np|Neptunium|237|c|#6fc3ff|5,4|The first element beyond uranium, named after the next planet out.
Pu|Plutonium|244|c|#ff8552|4,3|A lump of the 238 form stays hot by itself. It powers the Curiosity rover.
Am|Americium|243|c|#ffb0c8|3,4|A speck of it sits inside many household smoke detectors.
Cm|Curium|247|c|#d58bff|3|Named after Marie and Pierre Curie. It glows purple in the dark.
Bk|Berkelium|247|c|#ffd06a|3,4|Named after Berkeley, the city where it was first made.
Cf|Californium|251|c|#ff9a4a|3|Gives off so many neutrons that it is used to start nuclear reactors.
Es|Einsteinium|252|c|#7fe0ff|3|Discovered in the debris of the first hydrogen bomb test.
Fm|Fermium|257|c|#ff7fb0|3|The heaviest element that can be made by adding neutrons to lighter ones.
Md|Mendelevium|258|c|#a8ff8f|3,2|Named after Mendeleev. It was first made a few atoms at a time.
No|Nobelium|259|c|#ffe08f|2,3|Unlike its neighbours, it prefers a charge of +2.
Lr|Lawrencium|266|c|#9fb8ff|3|Completes the actinides. It is named after the inventor of the cyclotron.
Rf|Rutherfordium|267|u|#ff9f8f|4|Named after Ernest Rutherford, who discovered the atomic nucleus.
Db|Dubnium|268|u|#8fffd8|5|Named after Dubna in Russia, home of a leading element factory.
Sg|Seaborgium|269|u|#ffc88f|6|Named after Glenn Seaborg while he was still alive.
Bh|Bohrium|270|u|#8fd0ff|7|Named after Niels Bohr, who pictured electrons in energy levels.
Hs|Hassium|269|u|#ffaf6f|8|Named after the German state of Hesse. It is thought to behave like osmium.
Mt|Meitnerium|278|u|#ff8fc8||Named after Lise Meitner, who helped to explain nuclear fission.
Ds|Darmstadtium|281|u|#c8ff8f||Made by firing nickel at lead in Darmstadt, Germany.
Rg|Roentgenium|282|u|#ffe06f||Named after the discoverer of X-rays. It sits below gold in the table.
Cn|Copernicium|285|u|#9fe8ff||Named after Copernicus. It may be a very volatile metal.
Nh|Nihonium|286|u|#ff8f8f||The first element discovered in Japan. Nihon means Japan.
Fl|Flerovium|289|u|#d0b8ff||Close to a predicted island of stability, where heavy atoms may last longer.
Mc|Moscovium|290|u|#8fffa8||Its atoms last less than a second before they decay.
Lv|Livermorium|293|u|#ffb8e0||Named after the Livermore laboratory in California.
Ts|Tennessine|294|u|#e8ff8f||It took a berkelium target with a 330-day half-life to make it.
Og|Oganesson|294|u|#fff2c8|0|The heaviest element known. Only a handful of atoms have ever been made.`;

const EL = {}, ELS = [];
RAW.split('\n').forEach((l, i) => {
  const [s, name, mass, cat, col, ox, fact] = l.split('|');
  const e = { z: i + 1, s, name, mass, cat, col, ox: ox ? ox.split(',').map(Number) : [], fact };
  e.state = 'H He N O F Ne Cl Ar Kr Xe Rn'.split(' ').includes(s) ? 'gas' : s === 'Br' || s === 'Hg' ? 'liquid' : i + 1 > 99 ? 'unknown' : 'solid';
  e.hot = i + 1 > 83 || s === 'Tc' || s === 'Pm';
  EL[s] = e; ELS.push(e);
});

/* Column and row in the 18-column table. Lanthanides and actinides go to rows 9 and 10. */
function tablePos(z) {
  if (z === 1) return [1, 1]; if (z === 2) return [18, 1];
  for (const [first, row] of [[3, 2], [11, 3]]) if (z < first + 8) { const k = z - first; return [k < 2 ? k + 1 : k + 11, row]; }
  if (z < 37) return [z - 18, 4]; if (z < 55) return [z - 36, 5];
  if (z >= 57 && z <= 71) return [z - 57 + 3, 9]; if (z >= 89 && z <= 103) return [z - 89 + 3, 10];
  if (z < 87) return [z < 57 ? z - 54 : z - 68, 6]; return [z < 89 ? z - 86 : z - 100, 7];
}

const LAYERS = [
  { name: 'Topsoil', rows: 40, col: ['#8d5c3c', '#6b4129', '#b27c50'], back: '#3a2419', els: 'O Si Al Fe Ca Na K Mg H C Cl S' },
  { name: 'Red clay', rows: 60, col: ['#a84a32', '#7f3325', '#d07050'], back: '#401a17', els: 'N P Cu Zn F Ti Mn Sn Pb B Li' },
  { name: 'Limestone', rows: 60, col: ['#b89a68', '#8f7448', '#dcc593'], back: '#453722', els: 'Ni Cr Co Ba Sr Zr V I Br Ar Ne As' },
  { name: 'Blue slate', rows: 60, col: ['#4b6d86', '#345067', '#7399b0'], back: '#172734', els: 'Ag W Mo Nb Y Ga Ge Se Cd Sb Bi He' },
  { name: 'Geode belt', rows: 60, col: ['#7d4d80', '#59335f', '#b27fb0'], back: '#2a1630', els: 'Au La Ce Nd Pr In Te Rb Cs Be Hg Kr' },
  { name: 'Pink granite', rows: 60, col: ['#a56a6c', '#7a484e', '#d39a96'], back: '#3a2024', els: 'Pt Pd Sm Eu Gd Tb Dy Ta Hf Xe Sc Tl' },
  { name: 'Magma basalt', rows: 60, col: ['#4b3034', '#2f1d22', '#7a4c48'], back: '#240c0a', els: 'Rh Ru Ir Os Re Ho Er Tm Yb Lu U Th' },
  { name: 'Decay zone', rows: 60, col: ['#4c6a45', '#324a30', '#7d9e68'], back: '#142012', els: 'Tc Pm Po At Rn Fr Ra Ac Pa Np Pu Am' },
  { name: 'Star vault', rows: 60, col: ['#2f4a86', '#1f3363', '#5b7cc0'], back: '#0d1533', els: 'Cm Bk Cf Es Fm Md No Lr Rf Db Sg' },
  { name: 'The core', rows: 60, col: ['#d08a30', '#a5611f', '#ffc967'], back: '#4a2209', els: 'Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og' }
];
const LAYER_VALUE = [10, 30, 80, 200, 500, 1200, 3000, 7500, 18000, 45000];
let _r = 0;
LAYERS.forEach((L, i) => {
  L.i = i; L.start = _r; _r += L.rows; L.els = L.els.split(' ');
  L.els.forEach((s, k) => { EL[s].layer = i; EL[s].val = Math.round(LAYER_VALUE[i] * (.8 + .8 * k / 11)); });
});
const DEPTH = _r, M_PER_ROW = 12;

/* Recipe line: composition|shown formula (blank = same)|name|bond|value multiplier|clue|fact
   Bonds: i ionic, c covalent, n network solid, m alloy. Alloy ratios are simplified. */
const BONDS = {
  i: ['Ionic', 'Metal atoms give electrons to nonmetal atoms. The opposite charges then hold the solid together.'],
  c: ['Covalent', 'Nonmetal atoms share pairs of electrons, which joins them into molecules or groups.'],
  n: ['Network solid', 'Strong bonds run through the entire crystal, so it is very hard and slow to melt.'],
  m: ['Metallic', 'Metal atoms share a sea of loose electrons. A blend of metals is an alloy, not a compound with a fixed formula.']
};
const RECIPES = `H2O||Water|c|3|Two hydrogens share electrons with one oxygen.|The bent shape of the molecule makes water stick to itself. That is why it forms drops.
NaCl||Table salt|i|3|Sodium gives away one electron. Chlorine wants exactly one.|A metal that explodes in water and a toxic gas combine into something you eat.
CO2||Carbon dioxide|c|2.6|One carbon forms double bonds with two oxygens.|You breathe it out and plants take it in. It puts the fizz in soda.
SiO2||Quartz|n|2.6|Silicon has charge +4 and oxygen −2. Cancel them.|Sand, glass and amethyst are all mostly this.
Fe2O3||Rust|i|2.8|Iron is +3 here and oxygen is −2. Find the smallest numbers that cancel.|It forms when iron meets oxygen and water. It also colours Mars red.
Fe3O4||Magnetite|i|3|Three irons with mixed charges and four oxygens. A natural magnet.|Some birds and bacteria carry tiny crystals of it, which may help them navigate.
MgO||Magnesia|i|2.5|Magnesium is +2 and oxygen is −2.|It stays solid to about 2850 °C, so it lines furnaces.
CaO||Quicklime|i|2.5|Calcium is +2 and oxygen is −2.|Heated in a flame it glows brilliant white. Theatres used it, hence the word limelight.
Al2O3||Alumina|i|3|Aluminium is +3 and oxygen is −2.|With a trace of chromium this is ruby. With iron and titanium it is sapphire.
CaCO3||Limestone|i|3|One calcium, one carbon, three oxygens. Shells are made of it.|Marble, chalk, pearls and coral all share this formula.
KCl||Potassium chloride|i|2.6|A +1 metal from bananas meets a −1 halogen.|Used as a salt substitute and as fertiliser.
CH4||Methane|c|2.8|Carbon makes four bonds. Hydrogen makes one.|The main part of natural gas, and a strong greenhouse gas.
HCl||Hydrogen chloride|c|2.6|One hydrogen shares a pair with one chlorine.|Dissolved in water it is hydrochloric acid, the acid in your stomach.
H2SO4||Sulfuric acid|c|3.2|Two hydrogens, one sulfur at +6, and enough oxygen to cancel.|One of the most produced industrial chemicals. It is highly corrosive.
FeS2||Pyrite|i|2.8|One iron with a pair of sulfurs. It fools gold hunters.|Fool's gold gives sparks when struck, and its name comes from the Greek for fire.
SiC||Silicon carbide|n|3|Silicon and carbon, one to one.|Almost as hard as diamond. It is used in brakes, and in chips for electric cars.
NaHCO3||Baking soda|i|3.2|Sodium, hydrogen and carbon, one each, with three oxygens.|Acid makes it release carbon dioxide, which lifts a cake.
C8|C|Diamond|n|5|Only carbon, eight atoms, under huge pressure.|Each carbon bonds to four others in all directions. That is one full unit cell.
C2H6O|C₂H₅OH|Ethanol|c|3.2|Two carbons, six hydrogens, one oxygen.|Yeast makes it from sugar. It is used as a fuel and a disinfectant.
C6H12O6||Glucose|c|4.5|Six carbons, and hydrogen and oxygen in the same ratio as water.|Plants build it from water and carbon dioxide using sunlight.
C2H4|(C₂H₄)ₙ|Polyethylene|c|2.8|Twice as many hydrogens as carbons. Start from two carbons.|Small units link into chains thousands of atoms long. That makes a plastic.
Fe4C|Fe + C|Steel|m|3|Mostly iron. Four parts iron to one part carbon in this lab.|Real steel has far less carbon, usually under 2% by mass.
NH3||Ammonia|c|3|Nitrogen makes three bonds.|Fertiliser made from it feeds roughly half of the people on Earth.
KNO3||Saltpetre|i|3|Potassium +1, nitrogen +5, and three oxygens.|Used as a fertiliser and for curing meat since the Middle Ages.
NaF||Sodium fluoride|i|2.8|A +1 metal and the strongest electron thief.|Tiny amounts in toothpaste help to harden your enamel.
TiO2||Titania|i|3|Titanium is +4 and oxygen is −2.|The white in paint, paper and sunscreen.
TiN||Titanium nitride|n|3.4|Titanium at +3 meets nitrogen at −3.|A gold-coloured coating that makes drill bits last longer.
AlN||Aluminium nitride|n|3|A +3 metal meets nitrogen at −3.|It moves heat well but blocks electricity, which is ideal for cooling chips.
BN||Boron nitride|n|3.4|Boron is +3 and nitrogen is −3.|One form is as soft as graphite. The cubic form is second only to diamond.
B4C||Boron carbide|n|3.6|Four borons for each carbon.|One of the hardest materials known. It is used in body armour.
TiB2||Titanium diboride|n|3.4|One titanium between two borons.|Very hard, and it conducts electricity like a metal.
Cu3Sn|Cu + Sn|Bronze|m|3|Three parts copper to one part tin.|This alloy named an age. Real bronze is nearer to 88% copper.
Cu2Zn|Cu + Zn|Brass|m|2.8|Two parts copper to one part zinc.|Trumpets and door handles are made of it. It kills many bacteria on contact.
ZnS||Zinc sulfide|i|3|Zinc is +2 and sulfur is −2.|It can glow after light hits it. Early TV screens used it.
PbO2||Lead dioxide|i|3|Lead at its higher charge, +4, with oxygen.|The positive plate in the battery that starts most petrol cars.
Ca5P3O13H|Ca₅(PO₄)₃OH|Tooth enamel|i|4|Five calcium, three phosphorus, thirteen oxygens, one hydrogen.|Hydroxyapatite is the hardest substance in your body.
C8H10N4O2||Caffeine|c|5|C₈H₁₀, then four nitrogens and two oxygens.|It blocks the receptors that tell your brain it is tired.
MnO2||Manganese dioxide|i|2.8|Manganese is +4 and oxygen is −2.|The black powder in ordinary alkaline batteries.
CuS||Covellite|i|2.8|Copper at +2 with sulfur at −2.|A shiny indigo-blue mineral. Certain wavelengths make it conduct strangely well.
LiFePO4||Lithium iron phosphate|i|4|Lithium, iron and phosphorus, one each, with four oxygens.|A long-lived, stable battery material used in many electric cars.
LiCoO2||Lithium cobalt oxide|i|4|Lithium +1, cobalt +3, and oxygen to cancel.|Lithium ions slide between its layers each time your phone charges.
Fe6Cr2Ni|Fe + Cr + Ni|Stainless steel|m|3.4|Six iron, two chromium, one nickel.|Chromium forms an invisible oxide skin that heals when scratched.
AlNiCo|Al + Ni + Co|Alnico|m|3.6|The name says it. One of each.|It made the strongest magnets until rare earths arrived. Real alnico also has iron.
Ti6AlV|Ti + Al + V|Aerospace titanium|m|3.6|Six titanium, one aluminium, one vanadium.|Used for jet engines, rockets and artificial hips.
ZrO2||Zirconia|i|3.4|Zirconium is +4 and oxygen is −2.|Cubic zirconia looks like diamond, but it is heavier.
BaSO4||Barite|i|3|Barium +2, sulfur +6, four oxygens.|So insoluble that patients can drink it safely before an X-ray.
Cr2O3||Chrome green|i|3|Chromium is +3 and oxygen is −2.|A very stable green pigment used in paint and on banknotes.
AgBr||Silver bromide|i|3.2|Silver gives one electron and bromine takes one.|Light darkens it. That is how film photography works.
AgI||Silver iodide|i|3.2|Silver with the violet halogen.|Dropped into clouds to help ice form and bring rain.
WC||Tungsten carbide|n|4|Tungsten and carbon, one to one.|Real mining drills use it. So do the tips of ballpoint pens.
MoS2||Molybdenite|i|3.4|Molybdenum is +4 and sulfur is −2.|Its layers slide over each other, which makes a dry lubricant.
GaN||Gallium nitride|n|4|Gallium is +3 and nitrogen is −3.|It made the blue LED possible, and so white LED light. That won a Nobel Prize.
GaAs||Gallium arsenide|n|4|Gallium is +3 and arsenic is −3.|It powers fast radio chips and high-efficiency solar cells in space.
Ni5CrMo|Ni + Cr + Mo|Nickel superalloy|m|3.6|Five nickel, one chromium, one molybdenum.|Keeps its strength when red-hot, so jet engines depend on it.
Nb3Sn||Niobium-tin|m|4|Three niobium for each tin.|It superconducts below about 18 K, and winds very powerful magnets.
CdO2H2|Cd(OH)₂|Cadmium hydroxide|i|3.2|One cadmium at +2 with two OH groups.|Part of the rechargeable nickel-cadmium battery.
Y3Al5O12||YAG crystal|i|4.5|Three yttrium, five aluminium, and oxygen to cancel +24.|With a little neodymium it makes the laser used in welding and surgery.
Bi2Te3||Bismuth telluride|n|4|Bismuth is +3 and tellurium is −2.|Turns a temperature difference into electricity, or electricity into cold.
Nd2Fe14B||Neodymium magnet|m|4.5|Two neodymium, fourteen iron, one boron.|A magnet of this can lift over a thousand times its own weight.
LaNi5||Lanthanum-nickel alloy|m|4|One lanthanum with five nickel.|It soaks up hydrogen like a sponge. Early hybrid car batteries used this family.
YBa2Cu3O7||YBCO superconductor|i|5|One yttrium, two barium, three copper, seven oxygens.|The first superconductor to work in cheap liquid nitrogen. It can float above a magnet.
Au3Cu|Au + Cu|Rose gold|m|3.6|Three parts gold to one part copper.|The copper gives the pink colour. This mix is close to 18 karat by atoms.
HgS||Cinnabar|i|3.2|Mercury is +2 and sulfur is −2.|The vivid red pigment vermilion. It is toxic.
Be3Al2Si6O18||Beryl|i|5|Three beryllium, two aluminium, six silicon, eighteen oxygens.|With a trace of chromium or vanadium it becomes emerald.
CsI||Caesium iodide|i|3.4|A +1 metal and a −1 halogen.|It flashes when radiation hits it, so X-ray detectors use it.
SmCo5||Samarium-cobalt magnet|m|4.2|One samarium with five cobalt.|It stays magnetic above 300 °C.
XeF4||Xenon tetrafluoride|c|4.5|A noble gas gives in to four fluorines.|It showed that noble gases are not completely inert. The molecule is flat and square.
Al4Sc|Al + Sc|Aluminium-scandium|m|3.6|Four parts aluminium to one part scandium.|Light and strong, used in aircraft. Real blends use under 1% scandium.
HfC||Hafnium carbide|n|4|Hafnium and carbon, one to one.|Stays solid to about 3900 °C.
TaC||Tantalum carbide|n|4|Tantalum and carbon, one to one.|A golden-brown ceramic that melts near 3800 °C.
Ta4HfC5||Tantalum hafnium carbide|n|5|Four tantalum, one hafnium, five carbon.|Among the highest melting points ever measured, near 4000 °C.
PtN2H6Cl2|Pt(NH₃)₂Cl₂|Cisplatin|c|5|One platinum, two ammonia molecules, two chlorines.|One of the most important cancer medicines. It locks onto DNA.
Eu2O3||Europium oxide|i|3.8|Europium is +3 and oxygen is −2.|Used to make the red glow in lamps and screens.
UO2||Uranium dioxide|i|4|Uranium at +4 with oxygen.|The black ceramic pellets that fuel most nuclear reactors.
ThO2||Thoria|i|4|Thorium is +4 and oxygen is −2.|It has the highest melting point of any oxide, near 3300 °C.
ReB2||Rhenium diboride|n|4.2|One rhenium with two borons.|Hard enough to scratch diamond in some directions.
OsB2||Osmium diboride|n|4.2|The densest natural metal with two borons.|A superhard material that resists being squeezed.
OsIr|Os + Ir|Osmiridium|m|3.6|The two densest metals, one to one.|It occurs in nature and tips fine fountain pens.
W3Re|W + Re|Tungsten-rhenium|m|3.6|Three tungsten to one rhenium.|Thermometer wires of this alloy work above 2000 °C.
PuO2||Plutonium dioxide|i|4.2|Plutonium at +4 with oxygen.|Its decay heat powers the Voyager probes beyond the planets.
AmO2||Americium dioxide|i|4|Americium at +4 here, with oxygen.|The form used inside smoke detectors.
RaCl2||Radium chloride|i|4|Radium is +2 and chlorine is −1.|Marie Curie refined tonnes of ore to obtain a tenth of a gram of it.`.split('\n').map(l => {
  const [key, f, name, bond, mult, clue, fact] = l.split('|');
  return { key, name, bond, mult: +mult, clue, fact, comp: parseFormula(key), html: f || key.replace(/\d+/g, d => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')) };
});
function parseFormula(f) { const o = {}; f.replace(/([A-Z][a-z]?)(\d*)/g, (_, s, n) => { o[s] = (o[s] || 0) + (+n || 1); }); return o; }
const compKey = c => Object.keys(c).filter(k => c[k]).sort().map(k => k + c[k]).join('.');
const REC = {}, BYCOMP = {};
RECIPES.forEach(r => {
  r.raw = Object.entries(r.comp).reduce((a, [s, n]) => a + EL[s].val * n, 0);
  r.val = Math.round(r.raw * r.mult); REC[r.key] = r; BYCOMP[compKey(r.comp)] = r;
  r.atoms = Object.values(r.comp).reduce((a, b) => a + b, 0); r.layer = Math.max(...Object.keys(r.comp).map(s => EL[s].layer));
});

/* Nuclear reactions really used (or, for the first two, that happen inside stars). Neutrons are left out. */
const FUSION = [
  ['H4', 'He', 'Four hydrogen nuclei become one helium nucleus. This powers the Sun.'],
  ['He3', 'C', 'Three helium nuclei make carbon in old stars. The carbon in your body was made this way.'],
  ['BiCr', 'Bh', 'Bismuth-209 hit by chromium-54, in Darmstadt in 1981.'], ['PbFe', 'Hs', 'Lead-208 hit by iron-58, in 1984.'],
  ['BiFe', 'Mt', 'Bismuth-209 hit by iron-58, in 1982.'], ['PbNi', 'Ds', 'Lead-208 hit by nickel-62, in 1994.'],
  ['BiNi', 'Rg', 'Bismuth-209 hit by nickel-64, in 1994.'], ['PbZn', 'Cn', 'Lead-208 hit by zinc-70, in 1996.'],
  ['BiZn', 'Nh', 'Bismuth-209 hit by zinc-70. Japan needed nine years to see three atoms.'],
  ['PuCa', 'Fl', 'Plutonium-244 hit by calcium-48.'], ['AmCa', 'Mc', 'Americium-243 hit by calcium-48.'],
  ['CmCa', 'Lv', 'Curium-248 hit by calcium-48.'], ['BkCa', 'Ts', 'Berkelium-249 hit by calcium-48.'],
  ['CfCa', 'Og', 'Californium-249 hit by calcium-48.']
].map(([k, out, fact]) => ({ comp: parseFormula(k), out, fact, fee: Math.round(EL[out].val * .6) }));
const BYFUSE = {}; FUSION.forEach(f => BYFUSE[compKey(f.comp)] = f);
const COLLIDER_COST = 400000;

/* Each level: [name, price, effect value, recipe key needed (optional)] */
const UPGRADES = {
  drill: { name: 'Drill', what: 'Cuts faster and through harder rock', unit: v => 'Hardness ' + v, lv: [
    ['Cast iron', 0, 1], ['Carbon steel', 300, 2, 'Fe4C'], ['Titanium nitride', 1200, 3, 'TiN'], ['Tungsten carbide', 3600, 4, 'WC'], ['Boron carbide', 10000, 5, 'B4C'],
    ['Cubic boron nitride', 35000, 6, 'BN'], ['Diamond', 100000, 7, 'C8'], ['Rhenium diboride', 250000, 8, 'ReB2'], ['Osmiridium', 650000, 9, 'OsIr'], ['Osmium diboride', 1800000, 10, 'OsB2']] },
  battery: { name: 'Battery', what: 'Lets you stay down longer', unit: v => v + ' charge', lv: [
    ['Zinc-carbon', 0, 100], ['Lead-acid', 200, 140, 'PbO2'], ['Alkaline', 900, 190, 'MnO2'], ['Lithium iron phosphate', 2800, 250, 'LiFePO4'], ['Lithium cobalt', 9000, 320, 'LiCoO2'],
    ['Heat harvester', 28000, 400, 'Bi2Te3'], ['Uranium reactor', 85000, 480, 'UO2'], ['Plutonium generator', 260000, 560, 'PuO2']] },
  cool: { name: 'Heat shield', what: 'Protects you in deep, hot rock', unit: v => 'Safe to ' + LAYERS[v + 1].name.toLowerCase(), lv: [
    ['Bare metal', 0, 0], ['Water jacket', 700, 1, 'H2O'], ['Alumina', 3000, 2, 'Al2O3'], ['Silicon carbide', 9000, 3, 'SiC'], ['Aluminium nitride', 26000, 4, 'AlN'],
    ['Zirconia', 70000, 5, 'ZrO2'], ['Thoria', 180000, 6, 'ThO2'], ['Hafnium carbide', 480000, 7, 'HfC'], ['Tantalum hafnium carbide', 1300000, 8, 'Ta4HfC5']] },
  cargo: { name: 'Cargo bay', what: 'Holds more samples per trip', unit: v => v + ' samples', lv: [
    ['Tin bucket', 0, 12], ['Crate', 250, 18], ['Steel hold', 1000, 26, 'Fe4C'], ['Polymer hold', 3600, 36, 'C2H4'], ['Double hold', 11500, 48], ['Scandium frame', 34000, 64, 'Al4Sc'], ['Long hold', 100000, 84], ['Vault', 300000, 110, 'Ti6AlV']] },
  hull: { name: 'Hull', what: 'Survives falls, heat and explosions', unit: v => v + ' strength', lv: [
    ['Sheet iron', 0, 100], ['Riveted iron', 250, 150], ['Stainless steel', 900, 220, 'Fe6Cr2Ni'], ['Aerospace titanium', 3500, 310, 'Ti6AlV'], ['Nickel superalloy', 11000, 430, 'Ni5CrMo'],
    ['Titanium diboride', 32000, 580, 'TiB2'], ['Tungsten-rhenium', 95000, 760, 'W3Re'], ['Tantalum carbide', 300000, 1000, 'TaC']] },
  engine: { name: 'Motor', what: 'Drives and flies faster', unit: v => v + ' m/s', lv: [
    ['Simple motor', 0, 6], ['Magnetite motor', 400, 7, 'Fe3O4'], ['Alnico motor', 2000, 8.2, 'AlNiCo'], ['Niobium-tin motor', 9000, 9.6, 'Nb3Sn'], ['Neodymium motor', 38000, 11.2, 'Nd2Fe14B'],
    ['Samarium-cobalt motor', 140000, 13, 'SmCo5'], ['Superconducting motor', 450000, 15, 'YBa2Cu3O7']] },
  lamp: { name: 'Lamp', what: 'Shows ore from further away', unit: v => v + ' tile reach', lv: [
    ['Filament bulb', 0, 3.2], ['Limelight', 300, 4, 'CaO'], ['Phosphor lamp', 1800, 5, 'ZnS'], ['LED array', 8000, 6, 'GaN'], ['YAG laser lamp', 40000, 7.2, 'Y3Al5O12'], ['Europium floodlight', 180000, 8.6, 'Eu2O3']] }
};
const ITEMS = {
  patch: { name: 'Repair foam', what: 'Restores half of your hull', price: 120 },
  cell: { name: 'Spare cell', what: 'Restores half of your charge', price: 100 },
  blast: { name: 'Blast charge', what: 'Clears a 3 by 3 area, boulders included', price: 180 },
  warp: { name: 'Return beacon', what: 'Brings you to the surface at once', price: 600 }
};
/* Jobs are done in order. They steer the player through the ideas. */
const JOBS = [
  ['H2O', 1, 'Fill my empty glass', 'Start with the most famous molecule. Two atoms of one gas, one of another.', 150],
  ['NaCl', 1, 'Season the soup', 'Opposite charges attract. Find a +1 metal and a −1 halogen.', 200],
  ['Fe4C', 1, 'A better drill', 'Mix metal with a little carbon. Then take a second one to the workshop.', 300],
  ['Al2O3', 1, 'Balance the charges', 'Aluminium gives 3 electrons and oxygen takes 2. What is the smallest match?', 450],
  ['CaCO3', 2, 'Rebuild a seashell', 'Three elements this time. The bench shows whether charges cancel.', 700],
  ['NH3', 2, 'Feed the fields', 'Nitrogen needs three partners. Look for it in the red clay.', 1200],
  ['Cu3Sn', 2, 'Start a Bronze Age', 'Alloys do not balance charges. Only the blend matters.', 1800],
  ['Ca5P3O13H', 1, 'Fix a tooth', 'A large formula, but the clue lists every atom.', 3000],
  ['Fe6Cr2Ni', 2, 'Steel that never rusts', 'Chromium protects it. Dig into the limestone.', 5000],
  ['AgBr', 2, 'Take a photograph', 'A +1 metal and a liquid halogen.', 9000],
  ['C8H10N4O2', 1, 'Wake me up', 'I need caffeine. All of its elements are common.', 14000],
  ['GaN', 3, 'Light the tunnels', 'A +3 metal with nitrogen gives blue light.', 24000],
  ['Nd2Fe14B', 2, 'The strongest magnet', 'Two neodymium need a lot of iron.', 60000],
  ['YBa2Cu3O7', 2, 'Make something float', 'A superconductor with a 1-2-3 pattern of metals.', 110000],
  ['PtN2H6Cl2', 2, 'Medicine for the clinic', 'Platinum holds two ammonias and two chlorines.', 260000],
  ['UO2', 3, 'Power the station', 'Uranium gives four electrons here.', 600000],
  ['PuO2', 3, 'Launch a probe', 'It must stay warm for decades.', 1500000],
  ['Og', 1, 'The last square', 'Bring me element 118. Mine it, or use the collider.', 5000000]
];
if (typeof module !== 'undefined') module.exports = { EL, ELS, LAYERS, RECIPES, REC, FUSION, UPGRADES, JOBS, tablePos, DEPTH };
