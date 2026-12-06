import type { InterpretationPlan } from './interpretation-plan.ts'
import { purchaseYears, purchaseMonths } from './purchase-timing.ts'
import type { TimingSentence } from './purchase-timing.ts'
import { pair, WORKING_LANGUAGE } from './purchase-language.ts'
export interface PurchaseTimingSection { lines: TimingSentence[]; evidence: string[] }
const cache = new WeakMap<InterpretationPlan, Record<string, PurchaseTimingSection>>()
const LIFE_DIRECTION_THEME:Record<string,string>={
 比肩:'independent choices',劫財:'contacts and shared work',食神:'practical skills and reliable results',傷官:'new ideas and better methods',正財:'steady earnings and responsibilities',偏財:'finding new customers',正官:'clear duties and standards',偏官:'urgent goals and decisive action',正印:'training and dependable support',偏印:'specialist knowledge and independent ideas',
}
export function purchaseTimingSections(plan: InterpretationPlan, targetedProduct01=true, rootCauseFix=true): Record<string, PurchaseTimingSection> {
 if(targetedProduct01&&rootCauseFix){const existing=cache.get(plan);if(existing)return existing}
 const made=buildSections(plan,targetedProduct01,rootCauseFix)
 if(targetedProduct01&&rootCauseFix)cache.set(plan,made)
 return made
}
function buildSections(plan:InterpretationPlan,targetedProduct01=true,rootCauseFix=true):Record<string,PurchaseTimingSection>{
 const out:Record<string,PurchaseTimingSection>={}
 if(plan.kind==='wellbeing'||plan.kind==='compatibility')return out
 const area=plan.kind==='business'?'business':plan.kind==='career'?'work':'life'
 const years=purchaseYears(plan.first,plan.referenceYear,area,10,targetedProduct01&&plan.kind==='complete'),money=purchaseYears(plan.first,plan.referenceYear,plan.kind==='business'?'business':'money')
 type Row=typeof years[number]
 const opens=(r:Row)=>Boolean(r.route)
 const dates=(rows:Row[])=>rows.map(r=>r.date.slice(0,4)).join(', ')
 const put=(id:string,en:string,ko:string,rows:Row[]=[],detail:boolean|'highlight'=false)=>{
  const lines:TimingSentence[]=[{id:id+'.intro',en,ko}]
  const explained=new Set<string>()
  for(const row of rows){
   if(detail==='highlight'){
    const reasons=targetedProduct01&&plan.kind==='complete'&&id==='patterns'
     ? (()=>{
       const work=row.comparisons.some(item=>item.index===2&&item.found.length>0)
       const privateLife=row.comparisons.some(item=>item.index===1&&item.found.length>0)
       const areas=[work?'your work and daily responsibilities':'',privateLife?'your close relationships and personal choices':''].filter(Boolean)
       const annualTheme=row.lines.find(line=>line.id.endsWith('.annual-theme'))?.en
       const review=work&&privateLife?'Decide which needs attention first: work duties or time and choices in close relationships.':work?'Check whether your duties, schedule and decision authority match the work you actually carry.':privateLife?'Check whether shared time and personal choices match what you want from close relationships.':'Use the year as a prompt to check the specific work or relationship plans described in the full timeline.'
       const areaText=areas.length?areas.join(' and '):'the relevant parts of your birth chart'
       return [{en:`The ${row.date.slice(0,4)} theme${annualTheme?` of ${annualTheme}`:''} connects with ${areaText}. ${review}`,ko:`${row.date.slice(0,4)}년${annualTheme?` ${annualTheme}`:''}의 주제가 ${work&&privateLife?'일상 업무와 가까운 관계 모두에':work?'일상 업무에':privateLife?'가까운 관계와 개인적 선택에':'명식에서 확인한 영역에'} 연결됩니다. ${work&&privateLife?'업무 부담과 함께하는 시간, 개인의 선택이 어떻게 맞물리는지 살펴봅니다.':work?'실제 맡은 업무와 일정, 결정 권한이 맞는지 살펴봅니다.':privateLife?'가까운 관계에서 함께하는 시간과 개인의 선택, 기대를 살펴봅니다.':'전체 흐름에서 설명한 일이나 관계 계획을 확인합니다.'}`}]
      })()
     : row.lines.filter(l=>/\.(change-(day|month)|background-pressure)$/.test(l.id)).map(l=>({en:l.en.split(/(?<=[.!?])\s/)[0],ko:l.ko.split(/(?<=[.!?])\s/)[0]}))
    if(reasons.length){
     const annual=row.lines.find(line=>line.id.endsWith('.annual-pillar'))
     const label=annual?`Why ${row.date.slice(0,4)} (${annual.en}) is highlighted here:`:`Why ${row.date.slice(0,4)} is highlighted here:`
     lines.push({id:id+'.'+row.date,en:`${label} ${reasons.map(r=>r.en).join(' ')}`,ko:`여기서 ${row.date.slice(0,4)}년${annual?`(${annual.ko})`:''}을 꼽은 이유: ${reasons.map(r=>r.ko).join(' ')}`})
    }
   }else if(detail){
   const isCompleteTimeline=targetedProduct01&&plan.kind==='complete'&&id==='next-moves'
   const selected=(id==='work-chapters'?row.lines:row.lines.filter(l=>isCompleteTimeline
    ?/\.(verdict|opening|reason|change-day|change-month|wider-pressure)$/.test(l.id)
    :/\.(verdict|opening|reason|area-context|change-day|change-month|background-pressure|wider-pressure|caution)$/.test(l.id))).filter(l=>{
     if(l.id.endsWith('.verdict')||l.id.endsWith('.buyer-summary'))return true
     if(explained.has(l.en))return false
     explained.add(l.en);return true
    })
    lines.push({id:id+'.'+row.date,en:selected.map(l=>l.en).join(' '),ko:selected.map(l=>l.ko).join(' ')})
   }
  }
  out[id]={lines,evidence:[...new Set(rows.flatMap(r=>r.evidence))]}
 }
 const opportunities=money.filter(opens)
 const moneyThemes=money.filter(row=>row.evidence.some(fact=>/reference stem.*(?:正財|偏財)|principal inner stem.*(?:正財|偏財)/.test(fact)))
 const themeYears=dates(moneyThemes)
 const moneyRoutes=money.filter(row=>Boolean(row.route))
 const moneySummary=moneyRoutes.length?pair(
  `These periods differ: ${moneyRoutes.map(row=>{
   const year=row.date.slice(0,4),theme=row.lines.find(line=>line.id.endsWith('.verdict'))?.en.replace(/^\d{4}: [^—]+ — /,'').split(/(?<=[.!?])\s/)[0].replace(/[.!?]$/,'')??'a money theme'
   const route=row.route==='skill-to-customers'?'skill-to-customer':'skill-to-fee'
   const status=row.status==='opening-with-caution'?'a conditional opening with extra pressure':row.status==='conditional-opening'?'a conditional work route':row.status==='topic-only'?'a paid-work focus, not a clear money opening':row.status==='extra-care'?'a route where caution takes priority':'a theme to review, not a confirmed opening'
   const workChange=row.lines.some(line=>line.id.endsWith('.change-month'))?'; work arrangements may also need adjustment':''
   return `${year} (${theme}) has a ${route} route: ${status}${workChange}`
  }).join('; ')}. Read them as different activities, not income promises.`,
  `시기별 재물 주제는 서로 다릅니다. ${moneyRoutes.map(row=>{
   const year=row.date.slice(0,4),theme=row.lines.find(line=>line.id.endsWith('.verdict'))?.ko.replace(/^\d{4}: [^—]+ — /,'').split(/(?<=[.!?])\s/)[0].replace(/[.!?]$/,'')??'재물 주제'
   const route=row.route==='skill-to-customers'?'기술·고객 연결':'기술·합의된 보수의 연결'
   const status=row.status==='opening-with-caution'?'추가 부담이 따르는 조건부 기회':row.status==='conditional-opening'?'조건부 업무 통로':row.status==='topic-only'?'분명한 재물 기회보다 유료 업무에 초점':row.status==='extra-care'?'주의가 먼저인 통로':'확정된 기회가 아닌 검토 주제'
   const workChange=row.lines.some(line=>line.id.endsWith('.change-month'))?'; 업무 방식도 조정될 수 있습니다':''
   return `${year}년(${theme})은 ${route}이며 ${status}${workChange}`
  }).join('; ')}. 수입을 보장하는 예측이 아닙니다.`
 ):pair(
  `${themeYears?`Direct regular- or opportunity-money themes appear in ${themeYears}, but the checked activity route does not establish a clear paid-work opening. `:''}No direct paid-work route stands out in this window. A money symbol alone is not a prediction of higher income.`,
  `${themeYears?`${themeYears}년에 정기 수입 또는 기회 수입의 주제가 나타나지만, 확인한 활동 흐름은 분명한 유료 업무 기회를 정해 주지 않습니다. `:''}이 기간에 두드러지는 직접적인 유료 업무 통로는 없습니다. 재물 글자만으로 수입 증가를 예측하지 않습니다.`
 )
 // Non-Product 01 sections retain their established editorial count policy.
 // All periods remain in the full timeline. Highlights never relabel omitted periods as safe.
 const priority=(rows:Row[])=>rows.map((r,i)=>({r,i,n:r.lines.filter(l=>/\.(change-|background-pressure|wider-pressure)/.test(l.id)).length})).sort((a,b)=>b.n-a.n||a.i-b.i).slice(0,3).map(x=>x.r).sort((a,b)=>a.date.localeCompare(b.date))
 const care=years.filter(r=>['extra-care','opening-with-caution'].includes(r.status))
 if(plan.kind==='complete'){
  const changed=years.filter(r=>r.lines.some(l=>/\.change-(day|month)$/.test(l.id)))
  // Product 01 asks for a turning point, so choose one year using actual
  // day/month pair interactions. Direct clashes outrank other named friction;
  // a tie goes to the earlier comparison year. This ranks evidence, not luck.
  const highlights=targetedProduct01&&rootCauseFix?changed.map((row,index)=>({row,index,weight:row.comparisons
    .filter(item=>item.index===1||item.index===2)
    .flatMap(item=>item.found)
    .reduce((sum,pattern)=>sum+(pattern.type==='沖'?3:['刑','害','破'].includes(pattern.type)?2:0),0)}))
    .sort((a,b)=>b.weight-a.weight||a.index-b.index).slice(0,1).map(item=>item.row):priority(changed)
  const turningPointSummary=(locale:'en'|'ko')=>highlights.map(row=>{
   const year=row.date.slice(0,4),theme=locale==='en'&&targetedProduct01&&rootCauseFix&&plan.kind==='complete'?LIFE_DIRECTION_THEME[row.god]:WORKING_LANGUAGE[row.god].name[locale]
   const areas=[
    row.lines.some(line=>line.id.endsWith('.change-month'))?(locale==='en'?'work':'일과 일상 책임'):undefined,
    row.lines.some(line=>line.id.endsWith('.change-day'))?(locale==='en'?'close relationships':'가까운 관계와 개인적 선택'):undefined,
   ].filter((area):area is string=>Boolean(area))
   return locale==='en'?`${year}: a theme of ${theme} connects with ${areas.join(' and ')}`:`${year}년: ${theme} — ${areas.join('·')}`
  }).join(locale==='en'?'. ':'; ')
  const workChange = highlights[0]?.lines.some(line => line.id.endsWith('.change-month'))
  const relationshipChange = highlights[0]?.lines.some(line => line.id.endsWith('.change-day'))
  const reviewStep = workChange && relationshipChange
    ? 'If your duties change, check which hours would move and who else relies on that time.'
    : workChange ? 'If a new role comes up, compare its weekly duties with the work you want to keep.'
      : 'If a new commitment would change time you share with someone, talk through what each of you can move.'
  const turningPointAnswer=highlights.length&&targetedProduct01&&rootCauseFix&&plan.kind==='complete'
   ?[`The strongest chart signal for reconsidering your direction appears in ${turningPointSummary('en')}. ${reviewStep} The year is a prompt to review that choice, not a prediction that it will happen.`,`방향을 다시 생각해 볼 가장 뚜렷한 차트상 시기는 ${turningPointSummary('ko')}입니다. 여기에 적힌 영역을 살펴볼 때로 보며, 큰 사건이 생긴다는 약속은 아닙니다.`]
   :highlights.length&&targetedProduct01
    ?[`The clearest periods to review a major change are ${turningPointSummary('en')}. These years mark chart contacts with work or close relationships; they do not guarantee an event.`,`큰 변화를 살펴볼 시기는 ${turningPointSummary('ko')}입니다. 일이나 가까운 관계에 닿는 명식의 시기이며, 특정 사건을 보장하지 않습니다.`]
   :highlights.length
    ?[`Give ${dates(highlights)} a closer look when planning a change. These stand out because the reading finds more changes to work or close relationships; the full timeline below keeps the other years in view.`,`변화를 계획할 때는 ${dates(highlights)}년을 먼저 살펴봅니다. 일이나 가까운 관계에서 변화가 더 두드러지는 해이며, 다른 해의 흐름도 아래 전체 일정에 남겨 두었습니다.`]
    :['No work or relationship clash stands out in this ten-year comparison. Your timeline still shows how the focus changes from year to year.','이번 10년 비교에서는 일이나 관계에 부딪히는 변화가 두드러지지 않습니다. 매년 달라지는 중심 주제는 전체 흐름에서 설명합니다.']
  put('patterns',turningPointAnswer[0],turningPointAnswer[1],highlights,targetedProduct01&&rootCauseFix&&plan.kind==='complete'?false:'highlight')
  put('next-moves',targetedProduct01?`Your ${plan.referenceYear}–${plan.referenceYear+years.length-1} timeline names each year's main theme, its chart link and what to watch. When a theme returns, compare the new year's chart contacts rather than treating it as the same year again.`:`Your ${plan.referenceYear}–${plan.referenceYear+years.length-1} timeline: each year below gives the main opportunity or pressure, the reason and what needs attention.`,targetedProduct01?`${plan.referenceYear}–${plan.referenceYear+years.length-1}년 흐름에서 매년의 중심 주제와 명식 근거, 살펴볼 점을 확인합니다. 같은 주제가 다시 나타나면 그해에 새로 작용하는 관계를 비교해 읽습니다.`:`${plan.referenceYear}–${plan.referenceYear+years.length-1}년의 전체 흐름입니다. 각 해의 기회나 부담, 그 이유와 주의할 점을 함께 읽습니다.`,years,true)
 }
 if(plan.kind==='career'){
  const changed=years.filter(r=>r.lines.some(l=>l.id.endsWith('change-month')))
  put('feedback-and-boundaries',changed.length?`Changing duties or working arrangements stand out in ${dates(changed)}. These years are more relevant to a job-change question than years with only a general money theme.`:`No direct change to work arrangements stands out in this window. A decision to move would need to rest more on the actual role than on a clear timing signal.`,changed.length?`${dates(changed)}년에는 업무나 일하는 방식의 변화가 두드러집니다. 단순히 재물 주제만 있는 해보다 이직 질문과 더 관련이 있는 시기입니다.`:'이 기간에는 업무 방식의 직접적인 변화가 두드러지지 않습니다. 이직 판단에서는 시기 신호보다 실제 자리를 더 중요하게 봐야 합니다.',changed,'highlight')
  put('money-commitments',moneySummary.en,moneySummary.ko)
  const transition=(year:number)=>{
   const index=plan.first.daewoon.findIndex(cycle=>cycle.startDate.getUTCFullYear()===year)
   if(index<0)return undefined
   const cycle=plan.first.daewoon[index],previous=plan.first.daewoon[index-1]
   if(!previous||cycle.startDate.getUTCMonth()<=6)return undefined
   const date=cycle.startDate.toISOString().slice(0,10)
   return {en:`This year splits at the calculated ten-year-cycle change on ${date}: the 15 July annual comparison is still read within ${previous.ganzi}; from ${date}, ${cycle.ganzi} becomes active. Read the later months against the new cycle rather than carrying the earlier context forward.`,ko:`이 해는 ${date} 대운 전환을 경계로 나뉩니다. 7월 15일 연간 비교는 이전 대운 ${previous.ganzi} 안에서 읽고, ${date}부터는 ${cycle.ganzi}가 적용됩니다. 전환 이후의 달은 앞선 흐름을 그대로 이어 읽지 않고 새 대운과 함께 봅니다.`}
  }
  const rowsByYear=new Map(years.map(row=>[row.date.slice(0,4),row])),timeline:Row[]=[]
  for(let year=plan.referenceYear;year<plan.referenceYear+years.length;year++){
   const row=rowsByYear.get(String(year));if(!row)continue
   const verdict=row.lines.find(line=>line.id.endsWith('.verdict'))
   const split=transition(year)
   const selected=[row.lines.find(line=>line.id.endsWith('.area-context'))?.en,row.lines.find(line=>line.id.endsWith('.change-month'))?.en,row.lines.find(line=>line.id.endsWith('.caution'))?.en].filter(Boolean)
   const selectedKo=[row.lines.find(line=>line.id.endsWith('.area-context'))?.ko,row.lines.find(line=>line.id.endsWith('.change-month'))?.ko,row.lines.find(line=>line.id.endsWith('.caution'))?.ko].filter(Boolean)
   timeline.push({...row,lines:[{id:`work.${year}.buyer-summary`,en:[verdict?.en,...selected].filter(Boolean).join(' '),ko:[verdict?.ko,...selectedKo].filter(Boolean).join(' ')},...(split?[{id:`work.${year}.cycle-transition`,...split}]:[])]})
  }
  put('work-chapters',`Your ${plan.referenceYear}–${plan.referenceYear+years.length-1} outlook gives each year a distinct work or money theme, the chart link behind it and a practical point to watch. Each annual comparison uses 15 July; the 2035 ten-year-cycle change is shown separately.`,`${plan.referenceYear}–${plan.referenceYear+years.length-1}년 흐름은 매년 다른 직업·재물 주제와 그 근거, 살펴볼 점을 함께 제시합니다. 연도별 비교 기준은 7월 15일이며 2035년 대운 전환은 별도로 구분합니다.`,timeline,true)
 }
 if(plan.kind==='business'){
  put('offer-test',opportunities.length?`A small launch or paid trial is worth examining in ${dates(opportunities)}. The opening is between what you can produce and what you can sell.`:`${themeYears?`Customer and money themes appear in ${themeYears}. Treat them as prompts to test a paid offer. `:``}Start with a small offer you can deliver repeatedly; the reading does not establish a safe date for a larger launch.`,opportunities.length?`${dates(opportunities)}년에는 작은 시작이나 유료 시험 판매를 살펴볼 수 있습니다. 만들 수 있는 것과 판매할 수 있는 것이 연결되는 기회입니다.`:`${themeYears?`${themeYears}년에 고객과 재물의 주제가 나타납니다. 작은 유료 상품을 시험하는 계기로 삼습니다. `:``}반복해서 제공할 수 있는 작은 상품부터 시작합니다. 큰 창업에 안전한 날짜를 정하는 풀이는 아닙니다.`)
  put('customer-communication',opportunities.length?`Review expansion in ${new Intl.ListFormat('en').format(opportunities.map(row=>row.date.slice(0,4)))}. Your chart links those years to paid work. Before adding capacity, check that repeat orders cover their costs and someone else can deliver one to the same standard.`:`Review expansion once repeat orders pay for delivery and someone else can fill one without you. ${themeYears?`Your chart highlights money matters in ${new Intl.ListFormat('en').format(moneyThemes.map(row=>row.date.slice(0,4)))}. Use those years to check prices and paid orders. `:''}The chart does not identify a clear expansion window.`,opportunities.length?`${dates(opportunities)}년은 조건부 확장 검토 시기입니다. 이때 사주 비교에서 유료 업무 기회가 나타납니다. 반복 판매가 납품 비용을 충당하고 자신에게 전적으로 기대지 않아도 업무를 마칠 수 있는지 확인하세요. 이 날짜가 수요나 사업 성공을 예측하지는 않습니다.`:`${themeYears?`${themeYears}년에는 고객 수요와 가격을 점검합니다. `:``}반복 판매가 납품 비용을 충당하고 자신에게 전적으로 기대지 않아도 업무를 마칠 수 있을 때만 확장을 검토합니다. 재물 주제만으로 확장을 정하지 않습니다.`)
  const key=priority(care)
  put('business-plan',key.length?`Give commitments in ${dates(key)} the closest review. These are the most prominent competing demands in this comparison; other years still have their own cautions in the full timeline.`:`No period stands out under the specific extra-care checks used here. Review the business model and actual commitments on their own merits.`,key.length?`${dates(key)}년의 약속을 가장 먼저 살펴봅니다. 이번 비교에서 서로 겹치는 부담이 더 두드러진 해입니다. 다른 해의 주의점도 전체 흐름에 남아 있습니다.`:'사용한 주의 기준에서 특별히 두드러지는 시기가 없습니다. 사업 방식과 실제 약속의 조건을 따로 살펴봅니다.',key,'highlight')
  const openings=priority(years.filter(opens)),extraCare=priority(care)
  put('business-chapters',`${openings.length?`Possible commercial openings appear in ${dates(openings)}`:'No clear paid-work opening stands out'}${extraCare.length?`; separate extra-care years are ${dates(extraCare)}`:''}. These are chart themes, not promised sales or business outcomes.`,`${openings.length?`${dates(openings)}년에 사업 기회를 살펴볼 수 있습니다`:'뚜렷한 유료 업무 기회가 두드러지지 않습니다'}${extraCare.length?`; 별도로 주의할 해는 ${dates(extraCare)}입니다`:''}. 사주상 주제이며 판매나 사업 결과를 보장하지 않습니다.`,years,true)
 }
 if(plan.kind==='year'){
  const months=purchaseMonths(plan.first,plan.referenceYear,'life',plan.periodStart),good=months.filter(opens),careful=months.filter(r=>['extra-care','opening-with-caution'].includes(r.status)),key=priority(careful)
  const labels=(rows:Row[])=>rows.map(r=>new Date(r.date+'T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})).join(', ')
  const koLabels=(rows:Row[])=>rows.map(r=>Number(r.date.slice(5,7))+'월').join('·')
  const openingThemes=months.filter(row=>row.status==='conditional-opening')
  // A month can have a work opening and extra demands at once. Keep it out of
  // the clean-support list, then explain the two signals separately below.
  const cleanGood=good.filter(row=>!key.some(item=>item.date===row.date))
  const selected=(cleanGood.length?cleanGood:openingThemes).slice(0,3)
  const overlap=selected.filter(row=>key.some(item=>item.date===row.date))
  const why=(r:Row)=>r.lines[0]
  const picks=selected.map(r=>({en:`${labels([r])}: ${why(r).en.replace(/^.*? — /,'')}`,ko:`${koLabels([r])}월: ${why(r).ko}`}))
  const overlapNotes=overlap.map(row=>{
   const opening=row.lines.find(line=>line.id.endsWith('.opening'))?.en
   const caution=row.lines.find(line=>line.id.endsWith('.caution'))?.en
   return `${labels([row])} appears in both lists. The chart shows a possible opening: ${opening?.replace(/[.!?]+$/,'')??'a possible opportunity to act'}. It also flags an added concern: ${caution?.replace(/[.!?]+$/,'')??'extra demands to consider'}.`
  })
  const supportBasis=good.length
   ? `These are chart-based opportunities, not guaranteed lucky months. A separate caution check looks for relationship tension and added responsibilities. ${overlapNotes.length?overlapNotes.join(' '):'The caution check did not flag these selected months.'}`
   : ''
  const supportiveLead=cleanGood.length
   ? `The clearest months to move a plan forward are ${labels(selected)}. ${supportBasis}`
   : good.length
    ? `The chart points to a possible opening in ${labels(good)}, but these months also carry added demands. Consider both before committing. ${overlapNotes.join(' ')}`
   : selected.length
    ? `No month stands out as especially supportive in this reading. Some months look quieter for work and relationships, but none shows a clear opening for your plan. If an offer comes up, judge it by the time and help available to carry it out.`
    : 'No month stands out as especially supportive, and no quieter pattern is clear. This does not mean no opportunities will come up. Use the monthly notes to decide which commitments you can adjust.'
  const supportiveLeadKo=cleanGood.length
   ? `계획을 추진하기에 비교적 나은 흐름이 보이는 달은 ${koLabels(selected)}월입니다. 확정된 행운의 달이라는 뜻은 아닙니다. ${overlap.length?`${koLabels(overlap)}월에는 기회와 추가 부담이 함께 보이므로 둘 다 살펴보세요.`:'별도의 주의 기준에서도 이 달들의 부담이 두드러지지 않았습니다.'}`
   : good.length
    ? `차트에서 기회가 보이는 ${koLabels(good)}월에는 추가 부담도 함께 나타납니다. 결정하기 전에 두 흐름을 함께 살펴보세요.`
   : selected.length
    ? `뚜렷한 기회가 두드러지는 달은 없습니다. 그렇다고 기회가 없다는 뜻은 아닙니다. 상대적으로 차분한 일·관계 흐름은 ${koLabels(selected)}월에 나타나지만, 뚜렷한 기회 기준에는 해당하지 않습니다.`
    : '뚜렷한 기회가 보이는 달도, 상대적으로 차분한 달도 없습니다. 그렇다고 기회가 없다는 뜻은 아닙니다. 월별 안내를 보고 조정할 약속을 확인하세요.'
  put('annual-cycle-context',supportiveLead,supportiveLeadKo)
  for(const [i,pick] of picks.entries())out['annual-cycle-context'].lines.push({id:'annual-cycle-context.pick-'+i,...pick})

  const careReasons=key.map(row=>{
   const caution=row.lines.find(line=>line.id.endsWith('.caution'))?.en
   const area=row.lines.find(line=>line.id.endsWith('.area-context'))?.en
   return `${labels([row])}: ${[area,caution].filter(Boolean).join(' ')}`
  })
  put('annual-plan',key.length?`Review ${careReasons.join(' ')} These are specific demands to plan around, not a forecast of a bad event.`:`No month meets the stated extra-care checks. That means no checked friction or added-demand signal stands out; it does not certify a risk-free year.`,key.length?`${koLabels(key)}은 각 달에 표시된 업무 주제와 부담을 확인합니다. 이는 나쁜 사건의 예측이 아니라 계획할 구체적인 요구입니다.`:'정해진 주의 기준을 충족한 달이 없습니다. 확인한 마찰이나 추가 부담 신호가 두드러지지 않는다는 뜻이지, 위험이 전혀 없다는 보장은 아닙니다.')
  months.forEach((r,i)=>out['month-'+(i+1)]={lines:r.lines,evidence:r.evidence})
 }
 return out
}
