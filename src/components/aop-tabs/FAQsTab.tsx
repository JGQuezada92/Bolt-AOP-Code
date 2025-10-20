import { useState, useEffect } from 'react';
import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface FAQ {
  id?: string;
  question: string;
  answer: string;
  sort_order: number;
}

interface FAQsTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function FAQsTab({ aopId, disabled = false }: FAQsTabProps) {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_faqs')
        .select('*')
        .eq('aop_id', aopId)
        .order('sort_order');

      if (data) {
        setFaqs(data);
      }
    } catch (err) {
      console.error('Error loading FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const addFAQ = () => {
    const newFAQ: FAQ = {
      question: '',
      answer: '',
      sort_order: faqs.length,
    };
    setFaqs([...faqs, newFAQ]);
  };

  const removeFAQ = async (index: number) => {
    const faq = faqs[index];
    if (faq.id) {
      await supabase.from('aop_faqs').delete().eq('id', faq.id);
    }
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const updateFAQ = (index: number, field: keyof FAQ, value: any) => {
    const updated = [...faqs];
    updated[index] = { ...updated[index], [field]: value };
    setFaqs(updated);
  };

  const saveFAQ = async (index: number) => {
    const faq = faqs[index];
    try {
      if (faq.id) {
        await supabase
          .from('aop_faqs')
          .update(faq)
          .eq('id', faq.id);
      } else {
        const { data, error } = await supabase
          .from('aop_faqs')
          .insert({ ...faq, aop_id: aopId })
          .select()
          .single();

        if (data) {
          const updated = [...faqs];
          updated[index] = data;
          setFaqs(updated);
        }
      }
    } catch (err) {
      console.error('Error saving FAQ:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Frequently Asked Questions</h2>
          <p className="text-sm text-gray-600 mt-1">
            Document common questions and answers about your AOP to help reviewers understand your submission.
          </p>
        </div>
        {!disabled && (
          <button
            onClick={addFAQ}
            className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add FAQ
          </button>
        )}
      </div>

      {faqs.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No FAQs added yet</p>
          {!disabled && (
            <button
              onClick={addFAQ}
              className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100"
            >
              Add Your First FAQ
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Question <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={faq.question}
                      onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                      onBlur={() => saveFAQ(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="e.g., Why is this initiative a priority for our department?"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Answer <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      disabled={disabled}
                      value={faq.answer}
                      onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                      onBlur={() => saveFAQ(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="Provide a detailed answer to address the question..."
                    />
                  </div>
                </div>
                {!disabled && (
                  <button
                    onClick={() => removeFAQ(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-100 border border-gray-200 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>Tip:</strong> Use this section to proactively address questions that reviewers might have about your budget request, resource needs, or strategic priorities. This helps streamline the review process.
        </p>
      </div>
    </div>
  );
}
