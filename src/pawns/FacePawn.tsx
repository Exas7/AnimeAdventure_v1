import { pawnBodyImage } from '../ui/pawnImages';
import { facePawnShape } from './figure';

interface FacePawnProps {
  faceData: string;
  bodyId: string;
  /** Feet to head top, in the units of the drawing. */
  height?: number;
}

/**
 * A pawn with a face around the feet point (0, 0), in an SVG drawing (spec
 * 104, 2.4): the body first, the face on top of it, both keeping their
 * proportions inside their boxes.
 */
export function FacePawn({ faceData, bodyId, height }: FacePawnProps) {
  const { face, body } = facePawnShape(height);
  const bodyImage = pawnBodyImage(bodyId);
  return (
    <>
      {bodyImage && (
        <image
          href={bodyImage}
          x={body.x}
          y={body.y}
          width={body.width}
          height={body.height}
          preserveAspectRatio="xMidYMax meet"
        />
      )}
      <image
        href={faceData}
        x={face.x}
        y={face.y}
        width={face.width}
        height={face.height}
        preserveAspectRatio="xMidYMax meet"
      />
    </>
  );
}
