import { formExample, formSection } from '../form-kit';
import { list, note, text } from '../pattern-kit';
import { NotePage } from './demos/leaving';
import leavingCode from './demos/leaving.tsx?raw';
import { NewCategory } from './demos/saving';
import savingCode from './demos/saving.tsx?raw';

import type { FormDoc } from '../../types/form-docs.types';

export const doc: FormDoc = {
  lead: 'A form is saved from its button or with Enter, once, and says so. Left with changes not saved, it asks.',
  sections: [
    formSection(
      'The button, and Enter',
      list(
        'A `jl-button` with `type="submit"` submits the form around it, and `type="reset"` resets it. Without a `type`, it does neither.',
        'Enter in a field of one line submits too, as in a native form: `jl-input`, `jl-number-input`, `jl-date-picker`, `jl-search`, and `jl-combobox` or `jl-tag-input` when Enter chose or added nothing. Listen to no key.',
        'While the submit button is `disabled` or `loading`, Enter submits nothing.',
        'Keep the submit button enabled while the form is incomplete: pressing it is how people learn what is missing.'
      ),
      note(
        'A native `<button>` in a shadow root cannot reach a form outside it. Keep the form, its fields and its buttons in the same component, or use `jl-button`.'
      )
    ),
    formSection(
      'A save that takes time',
      text(
        '`submit` may return a promise. Until it is done, `checkForm()` takes no other submission; set `loading` on the button, so that people see it. When the save fails, say so in the form and keep what people typed.'
      ),
      formExample(
        {
          description: 'The form goes around the dialog, so that the buttons in its footer are in the form.',
          draw: () => [new NewCategory()],
          title: 'A form in a dialog',
        },
        savingCode
      ),
      text(
        'A dialog opens with the focus on its first control: focus nothing yourself. A reset before it opens takes away the answers and the errors of the last time.'
      )
    ),
    formSection(
      'Leaving with changes not saved',
      text(
        "`guardLeave()` asks before changes are lost. Closing or reloading the tab asks the browser's own question. In the app, the Jadis router calls the page's `canLeave` before it moves on, for a link or Back: give it what `guardLeave()` returns."
      ),
      formExample(
        {
          description:
            'This page is guarded. Change the note, then follow a link: **Keep editing** leaves you here. Save it, and nothing asks.',
          draw: (guard) => {
            const note = new NotePage();
            guard(() => note.canLeave());
            return [note];
          },
          title: 'A guarded note',
        },
        leavingCode
      ),
      list(
        '`isDirty` compares the answers with those loaded or last saved. After a save, change what it compares with, or it asks for nothing.',
        '`heading`, `text`, `leaveLabel` and `stayLabel` say it in the words of the app: "Your changes to the note are lost."'
      )
    ),
    formSection(
      'Once it is saved',
      text(
        'What happens next depends on the form: a dialog closes and the list shows the change, a page stays and a toast says it is saved, a setting applies at once. [The forms pattern](/patterns/forms) says which form saves how.'
      )
    ),
  ],
  title: 'Saving and leaving',
};
