import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { BacktestResults } from '../types';

interface SummaryCardsProps {
  results: BacktestResults;
  stockName?: string;
  baseCapital?: number;
}

const tone = (n: number) => (n >= 0 ? 'is-profit' : 'is-loss');

const SummaryCards: React.FC<SummaryCardsProps> = ({ results, stockName, baseCapital = 350000 }) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  const averageROI = ((results.annualizedROI ?? 0) + (results.buyHoldAnnualizedROI ?? 0)) / 2;

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-IN');
  };

  return (
    <>
      <div className="stat stock">
        <div>
          <h2>{stockName || 'Portfolio Backtest'}</h2>
          <p>Backtest Results</p>
        </div>
        <div className="stock-dates">
          <p>Date Range</p>
          <p>
            <strong>
              {formatDate(results.startDate)} - {formatDate(results.endDate)}
            </strong>
          </p>
        </div>
      </div>

      {/* Main Summary Cards */}
      <div className="stats">
        <div className="stat is-main">
          <h3>Total Invested</h3>
          <p className="number">₹{results.totalInvested.toFixed(2)}</p>
        </div>

        <div className={`stat ${tone(results.totalProfit)}`}>
          <h3>Total Profit/Loss</h3>
          <p className="number">
            {results.totalProfit >= 0 ? <TrendingUp aria-hidden="true" /> : <TrendingDown aria-hidden="true" />}
            ₹{results.totalProfit.toFixed(2)}
          </p>
        </div>

        <div className="stat">
          <h3>Final Price</h3>
          <p className="number">₹{results.currentPrice.toFixed(2)}</p>
          <p>Last closing price</p>
        </div>

        <div className="stat is-accent">
          <h3>Variable ROI</h3>
          <p className="number">{results.annualizedROI ? results.annualizedROI.toFixed(2) : '0.00'}%</p>
          <p>Base: ₹{formatCurrency(baseCapital)}</p>
        </div>
      </div>

      {/* Buy & Hold Comparison */}
      <div className="hold">
        <h3>Buy & Hold Comparison (₹{formatCurrency(baseCapital)} invested at start)</h3>
        <div className="stats">
          <div className="stat is-main">
            <h4>Base Investment</h4>
            <p className="number">₹{results.buyHoldInvestment?.toFixed(2) || '0.00'}</p>
            <p>At opening price</p>
          </div>

          <div className={`stat ${tone(results.buyHoldProfit || 0)}`}>
            <h4>Profit/Loss</h4>
            <p className="number">
              {(results.buyHoldProfit || 0) >= 0 ? '+' : ''}₹{results.buyHoldProfit?.toFixed(2) || '0.00'}
            </p>
            <p>If held till end</p>
          </div>

          <div className={`stat ${tone(results.buyHoldProfitPercentage || 0)}`}>
            <h4>Profit/Loss %</h4>
            <p className="number">
              {(results.buyHoldProfitPercentage || 0) >= 0 ? '+' : ''}{results.buyHoldProfitPercentage?.toFixed(2) || '0.00'}%
            </p>
            <p>One time Return %</p>
          </div>

          <div className="stat is-accent">
            <h4>One time ROI</h4>
            <p className="number">{results.buyHoldAnnualizedROI?.toFixed(2) || '0.00'}%</p>
            <p>Base: ₹{formatCurrency(baseCapital)}</p>
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="stats">
        <div className="stat">
          <h3>Total Buys</h3>
          <p className="number">{results.transactions.filter(t => t.type === 'BUY').length}</p>
          <p>{results.transactions.filter(t => t.type === 'SELL').length} sells</p>
        </div>

        <div className="stat">
          <h3>Realized Value</h3>
          <p className="number">₹{results.totalRealized.toFixed(2)}</p>
          <p>From completed trades</p>
        </div>

        <div className="stat">
          <h3>Current Holdings Value</h3>
          <p className="number">₹{results.currentValue.toFixed(2)}</p>
          <p>{results.remainingPositions.length} open positions</p>
        </div>

        <div className="stat is-accent">
          <h3>Average ROI</h3>
          <p className="number">{averageROI.toFixed(2)}%</p>
        </div>
      </div>
    </>
  );
};

export default SummaryCards;
