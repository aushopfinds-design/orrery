import { useStorePrice } from './useStorePrice.ts'
import { useLocale } from '../../i18n/index.ts'
import { bundleSavings, formatUSD, REPORT_PRICE_CENTS } from '../../report/pricing.ts'
import type { PricedReportKind } from '../../report/pricing.ts'

export default function ReportPrice({ kind, compact = false }: { kind: PricedReportKind; compact?: boolean }) {
  const { t, locale } = useLocale()
  const cents = useStorePrice(kind)
  const sale = kind === 'year' && cents !== REPORT_PRICE_CENTS.year
  const savings = kind === 'bundle' ? bundleSavings() : null
  return <span className={`fate-price-display${compact ? ' fate-price-compact' : ''}`}>
    {!compact && <span className="fate-price-caption">{sale ? (locale === 'ko' ? '30분 한정 이벤트' : '30-minute offer') : t('buyer.price.launch')}</span>}
    {savings && !compact && <span className="fate-price-comparison"><span>{t('buyer.price.separately')}</span> <s>{savings.separatePrice}</s></span>}
    {sale && !compact && <s>{formatUSD(REPORT_PRICE_CENTS.year)}</s>}
    <strong className="fate-price-amount">{formatUSD(cents)}</strong>
    {savings && <span className="fate-price-badge">{t('buyer.price.save').replace('{percent}', String(savings.percent))}{compact && <span className="sr-only"> {t('buyer.price.bundleBasis')}</span>}</span>}
    {savings && !compact && <span className="fate-price-basis">{t('buyer.price.bundleBasis')}</span>}
  </span>
}
