import { COMPANY } from '../data/company';

export default function TickerBar() {
  const repeated = [...COMPANY.tickerItems, ...COMPANY.tickerItems];

  return (
    <div className="ticker-bar" aria-label="Kenchain core industry capabilities">
      <div className="ticker-track">
        {repeated.map((item, idx) => (
          <span className="ticker-item" key={`${item}-${idx}`}>
            <span>{item}</span>
            <span className="ticker-star" aria-hidden="true">
              ✳
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
