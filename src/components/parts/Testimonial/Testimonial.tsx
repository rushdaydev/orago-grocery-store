import { PiQuotes } from 'react-icons/pi';

import RatingStats from '@/components/parts/RatingStats';
import UserAvatar from '@/components/parts/UserAvatar';
import testimonial from '@/lib/constants/testimonial.json';

const Testimonial = () => {
  const featuredStories = testimonial.slice(0, 3);

  return (
    <section className="container">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
          CUSTOMER STORIES
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-foreground md:text-3xl">
          What Our Customers Say
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {featuredStories.map((item, index) => (
          <article
            key={index}
            className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface-subtle p-6"
          >
            <div className="space-y-3">
              <PiQuotes
                className="h-7 w-7 text-primary/40"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-foreground">
                &ldquo;{item.testimonial}&rdquo;
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-4">
              <div className="flex items-center gap-3">
                <UserAvatar userName={item.name} />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {item.name}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {item.role}
                  </p>
                </div>
              </div>

              <RatingStats rating={item.rating} isHalfStar={true} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Testimonial;
