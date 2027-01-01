// The 118 elements, generated from the `periodictable` Python package (standard
// atomic weights; mass numbers of the most stable isotope from Np on) plus
// aufbau electron configurations with the known exceptions written out.
// [Z, symbol, English name, Indonesian name, mass, group (x), row (y; 9–10 =
// lanthanides/actinides), category, configuration, electrons per shell]

export type ElementCategory = 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'lanthanide' | 'actinide'
export type ElementRow = [number, string, string, string, number, number, number, ElementCategory, string, string]

export const ELEMENTS: ElementRow[] = [
  [1, "H", "Hydrogen", "Hidrogen", 1.008, 1, 1, "nonmetal", "1s1", "1"],
  [2, "He", "Helium", "Helium", 4.0026, 18, 1, "noble", "1s2", "2"],
  [3, "Li", "Lithium", "Litium", 6.94, 1, 2, "alkali", "[He] 2s1", "2-1"],
  [4, "Be", "Beryllium", "Berilium", 9.0122, 2, 2, "alkaline", "[He] 2s2", "2-2"],
  [5, "B", "Boron", "Boron", 10.81, 13, 2, "metalloid", "[He] 2s2 2p1", "2-3"],
  [6, "C", "Carbon", "Karbon", 12.011, 14, 2, "nonmetal", "[He] 2s2 2p2", "2-4"],
  [7, "N", "Nitrogen", "Nitrogen", 14.007, 15, 2, "nonmetal", "[He] 2s2 2p3", "2-5"],
  [8, "O", "Oxygen", "Oksigen", 15.999, 16, 2, "nonmetal", "[He] 2s2 2p4", "2-6"],
  [9, "F", "Fluorine", "Fluor", 18.9984, 17, 2, "halogen", "[He] 2s2 2p5", "2-7"],
  [10, "Ne", "Neon", "Neon", 20.1797, 18, 2, "noble", "[He] 2s2 2p6", "2-8"],
  [11, "Na", "Sodium", "Natrium", 22.9898, 1, 3, "alkali", "[Ne] 3s1", "2-8-1"],
  [12, "Mg", "Magnesium", "Magnesium", 24.305, 2, 3, "alkaline", "[Ne] 3s2", "2-8-2"],
  [13, "Al", "Aluminum", "Aluminium", 26.9815, 13, 3, "post", "[Ne] 3s2 3p1", "2-8-3"],
  [14, "Si", "Silicon", "Silikon", 28.085, 14, 3, "metalloid", "[Ne] 3s2 3p2", "2-8-4"],
  [15, "P", "Phosphorus", "Fosfor", 30.9738, 15, 3, "nonmetal", "[Ne] 3s2 3p3", "2-8-5"],
  [16, "S", "Sulfur", "Belerang", 32.06, 16, 3, "nonmetal", "[Ne] 3s2 3p4", "2-8-6"],
  [17, "Cl", "Chlorine", "Klor", 35.45, 17, 3, "halogen", "[Ne] 3s2 3p5", "2-8-7"],
  [18, "Ar", "Argon", "Argon", 39.95, 18, 3, "noble", "[Ne] 3s2 3p6", "2-8-8"],
  [19, "K", "Potassium", "Kalium", 39.0983, 1, 4, "alkali", "[Ar] 4s1", "2-8-8-1"],
  [20, "Ca", "Calcium", "Kalsium", 40.078, 2, 4, "alkaline", "[Ar] 4s2", "2-8-8-2"],
  [21, "Sc", "Scandium", "Skandium", 44.9559, 3, 4, "transition", "[Ar] 3d1 4s2", "2-8-9-2"],
  [22, "Ti", "Titanium", "Titanium", 47.867, 4, 4, "transition", "[Ar] 3d2 4s2", "2-8-10-2"],
  [23, "V", "Vanadium", "Vanadium", 50.9415, 5, 4, "transition", "[Ar] 3d3 4s2", "2-8-11-2"],
  [24, "Cr", "Chromium", "Kromium", 51.9961, 6, 4, "transition", "[Ar] 3d5 4s1", "2-8-13-1"],
  [25, "Mn", "Manganese", "Mangan", 54.938, 7, 4, "transition", "[Ar] 3d5 4s2", "2-8-13-2"],
  [26, "Fe", "Iron", "Besi", 55.845, 8, 4, "transition", "[Ar] 3d6 4s2", "2-8-14-2"],
  [27, "Co", "Cobalt", "Kobalt", 58.9332, 9, 4, "transition", "[Ar] 3d7 4s2", "2-8-15-2"],
  [28, "Ni", "Nickel", "Nikel", 58.6934, 10, 4, "transition", "[Ar] 3d8 4s2", "2-8-16-2"],
  [29, "Cu", "Copper", "Tembaga", 63.546, 11, 4, "transition", "[Ar] 3d10 4s1", "2-8-18-1"],
  [30, "Zn", "Zinc", "Seng", 65.38, 12, 4, "transition", "[Ar] 3d10 4s2", "2-8-18-2"],
  [31, "Ga", "Gallium", "Galium", 69.723, 13, 4, "post", "[Ar] 3d10 4s2 4p1", "2-8-18-3"],
  [32, "Ge", "Germanium", "Germanium", 72.63, 14, 4, "metalloid", "[Ar] 3d10 4s2 4p2", "2-8-18-4"],
  [33, "As", "Arsenic", "Arsen", 74.9216, 15, 4, "metalloid", "[Ar] 3d10 4s2 4p3", "2-8-18-5"],
  [34, "Se", "Selenium", "Selenium", 78.971, 16, 4, "nonmetal", "[Ar] 3d10 4s2 4p4", "2-8-18-6"],
  [35, "Br", "Bromine", "Brom", 79.904, 17, 4, "halogen", "[Ar] 3d10 4s2 4p5", "2-8-18-7"],
  [36, "Kr", "Krypton", "Kripton", 83.798, 18, 4, "noble", "[Ar] 3d10 4s2 4p6", "2-8-18-8"],
  [37, "Rb", "Rubidium", "Rubidium", 85.4678, 1, 5, "alkali", "[Kr] 5s1", "2-8-18-8-1"],
  [38, "Sr", "Strontium", "Stronsium", 87.62, 2, 5, "alkaline", "[Kr] 5s2", "2-8-18-8-2"],
  [39, "Y", "Yttrium", "Itrium", 88.9058, 3, 5, "transition", "[Kr] 4d1 5s2", "2-8-18-9-2"],
  [40, "Zr", "Zirconium", "Zirkonium", 91.224, 4, 5, "transition", "[Kr] 4d2 5s2", "2-8-18-10-2"],
  [41, "Nb", "Niobium", "Niobium", 92.9064, 5, 5, "transition", "[Kr] 4d4 5s1", "2-8-18-12-1"],
  [42, "Mo", "Molybdenum", "Molibdenum", 95.95, 6, 5, "transition", "[Kr] 4d5 5s1", "2-8-18-13-1"],
  [43, "Tc", "Technetium", "Teknesium", 98.0, 7, 5, "transition", "[Kr] 4d5 5s2", "2-8-18-13-2"],
  [44, "Ru", "Ruthenium", "Rutenium", 101.07, 8, 5, "transition", "[Kr] 4d7 5s1", "2-8-18-15-1"],
  [45, "Rh", "Rhodium", "Rodium", 102.9055, 9, 5, "transition", "[Kr] 4d8 5s1", "2-8-18-16-1"],
  [46, "Pd", "Palladium", "Paladium", 106.42, 10, 5, "transition", "[Kr] 4d10", "2-8-18-18"],
  [47, "Ag", "Silver", "Perak", 107.8682, 11, 5, "transition", "[Kr] 4d10 5s1", "2-8-18-18-1"],
  [48, "Cd", "Cadmium", "Kadmium", 112.414, 12, 5, "transition", "[Kr] 4d10 5s2", "2-8-18-18-2"],
  [49, "In", "Indium", "Indium", 114.818, 13, 5, "post", "[Kr] 4d10 5s2 5p1", "2-8-18-18-3"],
  [50, "Sn", "Tin", "Timah", 118.71, 14, 5, "post", "[Kr] 4d10 5s2 5p2", "2-8-18-18-4"],
  [51, "Sb", "Antimony", "Antimon", 121.76, 15, 5, "metalloid", "[Kr] 4d10 5s2 5p3", "2-8-18-18-5"],
  [52, "Te", "Tellurium", "Telurium", 127.6, 16, 5, "metalloid", "[Kr] 4d10 5s2 5p4", "2-8-18-18-6"],
  [53, "I", "Iodine", "Iodin", 126.9045, 17, 5, "halogen", "[Kr] 4d10 5s2 5p5", "2-8-18-18-7"],
  [54, "Xe", "Xenon", "Xenon", 131.293, 18, 5, "noble", "[Kr] 4d10 5s2 5p6", "2-8-18-18-8"],
  [55, "Cs", "Cesium", "Sesium", 132.9055, 1, 6, "alkali", "[Xe] 6s1", "2-8-18-18-8-1"],
  [56, "Ba", "Barium", "Barium", 137.327, 2, 6, "alkaline", "[Xe] 6s2", "2-8-18-18-8-2"],
  [57, "La", "Lanthanum", "Lantanum", 138.9055, 3, 9, "lanthanide", "[Xe] 5d1 6s2", "2-8-18-18-9-2"],
  [58, "Ce", "Cerium", "Serium", 140.116, 4, 9, "lanthanide", "[Xe] 4f1 5d1 6s2", "2-8-18-19-9-2"],
  [59, "Pr", "Praseodymium", "Praseodimium", 140.9077, 5, 9, "lanthanide", "[Xe] 4f3 6s2", "2-8-18-21-8-2"],
  [60, "Nd", "Neodymium", "Neodimium", 144.242, 6, 9, "lanthanide", "[Xe] 4f4 6s2", "2-8-18-22-8-2"],
  [61, "Pm", "Promethium", "Prometium", 145.0, 7, 9, "lanthanide", "[Xe] 4f5 6s2", "2-8-18-23-8-2"],
  [62, "Sm", "Samarium", "Samarium", 150.36, 8, 9, "lanthanide", "[Xe] 4f6 6s2", "2-8-18-24-8-2"],
  [63, "Eu", "Europium", "Europium", 151.964, 9, 9, "lanthanide", "[Xe] 4f7 6s2", "2-8-18-25-8-2"],
  [64, "Gd", "Gadolinium", "Gadolinium", 157.25, 10, 9, "lanthanide", "[Xe] 4f7 5d1 6s2", "2-8-18-25-9-2"],
  [65, "Tb", "Terbium", "Terbium", 158.9254, 11, 9, "lanthanide", "[Xe] 4f9 6s2", "2-8-18-27-8-2"],
  [66, "Dy", "Dysprosium", "Disprosium", 162.5, 12, 9, "lanthanide", "[Xe] 4f10 6s2", "2-8-18-28-8-2"],
  [67, "Ho", "Holmium", "Holmium", 164.9303, 13, 9, "lanthanide", "[Xe] 4f11 6s2", "2-8-18-29-8-2"],
  [68, "Er", "Erbium", "Erbium", 167.259, 14, 9, "lanthanide", "[Xe] 4f12 6s2", "2-8-18-30-8-2"],
  [69, "Tm", "Thulium", "Tulium", 168.9342, 15, 9, "lanthanide", "[Xe] 4f13 6s2", "2-8-18-31-8-2"],
  [70, "Yb", "Ytterbium", "Iterbium", 173.045, 16, 9, "lanthanide", "[Xe] 4f14 6s2", "2-8-18-32-8-2"],
  [71, "Lu", "Lutetium", "Lutesium", 174.9668, 17, 9, "lanthanide", "[Xe] 4f14 5d1 6s2", "2-8-18-32-9-2"],
  [72, "Hf", "Hafnium", "Hafnium", 178.486, 4, 6, "transition", "[Xe] 4f14 5d2 6s2", "2-8-18-32-10-2"],
  [73, "Ta", "Tantalum", "Tantalum", 180.9479, 5, 6, "transition", "[Xe] 4f14 5d3 6s2", "2-8-18-32-11-2"],
  [74, "W", "Tungsten", "Wolfram", 183.84, 6, 6, "transition", "[Xe] 4f14 5d4 6s2", "2-8-18-32-12-2"],
  [75, "Re", "Rhenium", "Renium", 186.207, 7, 6, "transition", "[Xe] 4f14 5d5 6s2", "2-8-18-32-13-2"],
  [76, "Os", "Osmium", "Osmium", 190.23, 8, 6, "transition", "[Xe] 4f14 5d6 6s2", "2-8-18-32-14-2"],
  [77, "Ir", "Iridium", "Iridium", 192.217, 9, 6, "transition", "[Xe] 4f14 5d7 6s2", "2-8-18-32-15-2"],
  [78, "Pt", "Platinum", "Platina", 195.084, 10, 6, "transition", "[Xe] 4f14 5d9 6s1", "2-8-18-32-17-1"],
  [79, "Au", "Gold", "Emas", 196.9666, 11, 6, "transition", "[Xe] 4f14 5d10 6s1", "2-8-18-32-18-1"],
  [80, "Hg", "Mercury", "Raksa", 200.592, 12, 6, "transition", "[Xe] 4f14 5d10 6s2", "2-8-18-32-18-2"],
  [81, "Tl", "Thallium", "Talium", 204.38, 13, 6, "post", "[Xe] 4f14 5d10 6s2 6p1", "2-8-18-32-18-3"],
  [82, "Pb", "Lead", "Timbal", 207.2, 14, 6, "post", "[Xe] 4f14 5d10 6s2 6p2", "2-8-18-32-18-4"],
  [83, "Bi", "Bismuth", "Bismut", 208.9804, 15, 6, "post", "[Xe] 4f14 5d10 6s2 6p3", "2-8-18-32-18-5"],
  [84, "Po", "Polonium", "Polonium", 209.0, 16, 6, "post", "[Xe] 4f14 5d10 6s2 6p4", "2-8-18-32-18-6"],
  [85, "At", "Astatine", "Astatin", 210.0, 17, 6, "halogen", "[Xe] 4f14 5d10 6s2 6p5", "2-8-18-32-18-7"],
  [86, "Rn", "Radon", "Radon", 222.0, 18, 6, "noble", "[Xe] 4f14 5d10 6s2 6p6", "2-8-18-32-18-8"],
  [87, "Fr", "Francium", "Fransium", 223.0, 1, 7, "alkali", "[Rn] 7s1", "2-8-18-32-18-8-1"],
  [88, "Ra", "Radium", "Radium", 226.0, 2, 7, "alkaline", "[Rn] 7s2", "2-8-18-32-18-8-2"],
  [89, "Ac", "Actinium", "Aktinium", 227.0, 3, 10, "actinide", "[Rn] 6d1 7s2", "2-8-18-32-18-9-2"],
  [90, "Th", "Thorium", "Torium", 232.0377, 4, 10, "actinide", "[Rn] 6d2 7s2", "2-8-18-32-18-10-2"],
  [91, "Pa", "Protactinium", "Protaktinium", 231.0359, 5, 10, "actinide", "[Rn] 5f2 6d1 7s2", "2-8-18-32-20-9-2"],
  [92, "U", "Uranium", "Uranium", 238.0289, 6, 10, "actinide", "[Rn] 5f3 6d1 7s2", "2-8-18-32-21-9-2"],
  [93, "Np", "Neptunium", "Neptunium", 237.0, 7, 10, "actinide", "[Rn] 5f4 6d1 7s2", "2-8-18-32-22-9-2"],
  [94, "Pu", "Plutonium", "Plutonium", 244.0, 8, 10, "actinide", "[Rn] 5f6 7s2", "2-8-18-32-24-8-2"],
  [95, "Am", "Americium", "Amerisium", 243, 9, 10, "actinide", "[Rn] 5f7 7s2", "2-8-18-32-25-8-2"],
  [96, "Cm", "Curium", "Kurium", 247, 10, 10, "actinide", "[Rn] 5f7 6d1 7s2", "2-8-18-32-25-9-2"],
  [97, "Bk", "Berkelium", "Berkelium", 247, 11, 10, "actinide", "[Rn] 5f9 7s2", "2-8-18-32-27-8-2"],
  [98, "Cf", "Californium", "Kalifornium", 251, 12, 10, "actinide", "[Rn] 5f10 7s2", "2-8-18-32-28-8-2"],
  [99, "Es", "Einsteinium", "Einsteinium", 252, 13, 10, "actinide", "[Rn] 5f11 7s2", "2-8-18-32-29-8-2"],
  [100, "Fm", "Fermium", "Fermium", 257, 14, 10, "actinide", "[Rn] 5f12 7s2", "2-8-18-32-30-8-2"],
  [101, "Md", "Mendelevium", "Mendelevium", 258, 15, 10, "actinide", "[Rn] 5f13 7s2", "2-8-18-32-31-8-2"],
  [102, "No", "Nobelium", "Nobelium", 259, 16, 10, "actinide", "[Rn] 5f14 7s2", "2-8-18-32-32-8-2"],
  [103, "Lr", "Lawrencium", "Lawrensium", 262, 17, 10, "actinide", "[Rn] 5f14 7s2 7p1", "2-8-18-32-32-8-3"],
  [104, "Rf", "Rutherfordium", "Rutherfordium", 261, 4, 7, "transition", "[Rn] 5f14 6d2 7s2", "2-8-18-32-32-10-2"],
  [105, "Db", "Dubnium", "Dubnium", 262, 5, 7, "transition", "[Rn] 5f14 6d3 7s2", "2-8-18-32-32-11-2"],
  [106, "Sg", "Seaborgium", "Seaborgium", 266, 6, 7, "transition", "[Rn] 5f14 6d4 7s2", "2-8-18-32-32-12-2"],
  [107, "Bh", "Bohrium", "Bohrium", 264, 7, 7, "transition", "[Rn] 5f14 6d5 7s2", "2-8-18-32-32-13-2"],
  [108, "Hs", "Hassium", "Hassium", 277, 8, 7, "transition", "[Rn] 5f14 6d6 7s2", "2-8-18-32-32-14-2"],
  [109, "Mt", "Meitnerium", "Meitnerium", 268, 9, 7, "transition", "[Rn] 5f14 6d7 7s2", "2-8-18-32-32-15-2"],
  [110, "Ds", "Darmstadtium", "Darmstadtium", 281, 10, 7, "transition", "[Rn] 5f14 6d8 7s2", "2-8-18-32-32-16-2"],
  [111, "Rg", "Roentgenium", "Roentgenium", 272, 11, 7, "transition", "[Rn] 5f14 6d9 7s2", "2-8-18-32-32-17-2"],
  [112, "Cn", "Copernicium", "Kopernisium", 285, 12, 7, "transition", "[Rn] 5f14 6d10 7s2", "2-8-18-32-32-18-2"],
  [113, "Nh", "Nihonium", "Nihonium", 286, 13, 7, "post", "[Rn] 5f14 6d10 7s2 7p1", "2-8-18-32-32-18-3"],
  [114, "Fl", "Flerovium", "Flerovium", 289, 14, 7, "post", "[Rn] 5f14 6d10 7s2 7p2", "2-8-18-32-32-18-4"],
  [115, "Mc", "Moscovium", "Moskovium", 289, 15, 7, "post", "[Rn] 5f14 6d10 7s2 7p3", "2-8-18-32-32-18-5"],
  [116, "Lv", "Livermorium", "Livermorium", 293, 16, 7, "post", "[Rn] 5f14 6d10 7s2 7p4", "2-8-18-32-32-18-6"],
  [117, "Ts", "Tennessine", "Tenesin", 294, 17, 7, "halogen", "[Rn] 5f14 6d10 7s2 7p5", "2-8-18-32-32-18-7"],
  [118, "Og", "Oganesson", "Oganeson", 294, 18, 7, "noble", "[Rn] 5f14 6d10 7s2 7p6", "2-8-18-32-32-18-8"],
]

export interface Element {
  /** Atomic number. */
  z: number
  symbol: string
  /** [Indonesian, English] */
  name: [string, string]
  mass: number
  /** Column 1–18. */
  x: number
  /** Row 1–7; 9 and 10 are the lanthanides and actinides. */
  y: number
  category: ElementCategory
  config: string
  /** Electrons per shell. */
  shells: number[]
}

export const elements: Element[] = ELEMENTS.map(([z, symbol, en, id, mass, x, y, category, config, shells]) => ({
  z,
  symbol,
  name: [id, en],
  mass,
  x,
  y,
  category,
  config,
  shells: shells.split('-').map(Number),
}))

export const bySymbol: Map<string, Element> = new Map(elements.map((e) => [e.symbol, e]))
