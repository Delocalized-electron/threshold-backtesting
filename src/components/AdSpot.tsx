/* Hidden until AdSense approves the site. Then put the ad unit in .ad-slot and
   set ADS_ARE_ON to true. */
const ADS_ARE_ON = false;

export function AdSpot({ size }: { size: 'small' | 'large' }) {
  return (
    <aside className={`wrap block ad ad-${size}`} aria-label="Advertisement" hidden={!ADS_ARE_ON}>
      <div>
        <p className="mono">Advertisement</p>
        <div className="ad-slot" />
      </div>
    </aside>
  );
}
