import { useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Lock, Mail, Download, AlertCircle } from 'lucide-react';

const ViewFile = () => {
  const { uuid } = useParams();
  const [step, setStep] = useState(1); // 1: PIN, 2: OTP
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerifyPin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post('/api/files/verify-pin', { uuid, pin, email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpAndDownload = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/files/verify-otp', { uuid, email, otp }, {
        responseType: 'blob'
      });

      // Trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Try to extract filename from content-disposition header if possible
      const contentDisposition = response.headers['content-disposition'];
      let fileName = 'secure_document';
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
        if (fileNameMatch && fileNameMatch.length === 2)
          fileName = fileNameMatch[1];
      }
      
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setStep(3); // Success step
    } catch (err) {
      setError('Invalid OTP or verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100"
      >
        <div className="bg-slate-900 px-6 py-8 text-white text-center">
          <Lock className="h-12 w-12 mx-auto mb-3 text-indigo-400" />
          <h1 className="text-2xl font-bold tracking-tight">Secure Access</h1>
          <p className="text-slate-400 text-sm mt-1">This file is encrypted and protected.</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 flex items-start p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleVerifyPin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="you@example.com"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">OTP will be sent here for 2FA</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Access PIN</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="password" 
                    required 
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter the PIN provided to you"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Verifying...' : 'Verify Access'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtpAndDownload} className="space-y-5">
              <div className="text-center mb-6">
                <p className="text-sm text-slate-600">We've sent a one-time password to <span className="font-semibold text-slate-900">{email}</span></p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Enter OTP</label>
                <input 
                  type="text" 
                  required 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="block w-full px-4 py-3 text-center text-xl tracking-[0.2em] font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="------"
                  maxLength="6"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Decrypting...' : (
                  <>
                    <Download className="w-5 h-5 mr-2" />
                    Download File
                  </>
                )}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-6">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                <Download className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Download Complete</h2>
              <p className="text-sm text-slate-600 mb-6">Your file has been successfully decrypted and downloaded.</p>
              
              <button 
                onClick={() => setStep(1)}
                className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors"
              >
                Access another file
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ViewFile;
