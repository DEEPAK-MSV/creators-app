import { defaultRules, type AvailabilitySettings } from './settings';

type Rules = AvailabilitySettings['rules'];

const fields = [
  {
    key: 'breakMinutes',
    label: 'Break between calls',
    values: [0, 5, 10, 15, 20, 30, 45, 60],
    unit: 'min',
  },
  {
    key: 'noticeHours',
    label: 'Notice before a booking',
    values: [1, 2, 4, 6, 12, 24, 48, 72],
    unit: 'hours',
  },
  {
    key: 'advanceDays',
    label: 'Book up to',
    values: [7, 14, 21, 30, 60, 90],
    unit: 'days ahead',
  },
] as const;

export default function BookingRules({
  rules,
  onChange,
}: {
  rules: Rules;
  onChange: (rules: Rules) => void;
}) {
  return (
    <section className="panel av-rules">
      <h2>Booking rules</h2>
      <p>Set a break between calls and choose how far ahead people can book.</p>
      {fields.map(({ key, label, values, unit }) => (
        <label key={key}>
          {label}
          <select
            value={rules[key]}
            onChange={(e) => onChange({ ...rules, [key]: Number(e.target.value) })}
          >
            {values.map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? 'hour' : unit}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button className="av-link" onClick={() => onChange(defaultRules)}>
        Reset to recommended
      </button>
    </section>
  );
}
