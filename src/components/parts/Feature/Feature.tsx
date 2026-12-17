import { PiClock, PiPlant, PiTruck } from 'react-icons/pi';

const pillars = [
  {
    title: 'Farm-Direct: Lembang & Cipanas',
    description:
      'We partner directly with small-holder organic growers in West Java and Bali highlands, ensuring fair farm-gate pricing.',
    icon: PiPlant,
  },
  {
    title: 'Harvested Within 24 Hours',
    description:
      'Leafy greens and heirloom produce are cut at sunrise and packed without middlemen warehouses, preserving peak crunch.',
    icon: PiClock,
  },
  {
    title: 'Cold-Chain Jakarta Delivery',
    description:
      'Dispatched from our Kemang cold-room in temperature-controlled vans straight to your kitchen across Greater Jakarta.',
    icon: PiTruck,
  },
];

const Feature = () => {
  return (
    <section className="container">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-subtle p-7"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-foreground">
                {pillar.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Feature;
