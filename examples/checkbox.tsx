'use client';

import { useState } from 'react';
import { Checkbox, CheckboxGroup } from '@dads-ui/react/checkbox';

const topics = ['広報', '防災'];
export default function CheckboxExample() {
  const [selected, setSelected] = useState<string[]>(['広報']);
  return (
    <form aria-label="配信設定" onSubmit={(event) => event.preventDefault()}>
      <CheckboxGroup
        label="配信する情報"
        supportText="受け取りたい情報を1つ以上選んでください。"
        errorText={selected.length ? undefined : '情報を選択してください。'}
      >
        <Checkbox
          label="すべて選択"
          size="md"
          checked={selected.length === topics.length}
          indeterminate={selected.length > 0 && selected.length < topics.length}
          onChange={(event) => setSelected(event.target.checked ? topics : [])}
        />
        {topics.map((topic) => (
          <Checkbox
            key={topic}
            label={topic}
            name="topic"
            value={topic}
            checked={selected.includes(topic)}
            onChange={(event) =>
              setSelected(
                event.target.checked
                  ? [...selected, topic]
                  : selected.filter((value) => value !== topic),
              )
            }
          />
        ))}
        <Checkbox label="イベント（配信準備中）" name="topic" value="イベント" disabled />
      </CheckboxGroup>
    </form>
  );
}
