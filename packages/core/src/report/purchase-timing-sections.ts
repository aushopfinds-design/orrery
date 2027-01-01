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
  const turningPointAnswer=highlights.length&&targetedProduct01&&rootCauseFix&&plan.kind==='complete'
   ?[`The strongest chart signal for reconsidering your direction appears in ${turningPointSummary('en')}. Use that year to review options in those areas, not as a promise of a major event.`,`방향을 다시 생각해 볼 가장 뚜렷한 차트상 시기는 ${turningPointSummary('ko')}입니다. 여기에 적힌 영역을 살펴볼 때로 보며, 큰 사건이 생긴다는 약속은 아닙니다.`]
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
   if(plan.first.input.unknownTime||!previous||cycle.startDate.getTime()<=Date.UTC(year,6,15,3))return undefined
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
  put('work-chapters',`Your ${plan.referenceYear}–${plan.referenceYear+years.length-1} outlook gives each year a distinct work or money theme, the chart link behind it and a practical point to watch. The annual comparison uses 15 July. Any later change of cycle is marked in the year it applies.`,`${plan.referenceYear}–${plan.referenceYear+years.length-1}년 흐름은 매년 다른 직업·재물 주제와 그 근거, 살펴볼 점을 함께 제시합니다. 연도별 비교 기준은 7월 15일이며 그 이후에 확인되는 대운 전환은 해당 연도에 표시합니다.`,timeline,true)
 }
 if(plan.kind==='business'){
  put('offer-test',opportunities.length?`A small launch or paid trial is worth examining in ${dates(opportunities)}. The opening is between what you can produce and what you can sell.`:`${themeYears?`Customer and money themes appear in ${themeYears}. Treat them as prompts to test a paid offer. `:``}Start with a small offer you can deliver repeatedly; the reading does not establish a safe date for a larger launch.`,opportunities.length?`${dates(opportunities)}년에는 작은 시작이나 유료 시험 판매를 살펴볼 수 있습니다. 만들 수 있는 것과 판매할 수 있는 것이 연결되는 기회입니다.`:`${themeYears?`${themeYears}년에 고객과 재물의 주제가 나타납니다. 작은 유료 상품을 시험하는 계기로 삼습니다. `:``}반복해서 제공할 수 있는 작은 상품부터 시작합니다. 큰 창업에 안전한 날짜를 정하는 풀이는 아닙니다.`)
  put('customer-communication',opportunities.length?`Review whether you have room to expand in ${new Intl.ListFormat('en').format(opportunities.map(row => row.date.slice(0, 4)))}. The timing links an existing skill or customer base to a possible sale. Check whether repeat orders cover the cost of delivering them, especially if you need help.`:`${themeYears?`Review pricing in ${new Intl.ListFormat('en').format(moneyThemes.map(row => row.date.slice(0, 4)))}. The annual comparison suggests a money review but gives no clear date for expansion. `:``}Expand only after repeat sales cover delivery costs and the work can be completed without relying entirely on you. A money theme alone is not an expansion signal.`,opportunities.length?`${dates(opportunities)}년은 조건부 확장 검토 시기입니다. 이때 사주 비교에서 유료 업무 기회가 나타납니다. 반복 판매가 납품 비용을 충당하고 자신에게 전적으로 기대지 않아도 업무를 마칠 수 있는지 확인하세요. 이 날짜가 수요나 사업 성공을 예측하지는 않습니다.`:`${themeYears?`${themeYears}년에는 고객 수요와 가격을 점검합니다. `:``}반복 판매가 납품 비용을 충당하고 자신에게 전적으로 기대지 않아도 업무를 마칠 수 있을 때만 확장을 검토합니다. 재물 주제만으로 확장을 정하지 않습니다.`)
  const key=priority(care)
  put('business-plan',key.length?`Give commitments in ${dates(key)} the closest review. These are the most prominent competing demands in this comparison; other years still have their own cautions in the full timeline.`:`No period stands out under the specific extra-care checks used here. Review the business model and actual commitments on their own merits.`,key.length?`${dates(key)}년의 약속을 가장 먼저 살펴봅니다. 이번 비교에서 서로 겹치는 부담이 더 두드러진 해입니다. 다른 해의 주의점도 전체 흐름에 남아 있습니다.`:'사용한 주의 기준에서 특별히 두드러지는 시기가 없습니다. 사업 방식과 실제 약속의 조건을 따로 살펴봅니다.',key,'highlight')
  const openings=priority(years.filter(opens)),extraCare=priority(care)
  put('business-chapters',`${openings.length?`Possible commercial openings appear in ${dates(openings)}`:'No clear paid-work opening stands out'}${extraCare.length?`; separate extra-care years are ${dates(extraCare)}`:''}. These are chart themes, not promised sales or business outcomes.`,`${openings.length?`${dates(openings)}년에 사업 기회를 살펴볼 수 있습니다`:'뚜렷한 유료 업무 기회가 두드러지지 않습니다'}${extraCare.length?`; 별도로 주의할 해는 ${dates(extraCare)}입니다`:''}. 사주상 주제이며 판매나 사업 결과를 보장하지 않습니다.`,years,true)
 }
 if(plan.kind==='year'){
  const months = purchaseMonths(plan.first, plan.referenceYear, 'life', plan.periodStart)
  const needsCare = (row: Row) => row.status === 'extra-care' || row.status === 'opening-with-caution'
  const cleanGood = months.filter(row => Boolean(row.route) && !needsCare(row)
    && !row.lines.some(line => /\.(background-pressure|wider-pressure)$/.test(line.id)))
  const good = cleanGood.slice(0, 3)
  const tryMonths = months.filter(row => row.status === 'conditional-opening' && !cleanGood.includes(row)).slice(0, Math.min(3, 4 - good.length))
  const careful = priority(months.filter(needsCare)).sort((a, b) => a.date.localeCompare(b.date))
  const label = (row: Row) => new Date(row.date + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const labels = (rows: Row[]) => new Intl.ListFormat('en').format(rows.map(label))
  const koLabels = (rows: Row[]) => rows.map(row => `${row.date.slice(0,4)}년 ${Number(row.date.slice(5,7))}월`).join(', ')
  const theme = (row: Row) => row.lines[0].en.replace(/^.*? — /u, '').split(/(?<=[.!?])\s/u)[0]
  const action = (row: Row) => row.lines.find(line => line.id.endsWith('.caution'))!
  // The year summary gives one decision per month. The full calendar retains the detailed advice.
  const check: Record<Row['god'], [string, string]> = {
    比肩: ['Choose one decision you can make independently.', 'Agree on who gets the final say.'],
    劫財: ['Agree on each person’s share before starting.', 'Check who covers any extra costs.'],
    食神: ['Time a trial run before promising a deadline.', 'See whether a repeat order fits your schedule.'],
    傷官: ['Test one change alongside the current method.', 'Show a sample before proposing a wider change.'],
    正財: ['Check what remains after recurring costs.', 'Confirm payment dates before adding regular costs.'],
    偏財: ['Ask one prospective client for a firm commitment.', 'Separate open proposals from confirmed income.'],
    正官: ['Clarify which decisions come with the role.', 'Ask which existing duty the new one replaces.'],
    偏官: ['Agree on the resources a tighter deadline needs.', 'Make a backup plan for your busiest week.'],
    正印: ['Ask a mentor to review a real example.', 'Try one lesson on a current task.'],
    偏印: ['Check your first impression against another source.', 'Set a deadline for finishing your research.'],
  }
  const seenThemes = new Set<Row['god']>()
  // Use the actual area of tension for the practical check. The month theme
  // is a fallback only when neither a home nor a work contact is present.
  const pressureArea = (row: Row) => {
    const work = row.lines.some(line => line.id.endsWith('.change-month'))
    const home = row.lines.some(line => line.id.endsWith('.change-day'))
    return work && home ? 'both' : work ? 'work' : home ? 'home' : undefined
  }
  const pressureSteps = {
    both: [
      'Before adding a shift, agree which evening you will keep free together.',
      'Compare both calendars before accepting a deadline that could change shared plans.',
      'If work runs late, agree on a new time together before cancelling.',
    ],
    work: [
      'Check which existing deadline would move before accepting another task.',
      'Ask who can cover your current duties if your hours change.',
      'Leave time for revisions before promising a delivery date.',
    ],
    home: [
      'Ask which shared plan each of you most wants to keep.',
      'Talk through a change together before making a commitment for both of you.',
      'Agree on a time to revisit the decision if either person feels rushed.',
    ],
  }
  const pressureUses = { both: 0, work: 0, home: 0 }
  const detail = (row: Row, reason: string) => {
    const cue = good.includes(row) ? 'Clearer support' : needsCare(row) ? 'Extra care' : 'Worth a small test'
    const area = needsCare(row) && pressureArea(row)
    const step = area ? pressureSteps[area][pressureUses[area]++ % pressureSteps[area].length]
      : check[row.god][seenThemes.has(row.god) ? 1 : 0]
    seenThemes.add(row.god)
    return `${label(row)}: ${cue} — ${reason[0].toLowerCase()}${reason.slice(1).replace(/[.!?]+$/u, '')}. ${step}`
  }
  const carefulReason = (row: Row) => {
    const area = pressureArea(row)
    return area === 'both' ? 'Work demands and time for close relationships may compete.'
      : area === 'work' ? 'Work duties or deadlines may compete.'
        : area === 'home' ? 'Shared plans may leave too little time for one another.' : theme(row)
  }
  const supportiveLead = good.length
    ? `Start with ${labels(good)} for the specific ${good.length === 1 ? 'activity' : 'activities'} below.${tryMonths.length ? ' The months marked for a trial have weaker support.' : ''}`
    : tryMonths.length
      ? `No month stands out as especially supportive in this reading. There is a theme to explore in ${labels(tryMonths)}, but the wider comparison gives mixed support. The idea is worth a small test, not a big commitment.`
      : 'No month has a clear support signal. Use the monthly notes to plan around the themes that apply to you.'
  put('annual-cycle-context', supportiveLead, good.length
    ? `비교적 추진하기 좋은 시기는 ${koLabels(good)}입니다. 특정 활동에 관한 흐름이지 행운을 보장하는 달은 아닙니다.`
    : tryMonths.length ? `뚜렷한 호재는 없지만 ${koLabels(tryMonths)}에 작은 시도를 검토할 수 있습니다.`
      : '뚜렷한 호재가 확인되지 않습니다. 월별 주제를 실제 계획에 참고하세요.')
  out['annual-cycle-context'].evidence = [...new Set([...good, ...tryMonths].flatMap(row => row.evidence))]
  for (const row of [...good, ...tryMonths].sort((a, b) => a.date.localeCompare(b.date))) {
    const opportunity = good.includes(row) ? row.lines.find(line => line.id.endsWith('.opening'))?.en : undefined
    out['annual-cycle-context'].lines.push({id: 'annual-cycle-context.' + row.date,
      en: detail(row, opportunity ?? theme(row)), ko: `${row.lines[0].ko} ${action(row).ko}`})
  }
  const moreCare = months.filter(needsCare).length > careful.length
  put('annual-plan', careful.length
    ? `Check your commitments most closely in ${labels(careful)}. ${moreCare ? 'These are the priorities. The monthly planner lists the other dates to watch.' : 'Leave room in your schedule for competing priorities.'}`
    : 'No month meets the extra-care checks. That does not make the year risk-free.',
  careful.length ? `${koLabels(careful)}에는 부담이 더 두드러집니다. 나쁜 사건을 예측하는 뜻은 아닙니다.` : '이번 비교에서 주의 기준을 충족한 달은 없습니다.')
  out['annual-plan'].evidence = [...new Set(careful.flatMap(row => row.evidence))]
  for (const row of careful) {
    out['annual-plan'].lines.push({id: 'annual-plan.' + row.date, en: detail(row, carefulReason(row)), ko: `${row.lines[0].ko} ${action(row).ko}`})
  }
  months.forEach((row, index) => {
    const tag = needsCare(row) ? 'Extra care' : cleanGood.includes(row) ? 'Clearer support' : row.status === 'conditional-opening' ? 'Worth a small test' : 'Main focus'
    const tagKo = needsCare(row) ? '주의' : cleanGood.includes(row) ? '비교적 나은 흐름' : row.status === 'conditional-opening' ? '작은 시도' : '중심 주제'
    const main = needsCare(row) && pressureArea(row) ? `${theme(row)} ${carefulReason(row)}` : theme(row)
    out['month-' + (index + 1)] = {
      lines: [{id: row.date + '.verdict', en: `${label(row)}: ${tag}: ${main}`, ko: `${tagKo}: ${row.lines[0].ko.replace(/^.*? — /u, '')}`}],
      evidence: row.evidence,
    }
  })
 }
 return out
}
