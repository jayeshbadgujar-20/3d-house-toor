export const PROJECT = {
  name: 'Villa Aurelia',
  location: 'Your City / Sector',
  plot: '32′-8″ × 50′-11″',
  plotArea: '1,660 sq.ft',
  style: 'Modern Tropical G+1',
  rera: 'RERA: Add Builder Reg. No.',
  phone: '+91 00000 00000',
};

// Camera presets matched to the building coordinate system:
// Front road is at +Z, Left compound wall at -X, Right stone/planter wall at +X
export const CAMERA_PRESETS = {
  hero: {
    label: 'Hero 3/4',
    pos: [-13.5, 6.2, 16.2],
    target: [0.3, 2.7, 0.4],
    fov: 38,
  },
  front: {
    label: 'Front Elevation',
    pos: [0.2, 3.8, 19.5],
    target: [0.2, 3.2, 1.0],
    fov: 36,
  },
  arrival: {
    label: 'Arrival Gate',
    pos: [-5.8, 2.2, 12.8],
    target: [0.4, 2.1, 2.6],
    fov: 42,
  },
  terrace: {
    label: 'Terrace Lounge',
    pos: [-8.2, 7.6, 10.2],
    target: [-0.8, 4.6, 2.2],
    fov: 40,
  },
  aerial: {
    label: 'Aerial 45°',
    pos: [-15.5, 13.5, 15.0],
    target: [0.2, 2.2, -0.2],
    fov: 38,
  },
  cutaway: {
    label: '45° Cutaway',
    pos: [-12.2, 11.2, 12.4],
    target: [0.2, 1.6, -0.4],
    fov: 38,
  },
  topdown: {
    label: '90° Floorplan',
    pos: [0.2, 21.5, 0.6],
    target: [0.2, 0.4, -0.6],
    fov: 36,
  },
};

// Rooms mapped 1:1 to floor plan.png coordinates + 16mm wide room renders
export const ROOMS = [
  {
    id: 'hall',
    name: 'Hall & Living',
    level: 'GROUND FLOOR',
    dims: '20′-9″ × 15′-0″',
    pos: [1.9, 2.1, 0.9],
    description:
      'Live 3D 20′-9″ × 15′-0″ living hall matching the CAD plan: L-shaped sofa along the left/front side, white & dark-granite dog-leg staircase with SS/glass railing, backlit marble Pooja mandir underneath, passage to bedrooms, and barred sliding windows.',
    orientation: 'East / Front Facing',
  },
  {
    id: 'kitchen',
    name: 'Modular Kitchen',
    level: 'GROUND FLOOR',
    dims: '14′-8″ × 12′-6″',
    pos: [-2.0, 2.1, 1.2],
    description:
      'Live 3D L-shaped modular kitchen with fridge and left utility door, black granite counter, gas hob & chimney on the left wall, sink directly under the front sliding window, and a solid cream partition wall shared with the Hall.',
    orientation: 'West / Front Facing',
  },
  {
    id: 'master-bed',
    name: 'Master Bedroom',
    level: 'GROUND FLOOR',
    dims: '15′-2″ × 12′-0″',
    pos: [2.1, 2.1, -4.1],
    description:
      'Live 3D 15′-2″ × 12′-0″ king suite with right-wall bed against textured plaster & wood slats, north-facing sliding window with safety grill, left sliding wardrobe, and the attached 4′×6′ en-suite bath door in the north-east corner.',
    orientation: 'North-East Corner',
  },
  {
    id: 'bedroom-2',
    name: 'Second Bedroom',
    level: 'GROUND FLOOR',
    dims: '11′-7″ × 14′-6″',
    pos: [-1.8, 2.1, -4.0],
    description:
      'Live 3D 11′-7″ × 14′-6″ corner bedroom featuring left & north sliding windows with safety bars, study nook, warm oak-look plank flooring, and the attached 6′×4′ bathroom projecting into the top-right corner as drawn in the floor plan.',
    orientation: 'North-West Corner',
  },
  {
    id: 'terrace',
    name: 'Pergola Terrace',
    level: 'FIRST FLOOR',
    dims: 'Open Sky Deck',
    pos: [-1.7, 5.1, 3.3],
    description:
      'Live 3D balcony matched directly to the front elevation: grey 2×2 ft outdoor stone tiles, left fin wall with 3 vertical slits, glass balustrade with steel rail, white pergola cutout, vertical white louvers with trailing vine, and peach cornice band.',
    orientation: 'South / Panorama',
  },
  {
    id: 'otta',
    name: 'Otta & Arrival',
    level: 'GROUND FLOOR',
    dims: '7′-10″ × 9′-9″',
    pos: [2.4, 1.6, 4.9],
    description:
      'Live 3D entrance veranda (7′-10″ × 9′-9″) featuring the built-in L-shaped marble-top seating bench, stacked-stone facade, grooved teak main door, barred Hall & slit windows, peach chajja overhang with downlights, and glowing planter feature wall.',
    orientation: 'Front Entry',
  },
  {
    id: 'pooja',
    name: 'Stair & Pooja',
    level: 'GROUND FLOOR',
    dims: 'Central Atrium',
    pos: [2.5, 2.2, -1.6],
    description:
      'Live 3D white concrete U-shaped staircase with dark granite treads and SS/glass balustrade rising from the Hall, with a backlit white marble Pooja mandir tucked neatly beneath the mid-landing.',
    orientation: 'East Core',
  },
];

// Real architectural elevation renders from user's folder
export const ELEVATIONS = [
  {
    id: 'el1',
    tag: 'ELEVATION 01',
    title: 'Aerial 45° Perspective',
    desc: 'Complete terraced rooftop, stone parapet tiles, white pergola frame with greenery, and perimeter compound wall.',
    src: './assets/elevations/elevation1.jpeg',
  },
  {
    id: 'el2',
    tag: 'ELEVATION 02',
    title: 'Front Orthographic Facade',
    desc: 'Balanced symmetry of charcoal frame, stacked stone cladding, recessed soffit LEDs, louvered green screen, and glass rail.',
    src: './assets/elevations/elevation2.jpeg',
  },
  {
    id: 'el3',
    tag: 'ELEVATION 03',
    title: 'Hero 3/4 Street View',
    desc: 'Signature dusk composition uniting the geometric peach-accent compound wall, slatted gate, and illuminated planter box.',
    src: './assets/elevations/elevation3.jpeg',
  },
];
