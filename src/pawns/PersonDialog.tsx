import { useRef, useState, type DragEvent } from 'react';
import { describeError } from '../describeError';
import { downloadPerson } from '../director/fileIO';
import { Dialog } from '../ui/Dialog';
import { shrinkImage } from '../ui/shrinkImage';
import {
  FACE_IMAGE_SIZE,
  makePerson,
  newFaceId,
  newPersonId,
  parsePerson,
  type PawnFace,
  type Person,
} from './pawns';
import styles from './Pawns.module.css';

interface PersonDialogProps {
  /** The person to change; missing for «Nuova persona». */
  person?: Person;
  onSave(person: Person): void;
  /** «Elimina» for one's own people; «Torna com'era» for a changed person of the app (spec 104, 2.6). */
  removal?: 'delete' | 'restore' | null;
  onRemove?(id: string): void;
  onClose(): void;
  showError(message: string): void;
}

/** «Nuova persona» and its change (spec 104, 2.1): a name and all the faces. */
export function PersonDialog({ person, onSave, removal, onRemove, onClose, showError }: PersonDialogProps) {
  const [id, setId] = useState(person?.id ?? newPersonId());
  const [name, setName] = useState(person?.name ?? '');
  const [faces, setFaces] = useState<PawnFace[]>(person?.faces ?? []);
  const [deleteAsked, setDeleteAsked] = useState(false);
  const [dropping, setDropping] = useState(false);
  const facesInput = useRef<HTMLInputElement>(null);
  const personInput = useRef<HTMLInputElement>(null);

  const addFaces = async (files: File[]) => {
    const added: PawnFace[] = [];
    for (const file of files) {
      try {
        added.push({ id: newFaceId(), imageData: await shrinkImage(file, FACE_IMAGE_SIZE) });
      } catch (cause) {
        showError(`«${file.name}» non è un'immagine leggibile: ${describeError(cause)}`);
      }
    }
    setFaces((current) => [...current, ...added]);
  };

  const importPerson = async (file: File) => {
    try {
      const read = parsePerson(await file.text());
      setId(read.id);
      setName(read.name);
      setFaces(read.faces);
    } catch (cause) {
      showError(`Persona non importata: ${describeError(cause)}`);
    }
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDropping(false);
    void addFaces([...event.dataTransfer.files]);
  };

  const ready = makePerson(id, name, faces);
  const title = person ? person.name : 'Nuova persona';

  return (
    <Dialog title={title} onClose={onClose}>
      <label className={styles.field}>
        <span className={styles.label}>Nome</span>
        <input value={name} onChange={(event) => setName(event.target.value)} autoFocus={!person} />
      </label>

      <span className={styles.label}>Facce</span>
      <div
        className={dropping ? `${styles.faceList} ${styles.dropping}` : styles.faceList}
        onDragOver={(event) => {
          event.preventDefault();
          setDropping(true);
        }}
        onDragLeave={() => setDropping(false)}
        onDrop={onDrop}
      >
        {faces.map((face) => (
          <div key={face.id} className={styles.faceCard}>
            <img src={face.imageData} alt="" />
            <button
              type="button"
              className={styles.removeFace}
              onClick={() => setFaces((current) => current.filter((other) => other.id !== face.id))}
              aria-label="Togli questa faccia"
              title="Togli questa faccia"
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" className={styles.addFaces} onClick={() => facesInput.current?.click()}>
          <span className={styles.plus}>+</span>
          Aggiungi facce
        </button>
        <input
          ref={facesInput}
          type="file"
          accept="image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            void addFaces([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
        />
      </div>

      <div className={styles.dialogButtons}>
        <div className={styles.row}>
          {person ? (
            <>
              <button type="button" onClick={() => downloadPerson(person)}>
                Esporta
              </button>
              {onRemove && removal === 'delete' && (
                <button
                  type="button"
                  className={deleteAsked ? styles.danger : undefined}
                  onClick={() => (deleteAsked ? onRemove(person.id) : setDeleteAsked(true))}
                >
                  {deleteAsked ? 'Conferma: elimina' : 'Elimina'}
                </button>
              )}
              {onRemove && removal === 'restore' && (
                <button type="button" onClick={() => onRemove(person.id)}>
                  Torna com'era
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" onClick={() => personInput.current?.click()}>
                Importa da file
              </button>
              <input
                ref={personInput}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void importPerson(file);
                  }
                  event.target.value = '';
                }}
              />
            </>
          )}
        </div>
        <div className={styles.row}>
          <button type="button" onClick={onClose}>
            Annulla
          </button>
          <button type="button" className={styles.primary} disabled={!ready} onClick={() => ready && onSave(ready)}>
            Salva
          </button>
        </div>
      </div>
    </Dialog>
  );
}
