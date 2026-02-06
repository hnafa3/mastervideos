import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Niche } from '@/types/database';

export function useNiches() {
  const [niches, setNiches] = useState<Niche[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNiches = async () => {
      try {
        const { data, error } = await supabase
          .from('niches')
          .select('*')
          .eq('is_active', true)
          .order('name');

        if (error) throw error;
        setNiches((data as Niche[]) || []);
      } catch (error) {
        console.error('Error fetching niches:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNiches();
  }, []);

  return { niches, isLoading };
}
