import { useState, useRef } from 'react';
import { Camera, Upload, X, Scan, Loader2, CheckCircle2, AlertTriangle, ImageIcon } from 'lucide-react';
import api from '../api';

/**
 * BillScanner Component
 * Lets the user capture or upload a bill image, sends it to the backend
 * for Gemini Vision analysis, and returns structured expense data.
 *
 * Props:
 *   onScanComplete(data) – called with the extracted expense fields
 *   onClose()            – called when user dismisses the scanner
 */
export default function BillScanner({ onScanComplete, onClose }) {
  const [step, setStep] = useState('select'); // 'select' | 'preview' | 'scanning' | 'result' | 'error'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setStep('preview');
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setStep('scanning');
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('billImage', selectedFile);

      const res = await api.post('/expenses/scan-bill', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setScanResult(res.data.data);
        setStep('result');
      } else {
        setErrorMsg(res.data.message || 'Scan failed. Please try again.');
        setStep('error');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to scan bill.';
      setErrorMsg(msg);
      setStep('error');
    }
  };

  const handleUseResult = () => {
    if (scanResult) {
      onScanComplete(scanResult);
    }
    onClose();
  };

  const handleRetry = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanResult(null);
    setErrorMsg('');
    setStep('select');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-300">

        {/* Header */}
        <div className="relative bg-gradient-to-r from-emerald-500 to-teal-500 p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X size={18} />
          </button>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
              <Scan size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Bill Scanner</h2>
              <p className="text-emerald-100 text-xs">Auto-fill expenses from a receipt</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">

          {/* STEP: SELECT */}
          {step === 'select' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 text-center mb-6">
                Take a photo of your bill or upload from gallery
              </p>

              {/* Camera */}
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="w-full flex items-center space-x-4 p-4 rounded-2xl border-2 border-dashed border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all group"
              >
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                  <Camera size={24} className="text-emerald-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-800">Take Photo</p>
                  <p className="text-xs text-gray-500">Use your camera</p>
                </div>
              </button>

              {/* Upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center space-x-4 p-4 rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Upload size={24} className="text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-800">Upload from Gallery</p>
                  <p className="text-xs text-gray-500">JPG, PNG, HEIC supported</p>
                </div>
              </button>

              {/* Hidden file inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
            </div>
          )}

          {/* STEP: PREVIEW */}
          {step === 'preview' && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3]">
                <img
                  src={previewUrl}
                  alt="Bill preview"
                  className="w-full h-full object-contain"
                />
                <button
                  onClick={handleRetry}
                  className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                >
                  <X size={16} className="text-gray-600" />
                </button>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Make sure the bill text is clearly visible
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRetry}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Retake
                </button>
                <button
                  onClick={handleScan}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-200 hover:shadow-xl transition-all"
                >
                  Scan Bill ✨
                </button>
              </div>
            </div>
          )}

          {/* STEP: SCANNING */}
          {step === 'scanning' && (
            <div className="py-8 flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
                  <Loader2 size={36} className="text-emerald-500 animate-spin" />
                </div>
                <div className="absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping opacity-30" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800">Scanning your bill...</p>
                <p className="text-xs text-gray-500 mt-1">AI is reading the receipt ✨</p>
              </div>
            </div>
          )}

          {/* STEP: RESULT */}
          {step === 'result' && scanResult && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-emerald-600 mb-2">
                <CheckCircle2 size={20} />
                <span className="font-semibold text-sm">Bill Scanned Successfully!</span>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-sm">
                {scanResult.vendor && (
                  <ResultRow label="Vendor" value={scanResult.vendor} />
                )}
                {scanResult.items && (
                  <ResultRow label="Items" value={scanResult.items} />
                )}
                {scanResult.amount && (
                  <ResultRow label="Amount" value={`₹${scanResult.amount}`} highlight />
                )}
                {scanResult.expenseType && (
                  <ResultRow label="Category" value={scanResult.expenseType} />
                )}
                {scanResult.date && (
                  <ResultRow label="Date" value={scanResult.date} />
                )}
                {scanResult.notes && (
                  <ResultRow label="Notes" value={scanResult.notes} />
                )}
              </div>

              <p className="text-xs text-gray-400 text-center">
                These fields will be auto-filled in the expense form
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleRetry}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Rescan
                </button>
                <button
                  onClick={handleUseResult}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-200 hover:shadow-xl transition-all"
                >
                  Use Data →
                </button>
              </div>
            </div>
          )}

          {/* STEP: ERROR */}
          {step === 'error' && (
            <div className="py-6 flex flex-col items-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
                <AlertTriangle size={30} className="text-red-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800">Scan Failed</p>
                <p className="text-xs text-red-500 mt-1 px-4">{errorMsg}</p>
              </div>
              <button
                onClick={handleRetry}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Try Again
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function ResultRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-start gap-2">
      <span className="text-gray-500 shrink-0">{label}:</span>
      <span className={`font-medium text-right ${highlight ? 'text-emerald-600 text-base font-bold' : 'text-gray-800'}`}>
        {value}
      </span>
    </div>
  );
}
