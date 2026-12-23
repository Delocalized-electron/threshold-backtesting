import React, { useState } from 'react';
import Papa from 'papaparse';
import FileUpload from './components/FileUpload';
import SummaryCards from './components/SummaryCards';
import TransactionHistory from './components/TransactionHistory';
import OpenPositions from './components/OpenPositions';
//import { runBacktest } from './utils/backtestEngine';
// Alternative: Stack-based engine (LIFO approach)
//import { runBacktestStack as runBacktest } from './utils/backtestEngineStack';
import { runBacktest } from './utils/backtestEngineV2';
import DownloadPDF from './components/DownloadPDF';
import type { StockData, BacktestResults } from './types';

function App() {
   const [results, setResults] = useState<BacktestResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [threshold, setThreshold] = useState<number>(5); // Default 5%
  const [baseCapital, setBaseCapital] = useState<number>(350000); // Default ₹3,50,000
  const [buyLimit, setBuyLimit] = useState<number>(0); // Default 0 = no limit

  const processCSV = (file: File) => {
    setLoading(true);
    setError(null);
    setResults(null);
    setFileName(file.name);

    Papa.parse<StockData>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (parseResult) => {
        try {
          const data = parseResult.data;
          
          if (!data || data.length === 0) {
            throw new Error('CSV file is empty');
          }

          // Validate required columns
          const firstRow = data[0];
          if (!firstRow.OPEN || !firstRow.HIGH || !firstRow.LOW || !firstRow.CLOSE) {
            throw new Error('CSV must contain OPEN, HIGH, LOW, and CLOSE columns');
          }

          const backtestResults = runBacktest(data, threshold, baseCapital, buyLimit);
          setResults(backtestResults);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setLoading(false);
        }
      },
      error: (err) => {
        setError('Error parsing CSV: ' + err.message);
        setLoading(false);
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processCSV(file);
      e.target.value = ''; // Reset input to allow selecting the same file again or triggering change correctly
    }
  };

  const handleLoadSample = async () => {
    try {
      const response = await fetch('/sample-ohlc.csv');
      if (!response.ok) throw new Error('Could not load the sample data');
      processCSV(new File([await response.text()], 'Sample data (fictional).csv'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the sample data');
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Stock Backtesting Application
          </h1>
          <p className="text-gray-600 mb-8">
            Upload your CSV to analyze buy/sell patterns with dynamic threshold strategy
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="threshold" className="block text-sm font-medium text-gray-700 mb-2">
                Buy Threshold (%)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  id="threshold"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border text-gray-900"
                  min="1"
                  max="50"
                />
                <span className="text-sm text-gray-500">
                  (Higher positions trigger at {threshold * 2}% and {threshold * 4}%)
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="baseCapital" className="block text-sm font-medium text-gray-700 mb-2">
                Base Capital (₹)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  id="baseCapital"
                  value={baseCapital}
                  onChange={(e) => setBaseCapital(Number(e.target.value))}
                  className="block w-40 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border text-gray-900"
                  min="10000"
                  step="10000"
                />
                <span className="text-sm text-gray-500">
                  (For ROI calculations)
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="buyLimit" className="block text-sm font-medium text-gray-700 mb-2">
                Buy Limit
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  id="buyLimit"
                  value={buyLimit === 0 ? '' : buyLimit}
                  onChange={(e) => setBuyLimit(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))}
                  placeholder="No limit"
                  className="block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border text-gray-900"
                  min="1"
                />
                <span className="text-sm text-gray-500">
                  {buyLimit > 0 ? `Stop buying after ${buyLimit} buys` : 'Unlimited buys'}
                </span>
              </div>
            </div>
          </div>

          <FileUpload onFileUpload={handleFileUpload} />

          <div className="mb-8 text-center print:hidden">
            <button type="button" className="site-button" onClick={() => void handleLoadSample()}>
              Try with sample data
            </button>
            <p className="mt-2 text-sm text-gray-500">Six days of fictional prices</p>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">Processing your data...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {results && (
            <>
              <div className="flex justify-end mb-4">
                <DownloadPDF/>
              </div>
              <div id="backtest-results" className="space-y-6">
                <SummaryCards 
                  results={results} 
                  stockName={fileName.replace(/\.[^/.]+$/, "")} // Remove extension
                  baseCapital={baseCapital}
                />
                <TransactionHistory transactions={results.transactions} baseThreshold={threshold} />
                <OpenPositions positions={results.remainingPositions} currentPrice={results.currentPrice} baseThreshold={threshold} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;