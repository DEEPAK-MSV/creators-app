import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Shield, Trash2, X } from 'lucide-react';
import { dayNames, formatTime, nextSlot, type Day, type Slot } from './settings';

type HoursProps = {
  days: Day[];
  onChange: (days: Day[]) => void;
};

const rangeLabel = ({ start, end }: Slot) =>
  formatTime(start) + ' – ' + formatTime(end);

function CopyHours({
  days,
  source,
  onChange,
  onClose,
}: HoursProps & {
  source: number;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const popup = useRef<HTMLDivElement>(null);

  useEffect(() => {
    popup.current?.scrollIntoView({ block: 'nearest' });
    const closeOutside = (event: PointerEvent) => {
      if (!popup.current?.parentElement?.contains(event.target as Node)) onClose();
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [onClose]);

  const copy = () => {
    onChange(days.map((day, i) => (selected.includes(i) ? days[source] : day)));
    onClose();
  };

  return (
    <div ref={popup} className="av-copy-pop" role="dialog" aria-label="Copy hours">
      <strong>Copy {dayNames[source]}’s hours to</strong>
      <p>{days[source].slots.map(rangeLabel).join(', ')}</p>
      {days.map((day, i) => {
        if (i === source) return null;
        const same =
          day.enabled &&
          JSON.stringify(day.slots) === JSON.stringify(days[source].slots);
        return (
          <label key={i}>
            <input
              type="checkbox"
              disabled={same}
              checked={selected.includes(i)}
              onChange={(e) =>
                setSelected(
                  e.target.checked ? [...selected, i] : selected.filter((d) => d !== i),
                )
              }
            />
            {dayNames[i]}
            {same && <small>Same hours</small>}
            {!day.enabled && <small>Turns it on</small>}
          </label>
        );
      })}
      <p>Replaces the hours on the days you pick.</p>
      <div className="av-actions">
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button className="btn btn-dark" disabled={!selected.length} onClick={copy}>
          Copy
          {selected.length === 1
            ? ' to ' + dayNames[selected[0]]
            : selected.length
              ? ' to ' + selected.length + ' days'
              : ' hours'}
        </button>
      </div>
    </div>
  );
}

const starts = Array.from({ length: 48 }, (_, i) => i * 30);
const ends = starts.map((t) => t + 30);

type Editor = { day: number; index: number; original?: Slot };

function TimeRange({
  label,
  slots,
  index,
  onChange,
}: {
  label: string;
  slots: Slot[];
  index: number;
  onChange: (slot: Slot) => void;
}) {
  const slot = slots[index];
  const others = slots.filter((_, i) => i !== index);
  const occupied = (t: number) => others.some((s) => t >= s.start && t < s.end);
  const limit = (start: number) => others.find((s) => s.start > start)?.start ?? 1440;

  function moveStart(start: number) {
    // Keep the end time, unless the new start moves to another gap.
    const until = limit(start);
    const end =
      start < slot.end && slot.end <= until
        ? slot.end
        : Math.min(until, start + slot.end - slot.start);
    onChange({ start, end });
  }
  return (
    <>
      <select
        aria-label={label + ' start'}
        value={slot.start}
        onChange={(e) => moveStart(Number(e.target.value))}
      >
        {starts.map((t) => (
          <option value={t} key={t} disabled={occupied(t)}>
            {formatTime(t)}
          </option>
        ))}
      </select>
      <span aria-hidden="true">–</span>
      <select
        aria-label={label + ' end'}
        value={slot.end}
        onChange={(e) => onChange({ ...slot, end: Number(e.target.value) })}
      >
        {ends.map((t) => (
          <option value={t} key={t} disabled={t <= slot.start || t > limit(slot.start)}>
            {formatTime(t)}
          </option>
        ))}
      </select>
    </>
  );
}

export default function WeeklyHours({ days, onChange }: HoursProps) {
  const [copying, setCopying] = useState<number | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);

  const update = (day: number, patch: Partial<Day>) => {
    onChange(days.map((d, i) => (i === day ? { ...d, ...patch } : d)));
  };

  function add(day: number, slot: Slot) {
    const slots = [...days[day].slots, slot].sort((a, b) => a.start - b.start);
    update(day, { slots });
    setEditor({ day, index: slots.indexOf(slot) });
  }

  function editSlot(day: number, index: number, slot?: Slot) {
    const slots = days[day].slots.slice();
    if (slot) {
      slots[index] = slot;
      slots.sort((a, b) => a.start - b.start);
      if (editor) setEditor({ ...editor, index: slots.indexOf(slot) });
    } else {
      slots.splice(index, 1);
      setEditor(null);
    }
    update(day, slots.length ? { slots } : { enabled: false });
  }

  return (
    <section className="panel av-week">
      <h2>Weekly hours</h2>
      <p>
        Set when you’re free. Fans and brands book from these hours. You approve every
        request. Brand calls follow your AI agent’s hours while it’s on.
      </p>
      {days.map(({ enabled, slots }, day) => {
        const name = dayNames[day];
        const extra = nextSlot(slots);
        return (
          <div key={name} className="av-day">
            <label>
              <input
                type="checkbox"
                checked={enabled}
                onChange={() => {
                  setEditor(null);
                  update(day, { enabled: !enabled });
                }}
              />
              {name}
            </label>
            <div className="av-slots">
              {!enabled ? (
                <span>Unavailable</span>
              ) : (
                <>
                  {slots.map((slot, i) => {
                    const label = name + ' slot ' + (i + 1);
                    if (editor?.day !== day || editor.index !== i) {
                      return (
                        <button
                          key={i}
                          className="av-slot"
                          aria-label={'Edit ' + label + ', ' + rangeLabel(slot)}
                          onClick={() => setEditor({ day, index: i, original: slot })}
                        >
                          {rangeLabel(slot)}
                        </button>
                      );
                    }
                    return (
                      <div className="av-edit" key={i}>
                        <TimeRange
                          slots={slots}
                          index={i}
                          label={label}
                          onChange={(next) => editSlot(day, i, next)}
                        />
                        <button
                          className="av-icon av-confirm"
                          aria-label={'Confirm ' + label}
                          onClick={() => setEditor(null)}
                        >
                          <Check size={15} />
                        </button>
                        <button
                          className="av-icon"
                          aria-label={'Cancel editing ' + label}
                          onClick={() => {
                            editSlot(day, i, editor.original);
                            setEditor(null);
                          }}
                        >
                          <X size={15} />
                        </button>
                        {editor.original && (
                          <button
                            className="av-icon"
                            aria-label={'Remove ' + label}
                            onClick={() => editSlot(day, i)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {extra && editor?.day !== day && (
                    <button
                      className="av-icon"
                      aria-label={'Add hours for ' + name}
                      onClick={() => add(day, extra)}
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </>
              )}
            </div>
            <div
              className="av-copy"
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCopying(null);
              }}
            >
              <button
                className="av-link"
                disabled={!enabled}
                aria-label={'Copy ' + name + ' hours'}
                aria-expanded={copying === day}
                onClick={() => {
                  setEditor(null);
                  setCopying(copying === day ? null : day);
                }}
              >
                Copy
              </button>
              {copying === day && (
                <CopyHours
                  days={days}
                  source={day}
                  onChange={onChange}
                  onClose={() => setCopying(null)}
                />
              )}
            </div>
          </div>
        );
      })}
      <div className="av-info">
        <Shield size={15} />
        <span>
          Changes to your hours only apply to new bookings. Existing calls stay booked.
          Unanswered requests expire after 48 hours or two hours before the call.
        </span>
      </div>
    </section>
  );
}
