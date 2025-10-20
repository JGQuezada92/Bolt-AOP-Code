import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Division {
  id: string;
  name: string;
  leader_id: string | null;
  leader_name: string;
  leader_email: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'approved';
  progress_percentage: number;
}

interface MasterAOPProps {
  onDivisionSelect?: (divisionId: string) => void;
}

export default function MasterAOP({ onDivisionSelect }: MasterAOPProps) {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    leader_name: '',
    leader_email: '',
  });

  useEffect(() => {
    loadDivisions();
  }, []);

  const loadDivisions = async () => {
    try {
      const { data, error } = await supabase
        .from('divisions')
        .select('*')
        .order('name');

      if (error) throw error;
      setDivisions(data || []);
    } catch (err) {
      console.error('Error loading divisions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDivision = async () => {
    if (!formData.name.trim()) return;

    try {
      const { error } = await supabase
        .from('divisions')
        .insert({
          name: formData.name,
          leader_name: formData.leader_name,
          leader_email: formData.leader_email,
        });

      if (error) throw error;

      setFormData({ name: '', leader_name: '', leader_email: '' });
      setShowAddModal(false);
      loadDivisions();
    } catch (err) {
      console.error('Error adding division:', err);
      alert('Failed to add division. Please try again.');
    }
  };

  const handleUpdateDivision = async () => {
    if (!editingDivision || !formData.name.trim()) return;

    try {
      const { error } = await supabase
        .from('divisions')
        .update({
          name: formData.name,
          leader_name: formData.leader_name,
          leader_email: formData.leader_email,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingDivision.id);

      if (error) throw error;

      setFormData({ name: '', leader_name: '', leader_email: '' });
      setEditingDivision(null);
      loadDivisions();
    } catch (err) {
      console.error('Error updating division:', err);
      alert('Failed to update division. Please try again.');
    }
  };

  const handleDeleteDivision = async (id: string) => {
    if (!confirm('Are you sure you want to delete this division?')) return;

    try {
      const { error } = await supabase
        .from('divisions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadDivisions();
    } catch (err) {
      console.error('Error deleting division:', err);
      alert('Failed to delete division. Please try again.');
    }
  };

  const openEditModal = (division: Division) => {
    setEditingDivision(division);
    setFormData({
      name: division.name,
      leader_name: division.leader_name,
      leader_email: division.leader_email,
    });
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingDivision(null);
    setFormData({ name: '', leader_name: '', leader_email: '' });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      not_started: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      submitted: 'bg-green-100 text-green-800',
      approved: 'bg-teal-100 text-teal-800',
    };

    const labels = {
      not_started: 'Not Started',
      in_progress: 'In Progress',
      submitted: 'Submitted',
      approved: 'Approved',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 67) return 'bg-green-500';
    if (percentage >= 34) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const handleDivisionClick = (divisionId: string) => {
    if (onDivisionSelect) {
      onDivisionSelect(divisionId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading divisions...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Master AOP</h1>
              <p className="mt-2 text-gray-600">Manage divisions and track AOP submissions</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Division
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Division Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Division Leader
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {divisions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No divisions yet. Click "Add Division" to create one.
                  </td>
                </tr>
              ) : (
                divisions.map((division) => (
                  <tr key={division.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleDivisionClick(division.id)}
                        className="text-teal-600 hover:text-teal-800 font-medium"
                      >
                        {division.name}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {division.leader_name ? (
                        <div>
                          <div className="text-gray-900 font-medium">{division.leader_name}</div>
                          {division.leader_email && (
                            <div className="text-gray-500 text-sm">{division.leader_email}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(division.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[120px]">
                          <div
                            className={`h-2 rounded-full transition-all ${getProgressColor(division.progress_percentage)}`}
                            style={{ width: `${division.progress_percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 min-w-[40px]">
                          {division.progress_percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => openEditModal(division)}
                        className="text-blue-600 hover:text-blue-800 mr-4"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDivision(division.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(showAddModal || editingDivision) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingDivision ? 'Edit Division' : 'Add Division'}
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Division Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter division name"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Division Leader Name
                </label>
                <input
                  type="text"
                  value={formData.leader_name}
                  onChange={(e) => setFormData({ ...formData, leader_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter leader name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Division Leader Email
                </label>
                <input
                  type="email"
                  value={formData.leader_email}
                  onChange={(e) => setFormData({ ...formData, leader_email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter leader email"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={editingDivision ? handleUpdateDivision : handleAddDivision}
                disabled={!formData.name.trim()}
                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {editingDivision ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
