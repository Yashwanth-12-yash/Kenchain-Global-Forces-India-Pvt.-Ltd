import { ArrowUpRight } from 'lucide-react';

export default function CtaBanner({ onNavigate }) {
  return (
    <section className="cta-band">
      <div className="container cta-inner">
        <div>
          <div className="eyebrow eyebrow-white">IS YOUR BIG IDEA READY?</div>
          <h2>Let’s build together.</h2>
        </div>
        <button
          type="button"
          className="btn btn-light"
          onClick={() => onNavigate('contact')}
        >
          <span>Start a conversation</span>
          <ArrowUpRight size={17} />
        </button>
      </div>
    </section>
  );
}
