import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { UploadCloud, ShieldCheck, Link as LinkIcon, Copy, Check } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [pin, setPin] = useState('');
  const [role, setRole] = useState('viewer');
  const [expiryHours, setExpiryHours] = useState('');
  const [maxDownloads, setMaxDownloads] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !pin) {
      setError('File and PIN are required');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('pin', pin);
    formData.append('role', role);
    if (expiryHours) formData.append('expiryHours', expiryHours);
    if (maxDownloads) formData.append('maxDownloads', maxDownloads);

    try {
      const res = await axios.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const link = `${window.location.origin}/file/${res.data.uuid}`;
      setShareLink(link);
    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100"
      >
        <div className="bg-indigo-600 px-8 py-10 text-white text-center">
          <ShieldCheck className="h-16 w-16 mx-auto mb-4 text-indigo-200" />
          <h1 className="text-3xl font-bold mb-2 tracking-tight">Secure File Upload</h1>
          <p className="text-indigo-100 max-w-md mx-auto">End-to-end AES-256 encrypted storage. Share your files with peace of mind.</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {!shareLink ? (
            <form onSubmit={handleUpload} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select File</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-indigo-500 transition-colors bg-slate-50">
                  <div className="space-y-1 text-center">
                    <UploadCloud className="mx-auto h-12 w-12 text-slate-400" />
                    <div className="flex text-sm text-slate-600 justify-center">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none px-2 py-1 shadow-sm border border-slate-200">
                        <span>Upload a file</span>
                        <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files[0])} />
                      </label>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {file ? file.name : "PNG, JPG, PDF, ZIP up to 50MB"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Access PIN <span className="text-red-500">*</span></label>
                  <input 
                    type="password" 
                    required 
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Set a strong PIN"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Access Role</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Expiry (Hours)</label>
                  <input 
                    type="number" 
                    min="1"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Optional (e.g., 24)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Max Downloads</label>
                  <input 
                    type="number" 
                    min="1"
                    value={maxDownloads}
                    onChange={(e) => setMaxDownloads(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Optional (e.g., 1)"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
              >
                {loading ? 'Encrypting & Uploading...' : 'Upload & Encrypt File'}
              </button>
            </form>
          ) : (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-8"
            >
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload Successful!</h2>
              <p className="text-slate-600 mb-8">Your file has been encrypted and securely stored.</p>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                <p className="text-sm text-slate-500 mb-2 font-medium">Shareable Link</p>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-white border border-slate-300 rounded-lg px-4 py-2 flex items-center overflow-hidden">
                    <LinkIcon className="h-4 w-4 text-slate-400 mr-2 flex-shrink-0" />
                    <span className="text-sm text-slate-700 truncate">{shareLink}</span>
                  </div>
                  <button 
                    onClick={copyToClipboard}
                    className="flex-shrink-0 bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors"
                    title="Copy Link"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button 
                onClick={() => {
                  setShareLink('');
                  setFile(null);
                  setPin('');
                }}
                className="text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
              >
                Upload another file
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Upload;
