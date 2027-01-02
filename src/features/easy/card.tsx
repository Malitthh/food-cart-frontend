import { EasySwitch } from './switch';

/** On the page with the profile. */
export const EasyCard = ({ isOn }: { isOn: boolean }) => (
  <section
    data-testid="easy-section"
    aria-labelledby="easy"
    className="grid content-start justify-items-start gap-4"
  >
    <h2 id="easy" className="text-heading">
      Easy view
    </h2>
    <p>
      {isOn
        ? 'It is on. You see big letters, big buttons, and one step at a time.'
        : 'Big letters, big buttons, and one step at a time. Good for tired eyes, or for somebody you help.'}
    </p>
    <EasySwitch isOn={isOn} />
  </section>
);
