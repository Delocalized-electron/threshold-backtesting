import React from 'react';
import type { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  baseThreshold?: number; // Optional prop for filtering badges
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions, baseThreshold = 5 }) => {
  return (
    <div className="panel">
      <h2>Transaction History</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th className="end">Price</th>
              <th className="end">Shares</th>
              <th className="end">Amount</th>
              <th>Bought At</th>
              <th className="end">Profit</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn, idx) => {
              // Only show badge if threshold is significantly higher than base
              const isHigherTier = txn.threshold && (txn.threshold > (baseThreshold / 100) + 0.001);

              return (
                <tr key={idx}>
                  <td>{txn.date}</td>
                  <td>
                    <span className={`tag ${txn.type === 'BUY' ? 'tag-buy' : 'tag-sell'}`}>{txn.type}</span>
                    {txn.type === 'BUY' && isHigherTier && (
                      <span className="tag tag-tier">{(txn.threshold! * 100).toFixed(0)}% Dip</span>
                    )}
                    {txn.type === 'SELL' && isHigherTier && (
                      <span className="tag tag-tier">{(txn.threshold! * 100).toFixed(0)}% Profit</span>
                    )}
                  </td>
                  <td className="end">₹{txn.price.toFixed(2)}</td>
                  <td className="end">{txn.shares}</td>
                  <td className="end">₹{txn.amount.toFixed(2)}</td>
                  <td>
                    {txn.type === 'SELL' && txn.boughtAt && txn.buyDate ? (
                      <div className="bought">
                        <div>₹{txn.boughtAt.toFixed(2)}</div>
                        <div>{txn.buyDate}</div>
                      </div>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="end">
                    {txn.profit !== undefined ? <strong>₹{txn.profit.toFixed(2)}</strong> : '-'}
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
