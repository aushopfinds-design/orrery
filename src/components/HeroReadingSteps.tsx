import { useLocale } from '../i18n/index.ts'

/** Illustrated steps, not mock product screenshots. */
function StepArt({ kind }: { kind: 'birth' | 'card' | 'forecast' }) {
  const gold = '#b78a43', dark = '#20334b', paper = '#fffaf0'
  return <svg viewBox="0 0 110 88" fill="none" aria-hidden="true" focusable="false">
    <circle cx="55" cy="43" r="38" fill="#f5e6c8"/>
    <circle cx="55" cy="43" r="34" stroke="#d0b176" strokeDasharray="2 5"/>
    {kind === 'birth' ? <>
      <rect x="23" y="20" width="60" height="57" rx="9" fill="#d2ac6b" opacity=".28"/>
      <rect x="21" y="17" width="60" height="57" rx="9" fill={paper} stroke={gold} strokeWidth="2"/>
      <path d="M21 25a8 8 0 0 1 8-8h44a8 8 0 0 1 8 8v8H21z" fill={dark}/>
      <path d="M36 13v10M65 13v10" stroke={gold} strokeWidth="4" strokeLinecap="round"/>
      {[0,1,2].map(row => [0,1,2,3].map(col => <rect key={row*4+col} x={29+col*11} y={41+row*9} width="7" height="5" rx="1.5" fill={row===1&&col===1?'#bb9149':'#e2d3b8'}/>))}
      <circle cx="81" cy="62" r="18" fill="#fff7e5" stroke={gold} strokeWidth="1.5"/>
      <path d="M81 50a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8z" fill="#b58a46"/>
      <circle cx="81" cy="58" r="3" fill="#fff9ed"/>
    </> : kind === 'card' ? <>
      <rect x="31" y="9" width="50" height="72" rx="7" fill="#9e783d" opacity=".24" transform="rotate(9 56 45)"/>
      <g transform="rotate(-6 55 44)">
        <rect x="28" y="7" width="54" height="74" rx="7" fill="#12273c" stroke="#a57e3f" strokeWidth="2"/>
        <rect x="33" y="12" width="44" height="64" rx="4" stroke="#d6b771" strokeWidth=".8"/>
        <circle cx="55" cy="34" r="16" stroke="#aa8954" strokeWidth=".9" strokeDasharray="2 3"/>
        <path d="M48 19a13 13 0 1 0 15 17 14 14 0 0 1-15-17z" fill="#eed397"/>
        <path d="M55 23l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff0bd"/>
        <circle cx="55" cy="49" r="5" stroke="#dbb56b" strokeWidth="2"/>
        <path d="M55 54v14m0-5h6m-6 4h4" stroke="#dbb56b" strokeWidth="2.4" strokeLinecap="round"/>
      </g>
      <path d="M89 22v8m-4-4h8M20 43v7m-3.5-3.5h7" stroke="#b78a43" strokeWidth="1.4" strokeLinecap="round"/>
    </> : <>
      <rect x="28" y="13" width="59" height="64" rx="6" fill="#dec396" transform="rotate(8 55 43)"/>
      <path d="M24 14h49l10 10v51a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill={paper} stroke={gold} strokeWidth="1.8"/>
      <path d="M73 14v10h10" stroke={gold} strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M29 26h30M29 32h39" stroke={dark} strokeWidth="2.5" strokeLinecap="round" opacity=".85"/>
      <rect x="29" y="39" width="44" height="23" rx="3" fill="#f2e5ce"/>
      <rect x="34" y="52" width="7" height="6" rx="1" fill="#c5a366"/><rect x="46" y="47" width="7" height="11" rx="1" fill="#b78a43"/><rect x="58" y="43" width="7" height="15" rx="1" fill={dark}/>
      <path d="M30 68h39M30 73h29" stroke="#c3a778" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="83" cy="68" r="13" fill="#18314a" stroke={gold} strokeWidth="2"/>
      <path d="m78 68 4 4 7-8" stroke="#f5d494" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
  </svg>
}
export default function HeroReadingSteps() {
  const { t } = useLocale()
  const steps = [
    { kind: 'birth', label: 'home.forecast.stepBirth' },
    { kind: 'card', label: 'home.forecast.stepCard' },
    { kind: 'forecast', label: 'home.forecast.stepReport' },
  ] as const
  return <section className="fate-hero-reading-steps" aria-labelledby="hero-reading-steps-title">
    <h2 id="hero-reading-steps-title">{t('home.forecast.stepsTitle')}</h2>
    <ol>
      {steps.map((step, index) => <li key={step.kind}>
        <span className="fate-hero-step-number">{index+1}</span>
        <StepArt kind={step.kind} />
        <strong>{t(step.label)}</strong>
      </li>)}
    </ol>
  </section>
}
