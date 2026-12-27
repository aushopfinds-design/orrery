import { annualExampleComparison } from '../report/annual-example.ts'

/** Genuine example answers calculated from fictional charts, not customer data. */
export default function HomeForecastProof() {
  const examples = annualExampleComparison()
  return <section id="forecast-proof" className="fate-section fate-forecast-proof" aria-labelledby="forecast-proof-heading" lang="en">
    <p className="fate-eyebrow">SAME ZODIAC SIGN. DIFFERENT STORIES.</p>
    <h2 id="forecast-proof-heading">Your birth details make a difference.</h2>
    <p className="fate-forecast-proof-intro">Two people can share Aries and still have different Saju charts. Here is how the same report question is answered for two fictional profiles.</p>
    <h3>{examples[0].answer.question}</h3>
    <div className="fate-forecast-proof-grid">
      {examples.map(example => <article key={example.label}><p className="fate-eyebrow">{example.label}</p><p>{example.answer.answer}</p></article>)}
    </div>
    <p className="fate-forecast-proof-note">Calculated with our report engine for the fictional January–December 2027 example. Your personal forecast uses a rolling 12-month window. No customer data is used.</p>
    <div className="fate-forecast-proof-actions">
      <a className="fate-complete-primary" href="#my-report-year">Get My Free 2027 Reading <span aria-hidden="true">→</span></a>
      <a className="fate-outline-button" href="/samples/year-ahead/#compare-answers">See how these answers were calculated</a>
    </div>
  </section>
}
