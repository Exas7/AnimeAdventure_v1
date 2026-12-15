import { useCallback, useEffect, useMemo, useState } from 'react';
import { describeError } from '../describeError';
import { loadIncludedPeople } from '../included/includedPeople';
import { deletePerson, listPeople, savePerson } from '../storage/personStore';
import { mergePeople, type Person } from './pawns';

/**
 * The people of the pawns (spec 104, 2.1 and 2.6): those that come with the
 * app and those saved in the browser, read once, with saving and deleting.
 * A person of the app can be changed: the browser keeps the changed version,
 * and deleting it brings back the original. Failures go to `showError`.
 */
export function usePeople(showError: (message: string) => void) {
  const [included, setIncluded] = useState<Person[]>([]);
  const [saved, setSaved] = useState<Person[]>([]);

  useEffect(() => {
    let alive = true;
    loadIncludedPeople()
      .then((read) => {
        if (alive) {
          setIncluded(read.people);
          if (read.errors.length > 0) {
            showError(`Persone del gioco non lette: ${read.errors.join('; ')}`);
          }
        }
      })
      .catch((cause: unknown) => showError(`Persone del gioco non lette: ${describeError(cause)}`));
    listPeople()
      .then((list) => alive && setSaved(list))
      .catch((cause: unknown) => showError(`Persone non lette: ${describeError(cause)}`));
    return () => {
      alive = false;
    };
  }, [showError]);

  const people = useMemo(() => mergePeople(included, saved), [included, saved]);
  const includedIds = useMemo(() => new Set(included.map((person) => person.id)), [included]);
  const savedIds = useMemo(() => new Set(saved.map((person) => person.id)), [saved]);

  const save = useCallback(
    async (person: Person): Promise<boolean> => {
      try {
        await savePerson(person);
        setSaved((list) =>
          list.some((known) => known.id === person.id)
            ? list.map((known) => (known.id === person.id ? person : known))
            : [...list, person],
        );
        return true;
      } catch (cause) {
        showError(`Persona non salvata: ${describeError(cause)}`);
        return false;
      }
    },
    [showError],
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await deletePerson(id);
        setSaved((list) => list.filter((person) => person.id !== id));
        return true;
      } catch (cause) {
        showError(`Persona non eliminata: ${describeError(cause)}`);
        return false;
      }
    },
    [showError],
  );

  /** What «Elimina» does for this person: delete it, bring back the app's original, or nothing. */
  const removal = useCallback(
    (id: string): 'delete' | 'restore' | null =>
      includedIds.has(id) ? (savedIds.has(id) ? 'restore' : null) : 'delete',
    [includedIds, savedIds],
  );

  return { people, save, remove, removal };
}
