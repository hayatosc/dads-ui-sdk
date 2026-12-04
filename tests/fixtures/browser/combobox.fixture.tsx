import { useState } from 'react';
import { Combobox } from '@dads-ui/react/combobox';

export default function ComboboxForm() {
  const params = new URLSearchParams(location.search);
  const initial = params.get('default');
  const [value, setValue] = useState(initial);
  const [options, setOptions] = useState(['A', 'B']);
  const [disabled, setDisabled] = useState(false);
  const [submission, setSubmission] = useState('Not submitted');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSubmission(JSON.stringify([...new FormData(event.currentTarget)]));
      }}
    >
      <fieldset disabled={params.has('fieldset') && disabled}>
        <Combobox
          label="Choice"
          mode={params.has('suggestion') ? 'suggestion' : 'selection'}
          options={options}
          required
          name="choice"
          defaultValue={initial}
          disabled={!params.has('fieldset') && disabled}
          {...(params.has('controlled') && { value, onValueChange: setValue })}
        />
      </fieldset>
      <button type="button" onClick={() => setOptions(['B'])}>
        Remove A
      </button>
      <button type="button" onClick={() => setDisabled(!disabled)}>
        Toggle disabled
      </button>
      <button type="reset">Reset</button>
      <button type="submit">Submit</button>
      <output>{submission}</output>
    </form>
  );
}
