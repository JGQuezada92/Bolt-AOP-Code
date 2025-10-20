import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface TabCompletion {
  tabName: string;
  completionPercentage: number;
  status: 'red' | 'amber' | 'green';
}

export function useTabCompletion(aopId: string) {
  const [completions, setCompletions] = useState<Record<string, TabCompletion>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompletions();
  }, [aopId]);

  const loadCompletions = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_tab_completion')
        .select('*')
        .eq('aop_id', aopId);

      if (error) throw error;

      const completionMap: Record<string, TabCompletion> = {};
      data?.forEach((item) => {
        completionMap[item.tab_name] = {
          tabName: item.tab_name,
          completionPercentage: item.completion_percentage || 0,
          status: getStatusColor(item.completion_percentage || 0),
        };
      });

      setCompletions(completionMap);
    } catch (err) {
      console.error('Error loading completions:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (percentage: number): 'red' | 'amber' | 'green' => {
    if (percentage >= 67) return 'green';
    if (percentage >= 34) return 'amber';
    return 'red';
  };

  const updateCompletion = async (
    tabName: string,
    completedFields: number,
    requiredFields: number
  ) => {
    const percentage = requiredFields > 0
      ? Math.round((completedFields / requiredFields) * 100)
      : 0;

    try {
      const { error } = await supabase
        .from('aop_tab_completion')
        .upsert({
          aop_id: aopId,
          tab_name: tabName,
          completion_percentage: percentage,
          required_fields: requiredFields,
          completed_fields: completedFields,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      setCompletions((prev) => ({
        ...prev,
        [tabName]: {
          tabName,
          completionPercentage: percentage,
          status: getStatusColor(percentage),
        },
      }));
    } catch (err) {
      console.error('Error updating completion:', err);
    }
  };

  return {
    completions,
    loading,
    updateCompletion,
    refreshCompletions: loadCompletions,
  };
}
