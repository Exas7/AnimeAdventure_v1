// The bodies and the shape of a pawn with a face (spec 104, 2.3 and 2.4).

export interface PawnBody {
  id: string;
  name: string;
}

/** Cut from the character pictures, neck down; files in assets/pawns, named by id. */
export const PAWN_BODIES: PawnBody[] = [
  { id: 'goku', name: 'Goku' },
  { id: 'piccolo', name: 'Piccolo' },
  { id: 'nail', name: 'Nail' },
  { id: 'gohan-bambino', name: 'Gohan bambino' },
  { id: 'gohan-ragazzo', name: 'Gohan ragazzo' },
  { id: 'goku-ssj4', name: 'Goku SSJ4' },
  { id: 'vegeta-ssj4', name: 'Vegeta SSJ4' },
  { id: 'gogeta-ssj4', name: 'Gogeta SSJ4' },
];

export const PAWN_BODY_IDS = PAWN_BODIES.map((body) => body.id);

/** Height of the little figure, feet to head top, in board units (spec 016). */
export const FIGURE_HEIGHT = 72;

/** A pawn with a face is this many times as tall as the little figure (spec 104, 2.4). */
export const FACE_PAWN_SCALE = 2.7;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FacePawnShape {
  /** Feet to the top of the head. */
  height: number;
  /** The face picture is fitted in here, centred. */
  face: Box;
  /** The body picture is fitted in here, feet on the bottom edge. */
  body: Box;
  /** Half the widest part, for two pawns side by side on one cell. */
  halfWidth: number;
}

/**
 * The boxes around the feet point (0, 0): the face is half the pawn, the
 * body 1.1 times the face, and goes under the chin by a tenth of the face.
 * Pictures keep their proportions inside the boxes.
 */
export function facePawnShape(height = FIGURE_HEIGHT * FACE_PAWN_SCALE): FacePawnShape {
  const face = height / 2;
  const body = face * 1.1;
  const faceWidth = face * 0.9;
  const bodyWidth = body * 0.9;
  return {
    height,
    face: { x: -faceWidth / 2, y: -height, width: faceWidth, height: face },
    body: { x: -bodyWidth / 2, y: -body, width: bodyWidth, height: body },
    // The pictures are narrower than their boxes: about three quarters of the face.
    halfWidth: face * 0.4,
  };
}
