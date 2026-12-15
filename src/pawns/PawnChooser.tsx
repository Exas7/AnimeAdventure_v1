import { useState } from 'react';
import { PersonDialog } from './PersonDialog';
import { PlayerPawns } from './PlayerPawns';
import type { PawnChoices, Person } from './pawns';
import type { usePeople } from './usePeople';

interface PawnChooserProps {
  /** The people to choose from: the browser's, and the copies of the episode it does not have. */
  people: Person[];
  library: ReturnType<typeof usePeople>;
  choices: PawnChoices;
  onChange(choices: PawnChoices): void;
  showError(message: string): void;
}

/** The pawns of both players with «Nuova persona» and its change (spec 104, 2.1 and 2.2). */
export function PawnChooser({ people, library, choices, onChange, showError }: PawnChooserProps) {
  // null: closed; 'new': «Nuova persona»; a person: its change.
  const [dialog, setDialog] = useState<'new' | Person | null>(null);
  const editing = dialog !== 'new' ? dialog : null;
  return (
    <>
      <PlayerPawns
        people={people}
        choices={choices}
        onChange={onChange}
        onAddPerson={() => setDialog('new')}
        onEditPerson={setDialog}
      />
      {dialog && (
        <PersonDialog
          key={editing?.id ?? 'new'}
          person={editing ?? undefined}
          removal={editing ? library.removal(editing.id) : null}
          onSave={(person) => void library.save(person).then((saved) => saved && setDialog(null))}
          onRemove={(id) => void library.remove(id).then((removed) => removed && setDialog(null))}
          onClose={() => setDialog(null)}
          showError={showError}
        />
      )}
    </>
  );
}
