import { DatePicker, Tag, TagGroup, TimeField } from '@gokulravichandran-ux/claude-ds';
import { SectionCard } from '../../layout/SectionCard';
import styles from './CreatePost.module.css';
import { hasPassed, suggestedTimes, TIME_ZONE, todayIST } from './schedule';
import type { PostStore } from './usePost';

export function ScheduleCard({ store, now }: { store: PostStore; now: number }) {
  const { date, time } = store.post;
  const suggestions = suggestedTimes(now);
  const chosen = suggestions.find((slot) => slot.date === date && slot.time === time);
  const today = todayIST(now);
  const isPastDay = date !== null && date < today;
  const isPastTime = !isPastDay && date !== null && time !== null && hasPassed(date, time, now);

  return (
    <SectionCard title="Schedule" description="When the post goes out.">
      <div className={styles.stack}>
        <div className={styles.when}>
          <DatePicker
            label="Publish date"
            description={`Times are in ${TIME_ZONE}.`}
            errorMessage="This date has passed."
            isInvalid={isPastDay}
            value={date}
            minValue={today}
            today={today}
            timeZoneLabel={TIME_ZONE}
            onChange={(next) => store.update({ date: next })}
          />
          <TimeField
            label="Time"
            description={chosen?.isBest ? 'Best time for your audience.' : 'Or press a suggested time below.'}
            errorMessage="This time has passed."
            isInvalid={isPastTime}
            value={time}
            onChange={(next) => store.update({ time: next })}
          />
        </div>
        <p className={styles.label}>Suggested times</p>
        <TagGroup
          aria-label="Suggested times"
          className={styles.suggestions}
          selectedKeys={chosen ? [chosen.id] : []}
          onSelectionChange={([id]) => {
            const slot = suggestions.find((suggestion) => suggestion.id === id);
            if (slot) store.update({ date: slot.date, time: slot.time });
          }}
        >
          {suggestions.map((slot) => (
            <Tag key={slot.id} id={slot.id}>
              {slot.label}
            </Tag>
          ))}
        </TagGroup>
      </div>
    </SectionCard>
  );
}
