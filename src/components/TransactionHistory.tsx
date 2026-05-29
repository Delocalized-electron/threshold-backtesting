import React from 'react';
import type { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  baseThreshold?: number; // Optional prop for filtering badges
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions, baseThreshold = 5 }) => {
  return (
    <div className="bg-gray-50 rounded-xl p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Transaction History</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left py-3 px-4 text-gray-700">Date</th>
              <th className="text-left py-3 px-4 text-gray-700">Type</th>
              <th className="text-right py-3 px-4 text-gray-700">Price</th>
              <th className="text-right py-3 px-4 text-gray-700">Shares</th>
              <th className="text-right py-3 px-4 text-gray-700">Amount</th>
              <th className="text-left py-3 px-4 text-gray-700">Bought At</th>
              <th className="text-right py-3 px-4 text-gray-700">Profit</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn, idx) => {
              // Only show badge if threshold is significantly higher than base
              const isHigherTier = txn.threshold && (txn.threshold > (baseThreshold / 100) + 0.001);
              
              return (
              <tr key={idx} className="border-b border-gray-200 hover:bg-white transition">
                <td className="py-3 px-4 text-gray-800">{txn.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    txn.type === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {txn.type}
                  </span>
                  {txn.type === 'BUY' && isHigherTier && (
                    <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      txn.threshold! * 100 > 15 ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {(txn.threshold! * 100).toFixed(0)}% Dip
                    </span>
                  )}
                  {txn.type === 'SELL' && isHigherTier && (
                    <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      txn.threshold! * 100 > 15 ? 'bg-teal-100 text-teal-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {(txn.threshold! * 100).toFixed(0)}% Profit
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right text-gray-800">₹{txn.price.toFixed(2)}</td>
                <td className="py-3 px-4 text-right text-gray-800">{txn.shares}</td>
                <td className="py-3 px-4 text-right text-gray-800">₹{txn.amount.toFixed(2)}</td>
                <td className="py-3 px-4 text-left">
                  {txn.type === 'SELL' && txn.boughtAt && txn.buyDate ? (
                    <div className="text-sm">
                      <div className="text-gray-800">₹{txn.boughtAt.toFixed(2)}</div>
                      <div className="text-gray-500 text-xs">{txn.buyDate}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  {txn.profit !== undefined ? (
                    <span className={txn.profit >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                      ₹{txn.profit.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
              </tr>
            );
          })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionHistory;