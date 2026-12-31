/** The explanation under the tool */
export function Guide() {
  return (
    <section className="wrap block guide">
      <h2>What this tool does</h2>
      <p>
        This tool replays one stock's daily prices through a fixed set of rules: buy when the price
        falls by a chosen percentage, and sell each lot when it rises by a matching percentage. It
        lists every simulated trade and compares the result with buying once and holding.
      </p>
      <p>
        It is for people who want to study how a buy-the-dip rule would have behaved on past data
        without writing code.
      </p>
      <p className="note">
        For education only. This is not investment advice, and past results do not guarantee future
        returns. The tool is not affiliated with NSE.
      </p>

      <h2>How to use it</h2>
      <ol>
        <li>
          Set the <strong>Buy Threshold</strong>. The default is 5%.
        </li>
        <li>
          Set the <strong>Base Capital</strong>. It is used for the ROI figures and the buy-and-hold
          comparison. It does not limit how much the simulation spends.
        </li>
        <li>
          Set a <strong>Buy Limit</strong> if you want buying to stop after a certain number of
          purchases.
        </li>
        <li>
          Choose a CSV file, or select <strong>Try with sample data</strong>.
        </li>
        <li>
          Review the results. Use <strong>Print / Save as PDF</strong> to keep a copy.
        </li>
      </ol>
      <p>
        Choose your settings before the file. If you change a setting later, choose the file again
        to recalculate.
      </p>

      <h3>File format</h3>
      <ul>
        <li>
          The file needs the columns <code>DATE</code>, <code>OPEN</code>, <code>HIGH</code>,{' '}
          <code>LOW</code> and <code>CLOSE</code>, with the names in capitals.
        </li>
        <li>Rows must run from the newest date to the oldest. The tool does not sort them.</li>
        <li>
          Dates should look like <code>08-Jan-2026</code>. Prices may contain commas, such as{' '}
          <code>1,150.00</code>.
        </li>
        <li>Use one stock per file.</li>
      </ul>
      <p>
        <a className="link" href="/sample-ohlc.csv" download>
          Download the sample CSV
        </a>{' '}
        to see the layout. Its prices are fictional.
      </p>

      <h2>How the simulation works</h2>
      <ol>
        <li>
          <strong>First purchase:</strong> it buys at the first day's opening price. Each lot is
          worth up to ₹1,00,000, using whole shares only.
        </li>
        <li>
          <strong>Reference price:</strong> the price of the latest buy or sell becomes the
          reference for the next purchase.
        </li>
        <li>
          <strong>Buying:</strong> with up to two open lots, it buys when the price falls by the
          threshold below the reference. With three open lots, it waits for twice the threshold, and
          with four, four times. It never holds more than five lots.
        </li>
        <li>
          <strong>Selling:</strong> each lot is sold when it rises by the same percentage that
          applied when it was bought. A lot is never sold on the day it was bought.
        </li>
        <li>
          <strong>After a sale:</strong> it does not buy again on the same day.
        </li>
        <li>
          <strong>Large gaps down:</strong> if the whole day trades below the buy price, it buys at
          that day's close.
        </li>
        <li>
          <strong>Moving the reference:</strong> if the close is more than 20% below the reference
          while lots are open, the reference resets to that close. If no lots are open and the close
          rises past the threshold, the reference moves up to that day's high.
        </li>
      </ol>

      <h2>Worked example with the sample data</h2>
      <p>
        The sample uses a 5% threshold and ₹3,50,000 base capital over six fictional trading days.
      </p>
      <div className="scroll example">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Action</th>
              <th>Price</th>
              <th>Shares</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1 Jan</td>
              <td>Buy</td>
              <td>₹100.00</td>
              <td>1,000</td>
              <td>First day's opening price</td>
            </tr>
            <tr>
              <td>2 Jan</td>
              <td>Buy</td>
              <td>₹95.00</td>
              <td>1,052</td>
              <td>5% below ₹100; the low was ₹94</td>
            </tr>
            <tr>
              <td>5 Jan</td>
              <td>Sell</td>
              <td>₹99.75</td>
              <td>1,052</td>
              <td>5% above ₹95; profit ₹4,997</td>
            </tr>
            <tr>
              <td>6 Jan</td>
              <td>Sell</td>
              <td>₹105.00</td>
              <td>1,000</td>
              <td>5% above ₹100; profit ₹5,000</td>
            </tr>
            <tr>
              <td>7 Jan</td>
              <td>Buy</td>
              <td>₹99.75</td>
              <td>1,002</td>
              <td>5% below ₹105; the low was ₹99</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The realised profit is ₹4,997 + ₹5,000 = <strong>₹9,997</strong>. The last lot is still
        open, so its gain is not included. Buy and hold would buy 3,500 shares at ₹100 and value
        them at the final close of ₹102, a gain of <strong>₹7,000</strong>.
      </p>
      <p>
        The sample also shows why short tests mislead. The tool converts profit to a yearly rate, so
        this one-week result appears as a yearly ROI of about 149%. That number has no practical
        meaning. Use several years of data before comparing ROI figures.
      </p>

      <h2>Understanding the results</h2>
      <ul>
        <li>
          <strong>Total Invested:</strong> the sum of all purchases. Money that is reinvested is
          counted again, so this can exceed your base capital.
        </li>
        <li>
          <strong>Total Profit/Loss:</strong> profit from completed sales only. Open lots are listed
          separately.
        </li>
        <li>
          <strong>Variable ROI:</strong> average yearly profit from completed sales, as a percentage
          of base capital.
        </li>
        <li>
          <strong>One time ROI:</strong> the same yearly calculation for buy and hold.
        </li>
        <li>
          <strong>Average ROI:</strong> the average of those two figures.
        </li>
      </ul>

      <h2>Limitations</h2>
      <ul>
        <li>
          Lots are sold only at a profit target. There is no stoploss, so losses can remain in the
          open positions while Total Profit/Loss stays positive. Always check both.
        </li>
        <li>Brokerage, taxes, slippage and dividends are not included.</li>
        <li>
          Prices are used exactly as they appear in your file. A stock split that is not adjusted
          will look like a large price fall.
        </li>
        <li>Daily prices do not show the order of moves within a day.</li>
        <li>
          Up to five lots of ₹1,00,000 can be open at once, which may be more than the base capital
          you entered.
        </li>
      </ul>

      <h2>Frequently asked questions</h2>
      <h3>Is my file uploaded?</h3>
      <p>No. Your browser reads the file and runs the simulation on your device.</p>
      <h3>Why do I see an error about missing columns?</h3>
      <p>
        Check that the column names are exactly OPEN, HIGH, LOW and CLOSE, and that the first data
        row has a value in each.
      </p>
      <h3>Why do my results look wrong?</h3>
      <p>The most common cause is row order. The newest date must be in the first row.</p>
      <h3>Why did it stop buying?</h3>
      <p>It may already hold five lots, or it may have reached your buy limit.</p>
      <h3>Does the end date change when I set a buy limit?</h3>
      <p>
        It can. Once the limit is reached, the results use the date of the last sale as the end
        date, if there was a sale.
      </p>
    </section>
  );
}
