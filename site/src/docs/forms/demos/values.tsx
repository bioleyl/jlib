import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlButton,
  JlCheckbox,
  JlChipGroup,
  JlCombobox,
  JlDatePicker,
  JlField,
  JlInput,
  JlInputList,
  JlMultiCombobox,
  JlNumberInput,
  JlRadioGroup,
  JlRating,
  JlSelect,
  JlStack,
  JlSwitch,
  JlTagInput,
  JlTextarea,
} from '@syware/jlib';

import styles from './form.css?inline';

import type { FormValues } from '@syware/jlib';

const ROLES = [
  { label: 'Developer', value: 'dev' },
  { label: 'Designer', value: 'design' },
];
const CITIES = [
  { label: 'Zurich', value: 'zrh' },
  { label: 'Lisbon', value: 'lis' },
];
const PLANS = [
  { label: 'Hobby', value: 'hobby' },
  { label: 'Team', value: 'team' },
];
const TOPICS = [
  { label: 'News', value: 'news' },
  { label: 'Offers', value: 'offers' },
];

export class ProfileForm extends Jadis {
  static readonly selector = 'app-profile-form';

  readonly events = this.useEvents<{ save: FormValues }>();

  private readonly _refs = this.useRefs((ref) => ({
    extras: ref<HTMLFieldSetElement>('fieldset'),
    form: ref<HTMLFormElement>('form'),
    toggle: ref<JlButton>('.toggle'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlField label="Full name" required>
            <JlInput name="name" value="Ada Lovelace" required />
          </JlField>
          <JlField label="Email" required>
            <JlInput
              name="email"
              type="email"
              value="ada@example.com"
              required
            />
          </JlField>
          <JlField label="About you">
            <JlTextarea name="about" rows={2} maxlength="200" />
          </JlField>
          <JlField label="Role">
            <JlSelect name="role" options={ROLES} value="dev" />
          </JlField>
          <JlField label="City">
            <JlCombobox
              name="city"
              options={CITIES}
              placeholder="Search a city"
            />
          </JlField>
          <JlField label="Offices">
            <JlMultiCombobox name="offices" options={CITIES} value={['zrh']} />
          </JlField>
          <JlField label="Plan">
            <JlRadioGroup name="plan" options={PLANS} value="team" />
          </JlField>
          <JlField label="Topics">
            <JlChipGroup
              name="topics"
              options={TOPICS}
              multiple
              value={['news']}
            />
          </JlField>
          <JlField label="Skills">
            <JlTagInput
              name="skills"
              value={['maths']}
              placeholder="Add a skill"
            />
          </JlField>
          <JlField label="Languages">
            <JlInputList name="languages" values={['English', 'French']} />
          </JlField>
          <JlField label="First day">
            <JlDatePicker name="start" value="2026-12-28" />
          </JlField>
          <fieldset>
            <JlStack>
              <JlField label="Seats">
                <JlNumberInput name="seats" value={3} min={1} max={50} />
              </JlField>
              <JlField label="Your last visit">
                <JlRating name="visit" value={4} />
              </JlField>
              <JlSwitch
                name="newsletter"
                label="Send me the newsletter"
                checked
              />
            </JlStack>
          </fieldset>
          <JlField>
            <JlCheckbox
              name="terms"
              label="I accept the terms"
              checked
              required
            />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Submit" />
            <JlButton
              class="toggle"
              label="Disable the last three"
              onPress={() => this.toggleExtras()}
            />
          </div>
        </JlStack>
      </form>
    );
  }

  templateCss(): string {
    return styles;
  }

  onConnect(): void {
    checkForm(this._refs.form, {
      signal: this.killSignal,
      submit: (values) => this.events.emit('save', values),
    });
  }

  private toggleExtras(): void {
    const { extras, toggle } = this._refs;
    extras.disabled = !extras.disabled;
    toggle.label.set(
      extras.disabled ? 'Enable the last three' : 'Disable the last three'
    );
  }
}

ProfileForm.register();
