import { imagesById } from '../catalog/imageFiles';

// The bodies of the pawns with a face (spec 104, 2.3): assets/pawns, named by body id.
const files = import.meta.glob<string>('../../assets/pawns/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const BODIES = imagesById(files);

/** The picture of a body, or undefined when the file is missing. */
export function pawnBodyImage(bodyId: string): string | undefined {
  return BODIES[bodyId];
}
