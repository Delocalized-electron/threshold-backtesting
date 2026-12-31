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
import { AdSpot } from './components/AdSpot';
import { Guide } from './components/Guide';
import { KeyButton } from './components/Key';
import { Layout } from './components/Layout';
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
    <Layout>
      <main>
        <section className="wrap block tool-section" aria-label="Backtesting tool">
          <div className="sheet">
            <h1>Stock Backtesting Application</h1>
            <p className="intro">
              Upload your CSV to analyze buy/sell patterns with dynamic threshold strategy
            </p>

            <div className="settings">
              <div>
                <label htmlFor="threshold">Buy Threshold (%)</label>
                <div className="setting">
                  <input
                    type="number"
                    id="threshold"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    min="1"
                    max="50"
                  />
                  <span>
                    (Higher positions trigger at {threshold * 2}% and {threshold * 4}%)
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="baseCapital">Base Capital (₹)</label>
                <div className="setting">
                  <input
                    type="number"
                    id="baseCapital"
                    className="is-wide"
                    value={baseCapital}
                    onChange={(e) => setBaseCapital(Number(e.target.value))}
                    min="10000"
                    step="10000"
                  />
                  <span>(For ROI calculations)</span>
                </div>
              </div>

              <div>
                <label htmlFor="buyLimit">Buy Limit</label>
                <div className="setting">
                  <input
                    type="number"
                    id="buyLimit"
                    value={buyLimit === 0 ? '' : buyLimit}
                    onChange={(e) => setBuyLimit(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)))}
                    placeholder="No limit"
                    min="1"
                  />
                  <span>{buyLimit > 0 ? `Stop buying after ${buyLimit} buys` : 'Unlimited buys'}</span>
                </div>
              </div>
            </div>

            <FileUpload onFileUpload={handleFileUpload} />

            <div className="sample no-print">
              <KeyButton className="key-main" onClick={() => void handleLoadSample()}>
                Try with sample data
              </KeyButton>
              <p>Six days of fictional prices</p>
            </div>

            {loading && (
              <div className="loading" role="status">
                <div className="bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <p>Processing your data...</p>
              </div>
            )}

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            {results && (
              <div className="results">
                <DownloadPDF />
                <div id="backtest-results">
                  <SummaryCards
                    results={results}
                    stockName={fileName.replace(/\.[^/.]+$/, "")} // Remove extension
                    baseCapital={baseCapital}
                  />
                  <TransactionHistory transactions={results.transactions} baseThreshold={threshold} />
                  <OpenPositions positions={results.remainingPositions} currentPrice={results.currentPrice} baseThreshold={threshold} />
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="no-print">
          <AdSpot size="small" />
          <Guide />
          <AdSpot size="large" />
        </div>
      </main>
    </Layout>
  );
}

export default App;
