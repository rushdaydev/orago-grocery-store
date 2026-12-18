import { createSupabasePublicClient } from '@/lib/supabase/public';

import { getSliderResponse, Slider } from './types';

export const getSlider = async (): Promise<getSliderResponse> => {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from('sliders')
    .select('id, campaign_name, description, url, type, image_url')
    .not('published_at', 'is', null)
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const mapped: Slider[] = (data ?? []).map((row) => ({
    id: row.id,
    attributes: {
      campaignName: row.campaign_name,
      description: row.description ?? '',
      url: row.url ?? '/shop',
      type: row.type,
      image: {
        data: {
          id: row.id,
          attributes: {
            name: row.campaign_name,
            url: row.image_url ?? '',
          },
        },
      },
    },
  }));

  return { data: mapped };
};
