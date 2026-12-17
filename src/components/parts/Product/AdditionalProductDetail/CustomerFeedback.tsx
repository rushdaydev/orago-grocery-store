'use client';
import { useState } from 'react';

import { PiSpinnerGap } from 'react-icons/pi';

import RatingStats from '@/components/parts/RatingStats';
import UserAvatar from '@/components/parts/UserAvatar';
import { Button } from '@/components/ui/button';
import { useGetReview } from '@/query/review';

type CustomerFeedbackProps = {
  productId: number;
};

const CustomerFeedback = ({ productId }: CustomerFeedbackProps) => {
  const [limit, setLimit] = useState(4);

  const {
    data: reviewList,
    isPending: isLoadingReview,
    isFetching,
  } = useGetReview(productId, limit);

  const totalCount = reviewList?.meta.pagination.total;

  const handleLoadMore = () => {
    setLimit((prev) => prev + 4);
  };

  if (isLoadingReview) {
    return (
      <div className="flex justify-center py-6">
        <PiSpinnerGap
          className="h-8 w-8 animate-spin text-primary"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (!reviewList?.data || reviewList.data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface-subtle/50 p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          No verified reviews yet.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Be the first to share your experience with this harvest.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      {reviewList?.data.map((review) => (
        <div
          key={review.id}
          className="flex flex-col gap-2 border-b border-border pb-4"
        >
          <div className="flex justify-between gap-4">
            <div className="flex items-center gap-3">
              <UserAvatar
                userName={
                  review.attributes.users_permissions_user.data.attributes
                    .fullName
                }
              />
              <span>
                <p className="text-sm font-semibold text-foreground">
                  {
                    review.attributes.users_permissions_user.data.attributes
                      .fullName
                  }
                </p>
                <RatingStats rating={review.attributes.value} />
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {new Date(review.attributes.createdAt).toDateString()}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {review.attributes.comment || 'User has not given any feedback'}
          </p>
        </div>
      ))}
      {isFetching ? (
        <div className="flex justify-center">
          <PiSpinnerGap
            className="h-5 w-5 animate-spin text-primary"
            aria-hidden="true"
          />
        </div>
      ) : null}

      {reviewList?.data.length === totalCount ? null : (
        <Button
          onClick={handleLoadMore}
          disabled={limit === totalCount}
          variant="soft"
          className="w-full rounded-full"
        >
          {isFetching ? (
            <PiSpinnerGap className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            'Load More'
          )}
        </Button>
      )}
    </div>
  );
};

export default CustomerFeedback;
