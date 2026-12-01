import { Button } from '@fluentui/react-components';
import { ChevronLeftRegular, ChevronRightRegular } from '@fluentui/react-icons';

export function DateNavigation({
  title,
  previous,
  next,
  today,
}: {
  title: string;
  previous: () => void;
  next: () => void;
  today: () => void;
}) {
  return (
    <div className="date-navigation">
      <div className="date-arrows">
        <Button
          size="small"
          appearance="subtle"
          icon={<ChevronLeftRegular />}
          aria-label="Previous period"
          title="Previous ([)"
          onClick={previous}
        />
        <Button
          size="small"
          appearance="subtle"
          icon={<ChevronRightRegular />}
          aria-label="Next period"
          title="Next (])"
          onClick={next}
        />
      </div>
      <Button size="small" title="Jump to today (T)" onClick={today}>
        Today
      </Button>
      <h2 aria-live="polite">{title}</h2>
    </div>
  );
}
