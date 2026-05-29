import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { BacktestResults } from '../types';

interface SummaryCardsProps {
  results: BacktestResults;
  stockName?: string;
  baseCapital?: number;
}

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
      <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{stockName || 'Portfolio Backtest'}</h2>
          <p className="text-sm text-gray-500">Backtest Results</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-600">Date Range</p>
          <p className="text-sm text-gray-800 font-semibold">
            {formatDate(results.startDate)} - {formatDate(results.endDate)}
          </p>
        </div>
      </div>

      {/* Main Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <p className="text-blue-100 text-sm mb-1">Total Invested</p>
          <p className="text-3xl font-bold">₹{results.totalInvested.toFixed(2)}</p>
        </div>
        
        <div className={`bg-gradient-to-br ${results.totalProfit >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-xl p-6 text-white`}>
          <p className="text-white/80 text-sm mb-1">Total Profit/Loss</p>
          <p className="text-3xl font-bold flex items-center">
            {results.totalProfit >= 0 ? <TrendingUp className="mr-2" /> : <TrendingDown className="mr-2" />}
            ₹{results.totalProfit.toFixed(2)}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-600 text-sm">Final Price</p>
          <p className="text-2xl font-semibold text-gray-800">₹{results.currentPrice.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-1">Last closing price</p>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl p-6 text-white">
          <p className="text-white/80 text-sm mb-1">Variable ROI</p>
          <p className="text-3xl font-bold">{results.annualizedROI ? results.annualizedROI.toFixed(2) : '0.00'}%</p>
          <p className="text-xs text-rose-200 mt-1">Base: ₹{formatCurrency(baseCapital)}</p>
        </div>
      </div>

      {/* Buy & Hold Comparison */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
        <h3 className="text-sm font-semibold text-slate-600 mb-3">Buy & Hold Comparison (₹{formatCurrency(baseCapital)} invested at start)</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white shadow-sm">
            <p className="text-blue-100 text-sm">Base Investment</p>
            <p className="text-2xl font-semibold">₹{results.buyHoldInvestment?.toFixed(2) || '0.00'}</p>
            <p className="text-xs text-blue-200 mt-1">At opening price</p>
          </div>
          
          <div className={`bg-gradient-to-br ${(results.buyHoldProfit || 0) >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-lg p-4 text-white shadow-sm`}>
            <p className="text-white/80 text-sm">Profit/Loss</p>
            <p className="text-2xl font-semibold">
              {(results.buyHoldProfit || 0) >= 0 ? '+' : ''}₹{results.buyHoldProfit?.toFixed(2) || '0.00'}
            </p>
            <p className="text-xs text-white/70 mt-1">If held till end</p>
          </div>

          <div className={`bg-gradient-to-br ${(results.buyHoldProfitPercentage || 0) >= 0 ? 'from-emerald-500 to-emerald-600' : 'from-orange-500 to-orange-600'} rounded-lg p-4 text-white shadow-sm`}>
            <p className="text-white/80 text-sm">Profit/Loss %</p>
            <p className="text-2xl font-semibold">
              {(results.buyHoldProfitPercentage || 0) >= 0 ? '+' : ''}{results.buyHoldProfitPercentage?.toFixed(2) || '0.00'}%
            </p>
            <p className="text-xs text-white/70 mt-1">One time Return %</p>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg p-4 text-white shadow-sm">
            <p className="text-white/80 text-sm">One time ROI</p>
            <p className="text-2xl font-semibold">{results.buyHoldAnnualizedROI?.toFixed(2) || '0.00'}%</p>
            <p className="text-xs text-indigo-200 mt-1">Base: ₹{formatCurrency(baseCapital)}</p>
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-600 text-sm">Total Buys</p>
          <p className="text-2xl font-semibold text-gray-800">{results.transactions.filter(t => t.type === 'BUY').length}</p>
          <p className="text-xs text-gray-500 mt-1">
             {results.transactions.filter(t => t.type === 'SELL').length} sells
          </p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-600 text-sm">Realized Value</p>
          <p className="text-2xl font-semibold text-gray-800">₹{results.totalRealized.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-1">From completed trades</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-600 text-sm">Current Holdings Value</p>
          <p className="text-2xl font-semibold text-gray-800">₹{results.currentValue.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-1">{results.remainingPositions.length} open positions</p>
        </div>

        <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-lg p-4 text-white">
          <p className="text-teal-100 text-sm">Average ROI</p>
          <p className="text-2xl font-semibold">{averageROI.toFixed(2)}%</p>
        </div>
        
      </div>

      
    </>
  );
};

export default SummaryCards;