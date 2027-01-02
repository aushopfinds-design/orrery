import { annualExampleComparison } from '../report/annual-example.ts'

const exampleReviews = [
  {
    name: 'Maya',
    stars: 5,
    quote: 'I came for the career section. The question I’d take to my next meeting is simple: if I say yes to this project, which deadline can move?',
  },
  {
    name: 'Elliot',
    stars: 4,
    quote: 'I’d read the monthly planner first and save the chart details for later. Having one thing to pay attention to each month feels manageable.',
  },
]

/** Genuine example answers calculated from fictional charts, not customer data. */
export default function HomeForecastProof() {
  const examples = annualExampleComparison()
  return <><section id="forecast-proof" className="fate-section fate-forecast-proof" aria-labelledby="forecast-proof-heading" lang="en">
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
  <section id="forecast-reader-examples" className="fate-section fate-forecast-proof" aria-labelledby="forecast-reader-heading" lang="en">
    <h2 id="forecast-reader-heading">Imagined reader reviews</h2>
    <p className="fate-forecast-proof-intro">We wrote these examples to show how someone might use Your 2027 Forecast. The names, comments and star ratings are fictional.</p>
    <div className="fate-forecast-proof-grid">
      {exampleReviews.map(({ name, stars, quote }) => <article key={name}>
        <h3>{name}</h3>
        <p><strong>Fictional review</strong> · Example rating {stars}/5 <span aria-hidden="true">{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span></p>
        <p>“{quote}”</p>
      </article>)}
    </div>
  </section></>
}
