import React from 'react';
import type { Position } from '../types';

interface OpenPositionsProps {
  positions: Position[];
  currentPrice: number;
  baseThreshold?: number;
}

const OpenPositions: React.FC<OpenPositionsProps> = ({ positions, currentPrice, baseThreshold = 5 }) => {
  if (positions.length === 0) return null;

  return (
    <div className="panel is-accent">
      <h2>Open Positions (Unsold Lots)</h2>
      <p>
        These positions remain unsold at the end of the backtest period. Current price: ₹{currentPrice.toFixed(2)}
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Buy Date</th>
              <th className="end">Buy Price</th>
              <th className="end">Target Sell</th>
              <th className="end">Shares</th>
              <th className="end">Invested</th>
              <th className="end">Current Value</th>
              <th className="end">Unrealized P/L</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((pos, idx) => {
              const invested = pos.shares * pos.buyPrice;
              const currentValue = pos.shares * currentPrice;
              const unrealizedPL = currentValue - invested;

              const sellThreshold = pos.threshold || (baseThreshold / 100);
              const targetSellPrice = pos.buyPrice * (1 + sellThreshold);

              const isHigherTier = pos.threshold && (pos.threshold > (baseThreshold / 100) + 0.001);

              return (
                <tr key={idx}>
                  <td>{pos.buyDate}</td>
                  <td className="end">
                    ₹{pos.buyPrice.toFixed(2)}{' '}
                    {isHigherTier && <span className="tag">{(pos.threshold! * 100).toFixed(0)}% Dip</span>}
                  </td>
                  <td className="end">
                    <strong>₹{targetSellPrice.toFixed(2)}</strong>
                  </td>
                  <td className="end">{pos.shares}</td>
                  <td className="end">₹{invested.toFixed(2)}</td>
                  <td className="end">₹{currentValue.toFixed(2)}</td>
                  <td className="end">
                    <strong>
                      {unrealizedPL >= 0 ? '+' : ''}₹{unrealizedPL.toFixed(2)}
                    </strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {positions.length > 0 && (
        <div className="totals">
          <div>
            <p>Total Invested</p>
            <p className="number">
              ₹{positions.reduce((sum, p) => sum + (p.shares * p.buyPrice), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p>Current Value</p>
            <p className="number">
              ₹{positions.reduce((sum, p) => sum + (p.shares * currentPrice), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p>Unrealized P/L</p>
            <p className="number">
              ₹{positions.reduce((sum, p) => sum + (p.shares * currentPrice) - (p.shares * p.buyPrice), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpenPositions;
