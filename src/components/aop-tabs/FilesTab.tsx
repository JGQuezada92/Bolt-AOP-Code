import { useState, useEffect } from 'react';
import { Upload, File, Trash2, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface FileRecord {
  id?: string;
  file_name: string;
  file_type: 'financial_data' | 'supporting_docs' | 'other';
  file_path: string;
  file_size: number;
  uploaded_at?: string;
}

interface FilesTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function FilesTab({ aopId, disabled = false }: FilesTabProps) {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_files')
        .select('*')
        .eq('aop_id', aopId)
        .order('uploaded_at', { ascending: false });

      if (data) {
        setFiles(data);
      }
    } catch (err) {
      console.error('Error loading files:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fileType: 'financial_data' | 'supporting_docs' | 'other') => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    const file = uploadedFiles[0];

    const newFile: FileRecord = {
      file_name: file.name,
      file_type: fileType,
      file_path: `placeholder/${file.name}`,
      file_size: file.size,
    };

    try {
      const { data, error } = await supabase
        .from('aop_files')
        .insert({ ...newFile, aop_id: aopId })
        .select()
        .single();

      if (data) {
        setFiles([data, ...files]);
      }
    } catch (err) {
      console.error('Error uploading file:', err);
    }
  };

  const removeFile = async (fileId: string) => {
    try {
      await supabase.from('aop_files').delete().eq('id', fileId);
      setFiles(files.filter(f => f.id !== fileId));
    } catch (err) {
      console.error('Error removing file:', err);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Supporting Documents</h2>
        <p className="text-sm text-gray-600 mt-1">
          Upload financial data, Excel spreadsheets, and any supporting documentation for your AOP submission.
        </p>
      </div>

      {/* Upload Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
          <label className={`cursor-pointer block ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <input
              type="file"
              className="hidden"
              disabled={disabled}
              onChange={(e) => handleFileUpload(e, 'financial_data')}
              accept=".xlsx,.xls,.csv"
            />
            <div className="text-center">
              <Upload className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900 mb-1">Financial Data</p>
              <p className="text-xs text-gray-500">Excel or CSV files</p>
            </div>
          </label>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
          <label className={`cursor-pointer block ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <input
              type="file"
              className="hidden"
              disabled={disabled}
              onChange={(e) => handleFileUpload(e, 'supporting_docs')}
              accept=".pdf,.doc,.docx"
            />
            <div className="text-center">
              <Upload className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900 mb-1">Supporting Docs</p>
              <p className="text-xs text-gray-500">PDF or Word files</p>
            </div>
          </label>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
          <label className={`cursor-pointer block ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <input
              type="file"
              className="hidden"
              disabled={disabled}
              onChange={(e) => handleFileUpload(e, 'other')}
            />
            <div className="text-center">
              <Upload className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900 mb-1">Other Files</p>
              <p className="text-xs text-gray-500">Any file type</p>
            </div>
          </label>
        </div>
      </div>

      {/* Files List */}
      {files.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
          <File className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No files uploaded yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Uploaded Files</h3>
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1">
                <div className={`p-2 rounded-lg ${
                  file.file_type === 'financial_data'
                    ? 'bg-blue-100 text-blue-600'
                    : file.file_type === 'supporting_docs'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  <File className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.file_name}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                    <span className="capitalize">{file.file_type.replace('_', ' ')}</span>
                    <span>{formatFileSize(file.file_size)}</span>
                    {file.uploaded_at && <span>{formatDate(file.uploaded_at)}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                {!disabled && (
                  <button
                    onClick={() => file.id && removeFile(file.id)}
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

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>Note:</strong> Please upload your financial actuals and budget data in Excel format. This data will be analyzed by our AI system to provide insights and recommendations for your AOP submission.
        </p>
      </div>
    </div>
  );
}
