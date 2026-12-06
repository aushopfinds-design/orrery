import { roleChoice, businessDivision, relationshipRepair, personalBoundary, personalBoundaryAction, monthlyFit, workBoundary, workTask } from './personalised-choices.ts'
import { sharedCareNeed } from './relationship-needs.ts'
import { TEMPERAMENT_KO } from './temperament-ko.ts'
import { temperamentDetail } from './report-extras.ts'
import { capacityBasis, moneyDepth, personalContrast, publicRoleLabel } from './chart-depth.ts'
import { businessVerdict, lifeWork, partnerVerdict } from './chart-verdicts.ts'
import { PERIOD_VOICE, humanMonth } from './period-voice.ts'
import { BUYER_ANSWERS } from './buyer-answers.ts'
import type { InterpretationPlan } from './interpretation-plan.ts'
import { WORKING_LANGUAGE as LANGUAGE, pair } from './purchase-language.ts'
import type { Passage } from './purchase-language.ts'
import { purchaseTimingSections } from './purchase-timing-sections.ts'
import { purchaseYears } from './purchase-timing.ts'
import { PERSONAL_PROFILES, RELATIONSHIP_PROFILES } from './reading-profiles.ts'
import { PERSONAL_KO, PERSONAL_SCENE_KO, PRIVATE_FRICTION_KO } from './native-profile-language.ts'
import { customerEnglish } from './customer-language.ts'
import { availablePillars, pairObservation, POSITION } from './traditional-analysis.ts'
import { plainReadingText } from './reading-text.ts'
import { STEMS, TEN_GODS } from './reading.ts'
export interface CustomerSection { lines:Passage[]; action:Passage; caution:Passage; showGuidance:boolean }
const NEED:Record<string,string>={子:'어려운 대화 전에 생각할 시간',丑:'작더라도 지켜지는 약속',寅:'두 사람 모두 선택할 수 있는 기회',卯:'친절한 말과 솔직한 답',辰:'분명한 결정과 함께 나누는 책임',巳:'사생활과 신뢰, 서로를 이해할 만큼의 정보',午:'따뜻한 관심과 자신의 관심사를 위한 시간',未:'해결책을 듣기 전에 내 이야기를 들어 주는 것',申:'실질적인 도움과 함께 이야기를 들어 주는 것',酉:'각자의 취향에 대한 존중',戌:'꾸준한 일상 행동으로 쌓는 신뢰',亥:'재촉받지 않고 감정을 말할 시간'}
const ELEMENT:Record<string,string>={Wood:'나무',Fire:'불',Earth:'흙',Metal:'금속',Water:'물'}
const CAREER_THEME_LABEL:Record<string,string>={比肩:'independent specialist work',劫財:'negotiation and shared work',食神:'reliable products and repeatable service',傷官:'creative improvement and problem-solving',正財:'operations and resource management',偏財:'customer growth and business development',正官:'defined responsibility and standards',偏官:'technical problem-solving under pressure',正印:'training, research and knowledge-sharing',偏印:'specialist research and independent problem-solving'}
// Examples are hypothetical job tasks, selected by the chart's day-to-day work theme.
const CAREER_DAILY_SCENE: Readonly<Record<string, string>> = {
 比肩: 'owning a technical task from start to finish, with freedom to pick the method',
 劫財: 'negotiating a shared project where each person’s contribution is clear',
 食神: 'teaching a repeatable process or delivering a service to a consistent standard',
 傷官: 'testing a better way to do a task that keeps causing delays',
 正財: 'tracking stock, schedules or costs so work stays on budget',
 偏財: 'following up new customers and turning interest into a paid order',
 正官: 'running a shift with clear standards and the authority to enforce them',
 偏官: 'handling an urgent fault with clear responsibility for the decision',
 正印: 'using what you know to coach a new colleague through a task',
 偏印: 'investigating a recurring problem with time to work out its cause',
}
// Describe a response the reader can recognise before naming its chart basis.
const IDENTITY_OPENING: Readonly<Record<string, string>> = {
  甲: 'You tend to find your footing by choosing a direction and taking the first step.',
  乙: 'When a plan gets stuck, you tend to look for another way through.',
  丙: 'You tend to think out loud and bring others into an idea while it is still taking shape.',
  丁: 'You tend to show care by noticing the small thing someone else needs.',
  戊: 'You tend to be the person who follows through when someone is counting on you.',
  己: 'You tend to notice what needs doing and look after it a little at a time.',
  庚: 'When a decision stalls, you tend to name the issue and choose a next step.',
  辛: 'You tend to notice the one detail that would make finished work better.',
  壬: 'You tend to connect ideas and see more than one way forward.',
  癸: 'You tend to listen first and pick up details that are easy to miss.',
}
const SUPPORT_REQUEST: Record<string,string> = {
 子: 'Ask for a pause and agree when you will come back to the conversation.',
 丑: 'Agree on one small promise you can both keep.',
 寅: 'Ask to choose the next step together before either person commits.',
 卯: 'Ask for an honest answer, even when you disagree.',
 辰: 'Before a busy week, agree who will take care of each job.',
 巳: 'Tell someone what you can share now and what you need to keep private.',
 午: 'Plan time together and keep a free evening for an interest of your own.',
 未: 'When you bring up a problem, ask the other person to listen before suggesting a fix.',
 申: 'Ask the other person to hear how the problem feels before you work on a solution together.',
 酉: 'Name one detail that matters to you and ask which one matters to them.',
 戌: 'Choose a small promise and agree to tell each other if plans change.',
 亥: 'Ask for a quiet moment to finish what you want to say before they respond.',
}
const PRIVATE_LIFE_PRIORITIES:Record<string,string>={子:'time to think before a difficult conversation',丑:'reliable follow-through',寅:'a say in shared decisions',卯:'kind and honest communication',辰:'shared responsibility',巳:'privacy and trust',午:'time for your own interests',未:'space to be heard before anyone gives advice',申:'emotional understanding alongside practical help',酉:'respect for personal preferences',戌:'consistent everyday actions',亥:'time to express feelings without pressure'}
const CACHE=new WeakMap<InterpretationPlan,Record<string,CustomerSection>>()
const clone=(p:Passage)=>pair(plainReadingText(customerEnglish(p.en)),p.ko)
export function customerNarrative(plan:InterpretationPlan,targetedProduct01=true,rootCauseFix=true):Record<string,CustomerSection>{
 const found=targetedProduct01&&rootCauseFix?CACHE.get(plan):undefined;if(found)return found
 const p=plan.primary,detail=temperamentDetail(plan.primary.dayStem),dk=TEMPERAMENT_KO[plan.primary.dayStem],m=LANGUAGE[p.monthStemGod],inner=LANGUAGE[p.monthBranchGod],day=LANGUAGE[p.dayBranchGod],personal=PERSONAL_PROFILES[p.dayStem],pk=PERSONAL_KO[p.dayStem],dayStemName=STEMS[p.dayStem]?.name??p.dayStem
 const answer=BUYER_ANSWERS[p.monthStemGod], dailyAnswer=BUYER_ANSWERS[p.monthBranchGod]
 const timing=purchaseTimingSections(plan,targetedProduct01,rootCauseFix),out:Record<string,CustomerSection>={}
 const strength=pair(personal.strength,pk.strength),pressure=pair(personal.pressure,pk.pressure)
 const ownNeed=pair(`You tend to need ${personal.need}.`,`개인적으로 필요한 것은 ${pk.need}입니다.`)
 const publicRole=pair(`Your work side centres on ${m.name.en}. Start with a role that makes use of this strength.`,`일에서는 ${m.name.ko}이 중심입니다. 이 강점을 쓰는 역할부터 살핍니다.`)
 const underneath=p.monthStemGod===p.monthBranchGod?pair('The same work theme appears in both parts of your birth-month reading. That can make it a persistent way of handling work, rather than a temporary mood.','태어난 달의 두 부분에 같은 업무 주제가 반복됩니다. 일시적인 기분보다 일하는 방식에서 계속 나타날 수 있는 특징으로 읽습니다.'):pair(`Your everyday duties add ${inner.name.en}. Check that the job gives you time for both the visible result and the work behind it.`,`매일 맡는 일에는 ${inner.name.ko}이 더해집니다. 겉으로 보이는 결과와 그 뒤의 업무를 함께 해낼 시간이 있는지 확인합니다.`)
 const closeNeed=pair(`In close relationships, your chart points to a need for ${RELATIONSHIP_PROFILES[p.dayBranch].need}.`,`가까운 관계에서 원하는 것은 ${NEED[p.dayBranch]}입니다.`)
 const closeFriction=pair(`A recurring difficulty may be ${RELATIONSHIP_PROFILES[p.dayBranch].friction}.`,`가까운 관계에서 반복될 수 있는 어려움은 ${PRIVATE_FRICTION_KO[p.dayBranch]}입니다.`)
 const relationshipProfile=RELATIONSHIP_PROFILES[p.dayBranch]
 const closeRoutine=relationshipProfile.keepClose[0].replace(/[.!?]+$/,'').toLowerCase()
 const relationshipConclusion=pair(`You are most likely to feel secure with someone who makes room for ${relationshipProfile.need}. In everyday life, look for ${closeRoutine}. This describes what helps you; it does not predict another person's character.`,`가까운 관계에서 ${NEED[p.dayBranch]}을 존중받을 때 안정감을 느끼기 쉽습니다. 일상에서는 ${RELATIONSHIP_PROFILES[p.dayBranch].keepClose[0]}을 살펴보세요. 이는 자신에게 도움이 되는 조건이지 상대의 성격을 예측하는 말이 아닙니다.`)
 const relationshipReason=targetedProduct01?pair(`A point to watch is ${relationshipProfile.friction}. This is the tension behind the need above, not a prediction about a partner.`,`살펴볼 점은 ${PRIVATE_FRICTION_KO[p.dayBranch]}입니다. 앞서 말한 관계의 필요와 맞물리는 긴장이지, 상대의 행동을 예측하는 말은 아닙니다.`):pair(`Conflict can develop when ${relationshipProfile.friction}. Your chart links this pattern to ${p.dayBranch}, the day sign used to read close relationships. It also points to a need for ${personal.need}; that is separate from what helps you feel secure with a partner.`,`마찰은 ${PRIVATE_FRICTION_KO[p.dayBranch]}할 때 생길 수 있습니다. 사주에서는 가까운 관계를 보는 일지 ${p.dayBranch}가 이 주제를 보여줍니다. 개인적으로 필요한 ${pk.need}은 가까운 관계에서 원하는 점과 다른 층위입니다.`)
 const relationshipExample=pair(`You might say: “${relationshipProfile.words}”`,`이렇게 말해 볼 수 있습니다: “${relationshipProfile.words}”`)
 const privateLinks=availablePillars(plan.first).filter(({index})=>index!==1).map(({pillar,index})=>({index,...pairObservation(plan.first.pillars[1].pillar.ganzi,pillar.pillar.ganzi,`Birth day / birth ${POSITION[index]}`)})).map(item=>({...item,branchPatterns:item.found.filter(pattern=>pattern.layer==='branch')})).filter(item=>item.branchPatterns.length)
 const branchMeaning:Record<string,string>={合:'shared plans and mutual obligations',暗合:'private expectations and less visible ties',沖:'different preferences or time needs',刑:'repeated friction around expectations',害:'expectations that may be left unspoken',破:'an arrangement that may need revisiting',半合:'a developing tie around shared plans',三合:'shared direction and group commitments',方合:'shared direction and group commitments',怨嗔:'crossed expectations that need a direct conversation',鬼門:'crossed expectations that need a direct conversation'}
 const privateLinksSummary=privateLinks.map(item=>({index:item.index,patterns:[...new Set(item.branchPatterns.map(pattern=>pattern.type))]}))
 const privateStructure=privateLinks.length
  ? pair(`Your chart links close relationships with ${privateLinksSummary.map(item=>item.index===0?'longer-term plans':item.index===2?'work and daily routines':'wider obligations').join(', ')}. It also points to ${[...new Set(privateLinksSummary.flatMap(item=>item.patterns.map(type=>branchMeaning[type]??'another relationship theme')))].join(' and ')}. These themes can bring different expectations into the same conversation; they are not proof of a specific event.`, `사적인 관계를 읽는 지지 ${plan.primary.dayBranch}와 태어난 ${privateLinksSummary.map(item=>`${POSITION[item.index]} 지지(${item.patterns.join('·')})`).join(', ')} 사이에 관계가 있습니다. 전통적으로는 ${[...new Set(privateLinks.flatMap(item=>item.branchPatterns.map(pattern=>branchMeaning[pattern.type]??'해당 관계의 특징')))].join('·')}을 살핍니다. 특정 사건을 확정하지 않습니다.`)
  : pair(`No direct branch link or clash is recorded between your day branch and the other available birth branches. The relationship reading therefore rests on your day-branch needs and the actual way both people communicate, rather than an invented compatibility pattern.`,`태어난 날의 지지와 다른 출생 지지 사이에 직접적인 합이나 충은 확인되지 않습니다. 따라서 관계 풀이는 궁합 구조를 억지로 만들지 않고, 태어난 날의 지지에 담긴 필요와 두 사람이 실제로 소통하는 방식을 중심으로 봅니다.`)
 const relationshipRows=purchaseYears(plan.first,plan.referenceYear,'love',10).map(row=>({year:row.date.slice(0,4),lines:row.lines.filter(line=>/\.(change-day|connection)$/.test(line.id))})).filter(row=>row.lines.length)
 const relationshipYears=targetedProduct01?relationshipRows.map(row=>{
  // Only use a direct day-branch interaction or connection as relationship timing.
  // Work or general cycle pressure alone does not establish a relationship change.
  const key=row.lines.find(line=>line.id.endsWith('.change-day'))??row.lines.find(line=>line.id.endsWith('.connection'))
  return {...row,lines:key?[key]:[]}
 }).filter(row=>row.lines.length).filter((row,index,rows)=>rows.findIndex(candidate=>candidate.lines[0]?.en===row.lines[0]?.en)===index):relationshipRows
 const relationshipTiming=relationshipYears.length
  ? pair(`The years that most clearly touch relationship priorities are ${relationshipYears.slice(0,3).map(row=>`${row.year}: ${row.lines.map(line=>line.en).join(' ')}`).join(' ')} These themes come from annual comparisons with your day branch; they are prompts to review time, shared plans and personal choice, not predictions of a partner, marriage or separation.`,`관계의 우선순위가 달라질 수 있는 비교 시기는 ${relationshipYears.slice(0,3).map(row=>`${row.year}년: ${row.lines.map(line=>line.ko).join(' ')}`).join(' ')}입니다. 태어난 날의 지지와 연간 비교에서 나온 주제이므로 함께 쓰는 시간과 계획, 개인의 선택을 살피는 질문으로 봅니다. 상대나 결혼, 이별을 예측하지 않습니다.`)
  : pair(`No year in the next ten-year comparison has a distinct private-life link or friction under these day-branch checks. That does not guarantee an easy relationship; it means the checked timing does not single out a year.`,`앞으로 10년의 태어난 날 지지 비교에서는 뚜렷한 관계의 연결이나 마찰이 표시되는 해가 없습니다. 관계가 편하다는 보장은 아니며, 확인한 시기 기준에서 특정 연도를 꼽지 않는다는 뜻입니다.`)
 const capacity=capacityPassage(plan.primary)
 const money=moneyPassage(plan.primary)
 const noOutcome=pair('This is a traditional reading of your birth details, rather than a measured personality test or a prediction of events. The examples describe how the pattern may show up.','출생 정보를 바탕으로 한 전통 풀이이며 성격 검사 수치나 사건 예측은 아닙니다. 예시는 그 특징이 생활에서 나타날 수 있는 모습을 설명합니다.')
 const put=(id:string,lines:Passage[],action:Passage|undefined=undefined,caution=m.pressure)=>{
  action ??= QUESTION_ACTIONS[id] ?? pair('Compare the stated pattern with the actual situation before making a major commitment.','큰 약속을 하기 전에 설명한 특징을 실제 상황과 비교합니다.')
  const added=plan.kind==='complete'&&targetedProduct01&&id==='personality'?[]:id==='next-moves'&&plan.kind==='complete'?[]:timing[id]?.lines.filter(l=>!id.startsWith('month-')||!l.id.endsWith('.caution')&&!l.id.endsWith('.capacity')).map(l=>pair(l.en,l.ko))??[]
  const seen=new Set<string>();const all=(id.startsWith('month-')||['feedback-and-boundaries','customer-communication','business-plan'].includes(id)?[...added,...lines]:[...lines,...added]).map(clone).filter(l=>{if(seen.has(l.en))return false;seen.add(l.en);return true})
  out[id]={lines:all,action:clone(action),caution:clone(caution),showGuidance:true}
 }
  const regularRoute=p.visibleMoney.some(item=>item.god==='正財')||p.hiddenMoney.some(item=>item.god==='正財')
  const opportunityRoute=p.visibleMoney.some(item=>item.god==='偏財')||p.hiddenMoney.some(item=>item.god==='偏財')
  const earningMode=pair(regularRoute&&opportunityRoute
    ?`Your chart supports both steady pay and income from customers, projects or deals. The work pattern is ${m.name.en}, linking the variable route to your day-to-day work. This describes possible income routes, not a choice to quit a job or start a business.`
    :regularRoute?`The checked chart gives more direct support to regular income and continuing commitments than to changing customer or deal income. A stable role or repeat service is easier to ground in the visible money signs; independent work would need a clear, repeatable offer.`
    :opportunityRoute?`The checked chart gives more direct support to customer, project or deal-based income than to a regular-pay route. This can suit commercial or independent work, while making a dependable base and paid terms important to establish in real life.`
    :`The checked positions do not establish a direct regular-pay or opportunity-money route. Your work pattern still matters, but the report cannot choose salaried work or business from an absent money marker.`,
    regularRoute&&opportunityRoute?`명식에는 안정적인 급여와 고객·프로젝트·거래 수입의 근거가 모두 있습니다. ${m.name.ko} 업무와 연결되는 변동 수입 통로도 보입니다. 이는 가능한 수입 경로에 대한 풀이이지 직장을 그만두거나 사업을 시작하라는 뜻은 아닙니다.`
    :regularRoute?`확인한 명식에서는 변동성 있는 고객·거래 수입보다 안정적인 수입과 지속적인 책임에 더 직접적인 근거가 있습니다. 고정된 역할이나 반복 서비스가 겉에 드러난 재물 글자와 더 잘 맞으며, 독립 업무는 반복 가능한 상품을 먼저 분명히 해야 합니다.`
    :opportunityRoute?`확인한 명식에서는 고정 급여보다 고객·프로젝트·거래를 통한 수입에 더 직접적인 근거가 있습니다. 영업성 업무나 독립 업무와 연결될 수 있지만 현실에서는 안정적인 기반과 대금 조건을 먼저 갖춰야 합니다.`
    :`확인한 위치에는 고정 수입이나 기회성 재물의 통로가 뚜렷하지 않습니다. 업무 방식은 읽을 수 있어도 재물 글자가 없으므로 직장과 사업 중 하나를 정해 말할 수 없습니다.`)
  const moneyAnswer=!p.visibleMoney.length && p.hiddenMoney.length ? moneyPassage(p,'career') : pair(regularRoute&&opportunityRoute
    ?`Your chart points to two ways of earning: regular pay and fees from customers or projects. Your birth month points to ${m.name.en}. When comparing offers for that work, separate the amount promised from any fee that depends on a sale.`
    :regularRoute?`Regular work or repeat fees are the clearer route in your chart. The chart gives less support to relying on projects alone, so judge those offers by their actual pay and costs.`
    :opportunityRoute?`Customer, project or deal income is the clearer route in your chart. The regular-pay signal is less direct, so confirm payment terms and keep a dependable base before relying on variable income.`
    :`Your chart does not establish whether salaried or deal-based work is your natural income route. Your birth month points to ${m.name.en}. Compare what you would be paid for the same task as an employee and as a contractor, including preparation time.`,
    regularRoute&&opportunityRoute?`자연스러운 수입 흐름은 안정적인 급여와 선택한 고객·프로젝트·거래 업무를 함께 두는 방식입니다. 명식에 두 통로가 모두 나타나지만 실제 수입은 업무와 계약에 달려 있습니다.`
    :regularRoute?`정기 업무와 반복 수수료에 더 직접적인 근거가 있습니다. 프로젝트 수입을 더할 수는 있어도 그것만을 유일한 통로로 삼는 데는 근거가 약합니다.`
    :opportunityRoute?`프로젝트와 거래를 통한 수입에 더 직접적인 근거가 있으며 고정 급여는 덜 뚜렷합니다. 영업성 업무나 독립 업무와 연결될 수 있지만 조건과 납품, 대금 지급을 먼저 정할수록 수입을 안정시키기 쉽습니다.`
    :`확인한 명식만으로 급여와 거래형 수입 중 어느 쪽이 자연스러운 통로인지 정하기 어렵습니다. 실제 업무 능력과 계약 조건을 기준으로 판단해야 합니다.`)
 const monthHidden=[...new Set(p.strength.hidden.filter(item=>item.position==='month').map(item=>LANGUAGE[item.god]?.name.en).filter(Boolean))]
 const monthHiddenKo=[...new Set(p.strength.hidden.filter(item=>item.position==='month').map(item=>LANGUAGE[item.god]?.name.ko).filter(Boolean))]
 const hiddenRoutine=monthHidden.filter(name=>name!==m.name.en).join(' and ')||inner.name.en
 const hiddenRoutineKo=monthHiddenKo.filter(name=>name!==m.name.ko).join('·')||inner.name.ko
 const strengthHabit=personal.balance.replaceAll('**','').split(/(?<=[.!?])\s/)[0].trim().replace(/[.!?]$/,'').replace(/^./,letter=>letter.toLowerCase())
 const dayMasterAnswer=targetedProduct01?pair(
    `${IDENTITY_OPENING[p.dayStem]} Your birth day points to ${personal.focus}. Your birth month suggests a place to try this out: ${CAREER_DAILY_SCENE[p.monthBranchGod]}. ${personal.practice}`,
    `중심 성향은 ${pk.strength}입니다. 명식의 경향을 설명하는 말이며 실제 과거를 단정하지 않습니다.`
  ):strength
 const moneyAreas:Record<string,string>={month:'work and daily responsibilities',day:'private commitments',year:'wider contacts',hour:'longer-term plans'}
 // Product 01 Q4 must answer how money is earned. Do not recycle the Q3 work
 // theme: use the actual visible/hidden money markers and keep retention/capacity
 // as a separate follow-up insight.
 const moneyRouteEvidence=(label:string,god:string)=>{
  const visible=[...new Set(p.visibleMoney.filter(item=>item.god===god).map(item=>moneyAreas[item.position]).filter(Boolean))]
  const hidden=[...new Set(p.hiddenMoney.filter(item=>item.god===god).map(item=>moneyAreas[item.position]).filter((area):area is string=>Boolean(area)&&!visible.includes(area)))]
  if(!visible.length&&!hidden.length)return `For ${label}, no direct chart clue appears in the checked positions.`
  const locations=visible.length?`the clearest clues are in ${visible.join(' and ')}`:`the clues appear less directly in ${hidden.join(' and ')}`
  return `For ${label}, ${locations}${visible.length&&hidden.length?`; additional clues appear in ${hidden.join(' and ')}`:''}.`
 }
 const moneyPlacement=targetedProduct01&&plan.kind==='complete'?pair(`${moneyRouteEvidence('regular pay','正財')} ${moneyRouteEvidence('customer or project income','偏財')} These chart clues do not show an amount or guarantee.`,`명식에서 ${p.visibleMoney.some(item=>item.god==='正財')||p.hiddenMoney.some(item=>item.god==='正財')?`정기 수입의 단서는 ${[...new Set([...p.visibleMoney,...p.hiddenMoney].filter(item=>item.god==='正財').map(item=>moneyAreas[item.position]).filter(Boolean))].join('·')}에 나타납니다`:'확인한 위치에서 직접적인 정기 수입 단서는 나타나지 않습니다'}. ${p.visibleMoney.some(item=>item.god==='偏財')||p.hiddenMoney.some(item=>item.god==='偏財')?`고객·프로젝트 수입의 단서는 ${[...new Set([...p.visibleMoney,...p.hiddenMoney].filter(item=>item.god==='偏財').map(item=>moneyAreas[item.position]).filter(Boolean))].join('·')}에 나타납니다`:'확인한 위치에서 직접적인 고객·프로젝트 수입 단서는 나타나지 않습니다'}. 이는 수입의 크기나 보장을 보여주지 않습니다.`):moneyBasis(plan.primary,true)
 const earning=targetedProduct01&&plan.kind==='complete'&&rootCauseFix?[moneyAnswer,moneyPlacement]:targetedProduct01&&plan.kind==='complete'?[earningMode,moneyPlacement,moneyDepth(p,'life')]:[money,...(targetedProduct01?[earningMode]:[]),moneyDepth(p,'life'),moneyBasis(plan.primary),capacityBasis(p)]
 const business=[businessVerdict(p),pair('The chart links responsibility with learning or specialist support in your work area. This supports a skill-based service, but does not confirm customer demand.','일 영역에서 책임과 학습·전문 지원이 연결됩니다. 기술 기반 서비스를 고려할 근거지만 고객 수요를 확인해 주지는 않습니다.')]
 const keepWork=pair('Before changing jobs, ask what you will do each week, which decisions you control and what you will be paid. Move when those terms improve the part of work that is causing pressure.','이직 전에 매주 할 일과 직접 정할 수 있는 결정, 급여를 묻습니다. 부담을 만드는 업무 조건이 나아지는 자리를 고릅니다.')
 const moneyWatch=p.strength.tendency==='support-needed'?pair('More paid work can still leave you short of time or cash if you must carry the costs first.','유료 업무가 늘어도 비용을 먼저 감당하면 시간이나 현금이 부족해질 수 있습니다.'):pair('A new source of income can bring continuing costs and responsibilities with it.','새 수입 통로에는 계속 내야 할 비용과 책임도 따를 수 있습니다.')
 const relationshipWatch=pair('Being useful to each other can hide a difference in what each person wants emotionally.','서로에게 도움이 되어도 감정적으로 원하는 것이 다르다는 점은 가려질 수 있습니다.')
 const practicalMoney=pair('Write down the guaranteed pay, likely fees and costs you must cover. Judge the offer by what remains after those costs.','확정 급여와 예상 수수료, 직접 내야 할 비용을 적습니다. 그 비용을 빼고 남는 금액으로 제안을 판단합니다.')
 const noHealth=pair('A habit that helps on a quiet day can become tiring when every part of the day demands it.','조용한 날 도움이 되는 습관도 하루 종일 요구받으면 부담이 될 수 있습니다.')
 if(plan.kind==='complete'||plan.kind==='wellbeing'){
  put(plan.kind==='complete'?'personality':'everyday-pace',plan.kind==='complete'?targetedProduct01?[dayMasterAnswer]:[strength,personalContrast(p,'life'),pair(`Your personal style meets a practical demand for ${m.name.en}. That contrast is an important thread in this life reading.`,`개인의 성향 위에 ${m.name.ko}이라는 현실적 요구가 더해집니다. 그 만남을 인생 풀이의 중요한 줄기로 읽습니다.`),ownNeed,capacity,noOutcome]:[pair(`${IDENTITY_OPENING[p.dayStem]} Your birth day links that instinct to ${personal.focus}. ${detail.habit}`,`성격의 중심에는 ${pk.strength}이 있습니다. 주된 경향이지 모든 상황에서 이렇게 행동해야 한다는 뜻은 아닙니다.`),personalContrast(p),pair(personal.example,PERSONAL_SCENE_KO[p.dayStem].example),pair(personal.balance,PERSONAL_SCENE_KO[p.dayStem].balance),noOutcome],undefined,pressure)
  if(targetedProduct01&&plan.kind==='complete'){out.personality.showGuidance=false;out.personality.lines=out.personality.lines.filter(line=>line.en!==noOutcome.en&&line.ko!==noOutcome.ko)}
 }
 if(plan.kind==='complete'){
  put('money',earning,practicalMoney,moneyWatch)
  const careerFit=pair(
    `${lifeWork(p).en} ${publicRole.en} ${underneath.en}`,
    `${lifeWork(p).ko} ${publicRole.ko} ${underneath.ko}`
  )
  const careerCaution=pair('Before accepting extra responsibility, confirm which decisions you control and what time, support and pay come with it.','추가 책임을 맡기 전에 직접 결정할 수 있는 범위와 함께 제공되는 시간, 지원, 급여를 확인합니다.')
  put('career',targetedProduct01&&plan.kind==='complete'&&rootCauseFix?[roleChoice(p,true,true)]:targetedProduct01?[roleChoice(p)]:[lifeWork(p),roleChoice(p),publicRole,underneath],targetedProduct01&&plan.kind==='complete'&&rootCauseFix?pair(`Before accepting a role, ask what a normal week looks like and which of its two main duties takes more time.`,`일을 수락하기 전에 보통 한 주의 업무가 어떻게 나뉘고 두 주요 업무 중 어느 쪽에 시간이 더 드는지 물어보세요.`):keepWork,careerCaution)
  put('love',targetedProduct01?[relationshipConclusion,relationshipReason]:[relationshipConclusion,relationshipReason,privateStructure,relationshipTiming,relationshipExample],pair('Use this as a starting question, then judge the relationship by both people’s actual words, actions and consent.','이 내용을 대화의 출발점으로 삼고, 두 사람의 실제 말과 행동, 동의를 기준으로 관계를 살핍니다.'),relationshipWatch)
  if(targetedProduct01){out.money.showGuidance=false;out.love.showGuidance=false;out.career.showGuidance=false}
  const publicExperience=TEN_GODS[p.yearStemGod]?.lens??LANGUAGE[p.yearStemGod].name.en
  const workContrast=p.monthStemGod===p.monthBranchGod
   ? `Your birth month repeats ${m.name.en} in both the visible role and the hidden routine. That consistency can make this a reliable work strength. The related risk is ${TEN_GODS[p.monthStemGod]?.caution??'taking on more of this work than your time allows'}.`
   : `Your visible work role points to ${m.name.en}, while the hidden month layer adds ${hiddenRoutine} to daily tasks. You are more likely to do well when a role makes room for both, instead of rewarding one and ignoring the other.`
  const workContrastKo=p.monthStemGod===p.monthBranchGod
   ? `태어난 달의 겉 역할과 지장간의 일상 업무에 ${m.name.ko}이 반복됩니다. 꾸준히 활용할 수 있는 강점이며, 관련 부담은 ${TEN_GODS[p.monthStemGod]?.caution??'업무량이 가용 시간을 넘어서는 것'}에서 나타날 수 있습니다.`
   : `겉으로 드러난 업무는 ${m.name.ko}에 가깝고 지장간의 일상 업무에는 ${hiddenRoutineKo}이 더해집니다. 한쪽만 보상하는 자리보다 두 역할을 함께 맡을 수 있을 때 강점을 살리기 쉽습니다.`
  void [careerFit, publicExperience, workContrast, workContrastKo]
  put('social',targetedProduct01&&plan.kind==='complete'&&rootCauseFix?[
   pair(`You thrive when you ${strengthHabit}. What can get in your way is ${detail.limit.charAt(0).toLowerCase()+detail.limit.slice(1)} Your birth day links both habits to ${personal.focus}.`,`${pk.strength}을 살리려면 ${PERSONAL_SCENE_KO[p.dayStem].balance.replace(/[.!?]$/, '')} 도움이 됩니다.`),
   pair(`Under pressure, ${personal.pressure.replace(/^You may /, 'you may ').replace(/^Being /, 'being ').replace(/^Every /, 'every ')}`,`부담을 받을 때는 ${pk.pressure.replace(/[.!?]$/, '')} 모습이 나타날 수 있습니다.`),
  ]:targetedProduct01?[
   pair(`Your standout strength is ${personal.focus}. Your birth-day stem ${p.dayStem} (${dayStemName}) supports this reading; it describes a tendency, not your whole personality.`,`두드러지는 강점은 ${pk.strength}입니다. ${p.dayStem}(${dayStemName}) 일간에서 읽은 성향이며, 성격 전체를 규정하지는 않습니다.`),
   pair(p.strength.tendency==='support-needed'?`What can hold you back is limited support: your chart shows both help and demands around this quality, so extra responsibility can be hard to sustain without enough time or backup.`:p.strength.tendency==='deferred'?`The chart does not support a firm overall strength judgement. Treat this as a possible quality, and do not assume a specific limit without more evidence.`:`What can hold you back is an unsustainable workload. Your chart supports this quality, but too many duties or too little authority can make it harder to use well.`,p.strength.tendency==='support-needed'?`발목을 잡을 수 있는 것은 부족한 지원입니다. 명식에는 이 성향을 돕는 점과 부담이 함께 있어 시간과 도움이 부족하면 추가 책임을 계속 감당하기 어렵습니다.`:p.strength.tendency==='deferred'?`명식만으로 강약을 단정하기 어렵습니다. 이 성향을 가능성으로 보고, 근거 없이 구체적인 한계를 정하지 않습니다.`:`감당하기 어려운 업무량이 발목을 잡을 수 있습니다. 명식은 이 성향을 뒷받침하지만, 책임이 지나치게 많거나 결정 권한이 부족하면 강점을 활용하기 어렵습니다.`),
  ]:[pair(`The strength that helps you can also become your pressure point: ${m.balance.en}`,`도움이 되는 강점이 부담의 출발점이 될 수도 있습니다. ${m.balance.ko}`),pair(`Your birth day describes your personal style; the birth month shows how that style meets everyday demands. ${p.monthStemGod===p.monthBranchGod?'The same demand appears in both parts of the month, making it a recurring theme.':'The two parts of the month show different demands, so one role may not meet all your needs.'}`,`태어난 날에서는 개인 성향을, 태어난 달에서는 그 성향이 일상의 요구와 만나는 방식을 읽습니다. ${p.monthStemGod===p.monthBranchGod?'달의 두 부분에 같은 요구가 있어 반복되는 주제로 봅니다.':'달의 두 부분에 다른 요구가 있어 역할 하나가 필요한 것을 모두 채우지 못할 수 있습니다.'}`)],targetedProduct01?pair(personal.practice,PERSONAL_SCENE_KO[p.dayStem].balance):undefined,targetedProduct01?pair(personal.watchFor[1],pk.pressure):pressure)
  if(targetedProduct01)out.social.showGuidance=false
  const privatePriority=PRIVATE_LIFE_PRIORITIES[p.dayBranch]
  const product01Challenge=p.monthStemGod===p.monthBranchGod
   ?pair(`Your main life challenge may be keeping repeated ${CAREER_THEME_LABEL[p.monthStemGod]} work from crowding out what your private life needs: ${privatePriority}. Your chart shows the same work theme in your main role and daily duties. Because it appears in both, it can take more time than your role allows. This is a pattern to manage, not a fixed outcome.`,`가장 큰 삶의 과제는 반복되는 ${CAREER_THEME_LABEL[p.monthStemGod]} 업무가 사적인 생활의 필요인 ${PRIVATE_LIFE_PRIORITIES[p.dayBranch]}을 밀어내지 않게 균형을 잡는 것입니다. 주된 역할과 일상 업무에 같은 업무 주제가 나타납니다. 두 부분에 모두 나타나므로 역할에서 허용한 시간보다 일이 많아질 수 있습니다. 고정된 결과가 아니라 관리할 경향입니다.`)
   :pair(`Your main life challenge may be balancing two work demands with what your private life needs: ${privatePriority}. Your chart pairs a main role focused on ${CAREER_THEME_LABEL[p.monthStemGod]} with daily duties that add ${inner.name.en}. Pressure can rise if the second duty has no clear time or authority. This is a pattern to manage, not a fixed outcome.`,`가장 큰 삶의 과제는 두 업무 요구와 사적인 생활의 필요인 ${PRIVATE_LIFE_PRIORITIES[p.dayBranch]} 사이의 균형을 지키는 것입니다. 명식은 주된 역할을 ${CAREER_THEME_LABEL[p.monthStemGod]}로, 일상 업무를 ${inner.name.ko}으로 보여줍니다. 두 번째 업무의 시간이나 권한이 불분명하면 부담이 커질 수 있습니다. 고정된 결과가 아니라 관리할 경향입니다.`)
  if(targetedProduct01)put('life-challenges',[
   ...(rootCauseFix?[product01Challenge]:[pair(`A recurring challenge is this pressure pattern: ${personal.pressure} It can affect life beyond work, while your career fit centres on ${m.name.en}.`,`반복될 수 있는 개인적인 과제는 ${pk.pressure}입니다. 부담을 받을 때의 반응이며, 직업 답변에서 설명한 ${m.name.ko} 중심의 업무 환경과는 다른 내용입니다.`)]),
   ...(rootCauseFix?[]:[pair(`In close relationships, the day sign ${p.dayBranch} points to ${relationshipProfile.need}. Friction can grow when the support offered differs from the support you actually want.`,`가까운 관계에서는 일지 ${p.dayBranch}가 ${NEED[p.dayBranch]}을 가리킵니다. 받고 싶은 도움과 상대가 건네는 도움이 다를 때 마찰이 커질 수 있습니다.`)]),
  ],rootCauseFix?pair(`Before taking on more work, decide which duty you can drop or what time and authority must come with it. Keep room for that personal priority outside work, too.`,`업무를 더 맡기 전에 어떤 일을 내려놓을지, 어떤 시간과 권한이 함께 주어져야 하는지 정합니다. 업무 밖에서도 그 개인적 우선순위가 들어갈 자리를 지킵니다.`):pair(`At work, check whether the ${m.name.en} role gives you time and authority for its daily demands. In a close relationship, name when you need ${relationshipProfile.need}.`,`일에서는 ${m.name.ko} 역할에 일상 업무를 감당할 시간과 권한이 있는지 살핍니다. 가까운 관계에서는 ${relationshipProfile.need}이 필요하다고 말합니다.`),rootCauseFix?pair('This describes a pressure to manage, not a prediction that you will be overworked.','이는 관리할 수 있는 부담의 경향이지 과로를 예측하는 말은 아닙니다.'):m.pressure)
  put('balance',targetedProduct01?[
   pair(`You are more likely to feel balanced when work built around ${m.name.en} still leaves room for ${personal.need}. This combines your birth-day style with the visible work role in your chart.`,`균형을 느끼려면 ${m.name.ko}을 활용하는 일과 ${pk.need}을 위한 여유가 함께 있어야 합니다. 태어난 날의 성향과 명식에 드러난 업무 역할을 연결한 결론입니다.`),
   pair(`The hidden month layer adds ${hiddenRoutine} to daily work${p.monthStemGod===p.monthBranchGod?'; it repeats the visible theme rather than creating a separate demand.':`. ${inner.work.en}`} A job title can fit while its routine still drains you if it leaves no space for these skills.`,`태어난 달의 지장간은 일상 업무에 ${hiddenRoutineKo}을 더합니다${p.monthStemGod===p.monthBranchGod?' 겉의 주제가 반복되는 구조입니다.':`. ${inner.work.ko}`} 직함이 잘 맞아도 실제 업무가 이런 기술을 쓸 여지를 주지 않으면 지칠 수 있습니다.`),
   pair(`In relationships, ${p.dayBranch} in your birth-day column points to ${relationshipProfile.need}. That is a private need, separate from the role you fill at work; notice whether your week gives both sides enough attention.`,`관계에서는 태어난 날의 ${p.dayBranch}가 ${NEED[p.dayBranch]}을 가리킵니다. 직장에서 맡는 역할과 별개의 사적인 필요이므로, 한 주에 두 영역 모두 살필 여유가 있는지 확인하세요.`),
  ]:[pair(`A familiar strength can keep you in the same role even when you want something different: ${m.balance.en}`,`익숙한 강점 때문에 다른 것을 원해도 같은 역할에 머물 수 있습니다. ${m.balance.ko}`)],pair(`Compare the visible work role with the daily routine and protect time for the need named above. Do not use an element count as a health or lifestyle prescription.`,`겉으로 보이는 업무와 실제 일상을 비교하고, 위에 적힌 필요를 위한 시간을 확보합니다. 오행 개수는 건강이나 생활 처방이 아닙니다.`),m.pressure)
  const turningPointText=timing.patterns?.lines[0]?.en??''
  const turningPointAction=targetedProduct01&&plan.kind==='complete'
   ?turningPointText.includes('work')&&turningPointText.includes('close relationships')
    ?pair('List the work change and relationship choice separately; the chart does not say both must happen.','일의 변화와 관계에서의 선택을 나누어 적으세요. 차트가 두 가지 모두 일어난다고 말하는 것은 아닙니다.')
    :turningPointText.includes('work')
     ?pair('Use the year-by-year work notes to review duties, schedule and decision authority before making a change.','변화 전에 연간 직업 풀이를 보고 업무, 일정, 결정 권한을 살펴보세요.')
     :turningPointText.includes('close relationships')
      ?pair('Use the year-by-year relationship notes to review shared time and personal choices before making a change.','변화 전에 연간 관계 풀이를 보고 함께하는 시간과 개인의 선택을 살펴보세요.')
      :pair('Use the full timeline to check the specific area linked to this year before making a change.','변화 전에 전체 흐름에서 이 해와 연결된 구체적인 영역을 확인하세요.')
   :pair('Before making a major choice, compare the specific work or relationship theme for that year with the options you actually have.','큰 선택을 하기 전에 그해의 직업 또는 관계 주제를 실제로 선택할 수 있는 조건과 비교합니다.')
  put('patterns',[],turningPointAction,pair('A change signal identifies an area to examine, rather than an event that must happen.','변화 신호는 살펴볼 영역을 가리키며 반드시 일어날 사건을 정하지 않습니다.'))
  const lifeYearRows=purchaseYears(plan.first,plan.referenceYear,'life',10,true)
  const lifeYearReadings=lifeYearRows.map(row=>{
   const year=row.date.slice(0,4),pillar=row.yearPillar,theme=LANGUAGE[row.god]
   const line=(suffix:string)=>row.lines.find(item=>item.id.endsWith('.'+suffix))?.en
   const dayChange=line('change-day'),monthChange=line('change-month'),opening=line('opening'),connection=line('connection'),background=line('background-pressure')
   const natalLinks=row.comparisons.filter(item=>[1,2].includes(item.index)).flatMap(item=>item.found.map(pattern=>`${POSITION[item.index]} ${pattern.type}`))
   const linkNote=natalLinks.length
    ?'its checked links to your birth chart are '+[...new Set(natalLinks)].join(' and ')+'.'
    :'no direct friction is recorded against your day or month pillar at this comparison.'
   const why=`The ${pillar} reference brings ${theme.name.en} through its stem and ${LANGUAGE[row.innerGod].name.en} underneath; ${linkNote}`
   const main= `${year}: Main theme — ${theme.name.en}.`
   const careerMoney=`Career & money — ${theme.work.en} ${theme.money.en}`
   const love=`Love & relationships — ${theme.love.en}${dayChange?` ${dayChange}`:' No direct day-pillar friction is recorded at this annual comparison.'}`
   const opportunity=`Opportunity — ${opening??connection??`No distinct paid-work opening is established here. A practical step that fits this theme is to ${PERIOD_VOICE[row.god].action.en[0].toLowerCase()+PERIOD_VOICE[row.god].action.en.slice(1)}`}`
   const watch=`Caution — ${monthChange??background??theme.pressure.en}`
   return pair(`${main} ${careerMoney} ${love} ${opportunity} ${watch} Why — ${why}`,`${year}년: 중심 주제 — ${theme.name.ko}. 직업·재물 — ${theme.work.ko} ${theme.money.ko} 연애·관계 — ${theme.love.ko}${dayChange?` ${row.lines.find(item=>item.en===dayChange)?.ko??''}`:' 이 연간 비교에서 일지와 직접적인 마찰은 확인되지 않습니다.'} 기회 — ${row.lines.find(item=>item.en===opening)?.ko??row.lines.find(item=>item.en===connection)?.ko??`분명한 유료 업무 통로가 확인되지 않아, 이 주제에 맞는 실천은 ${PERIOD_VOICE[row.god].action.ko}`} 주의 — ${row.lines.find(item=>item.en===monthChange)?.ko??row.lines.find(item=>item.en===background)?.ko??theme.pressure.ko} 근거 — ${pillar}의 천간은 ${theme.name.ko}, 지지 안쪽의 중심 기운은 ${LANGUAGE[row.innerGod].name.ko}이며 ${natalLinks.length?`출생 차트와 ${[...new Set(natalLinks)].join('·')} 관계가 확인됩니다.`:'일지·월지와 직접적인 마찰은 확인되지 않습니다.'}`)
  })
  put('next-moves',lifeYearReadings,pair('Choose one change from the yearly timeline, then check its work, money and home demands against the longer period.','연간 흐름에서 변화 하나를 고르고 그때의 일·돈·가정의 요구를 긴 흐름과 함께 확인합니다.'),moneyWatch)
  const currentCycle=plan.selectedCycles[0]
  const nextCycle=plan.selectedCycles[1]
  const cycleDate=(cycle:typeof nextCycle)=>cycle?humanMonth(cycle.start):''
  const currentCycleSummary=currentCycle?`Your current longer cycle began around ${cycleDate(currentCycle)} and emphasises ${LANGUAGE[currentCycle.stemGod].name.en}${currentCycle.stemGod!==currentCycle.branchGod?` with ${LANGUAGE[currentCycle.branchGod].name.en} in daily life`:''}.`:''
  const nextCycleSummary=nextCycle?`Around ${cycleDate(nextCycle)}, the next cycle shifts that emphasis towards ${LANGUAGE[nextCycle.stemGod].name.en}${nextCycle.stemGod!==nextCycle.branchGod?` and ${LANGUAGE[nextCycle.branchGod].name.en} in daily life`:''}.`:'No next cycle start falls within the selected comparison range.'
  const relationshipFocus=relationshipYears.length?`Distinct relationship themes appear in ${relationshipYears.slice(0,3).map(row=>row.year).join(', ')}; the chapter explains what connects each year to your chart.`:'The next-ten-year checks do not single out a relationship year; your birth-chart relationship pattern is the clearer guide.'
  const relationshipFocusKo=relationshipYears.length?`관계 주제가 두드러지는 해는 ${relationshipYears.slice(0,3).map(row=>row.year).join(', ')}년이며, 각 해가 명식과 어떻게 연결되는지 연애 장에 설명했습니다.`:'앞으로 10년 비교에서 특정 관계 시기는 두드러지지 않으며 타고난 관계 구조를 중심으로 봅니다.'
  const moneyGods=[...new Set([...p.visibleMoney.map(item=>item.god),...p.hiddenMoney.map(item=>item.god)])]
  const moneyMarkers=moneyGods.map(god=>{const visible=p.visibleMoney.some(item=>item.god===god),hidden=p.hiddenMoney.some(item=>item.god===god);return `${LANGUAGE[god].name.en} ${visible&&hidden?'in visible and hidden positions':visible?'in visible positions':'in hidden positions'}`})
  const moneyMarkersKo=moneyGods.map(god=>{const visible=p.visibleMoney.some(item=>item.god===god),hidden=p.hiddenMoney.some(item=>item.god===god);return `${LANGUAGE[god].name.ko}${visible&&hidden?'이 겉과 숨은 위치에':visible?'이 겉으로 드러난 위치에':'이 숨은 위치에'}`})
  const moneyConclusion=moneyMarkers.length?moneyMarkers.join(' and '):'no direct money marker in the checked positions'
  const pressureSummary=personal.pressure.replace(/\*\*/g,'').replace(/^([A-Z])/,(letter:string)=>letter.toLowerCase()).replace(/[.!?]$/,'')
  const workConclusion=p.monthStemGod===p.monthBranchGod?`${m.name.en} in both the public role and daily work`:`${m.name.en} in the public role, with ${inner.name.en} shaping daily work`
  const workConclusionKo=p.monthStemGod===p.monthBranchGod?`겉으로 드러난 역할과 일상 업무 모두 ${m.name.ko}이 중심입니다`:`겉으로 드러난 역할은 ${m.name.ko}, 일상 업무에는 ${inner.name.ko}이 더해집니다`
  const moneyRouteSummary=regularRoute&&opportunityRoute
   ? `Both steady-resource and opportunity-money signs are present, supporting a mixed route: a dependable base alongside customer, project or deal income.`
   : regularRoute
    ? `Steady-resource signs are clearer than opportunity-money signs, so repeat work or regular pay has the more direct chart support.`
    : opportunityRoute
     ? `Opportunity-money signs are clearer than steady-resource signs, so customer, project or deal income has the more direct chart support.`
     : `The checked positions do not show a direct money route clearly enough to favour salary or business; the actual work and terms matter more than an invented chart verdict.`
  const moneyRouteSummaryKo=regularRoute&&opportunityRoute
   ? '안정적인 재물과 기회성 재물이 함께 있어 고정 기반에 고객·프로젝트·거래 수입을 더하는 방식으로 읽힙니다.'
   : regularRoute
    ? '기회성 재물보다 안정적인 재물의 근거가 분명해 반복 업무나 고정 수입 쪽에 더 직접적인 근거가 있습니다.'
    : opportunityRoute
     ? '안정적인 재물보다 기회성 재물의 근거가 분명해 고객·프로젝트·거래 수입 쪽에 더 직접적인 근거가 있습니다.'
     : '확인한 위치에는 직접적인 재물 통로가 뚜렷하지 않아 급여와 사업 중 하나를 명식만으로 고르지 않습니다. 실제 업무와 계약 조건을 봐야 합니다.'
  const currentCycleSummaryKo=currentCycle?`현재 대운은 ${cycleDate(currentCycle)} 무렵 시작했고 ${LANGUAGE[currentCycle.stemGod].name.ko}${currentCycle.stemGod!==currentCycle.branchGod?`과 일상의 ${LANGUAGE[currentCycle.branchGod].name.ko}`:''}을 강조합니다.`:''
  const nextCycleSummaryKo=nextCycle?`${cycleDate(nextCycle)} 무렵에는 다음 대운으로 바뀌며 ${LANGUAGE[nextCycle.stemGod].name.ko}${nextCycle.stemGod!==nextCycle.branchGod?`과 일상의 ${LANGUAGE[nextCycle.branchGod].name.ko}`:''} 쪽으로 중심이 옮겨갑니다.`:'선택한 비교 범위 안에 다음 대운 시작은 없습니다.'
  const finalSynthesis=targetedProduct01?pair(`Your chart keeps three questions separate: ${personal.focus} describes your personal starting point; ${p.monthStemGod===p.monthBranchGod?'the month repeats one theme in the public role and daily duties':`the public role centres on ${m.name.en}, while daily duties add ${inner.name.en}`}; and the money markers give a different answer. ${moneyRouteSummary} In close relationships, your ${p.dayBranch} day branch points to ${RELATIONSHIP_PROFILES[p.dayBranch].need}. ${currentCycleSummary} ${nextCycleSummary} Use the ten-year timeline to compare each year's work, money and relationship themes with this shift. These are chart comparisons, not promised events.`,`명식에서는 세 가지를 나누어 읽습니다. ${pk.strength}은 타고난 출발점을 보여주고, 일에서는 ${p.monthStemGod===p.monthBranchGod?'태어난 달의 한 주제가 겉의 역할과 일상 업무에 반복됩니다':`겉으로는 ${m.name.ko}, 일상 업무에는 ${inner.name.ko}이 더해집니다`}. 재물 흐름은 이와 별도로 봅니다. ${moneyRouteSummaryKo} 가까운 관계에서는 태어난 날의 지지 ${p.dayBranch}에 담긴 ${RELATIONSHIP_PROFILES[p.dayBranch].need}이 중요합니다. ${currentCycleSummaryKo} ${nextCycleSummaryKo} 10년 표에서 각 해의 직업·재물·관계 주제가 이 변화와 어떻게 만나는지 비교해 보세요. 이는 사주 비교이지 약속된 사건은 아닙니다.`):pair(`Taken together, your chart centres on ${personal.focus}. That is a strength to use; the pressure point is that ${pressureSummary}. At work, the chart emphasises ${workConclusion}. The checked money markers are ${moneyConclusion}, so judge opportunities by actual pay and costs. In close relationships, the chart's private-life branch is ${p.dayBranch}, with a need for ${RELATIONSHIP_PROFILES[p.dayBranch].need}. ${relationshipFocus} These are chart themes to compare with real choices, not fixed outcomes.`,`종합하면 ${pk.need}을 중요하게 여기는 성향입니다. 강점은 ${pk.strength} 부담은 ${pk.pressure}입니다. 일에서는 ${workConclusionKo}의 특징이 나타납니다. 확인된 재성은 ${moneyMarkersKo.length?moneyMarkersKo.join(' 및 '):'확인한 위치에서 직접 드러나지 않습니다'}; 실제 기회는 보수와 비용으로 판단해야 합니다. 관계에서는 사적인 관계를 읽는 지지 ${p.dayBranch}와 그에 담긴 필요가 중요하며, ${relationshipFocusKo} 이는 실제 선택과 비교할 사주 주제이지 정해진 결과가 아닙니다.`)
  out['next-moves'].lines.push(clone(finalSynthesis))
  if(targetedProduct01)out['next-moves'].lines=out['next-moves'].lines.filter(line=>line.en!==noOutcome.en&&line.ko!==noOutcome.ko)
 }
 if(plan.kind==='career'){
  const moneyPositionNames:Record<string,[string,string]>={month:['day-to-day work','일상 업무'],year:['your wider network','주변 인맥'],day:['shared commitments','가까운 관계의 책임'],hour:['long-term plans','장기 계획']}
  const groupedMoneyPositions=new Map<string,{en:Set<string>;ko:Set<string>}>()
  for(const item of [...p.visibleMoney,...p.hiddenMoney]){
   const type=item.god==='正財'?'regular pay':'customer and project income'
   if(!groupedMoneyPositions.has(type))groupedMoneyPositions.set(type,{en:new Set(),ko:new Set()})
   const names=moneyPositionNames[item.position]??['the available chart areas','확인된 사주 위치']
   groupedMoneyPositions.get(type)!.en.add(names[0]);groupedMoneyPositions.get(type)!.ko.add(names[1])
  }
  const joinAreas=(areas:string[])=>areas.length<2?areas.join(''):areas.length===2?`${areas[0]} and ${areas[1]}`:`${areas.slice(0,-1).join(', ')}, and ${areas.at(-1)}`
  const careerMoneyEvidence=[...groupedMoneyPositions].map(([type,positions])=>({type,areas:joinAreas([...positions.en])}))
  const careerMoneyEvidenceKo=[...groupedMoneyPositions].map(([type,positions])=>({type,areas:[...positions.ko].join('·')}))
  const hiddenMoneyAreas=[...new Set(p.hiddenMoney.map(item=>moneyPositionNames[item.position]?.[0]).filter((area):area is string=>Boolean(area)))]
  const hasBothHiddenRoutes=!p.visibleMoney.length&&p.hiddenMoney.some(item=>item.god==='正財')&&p.hiddenMoney.some(item=>item.god==='偏財')
  const englishMoneyLinks=careerMoneyEvidence.map(item=>item.type==='regular pay'?`Steady pay is linked to ${item.areas}`:`Customer or project income is linked to ${item.areas}`).join('. ')
  const koreanMoneyLinks=careerMoneyEvidenceKo.map(item=>`${item.areas}에서 ${item.type==='regular pay'?'정기 수입':'고객·프로젝트 수입'}의 표시가 확인됩니다`).join('. ')
  const careerMoneyAnswer=pair(
   careerMoneyEvidence.length
    ? hasBothHiddenRoutes
      ? `These signs do not show how much either route could bring or how regularly it would pay. Treat them as possibilities to check against real job offers and project terms.`
      : plan.kind==='career'&&!p.visibleMoney.length&&p.hiddenMoney.length
        ? `The chart gives a small income clue connected with ${careerMoneyEvidence.map(item=>item.areas).join(' and ')}, but not a clear earning pattern.`
        : `${englishMoneyLinks}. These are possible earning routes, not expected pay.`
    : 'The checked chart positions do not show a direct money route, so the report does not assign one.',
   careerMoneyEvidence.length
    ? hasBothHiddenRoutes
      ? `이 단서만으로는 어느 통로가 얼마를 벌거나 얼마나 꾸준히 지급될지 알 수 없습니다. 실제 구직 제안과 프로젝트 조건에 비춰 확인할 가능성으로 보세요.`
      : plan.kind==='career'&&!p.visibleMoney.length&&p.hiddenMoney.length
        ? `차트에서 ${careerMoneyEvidenceKo.map(item=>item.areas).join('·')}와 연결된 작은 수입 단서는 보이지만, 분명한 수입 방식으로 보기는 어렵습니다.`
        : `${koreanMoneyLinks}. 실제 수입액이 아니라 가능한 업무 통로를 보여 주는 사주 표시입니다.`
    : '확인한 사주 위치에 직접적인 재물 흐름이 나타나지 않아 특정 수입 방식을 정하지 않습니다.')
  const moneyRiskCodes=new Set(p.resolution.risks.map(risk=>risk.code))
  const financialBlock=moneyRiskCodes.has('money-versus-resource')
   ? pair('The main pressure to check is whether training or support is taking time or money away from paid work. Your chart links these themes, but cannot confirm this is limiting your finances. Compare training costs and hours with income-producing work.','살펴볼 부담은 교육이나 지원에 쓰는 시간·비용이 유료 업무를 줄이는지 여부입니다. 명식에서 두 주제가 연결되지만 이것이 실제 재정의 걸림돌인지는 확인할 수 없습니다. 교육 비용과 시간을 수입이 생기는 업무와 비교해 보세요.')
   : moneyRiskCodes.has('money-adds-pressure')
    ? pair('Your chart links money themes with demanding responsibilities. A larger paid task could add obligations before it adds money you keep.','명식에서 재물 주제와 부담이 큰 책임이 연결됩니다. 더 큰 유료 업무를 맡을 때 실제 남는 돈보다 책임이 먼저 늘 수 있습니다.')
    : !p.visibleMoney.length&&p.hiddenMoney.length
     ? pair(`Your chart cannot pinpoint a financial obstacle from its indirect income clues. Your birth month points to ${m.name.en}. For one recent assignment, compare the work you agreed to do with the extra hours you actually spent.`,`차트에서 ${hiddenMoneyAreas.join('과 ') || '생활의 다른 부분'}과 연결된 작은 수입 단서가 보입니다. 이것만으로 현실에서 재정 상황이 더딘 이유를 알 수는 없습니다.`)
     : p.resolution.circuits.some(circuit=>circuit.code==='output-to-money')
      ? pair('Your chart connects useful work with customers or pay, so it does not point to a broken earning route. That link cannot explain your actual income or rule out other obstacles.','명식에서 유용한 업무가 고객이나 대가와 연결되어 돈벌이 통로가 끊겼다고 보기는 어렵습니다. 이 연결만으로 실제 수입이나 다른 장애 요인을 알 수는 없습니다.')
      : p.visibleMoney.length
       ? pair('Your chart shows money signs but not a complete path from useful work to paid income. It cannot confirm whether that gap explains slower financial progress.','명식에는 재물 표시가 있지만 유용한 업무가 유료 수입으로 이어지는 전체 흐름은 보이지 않습니다. 이 공백이 재정 진전이 느린 이유인지는 확인할 수 없습니다.')
       : pair(`Your chart cannot tell what is holding back your income. Your birth month points to ${LANGUAGE[p.monthStemGod].name.en} at work. For your last paid job, count the time you spent preparing and following up as well as the hours you billed.`,'확인한 사주 위치에는 직접적인 재물 통로나 재정 진전이 느린 이유가 나타나지 않습니다.')
  const financialScope=moneyRiskCodes.has('money-versus-resource')
   ? pair('This is a possible chart pressure, not proof that it is blocking you now or the cause of a real financial problem.','사주상 가능한 부담이지 지금 실제로 막고 있거나 현실의 재정 문제를 일으킨 원인이라는 증거는 아닙니다.')
   : moneyRiskCodes.has('money-adds-pressure')
    ? pair('This is a chart tendency, not evidence that added duties caused a real financial setback.','이는 사주상 경향이지, 추가 책임이 현실의 재정 문제를 일으켰다는 근거는 아닙니다.')
    : !p.visibleMoney.length&&p.hiddenMoney.length
     ? pair('A small chart clue about income cannot explain a real-world slowdown on its own.','차트에 보이는 작은 수입 단서만으로 현실에서 재정 상황이 더딘 이유를 설명할 수는 없습니다.')
     : p.resolution.circuits.some(circuit=>circuit.code==='output-to-money')
      ? pair('A chart link between work and payment does not establish your actual income or rule out other obstacles.','업무와 대가의 사주상 연결이 실제 수입을 확인하거나 다른 장애 요인을 배제하는 것은 아닙니다.')
      : pair('The chart does not identify what caused a real financial change.','명식만으로 현실에서 재정 상황이 바뀐 원인을 확인할 수는 없습니다.')
  put('working-style',[financialBlock],financialScope,m.pressure)
  const careerFitLead: Record<string, Passage> = {
   比肩: pair('Specialist work with control over your method is a stronger career fit than constant people management.','사람을 계속 관리하는 일보다 방법을 스스로 정할 수 있는 전문 업무가 더 잘 맞습니다.'),
   劫財: pair('Negotiation, partnership sales or team work with clear credit suits your chart better than hidden competition.','공로가 분명한 협업이나 협상, 제휴 영업이 보이지 않는 경쟁보다 더 잘 맞습니다.'),
   食神: pair('A career built on dependable products, teaching or repeatable service fits your stronger work style.','믿을 수 있는 상품과 교육, 반복 가능한 서비스를 만드는 일이 강한 업무 방식에 맞습니다.'),
   傷官: pair('Product improvement, creative problem-solving or explaining new ideas gives your strongest work style room to contribute.','상품 개선과 창의적인 문제 해결, 새로운 생각을 설명하는 일이 강점을 발휘할 여지를 줍니다.'),
   正財: pair('Operations, account management or resource coordination fits the value your chart places on reliable delivery.','운영과 고객 관리, 자원 조정 업무가 명식에서 강조하는 믿을 수 있는 결과와 맞습니다.'),
   偏財: pair('Roles in business development, sales or account growth fit your ability to find customers and spot openings.','사업 개발과 영업, 고객 확대가 고객과 기회를 찾는다는 명식의 특징에 맞습니다.'),
   正官: pair('Roles with defined responsibility, standards or team leadership fit your chart’s structured work style.','책임과 기준이 분명한 자리나 팀을 이끄는 일이 체계적인 업무 방식에 맞습니다.'),
   偏官: pair('Technical problem-solving or response work with clear authority fits your ability to act under pressure.','권한이 분명한 기술 문제 해결이나 대응 업무가 압박 속에서 움직이는 강점에 맞습니다.'),
   正印: pair('Training, research or knowledge-based service fits your chart’s emphasis on learning and guidance.','교육과 연구, 지식 기반 서비스가 배움과 안내를 중시하는 명식에 맞습니다.'),
   偏印: pair('Specialist research, diagnosis or technical problem-solving fits your independent way of thinking.','전문 연구와 문제 분석, 기술 문제 해결이 독립적으로 생각하는 방식에 맞습니다.'),
  }
  const careerVerdict=careerFitLead[p.monthStemGod]?.en ?? BUYER_ANSWERS[p.monthStemGod].career.en.split(/(?<=\.)\s/)[0]
  const careerVerdictKo=careerFitLead[p.monthStemGod]?.ko ?? BUYER_ANSWERS[p.monthStemGod].career.ko.split(/(?<=\.)\s/)[0]
  const dailyScene=CAREER_DAILY_SCENE[p.monthBranchGod]
  const careerBasis=pair(
   p.monthStemGod===p.monthBranchGod
    ? `The same pattern shows up in both your main responsibilities and daily tasks: ${m.name.en}.`
    : `Your main responsibilities point to ${m.name.en}, while the tasks you do every day point to ${inner.name.en}.`,
   `겉으로 보이는 업무는 ${m.name.ko}, 매일 하는 업무는 ${inner.name.ko}와 연결됩니다.`,
  )
  const careerScene=pair(`Look for a role that regularly involves ${dailyScene}.`, dailyAnswer.workplace.ko)
  put('two-work-layers',[pair(careerVerdict,careerVerdictKo),careerBasis,careerScene,answer.workplace,roleChoice(p),p.monthStemGod===p.monthBranchGod?pair('The outward role and the everyday work repeat the same theme. A title that promises one kind of work but delivers another is therefore an important mismatch to notice.','겉으로 보이는 역할과 매일 하는 일이 같은 주제를 반복합니다. 직함이 약속한 일과 실제 업무가 다르면 특히 맞지 않는 부분이 될 수 있습니다.'):pair(`Your public role points to ${m.name.en}, but daily tasks add ${inner.name.en}. A suitable job needs room for both.`,`겉으로 보이는 역할은 ${m.name.ko}이고 매일의 업무에는 ${inner.name.ko}이 더해집니다. 맞는 직장은 두 요구를 함께 담을 수 있어야 합니다.`),...(p.monthStemGod!==p.monthBranchGod?[dailyAnswer.workplace]:[])],pair('Compare the advertised role with the tasks you would actually do each week.','채용 공고의 역할과 매주 실제로 할 일을 비교합니다.'),inner.pressure)
  const chartGods=p.positions.flatMap(position=>[position.stemGod,position.principalGod]).filter((god):god is string=>!!god)
  const employeeGods=[...new Set(chartGods.filter(god=>['正官','偏官','正印','偏印'].includes(god)))]
  const employmentBasis=[...(chartGods.some(god=>['正官','偏官'].includes(god))?['clear responsibility']:[]),...(chartGods.some(god=>['正印','偏印'].includes(god))?['training or specialist support']:[])]
  const independentBasis=[...(chartGods.some(god=>['食神','傷官'].includes(god))?['creating useful products or services']:[]),...(chartGods.some(god=>['正財','偏財'].includes(god))?['customer income']:[]),...(chartGods.some(god=>['比肩','劫財'].includes(god))?['independent or shared work']:[])]
  const employmentBasisKo=[...(chartGods.some(god=>['正官','偏官'].includes(god))?['분명한 책임']:[]),...(chartGods.some(god=>['正印','偏印'].includes(god))?['교육 또는 전문 지원']:[])]
  const independentBasisKo=[...(chartGods.some(god=>['食神','傷官'].includes(god))?['유용한 상품이나 서비스 만들기']:[]),...(chartGods.some(god=>['正財','偏財'].includes(god))?['고객 수입']:[]),...(chartGods.some(god=>['比肩','劫財'].includes(god))?['독립 업무나 협업']:[])]
  const hasOutputToMoneyRoute=p.resolution.circuits.some(circuit=>circuit.code==='output-to-money')
  const hasAuthoritySupport=employeeGods.length>0
  const listSignals=(signals:string[],none:string)=>signals.length===1?signals[0]:signals.length===2?`${signals[0]} and ${signals[1]}`:signals.length?`${signals.slice(0,-1).join(', ')}, and ${signals.at(-1)}`:none
  const employmentSignalsText=listSignals(employmentBasis,'few signs of structured-role support')
  const employmentSignalsTextKo=listSignals(employmentBasisKo,'조직 업무를 뒷받침하는 신호가 적음')
  const independentSignalsTextKo=listSignals(independentBasisKo,'독립 업무를 뒷받침하는 신호가 적음')
  const employmentComparison=hasAuthoritySupport
   ? `For a structured job, your chart shows ${employmentSignalsText}.`
   : 'The checked positions show few signs of formal responsibility or specialist support.'
  const hasIndependentOutput=independentBasis.includes('creating useful products or services')
  const hasIndependentAutonomy=independentBasis.includes('independent or shared work')
  const hasCustomerIncomeSign=independentBasis.includes('customer income')
  const independentWorkSkills=[...(hasIndependentOutput?['making useful products or services']:[]),...(hasIndependentAutonomy?['working independently or with others']:[])]
  const independentWorkSkillsText=listSignals(independentWorkSkills,'few independent-work skills')
  const independentComparison=hasOutputToMoneyRoute
   ? `For independent work, your chart links useful output to payment${independentBasis.includes('independent or shared work')?' and also shows independent or shared-work signals':''}.`
   : independentWorkSkills.length
    ? `For independent work, your chart supports ${independentWorkSkillsText}. ${hasCustomerIncomeSign?'It also shows a customer-income marker, but does not connect that sign to useful work and paid customers.':'It does not show a complete link from useful work to paid customers.'}`
    : hasCustomerIncomeSign
     ? 'For independent work, a customer-income marker appears, but the chart does not show a complete link from useful work to paid customers.'
     : 'The chart shows few direct signs of independent work or a complete route to paid customers.'
  const workVerdict=hasOutputToMoneyRoute&&hasAuthoritySupport
   ? pair('Both a structured job and paid independent work could fit you. A role combining clear responsibilities with room to develop your own work brings both sides together.','명식에는 조직 업무와 독립 업무의 근거가 모두 있지만, 어느 한쪽이 더 낫다고 뚜렷하게 나타나지는 않습니다.')
   : hasOutputToMoneyRoute
    ? pair('Independent work fits better when you can turn what you make or do into something customers will pay for.','명식에서는 독립 업무 쪽에 더 직접적인 근거가 있습니다.')
    : hasAuthoritySupport
     ? pair(hasIndependentAutonomy ? 'A structured job with freedom over how you do the work looks like the better fit.' : 'A structured job looks like the better fit, especially when duties and support are clear.','명식에서는 조직 업무 쪽에 더 직접적인 근거가 있습니다.')
     : pair('Your chart gives a clearer answer about the kind of work than about employment versus business. The setting itself remains an open question.','명식은 직장과 사업 중 하나를 고르기보다 어떤 업무가 맞는지를 더 분명히 보여줍니다. 일하는 환경은 아직 판단하기 어렵습니다.')
  put('proof-of-skill',[workVerdict,pair(`${employmentComparison} ${independentComparison}`,`${hasAuthoritySupport?`조직 업무에는 ${employmentSignalsTextKo}의 근거가 있습니다.`:'확인한 위치에는 조직 업무를 뒷받침하는 신호가 적습니다.'} ${hasOutputToMoneyRoute?`유용한 결과물이 대가로 이어지는 흐름이 확인됩니다${independentBasisKo.includes('독립 업무나 협업')?'과 독립 업무나 협업 신호도 나타납니다.':'.'}`:`독립 업무 관련 근거는 ${independentSignalsTextKo}이며, 유용한 업무가 유료 고객으로 이어지는 전체 흐름은 확인되지 않습니다.`}`)],pair(
   hasOutputToMoneyRoute ? 'For example, compare a salaried role with a project that already has a buyer, an agreed fee and a clear deadline.'
    : hasAuthoritySupport && hasIndependentAutonomy ? 'Look for a job with a named person to turn to and clear decisions you can make on your own.'
    : hasAuthoritySupport ? 'Ask who will train you or help when work gets difficult, and which responsibilities you will own from the first week.'
    : 'Compare two roles that involve the same kind of daily work before treating the employment setup as the deciding factor.',
   '실제 제안의 업무 내용과 대금 조건을 살펴 어느 쪽이 맞는지 판단해야 합니다.',
  ),m.pressure)
  put('feedback-and-boundaries',[m.pressure,m.balance],keepWork,m.pressure)
  const earningCheck=pair(
   p.visibleMoney.some(item=>item.god==='正財') && p.visibleMoney.some(item=>item.god==='偏財')
    ? 'When comparing offers, separate dependable pay from the income that only arrives when a project or sale closes.'
    : p.visibleMoney.some(item=>item.god==='正財')
      ? 'Check which hours, ongoing work or repeat orders the quoted pay actually covers.'
      : p.visibleMoney.some(item=>item.god==='偏財')
        ? 'If a role pays by project, ask when the buyer pays and who covers revisions or extra hours.'
        : 'Compare the confirmed pay per hour after any unpaid preparation or project costs.',
   practicalMoney.ko,
  )
  put('money-commitments',[moneyPassage(p,'career'),careerMoneyAnswer,moneyDepth(p,'career'),capacityBasis(p),pair('For an actual role, compare confirmed pay and expected hours with variable fees, necessary costs and extra duties. A larger role is not necessarily better paid.','실제 자리에서는 확정 급여와 예상 근무 시간을 변동 수수료와 필요한 비용, 추가 업무와 함께 비교합니다. 역할이 커진다고 보상이 반드시 좋아지는 것은 아닙니다.')],earningCheck,moneyWatch)
  put('work-chapters',[],pair('Compare a real opportunity with the specific year and the longer period it falls within.','실제 기회를 해당 연도와 그때의 긴 흐름에 함께 대조합니다.'),moneyWatch)
  const careerThemeLabel=CAREER_THEME_LABEL[p.monthStemGod]??publicRoleLabel(p.monthStemGod).en
  const chartMoneyMarkers=[...p.visibleMoney,...p.hiddenMoney]
  const workAreaMoney=chartMoneyMarkers.filter(item=>item.position==='month')
  const otherMoneyAreas=[...new Set(chartMoneyMarkers.filter(item=>item.position!=='month').map(item=>moneyPositionNames[item.position]?.[0]??'other checked chart areas'))]
  const workAreaMoneyKinds=[...new Set(workAreaMoney.map(item=>item.god==='正財'?'regular-pay':'customer-and-project'))]
  const workAreaMoneyText=workAreaMoneyKinds.length===2?'income from steady pay and from customers or projects':workAreaMoneyKinds[0]==='regular-pay'?'income from steady pay':'income from customers or projects'
  const otherMoneyAreaText=otherMoneyAreas.length===1?otherMoneyAreas[0]:otherMoneyAreas.length===2?`${otherMoneyAreas[0]} and ${otherMoneyAreas[1]}`:otherMoneyAreas.join(', ')
  const integratedMoneyInsight=workAreaMoney.length
   ? `Your chart links ${workAreaMoneyText} with your work style of ${careerThemeLabel}. This connects how you work with a possible way to earn, but it does not tell us what a real job will pay.`
   : chartMoneyMarkers.length
    ? `Your work strength is ${careerThemeLabel}, while your chart's income clues connect more with ${otherMoneyAreaText}. A job that suits you does not automatically pay more.`
    : `Your chart gives a clearer work direction than an income route. Use work fit to shortlist roles, then compare the actual pay and costs.`
  const integratedMoneyInsightKo=workAreaMoney.length
   ? `명식에서 ${workAreaMoneyKinds.length===1?(workAreaMoneyKinds[0]==='regular-pay'?'정기 수입':'고객·프로젝트 수입'):'정기 수입과 고객·프로젝트 수입'} 단서가 ${publicRoleLabel(p.monthStemGod).ko} 업무 방식과 함께 나타납니다. 업무와 수입 주제가 연결되지만 실제 보수까지 예측하지는 않습니다.`
   : chartMoneyMarkers.length
    ? `업무 특징은 ${publicRoleLabel(p.monthStemGod).ko}이고 수입 단서는 ${otherMoneyAreaText}와 연결됩니다. 직업 적합성과 수입 방식은 별개이므로, 한쪽이 다른 쪽의 보수가 더 높다는 뜻은 아닙니다.`
    : `명식은 ${publicRoleLabel(p.monthStemGod).ko}이라는 업무 강점을 보여 주지만, 확인한 위치에 직접적인 재물 표시는 없습니다. 직업 방향은 수입 통로보다 분명합니다.`
  const capacityInsightKo=p.strength.tendency==='support-needed'
   ? '주의할 점은 업무량을 감당하는 부분입니다. 일이 늘어 재정이 나아지기 전에 더 많은 도움이 필요할 수 있습니다.'
   : p.strength.tendency==='supported'
    ? '일을 맡아 수행할 기반은 보이지만, 실제 자리의 급여나 사업의 수익까지 계산해 주는 것은 아닙니다.'
    : '추가 업무를 얼마나 감당할 수 있는지는 명식만으로 정해지지 않으므로, 일이 커진다고 보수가 좋아진다고 단정할 수 없습니다.'
  const futureInsight=pair(
   workAreaMoney.length
    ? `Look for work built around ${careerThemeLabel} that pays through ${workAreaMoneyKinds.length===2?'a regular base plus customer or project fees':workAreaMoneyKinds[0]==='regular-pay'?'a regular salary or repeat paid work':'customer sales or project fees'}.`
    : `Use ${careerThemeLabel} to choose the work, then check separately how that role pays you.`,
   integratedMoneyInsightKo,
  )
  const futureInsightDetail=pair(integratedMoneyInsight,capacityInsightKo)
  put('career-plan',[futureInsight,futureInsightDetail],
   pair(p.strength.tendency==='support-needed'
    ? 'If an offer expands your role, ask which existing duties will be taken off your plate and what support comes with the change.'
    : 'If a new title looks attractive, ask which tasks are actually paid and which would be extra.',capacityInsightKo),moneyWatch)
 }
 if(plan.kind==='love'){
  const theme=LANGUAGE[p.dayBranchGod].love
  const relationshipFriction=pair(RELATIONSHIP_PROFILES[p.dayBranch].friction,PRIVATE_FRICTION_KO[p.dayBranch])
  put('love-style',[pair(`Your birth-day branch, ${p.dayBranch}, is the chart position used here for close relationships. Its traditional theme is ${day.name.en}: ${theme.en}`,`태어난 날의 지지 ${p.dayBranch}는 가까운 관계를 살펴보는 자리입니다. ${day.name.ko}의 관계 해석은 ${theme.ko}`),pair(`Your day-stem image is ${personal.focus}. In a relationship, this can shape how you approach closeness while your day-branch need remains ${RELATIONSHIP_PROFILES[p.dayBranch].need}.`,`일간의 중심 성향은 ${personal.focus}입니다. 가까워지는 방식에 영향을 줄 수 있으며, 사적인 관계에서 원하는 것은 ${NEED[p.dayBranch]}입니다.`)],undefined,relationshipFriction)
  put('love-needs',[closeNeed,pair(`The form of care associated with this chart is ${RELATIONSHIP_PROFILES[p.dayBranch].need}. Treat it as a preference to check with the other person, not a rule they must follow.`,`이 명식의 관계 특징에 맞는 배려는 ${RELATIONSHIP_PROFILES[p.dayBranch].keepClose[0]}입니다. 상대와 확인할 선호이지 상대가 반드시 따라야 할 규칙은 아닙니다.`),ownNeed],pair('Name one specific action that would help you feel understood.','이해받는 느낌에 도움이 될 구체적인 행동 하나를 말합니다.'),relationshipFriction)
  put('love-attraction',[pair(`Your day-stem image centres on ${personal.focus}; your private relationship layer values ${RELATIONSHIP_PROFILES[p.dayBranch].need}. A connection may feel more natural when it makes room for both.`,`일간은 ${personal.focus}에 중심을 두고, 사적인 관계에서는 ${NEED[p.dayBranch]}을 중요하게 봅니다. 두 가지를 모두 존중하는 관계가 더 편안할 수 있습니다.`),privateStructure],undefined,relationshipFriction)
  put('love-friction',[closeFriction,relationshipFriction,privateStructure],undefined,relationshipFriction)
  put('love-patterns',[privateStructure,pair(`Your birth-month theme is ${m.name.en}; the less visible month layer is ${inner.name.en}. These describe work and everyday responsibilities that may compete with time for a close relationship.`,`태어난 달의 바깥 주제는 ${m.name.ko}, 안쪽 일상에는 ${inner.name.ko}이 있습니다. 이는 가까운 관계에 쓸 시간과 경쟁할 수 있는 일·생활 책임을 설명합니다.`),capacity],undefined,relationshipFriction)
  put('love-timing',[relationshipTiming, ...plan.annual.slice(0,5).map(item=>pair(`${item.date.slice(0,4)}: ${LANGUAGE[item.god].love.en} ${item.clashes.length?`A recorded clash touches the birth-${item.clashes.join(' and ')} pillar.`:'No birth-pillar clash is recorded at this annual comparison.'}`,`${item.date.slice(0,4)}년: ${LANGUAGE[item.god].love.ko} ${item.clashes.length?`태어난 ${item.clashes.join('·')} 기둥과 충이 확인됩니다.`:'이 연간 비교에서는 출생 기둥과의 충이 확인되지 않습니다.'}`))],undefined,relationshipFriction)
  put('love-outlook',[pair(`The clearest personal relationship theme is ${RELATIONSHIP_PROFILES[p.dayBranch].need}; the tension to recognise is ${RELATIONSHIP_PROFILES[p.dayBranch].friction}.`,`가장 분명한 관계 주제는 ${NEED[p.dayBranch]}이며 살펴볼 마찰은 ${PRIVATE_FRICTION_KO[p.dayBranch]}입니다.`),relationshipTiming,noOutcome],pair('Keep the conclusion personal: name what supports you and what you need to discuss.','결론은 자신에게 맞춥니다. 도움이 되는 점과 대화가 필요한 점을 구체적으로 정리합니다.'),relationshipFriction)
 }
 if(plan.kind==='business'){
  put('founder-style',[...business,capacityBasis(p)],pair('Compare the business model with who will buy, what they receive and what you can reliably deliver.','누가 구매하고 무엇을 받는지, 꾸준히 제공할 수 있는 것이 무엇인지와 사업 방식을 비교합니다.'),m.pressure)
  const offerBasis=pair(p.monthStemGod===p.monthBranchGod
    ?`${answer.launch.en} Your birth month points to ${m.name.en} both in the work you take on and in how you deliver it.`
    :`${answer.launch.en} Your birth month links the work you take on with ${m.name.en} and the way you deliver it with ${inner.name.en}.`,
    p.monthStemGod===p.monthBranchGod
    ?`사주에서 겉 업무 역할과 일상 업무 모두 ${m.name.ko}이 반복됩니다. 고객과 만나는 업무 방식이 일관되게 나타납니다. ${answer.launch.ko}`
    :`겉 업무 역할은 ${m.name.ko}, 일상적인 제공 방식은 ${inner.name.ko}에 가깝습니다. 서로 다른 두 요구를 계획에 반영해야 합니다. ${answer.launch.ko}`)
  put('offer-test',[offerBasis],pair('Define what the first paying customer receives and the time, cost and support needed to deliver it.','첫 유료 고객에게 무엇을 제공하며 이를 위해 필요한 시간과 비용, 도움은 무엇인지 정합니다.'),m.pressure)
  put('team-decisions',[partnerVerdict(p),businessDivision(p),LANGUAGE[p.yearStemGod].business,pair(`This brings your wider social connections together with your working style. It describes your side of a partnership; the other person needs a separate reading.`,`사주에서 주변 사람들과 연결해 읽는 부분을 자신의 ${m.name.ko} 사업 방식과 함께 본 풀이입니다. 자신이 동업에 가져가는 특징이며 상대방은 별도 풀이가 필요합니다.`)],pair('Separate ownership, decision rights, income and the work each partner actually carries.','소유권과 결정권, 수입, 각 동업자가 실제로 맡는 일을 나누어 정합니다.'),LANGUAGE[p.yearStemGod].pressure)
  put('delivery-capacity',[moneyPassage(p,'business'),moneyBasis(p),moneyDepth(p,'business'),capacityBasis(p)],practicalMoney,moneyWatch)
  put('customer-communication',[answer.grow,dailyAnswer.launch],pair('Before expanding, agree with the customer on the deadline, revision limits, payment terms and who handles follow-up.','확장하기 전에 고객과 기한과 수정 범위, 대금 조건, 후속 업무의 담당자를 정합니다.'),m.pressure)
  const cycleCheck = p.monthStemGod === '食神'
    ? 'For your repeatable work, time one paid order from start to finish before offering more slots.'
    : p.monthStemGod === '偏官'
      ? 'For deadline-driven work, try one job with a named backup. Check whether it still finishes on time when you step away.'
      : p.monthStemGod === '偏財'
        ? 'For customer work, follow one sale through payment and delivery before committing to a new sales channel.'
        : `Test the workload of ${workTask(p)} on one paid order before you increase capacity.`
  put('business-chapters',[],pair(cycleCheck,'거래 기회를 그해에 설명한 역량과 비용, 긴 흐름의 배경과 함께 읽습니다.'),moneyWatch)
  put('business-plan',[m.pressure,inner.pressure],pair(`${workBoundary(p).en} Your birth month points to ${m.name.en} at work.`,'더 큰 약속을 하기 전에 어떤 기한과 대금 조건, 공동 의무가 설명한 부담을 키울 수 있는지 살핍니다.'),moneyWatch)
 }
 if(plan.kind==='complete'||plan.kind==='wellbeing'){
  const elements=pair(`The visible chart contains ${p.elements.map(x=>`${x.count} ${x.element}`).join(', ')}. These are counts of signs, not strength, ability or health scores.`,`겉으로 드러난 글자의 개수는 ${p.elements.map(x=>`${ELEMENT[x.element]} ${x.count}`).join(', ')}입니다. 기운의 세기나 능력, 건강의 점수가 아닙니다.`)
  const missing=p.elements.filter(x=>!x.count)
  const absence=missing.length?pair(`${missing.map(x=>x.element).join(' and ')} ${missing.length===1?'does':'do'} not appear in this visible count. That does not mean you lack an ability or need to buy, eat or wear something to correct it.`,`${missing.map(x=>ELEMENT[x.element]).join('·')}이 이 개수에 나타나지 않습니다. 어떤 능력이 없거나 물건·음식·옷으로 고쳐야 한다는 뜻은 아닙니다.`):pair('All five appear in the visible count. That does not establish an evenly balanced life or good health.','다섯 가지가 모두 개수에 나타납니다. 생활이 고르게 균형 잡혔거나 건강이 좋다는 판정은 아닙니다.')
  const elementReading=pair(
    `One strength your birth-day sign points to is this: ${plainReadingText(personal.focus.startsWith('flexibility')?personal.strength.split(' You often notice a way forward')[0]:personal.strength)} Visible element counts describe chart symbols, not ability or health.`,
    `태어난 날의 ${p.dayStem} 일간에서는 ${pk.strength} 강점이 드러납니다. 겉으로 보이는 오행 개수는 능력이나 건강 점수가 아니라 명식 글자의 분포입니다.`
  )
  const completeBalanceLines=plan.kind==='complete'&&targetedProduct01?[
  pair(`Your most important life insight is that your focus on ${personal.focus} works best in a role built around ${m.name.en}, as long as that role leaves room for ${relationshipProfile.need}. Your public contribution and private relationship need are different parts of the same life pattern.`,`가장 중요한 통찰은 ${pk.strength}의 성향이 ${m.name.ko} 중심의 역할에서 잘 발휘되며, 그 역할 안에서도 ${NEED[p.dayBranch]}을 위한 자리를 남겨야 한다는 점입니다. 사회적 역할과 사적인 관계의 필요는 한 인생 패턴의 서로 다른 부분입니다.`),
    ...out.balance.lines.slice(1),
  ]:undefined
  put(plan.kind==='complete'?'balance':'visible-elements',[...(plan.kind==='complete'?[]:[elementReading,pair(`At work, you may be comfortable ${workTask(p)}. With someone close, what matters more is ${relationshipProfile.need}. Your birth month describes the work role, and your birth day gives the relationship clue.`,`${m.name.ko} 업무 역할과 ${NEED[p.dayBranch]}이라는 사적인 관계의 필요는 서로 다른 성격의 일부이며, 각기 다른 지원이 필요할 수 있습니다.`)]),...(plan.kind==='complete'? [elementReading] : []),...(plan.kind==='complete'&&targetedProduct01?[]:[elements,absence]),...(plan.kind==='wellbeing'?[capacityBasis(p),m.balance,...(p.monthStemGod!==p.monthBranchGod?[inner.balance]:[]),ownNeed]:[])],pair(`Use the visible count as a starting description, not as a shopping list or a score to improve.`,`겉으로 보이는 개수는 풀이의 시작점으로만 보고, 사야 할 물건의 목록이나 높여야 할 점수로 보지 않습니다.`),noHealth)
  if(plan.kind==='complete'&&targetedProduct01){if(completeBalanceLines)out.balance.lines=completeBalanceLines;out.balance.showGuidance=false}
 }
 if(plan.kind==='wellbeing'){
  put('workload-rhythm',[personalBoundary(p),pressure,pair(`Under pressure, your personal chart links ${personal.focus} with this tendency: ${personal.pressure[0].toLowerCase()+personal.pressure.slice(1)} ${plainReadingText(customerEnglish(personal.balance))} This is a tendency, not a fixed reaction.`,`부담이 커질 때 개인 차트는 ${pk.strength}의 성향과 ${pk.pressure}의 반응을 연결해 보여줍니다. ${PERSONAL_SCENE_KO[p.dayStem].balance} 이는 하나의 경향이지 반드시 같은 반응을 한다는 뜻은 아닙니다.`),pair(`The birth-month pattern emphasises ${m.name.en}${p.monthStemGod===p.monthBranchGod?' in both its outward and inner roles':`, and its daily role adds ${inner.name.en}`}. This is the setting in which the pressure is read, rather than a claim that you always behave this way.`,`태어난 달의 특징은 ${m.name.ko}${p.monthStemGod===p.monthBranchGod?'이 겉과 안에 반복됩니다':`이고 안쪽에는 ${inner.name.ko}이 더해집니다`}. 언제나 이렇게 행동한다는 뜻보다 부담이 드러나는 상황의 배경으로 읽습니다.`),...(p.monthStemGod!==p.monthBranchGod?[inner.balance]:[]),ownNeed],pair(`When asked to take on more, name the task already using your time: ${m.name.en}. Agree what moves before accepting the new duty.`,`추가 업무를 부탁받으면 이미 시간을 쓰는 ${m.name.ko}의 일을 구체적으로 말합니다. 새 책임을 받기 전에 무엇을 미룰지 정합니다.`),noHealth)
  put('support-and-space',[pair(`What matters most to you is ${relationshipProfile.need}. Your birth day points to this need in close relationships. ${SUPPORT_REQUEST[p.dayBranch]}`,closeNeed.ko),day.love,closeFriction,pair(`The support that suits this side of you is specific: ${detail.people[0].toLowerCase()+detail.people.slice(1)} The setting matters too: ${detail.space[0].toLowerCase()+detail.space.slice(1)}`,`이 성향에 맞는 도움: ${dk[2]} 환경도 중요합니다. ${dk[3]}`)],pair('Name the kind of support you want and the choices you want to keep for yourself.','어떤 도움을 원하는지, 어떤 선택은 스스로 하고 싶은지 말합니다.'),relationshipWatch)
  put('balance-week',[pair(`A strength others can rely on: ${detail.gift} The possible misunderstanding: ${detail.misread}`,`다른 사람이 의지할 강점: ${dk[0]} 오해받을 수 있는 모습: ${dk[1]}`),pair(`${detail.misread} Your birth day points to ${personal.focus}. ${detail.habit}`,`강점 때문에 자신의 필요가 밀릴 때 약점으로 바뀝니다. 본인에게는 ${pk.need}을 지킬 여유가 중요합니다.`),pair(personal.balance,PERSONAL_SCENE_KO[p.dayStem].balance),pair(`The distinction is between choosing to make room for ${personal.need} and feeling unable to respond any other way. The first is a strength you can direct; the second narrows your choices.`,`${pk.need}을 스스로 선택하는 것과 다른 방식으로는 대응할 수 없다고 느끼는 것을 구분합니다. 전자는 스스로 방향을 정하는 강점이고 후자는 선택의 폭을 좁히는 모습입니다.`)],personalBoundaryAction(p),noHealth)
 }
 if(plan.kind==='year'){
  const y=plan.annual[0],yg=LANGUAGE[y.god],yi=LANGUAGE[y.innerGod]
  const windowLabel=plan.months.length?`${humanMonth(plan.months[0].date)} through ${humanMonth(plan.months.at(-1)!.date)}`:`the twelve months following ${plan.referenceYear}`
  const annualWorkFocus=yg.name.en
  const relationshipThemeText=yi.love.en.split(/(?<=[.!?])\s/)[0]
  const relationshipTheme=(relationshipThemeText.charAt(0).toLowerCase()+relationshipThemeText.slice(1)).replace(/[.!?]+$/u,'')
  const annualTheme=pair(`For ${windowLabel}, the chart points to ${annualWorkFocus} at work; in close relationships, ${relationshipTheme}. Compared with your usual pattern of ${m.name.en}, this work direction ${y.god===p.monthStemGod?'repeats a familiar demand':'adds a different demand'}. These are chart themes to consider, not promised events.`,`앞으로 12개월(${windowLabel})의 중심 주제는 업무에서 ${yg.work.ko}, 가까운 관계에서 ${yi.love.ko}입니다. 업무 방향은 타고난 ${m.name.ko} 특징과 비교해 ${y.god===p.monthStemGod?'익숙한 요구가 반복되거나':'다른 요구가 더해집니다'}. 일어날 일을 약속하는 예측이 아니라 살펴볼 사주 주제입니다.`)
  const firstStep = y.god === '偏印'
    ? 'Choose one work problem to solve and decide what you need to know before you act.'
    : y.god === '正官'
      ? 'Before you accept more responsibility, ask what you can decide and what the role pays.'
      : PERIOD_VOICE[y.god].action.en
  let example = `Your birth month suggests trying this when ${workTask(p)}.`
  if (y.god === '偏印' && p.monthStemGod === '食神') {
    example = 'Your birth month points to consistent quality. If a job keeps coming back for fixes, check where the mistake starts before taking another order.'
  } else if (y.god === '偏印' && p.monthStemGod === '偏官') {
    example = 'Your birth month points to handling urgent problems. If two deadlines compete, find out which delay would cause more trouble before promising both.'
  }
  put('annual-theme',[annualTheme],pair(`${firstStep} ${example}`,PERIOD_VOICE[y.god].action.ko),yg.pressure)
  out['annual-theme'].showGuidance=false
  put('annual-work',[pair(`The main work theme for ${windowLabel} is this: ${BUYER_ANSWERS[y.god].career.en.charAt(0).toLowerCase()}${BUYER_ANSWERS[y.god].career.en.slice(1)}`,`${windowLabel}의 주요 업무 주제는 ${BUYER_ANSWERS[y.god].career.ko}`),yi.work,publicRole,answer.workplace,yg.pressure],keepWork,yi.pressure)
  const moneyMonths=plan.months.filter(x=>[x.god,x.innerGod].some(g=>['正財','偏財'].includes(g)))
  put('annual-money',[pair(`For ${windowLabel}, ${yg.money.en}`,`${windowLabel}에는 ${yg.money.ko}`),yi.money,moneyBasis(p),pair(moneyMonths.length?`The monthly comparisons with a direct earning-and-money theme are ${moneyMonths.map(x=>humanMonth(x.date)).join(', ')}. They identify financial activity, rather than profitable months.`:'None of the twelve monthly comparisons has a direct money theme. That does not predict no income or financial difficulty.',moneyMonths.length?`직접적인 재물 주제가 나타나는 월별 비교는 ${moneyMonths.map(x=>humanMonth(x.date)).join(', ')}입니다. 재정적인 활동을 가리키며 이익이 나는 달이라는 뜻은 아닙니다.`:'12개 월별 비교에 직접적인 재물 주제가 없습니다. 수입이 없거나 경제적으로 어렵다는 예측은 아닙니다.')],practicalMoney,moneyWatch)
  put('annual-connections',[pair(`For ${windowLabel}, your main relationship theme is this: ${yg.love.en.charAt(0).toLowerCase()}${yg.love.en.slice(1)}`,`${windowLabel}의 주요 관계 주제는 ${yg.love.ko}`),yi.love,closeNeed,closeFriction],undefined,relationshipWatch)
  put('annual-cycle-context',[],undefined,moneyWatch);put('annual-plan',[],undefined,yg.pressure)
  plan.months.forEach((month,i)=>{const g=LANGUAGE[month.god],inr=LANGUAGE[month.innerGod],action=PERIOD_VOICE[month.god].action;put('month-'+(i+1),[monthlyFit(p,month),pair('Money: '+g.money.en.split(/(?<=[.!?])\s/)[0]+(month.god!==month.innerGod?` The accompanying theme is ${inr.name.en}; include that demand in the same decision.`:''),'재물: '+g.money.ko+(month.god!==month.innerGod?` 함께 나타나는 ${inr.name.ko}의 요구도 같은 판단에 포함합니다.`:'')),pair('At home: '+inr.love.en.split(/(?<=[.!?])\s/)[0]+(month.god!==month.innerGod?` Make room for this while dealing with ${g.name.en}.`:''),'사적인 관계: '+inr.love.ko+(month.god!==month.innerGod?` ${g.name.ko}을 다루는 동안 이 필요도 지킵니다.`:''))],pair(`In ${humanMonth(month.date)}, ${action.en[0].toLowerCase()+action.en.slice(1)}`,`${Number(month.date.slice(5,7))}월에는 ${action.ko}`),g.pressure)})

 }
 if(plan.kind==='compatibility'){
  const b=plan.partner!, ag=LANGUAGE[plan.directions!.aToB],bg=LANGUAGE[plan.directions!.bToA]
  const needs=pair(`Your private-life need is ${RELATIONSHIP_PROFILES[p.dayBranch].need}. Your partner’s is ${RELATIONSHIP_PROFILES[b.dayBranch].need}. The same gesture may therefore feel different to each of you.`,`본인이 원하는 것은 ${NEED[p.dayBranch]}입니다. 상대방이 원하는 것은 ${NEED[b.dayBranch]}입니다. 같은 행동도 서로 다르게 받아들일 수 있습니다.`)
  const aFriction=pair('You: '+LANGUAGE[p.dayBranchGod].love.en,'본인: '+LANGUAGE[p.dayBranchGod].love.ko),bFriction=pair('Your partner: '+LANGUAGE[b.dayBranchGod].love.en,'상대방: '+LANGUAGE[b.dayBranchGod].love.ko)
  const meeting=(position:'day'|'month')=>{const found=plan.pairPatterns.find(c=>c.left===position&&c.right===position)!,clash=found.patterns.some(c=>c.type==='沖'),friction=found.patterns.some(c=>['刑','害','破'].includes(c.type)),combine=found.patterns.some(c=>c.type==='合');return pair(position==='day'?(clash?'Your private needs may pull in different directions, so closeness can require room for separate choices.':friction?'Small differences in what you expect from private life can become recurring irritations. Saying what a gesture means matters here.':combine?'Your private needs align in a way that can support shared plans.':'No single pattern stands out in your private needs. Compare what each of you wants in real life.'):(clash?'Your everyday routines may clash over pace, schedules or who does what.':friction?'The daily-routine comparison points to repeated small disagreements about tasks or expectations.':combine?'Your everyday patterns link together, which can help with shared routines when duties are agreed.':'The chart does not show a clear routine you naturally share. Compare your actual pace, schedules and task-sharing.'),position==='day'?(clash?'사적인 관계의 방식이 서로 다른 방향으로 움직입니다. 가까워져도 각자 선택할 여지가 더 필요할 수 있습니다.':friction?'사적인 기대의 작은 차이가 반복되는 서운함이 될 수 있습니다. 행동에 담은 뜻을 말하는 일이 중요합니다.':combine?'사적인 관계의 방식이 연결되어 함께할 계획을 정하는 주제가 두드러집니다.':'두 사람의 사적인 필요에서 뚜렷하게 겹치는 주제는 보이지 않습니다. 실제로 각자 원하는 점을 비교해 보세요.'):(clash?'생활의 속도와 일정, 업무 분담에서 일상이 부딪힐 수 있습니다.':friction?'일상 업무와 기대의 작은 차이가 반복되는 다툼이 될 수 있습니다.':combine?'일상의 방식이 연결되어 담당을 정하면 함께하는 생활을 맞추는 데 도움이 될 수 있습니다.':'두 사람의 일상에서 뚜렷하게 겹치는 방식은 보이지 않습니다. 실제 생활 속도와 일정, 업무 분담을 비교해 보세요.'))}
  const perspective:Record<string,Passage>={
   比肩:pair('The attraction may be feeling like equals, with room to make your own choices.','동등하게 대우받고 스스로 선택할 여지가 끌림의 한 부분일 수 있습니다.'),
   劫財:pair('The attraction may be a lively social world and the feeling of being on the same team.','활기 있는 사회생활과 같은 편이라는 느낌이 끌림의 한 부분일 수 있습니다.'),
   食神:pair('The attraction may be ordinary care: being fed, helped or made comfortable without having to ask every time.','매번 부탁하지 않아도 음식과 도움, 편안함을 챙겨 주는 일상 배려가 끌림의 한 부분일 수 있습니다.'),
   傷官:pair('The attraction may be fresh ideas and someone who says what they think. The same directness can feel critical during a disagreement.','새로운 생각과 솔직하게 말하는 모습이 끌림의 한 부분일 수 있습니다. 다툴 때는 같은 솔직함이 비판으로 느껴질 수 있습니다.'),
   正財:pair('The attraction may be reliability: someone who keeps promises and takes practical commitments seriously.','약속을 지키고 현실적인 책임을 중요하게 보는 믿음직함이 끌림의 한 부분일 수 있습니다.'),
   偏財:pair('The attraction may be generosity, shared experiences and being introduced to a wider world.','너그러움과 함께하는 경험, 더 넓은 세상을 만나는 일이 끌림의 한 부분일 수 있습니다.'),
   正官:pair('The attraction may be respect and a clear place in the other person’s life.','존중받고 상대의 삶에서 자기 자리가 분명한 느낌이 끌림의 한 부분일 수 있습니다.'),
   偏官:pair('The attraction may be intensity and decisiveness. The same force can feel pushy if there is too little room to disagree.','강한 몰입과 결단력이 끌림의 한 부분일 수 있습니다. 의견을 달리할 여지가 없으면 같은 힘이 압박으로 느껴질 수 있습니다.'),
   正印:pair('The attraction may be reassurance, guidance and feeling understood.','안심할 수 있는 말과 안내, 이해받는 느낌이 끌림의 한 부분일 수 있습니다.'),
   偏印:pair('The attraction may be feeling understood in a way that is hard to explain to everyone else.','다른 사람에게 설명하기 어려운 부분까지 이해받는 느낌이 끌림의 한 부분일 수 있습니다.'),
  }
  const dayPair=plan.pairPatterns.find(c=>c.left==='day'&&c.right==='day')!,routinePair=plan.pairPatterns.find(c=>c.left==='month'&&c.right==='month')!
  const isFriction=(row:typeof dayPair)=>row.patterns.some(c=>['沖','刑','害','破'].includes(c.type)),isLink=(row:typeof dayPair)=>row.patterns.some(c=>c.type==='合')
  const pairVerdict=isFriction(dayPair)?pair(isLink(routinePair)?'Your charts suggest that daily tasks may be easier to coordinate than private choices. These are different parts of the relationship, not one compatibility score.':'The private-life chart comparison shows a difference in how you may handle personal choices; closeness does not erase that difference.',isLink(routinePair)?'함께 일상을 운영하는 것보다 사적인 선택을 맞추는 데 더 조정이 필요한 궁합입니다. 일지의 마찰과 월지의 연결을 구분해 읽습니다.':'가까워져도 개인적으로 선택할 여지를 남겨야 하는 궁합입니다. 일지에 마찰이 있어 친밀함만으로 생활 방식의 차이가 없어지는 것은 아닙니다.'):isLink(dayPair)?pair(isFriction(routinePair)?'Private closeness is a clearer strength than sharing a daily routine: one comparison links you, while the other points to friction.':'Your private-life chart comparison shows a link that can support shared plans, but it cannot predict how the relationship will work.',isFriction(routinePair)?'사적인 친밀감이 일상 운영보다 더 분명한 강점인 궁합입니다. 일지는 연결되지만 월지에는 마찰이 있어 끌림과 업무 분담을 나누어 읽습니다.':'일지가 연결되어 함께할 계획을 살펴볼 근거가 있는 궁합입니다. 연결이 실제로 어떻게 이어질지는 서로 원하는 배려도 함께 봅니다.'):pair('The private-life chart comparison shows no clear tie or clash. This single check cannot call the overall match easy or difficult.','일지끼리 강한 연결이나 직접적인 마찰이 나타나지 않습니다. 이 비교만으로 편하거나 어려운 궁합이라 정하지 않고 아래에서 각자가 원하는 배려의 차이를 중심으로 읽습니다.')
  const directions=[pair('From your side: '+perspective[plan.directions!.aToB].en,'본인의 관점: '+perspective[plan.directions!.aToB].ko),pair('From your partner’s side: '+perspective[plan.directions!.bToA].en,'상대방의 관점: '+perspective[plan.directions!.bToA].ko),pair('The two day-of-birth signs are compared in both directions, which is why each person can experience this connection differently.','태어난 날의 두 글자를 양쪽 방향에서 비교하므로 같은 관계도 서로 다르게 경험하는 쪽으로 읽습니다.')]
  const yourNeed=RELATIONSHIP_PROFILES[p.dayBranch].need,partnerNeed=RELATIONSHIP_PROFILES[b.dayBranch].need
  const sameCareNeed=yourNeed===partnerNeed,similarCareNeed=sharedCareNeed(p.dayBranch,b.dayBranch)
  const careMatch=pair(sameCareNeed
   ?`You and your partner share a need for ${yourNeed}. This is your clearest point of common ground; it does not mean you will show care in the same way.`
   :similarCareNeed
    ?`This match shares a similar need for care: you value ${yourNeed}; your partner values ${partnerNeed}. You have common ground, but you may both wait for the other to offer it first.`
    :`This match asks for different kinds of care: you value ${yourNeed}, while your partner values ${partnerNeed}. Your point of fit is learning to recognise these as different requests, not a lack of care.`,
   sameCareNeed
   ?`본인과 상대방은 모두 ${NEED[p.dayBranch]}을 원합니다. 가장 분명한 공통점이지만 배려를 표현하는 방식까지 같다는 뜻은 아닙니다.`
    :similarCareNeed
     ?`비슷한 배려를 원하는 궁합입니다. 본인은 ${NEED[p.dayBranch]}, 상대방은 ${NEED[b.dayBranch]}을 원합니다. 공통점이 있어도 서로 먼저 표현해 주기만을 기다릴 수 있습니다.`
     :`서로 다른 배려를 원하는 궁합입니다. 본인에게 중요한 것은 ${NEED[p.dayBranch]}이고 상대방은 ${NEED[b.dayBranch]}입니다. 서로 다른 요청을 애정 부족으로 오해하지 않는 것이 맞춰 가는 핵심입니다.`)
  const fitOpening=pairVerdict.en.split(/(?<=[.!?])\s/)[0]
  const fitOpeningKo=pairVerdict.ko.split(/(?<=[.!?])\s/)[0]
  put('two-styles',[pair(`${careMatch.en} ${fitOpening}`,`${careMatch.ko} ${fitOpeningKo}`),pairVerdict],undefined,relationshipWatch)
  const attractionContext=isLink(dayPair)
   ? pair('The day signs also form a direct link, so this possible draw has a chart connection in the private-life comparison.','일지끼리도 직접 연결되어 있어 사적인 생활의 비교에서도 끌림의 가능성을 뒷받침하는 주제가 있습니다.')
   : isFriction(dayPair)
    ? pair('The day signs also form a friction pattern: a possible attraction can exist alongside different instincts about private choices.','일지끼리 마찰이 있어 끌림의 가능성과 사적인 선택 방식의 차이가 함께 나타날 수 있습니다.')
    : pair('The day signs show neither a direct link nor a friction pattern, so they do not add a separate signal about attraction.','일지끼리 직접 연결되거나 마찰하는 관계는 아니므로 끌림에 대한 별도 신호를 더하지 않습니다.')
  put('two-directions',[...directions,attractionContext,plan.directions!.aToB===plan.directions!.bToA?pair('Both directions have the same theme, but that does not establish equal feelings or equal effort.','양쪽의 주제가 같아도 감정과 노력의 양이 같다는 뜻은 아닙니다.'):pair('One person may feel supported while the other feels challenged. Neither perspective on its own describes the whole relationship.','한 사람은 도움으로 느끼는 것을 다른 사람은 도전으로 느낄 수 있습니다. 한쪽 관점만으로 관계 전체를 설명하지 않습니다.')],undefined,relationshipWatch)
  put('close-conversation',[pair(sharedCareNeed(p.dayBranch,b.dayBranch)?'You can want the same care and still wait for the other person to offer it first.':'The difference is how each of you recognises care: the same helpful act can meet one person’s need while missing the other’s.',sharedCareNeed(p.dayBranch,b.dayBranch)?'같은 배려를 원하면서도 서로 상대가 먼저 해 주기를 기다릴 수 있습니다.':'차이는 배려를 받아들이는 방식에 있습니다. 같은 도움이 한 사람에게는 맞아도 다른 사람의 필요는 놓칠 수 있습니다.'),relationshipRepair(p,b),needs,aFriction,bFriction,meeting('day'),pair(`Your likely friction is ${RELATIONSHIP_PROFILES[p.dayBranch].friction}; your partner’s is ${RELATIONSHIP_PROFILES[b.dayBranch].friction}.`,`A가 살필 마찰은 ${PRIVATE_FRICTION_KO[p.dayBranch]}이며 B는 ${PRIVATE_FRICTION_KO[b.dayBranch]}입니다.`)],pair('Check one recent gesture against the needs named above: did it give you the care you wanted, and did it match what your partner values? Agree on one action only if both of you say it fits.',`최근 배려를 느낀 순간을 떠올려 본인은 ${NEED[p.dayBranch]}, 상대방은 ${NEED[b.dayBranch]}을 경험했는지 확인합니다. 두 사람 모두에게 맞는 행동 하나만 정합니다.`),relationshipWatch)
  put('shared-routine',[meeting('month'),pair('Your everyday pattern: '+LANGUAGE[p.monthBranchGod].balance.en,'본인의 일상: '+LANGUAGE[p.monthBranchGod].balance.ko),pair('Your partner’s everyday pattern: '+LANGUAGE[b.monthBranchGod].balance.en,'상대방의 일상: '+LANGUAGE[b.monthBranchGod].balance.ko)],pair('Give recurring tasks a clear owner and compare private preferences separately from running a day together.','반복 업무의 담당자를 분명히 하고 개인적 취향과 함께 일상을 운영하는 일을 나누어 비교합니다.'),relationshipWatch)
  put('shared-money',[pair('Your earning style: '+moneyPassage(p).en,'A의 재물: '+moneyPassage(p).ko),pair('Your partner’s earning style: '+moneyPassage(b).en,'B의 재물: '+moneyPassage(b).ko),pair('From your side: '+ag.money.en,'A의 관점: '+ag.money.ko),pair('From your partner’s side: '+bg.money.en,'B의 관점: '+bg.money.ko)],pair('Decide whether money is a gift, a loan or a shared expense before committing it.','돈을 약속하기 전에 선물인지 대여인지 공동 비용인지 구분합니다.'),moneyWatch)
  const closeness=meeting('day'),routine=meeting('month')
  const yourRoutine=LANGUAGE[p.monthBranchGod].balance.en.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/u,'')
  const partnerRoutine=LANGUAGE[b.monthBranchGod].balance.en.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/u,'')
  const sharedClosenessNeed=yourNeed.trim().toLocaleLowerCase()===partnerNeed.trim().toLocaleLowerCase()
   ? `You both value ${yourNeed}.`
   : `You value ${yourNeed}; your partner values ${partnerNeed}.`
  const sharedClosenessNeedKo=yourNeed.trim().toLocaleLowerCase()===partnerNeed.trim().toLocaleLowerCase()
   ? `두 사람 모두 ${NEED[p.dayBranch]}을 중요하게 여깁니다.`
   : `본인은 ${NEED[p.dayBranch]}을, 상대방은 ${NEED[b.dayBranch]}을 중요하게 여깁니다.`
  const chartPatternsAction=isLink(dayPair)
   ? pair(isFriction(routinePair)?'The private-life link can support a shared plan, while the routine comparison calls for a clear owner for one recurring task.':'Use the private-life link as a starting point for a shared plan; agree separately on who owns one recurring task.','사적인 연결을 함께할 계획의 바탕으로 삼되, 반복 업무의 담당은 별도로 정합니다.')
   : isFriction(dayPair)
    ? pair(isFriction(routinePair)?'Leave room for each person’s private choices, then name who owns one recurring task; the two differences need separate agreements.':'Leave room for each person’s private choices, then agree how one recurring task will be handled.','각자의 사적인 선택을 존중하고 반복 업무 하나의 담당을 정합니다.')
    : pair(isFriction(routinePair)?'Ask what helps each person feel close, then agree who owns one recurring task; the routine comparison shows a different practical pressure.':'Ask what helps each person feel close, then set one daily routine together; neither comparison alone decides how you fit.','각자 친밀함을 느끼는 방식을 묻고, 일상 습관 하나를 함께 정합니다.')
  put('chart-patterns',[pair(`Emotional closeness depends more on how you respond to each other’s needs; everyday compatibility depends more on how your routines work together. For emotional closeness, ${closeness.en[0].toLowerCase()+closeness.en.slice(1)} ${sharedClosenessNeed} For everyday compatibility, ${routine.en[0].toLowerCase()+routine.en.slice(1)} Your routine: ${yourRoutine}. Your partner’s routine: ${partnerRoutine}.`,`정서적 친밀감은 서로의 필요에 어떻게 반응하는지에, 일상 궁합은 생활 방식이 어떻게 맞는지에 더 달려 있습니다. 정서적 친밀감에서는 ${closeness.ko} ${sharedClosenessNeedKo} 일상 궁합에서는 ${routine.ko} 본인의 일상 방식은 ${LANGUAGE[p.monthBranchGod].balance.ko}, 상대방의 방식은 ${LANGUAGE[b.monthBranchGod].balance.ko}입니다.`)],chartPatternsAction,relationshipWatch)
  const aYears=purchaseYears(plan.first,plan.referenceYear,'love',5),bYears=purchaseYears(plan.second!,plan.referenceYear,'love',5)
  const relationshipChanges=aYears.map((a,i)=>({year:a.date.slice(0,4),you:a.lines.find(line=>line.id.endsWith('change-day'))?.en,partner:bYears[i].lines.find(line=>line.id.endsWith('change-day'))?.en})).filter(row=>row.you||row.partner).slice(0,3)
  const relationshipChangeText=(text:string)=>{
   const specific=text.replace(/^The (?:clash|adjustment pattern) affects your home and relationship side\.\s*/,'').trim()
   const plain=specific
    .replace(/^Specialist knowledge and independent thought/i,'time for focused work and independent interests')
    .replace(/^Contacts, competition and shared resources/i,'social commitments and decisions about shared time or resources')
    .replace(/^Training and dependable support/i,'study, training or support responsibilities')
    .replace(/^Finding new customers/i,'finding customers and building work contacts')
    .replace(/^Independent choices/i,'independent decisions')
    .replace(/^Practical skills and reliable results/i,'practical work and reliable results')
    .replace(/^New ideas and better methods/i,'new ideas and different ways of doing things')
    .replace(/^Steady earnings and responsibilities/i,'steady work and financial responsibilities')
    .replace(/^Clear duties and standards/i,'clear duties and expectations')
    .replace(/^Urgent goals and decisive action/i,'urgent goals and quick decisions')
   const theme=plain.replace(/\s+may compete with time together or the freedom to make a personal choice\.?$/i,'').replace(/[.!?]+$/u,'').trim()
   const relationshipPrompt=theme.startsWith('time for focused work')
    ? 'Discuss what work time and personal projects leave available for time together, then agree which shared plan to protect.'
    : theme.startsWith('social commitments and decisions about shared time or resources')
     ? 'Discuss which social plans and shared costs fit the time and resources you both want to commit.'
     : theme.startsWith('study, training or support responsibilities')
      ? 'Discuss how study or support duties fit alongside shared time and practical responsibilities. Decide what help is realistic before making extra plans.'
      : theme.startsWith('finding customers and building work contacts')
       ? 'Discuss whether new work contacts could change the time or responsibilities you share. Agree what could move if work grows.'
       : theme.startsWith('independent decisions')
        ? 'Discuss where each person wants room to decide alone and where you want a shared decision.'
        : theme.startsWith('practical work and reliable results')
         ? 'Discuss how practical duties can be divided without leaving one person to carry the result alone.'
         : theme.startsWith('new ideas and different ways of doing things')
          ? 'Discuss which new plans you both want to try and what needs agreement first.'
          : theme.startsWith('steady work and financial responsibilities')
           ? 'Discuss how work and money responsibilities affect the plans you share.'
           : theme.startsWith('clear duties and expectations')
            ? 'Discuss who owns each shared task and what each person expects.'
            : theme.startsWith('urgent goals and quick decisions')
             ? 'Discuss which decisions need speed and where each person needs time to respond.'
             : 'Discuss how this chart theme could affect a plan you share, without treating it as a predicted event.'
   return `the chart flags ${theme || 'a personal responsibility'} as a theme to review. ${relationshipPrompt}`.replace(/[.!?]+$/u,'')
  }
  const relationshipPeople=(row:{you?:string;partner?:string})=>row.you&&row.partner?'for both of you':row.you?'for you':'for your partner'
  const relationshipChangeAnswer=relationshipChanges.length
   ? `${relationshipChanges.length===1?`The only period flagged in this five-year comparison is ${relationshipChanges[0].year} ${relationshipPeople(relationshipChanges[0])}.`:`The periods flagged in this five-year comparison are ${relationshipChanges.map(row=>`${row.year} ${relationshipPeople(row)}`).join(', ')}.`} ${relationshipChanges.map(row=>{
     const you=row.you?relationshipChangeText(row.you):undefined
     const partner=row.partner?relationshipChangeText(row.partner):undefined
     if(you&&partner&&you===partner)return `${row.year}: for both of you, ${you}.`
     return `${row.year}: ${[you?`for you, ${you}`:'',partner?`for your partner, ${partner}`:''].filter(Boolean).join('; ')}.`
    }).join(' ')} This timing prompt is based on each person’s chart; it does not predict a shared event.`
   : `I cannot single out a year for relationship changes in this five-year reading. That does not mean the next five years will be easy or difficult; the chart simply gives no clear timing clue.`
  const timingAction=relationshipChanges.length
   ? pair(`Before ${relationshipChanges.map(row=>`${row.year} ${relationshipPeople(row)}`).join(' and ')}, agree on when to check whether those chart themes are affecting time together. Use the check-in to discuss plans, not predict an event.`,`표시된 각자의 시기 전에 해당 주제가 함께 보내는 시간에 영향을 주는지 살펴볼 시점을 정합니다. 사건을 예측하는 대신 실제 계획을 이야기합니다.`)
   : pair('No relationship year is singled out here. If work or personal responsibilities change, discuss what that changes for time together.','관계 시기가 특정되지 않았습니다. 업무나 개인적인 책임이 실제로 달라지면 함께 보내는 시간에 어떤 변화가 있는지 이야기합니다.')
  put('support-each-other',[pair(relationshipChangeAnswer,relationshipChanges.length?'확인된 일지 시기 신호는 '+relationshipChanges.map(row=>`${row.year}년${row.you?` 본인: ${row.you}`:''}${row.partner?` 상대방: ${row.partner}`:''}`).join(' ')+'입니다. 각자의 사주 주제이며 두 사람에게 함께 일어날 사건 날짜를 예측하지 않습니다.':'5년 비교에서 어느 쪽에도 확인된 일지 변화 신호가 없습니다. 편한 시기를 예측하는 말이 아니라 관계 시기 기준에서 특정 연도를 가리키지 않는다는 뜻입니다.')],timingAction,pair('A year in one person’s chart does not show what will happen to the relationship or how the other person will respond.','한 사람의 해당 연도 흐름만으로 관계에 어떤 일이 생길지 또는 상대가 어떻게 반응할지 알 수는 없습니다.'))
  const needResponse=(need:string)=>{
   if(/small promises that are kept/i.test(need))return 'make one small promise, keep it, and explain clearly if a plan changes'
   if(/a chance for both people to make choices/i.test(need))return 'agree on the next step together instead of deciding for both'
   if(/kind words and an honest answer/i.test(need))return 'make a kind, clear request and leave room for an honest answer'
   if(/clear decisions and shared responsibilities/i.test(need))return 'agree who will handle each part before either person assumes it is covered'
   if(/privacy, trust and enough information/i.test(need))return 'respect privacy while sharing enough to make the situation understandable'
   if(/being heard before someone offers a solution/i.test(need))return 'listen first, then ask whether advice or practical help would be useful'
   if(/warm attention and time for your own interests/i.test(need))return 'give focused attention while also respecting time for separate interests'
   if(/time to think before a difficult conversation/i.test(need))return 'allow time to think, then agree when to return to the conversation'
   if(/time to share a feeling without being rushed/i.test(need))return 'hear the feeling before trying to settle the issue'
   if(/listening as well as practical help/i.test(need))return 'ask whether listening or practical help is wanted before acting'
   if(/respect for each person's preferences/i.test(need))return 'ask which details matter to each of you before settling the plan'
   if(/trust built through steady everyday actions/i.test(need))return 'follow through on small everyday agreements and explain changes early'
   return `ask what ${need} would look like in this situation`
  }
  const sharedAdjustment=yourNeed===partnerNeed
   ? pair(`You both need ${yourNeed}. For you, a useful response is to ${needResponse(yourNeed)}; ask your partner what would feel supportive to them in return.`,`본인과 상대방 모두 ${NEED[p.dayBranch]}이 필요합니다. 본인은 ${needResponse(yourNeed)}을 시도하고, 상대방에게도 어떤 방식이 도움이 되는지 물어보세요.`)
   : pair(`Your chart points to ${yourNeed}; your partner’s points to ${partnerNeed}. You can respond by learning to ${needResponse(partnerNeed)}. Your partner can ${needResponse(yourNeed)}. These are specific needs to discuss, not predictions of behaviour.`,`본인은 ${NEED[p.dayBranch]}을, 상대방은 ${NEED[b.dayBranch]}을 필요로 하는 흐름입니다. 본인은 ${needResponse(partnerNeed)}을, 상대방은 ${needResponse(yourNeed)}을 시도할 수 있습니다. 행동을 예측하는 말이 아니라 서로 이야기할 구체적인 필요입니다.`)
  const adjustmentAction=pair('Before one shared decision, each of you should say what support you need. Then agree on a next step that makes room for both needs.','공동 결정 하나를 내리기 전에 각자 어떤 지원이 필요한지 말합니다. 두 필요를 모두 고려해 다음 단계를 정합니다.')
  put('shared-week',[sharedAdjustment],adjustmentAction,pair('A chart theme cannot decide for either person. Keep the final agreement clear and acceptable to both of you.','사주 주제가 어느 한쪽의 결정을 대신할 수는 없습니다. 최종 약속은 분명하고 두 사람 모두 받아들일 수 있어야 합니다.'))
 }
 if(!plan.selectedCycles.length && ['career','business','complete'].includes(plan.kind)){const id=plan.kind==='career'?'work-chapters':plan.kind==='business'?'business-chapters':'next-moves';out[id].lines.unshift(pair(`No current or upcoming ten-year period is available for ${plan.referenceYear} in the calculated range. The yearly comparisons below do not invent a longer period.`,`${plan.referenceYear}년에 해당하거나 앞으로 시작할 긴 흐름이 계산 범위에 없습니다. 아래의 연간 비교로 없는 긴 시기를 만들어 넣지 않습니다.`))}
 const scope=plan.kind==='wellbeing'?pair('This reading describes temperament, not a medical assessment.','기질을 설명하는 풀이이며 의학적 평가가 아닙니다.'):plan.kind==='compatibility'?pair('The relationship timeline compares each person’s own year; it does not identify a shared event date.','관계의 시기 풀이는 각자의 연간 흐름을 비교하며 두 사람의 사건 날짜를 정하지 않습니다.'):plan.kind==='year'?pair('The annual reading uses 15 July and monthly readings use the 15th; a calendar month can cross a seasonal boundary.','연간 풀이는 7월 15일, 월별 풀이는 매달 15일을 기준으로 하며 한 달 안에 계절 경계를 지날 수 있습니다.'):pair('The yearly timeline uses a mid-July comparison; ten-year chapters have their own calculated start dates.','연간 흐름은 7월 중순을 비교하며 긴 시기의 시작일은 별도로 계산합니다.')
 const notice=pair(`About this reading: traditional birth-chart interpretation, not guaranteed outcomes. ${scope.en} Reference dates and source details are in your calculation sheet.`,`풀이 안내: 전통적인 출생 사주를 해석하며 결과를 보장하지 않습니다. ${scope.ko} 기준일과 상세 근거는 계산 자료에서 확인할 수 있습니다.`)
 const firstSection=out[plan.sections[0].id]
 if(['complete','wellbeing'].includes(plan.kind))firstSection.lines.push(pressure)
 firstSection.lines=firstSection.lines.filter(l=>l.en!==noOutcome.en)
 if(plan.includeReadingNotice&&!(plan.kind==='complete'&&targetedProduct01))firstSection.lines.push(notice)
 const cautions:Record<string,Passage>={
 social:pair('The pressure point is not having the strength; it is feeling required to use it in every situation.','강점이 있다는 것보다 모든 상황에서 그 강점을 써야 한다고 느끼는 점이 부담입니다.'),
 'offer-test':pair('A wide first offer can tie up delivery time before you know which part customers value.','첫 상품의 범위가 넓으면 고객이 무엇을 원하는지 알기 전에 납품 시간이 묶일 수 있습니다.'),
 'team-decisions':pair('A partner can add a useful skill while leaving decision-making or ownership unclear.','동업자가 필요한 기술을 더해도 결정권과 소유권은 불분명하게 남을 수 있습니다.'),
 'customer-communication':pair('More sales channels can multiply delivery promises before the business can repeat the same result.','같은 결과를 반복할 역량이 갖춰지기 전에 판매 경로만 늘면 납품 약속이 커질 수 있습니다.'),
 'two-work-layers':pair('A promising title can hide a daily routine that gives you too little control over the result.','좋아 보이는 직함 뒤에 결과를 조정할 권한이 부족한 일상이 있을 수 있습니다.'),
 'proof-of-skill':pair('A more respected title can add responsibility without changing pay or decision-making power.','인정받는 직함이 늘어도 급여와 결정권은 달라지지 않을 수 있습니다.'),
 'feedback-and-boundaries':pair('Moving employer may leave the same pressure in place if the duties and authority do not change.','직장이 바뀌어도 업무와 권한이 같다면 같은 부담이 남을 수 있습니다.'),
 'work-chapters':pair('Read each year for the named activity; a useful work opening can still be demanding in private life.','각 해의 설명은 해당 활동에 맞춰 읽습니다. 업무 기회가 있어도 사적인 생활에는 부담이 될 수 있습니다.'),
 'business-chapters':pair('An increase in orders can come before the cash or staffing needed to complete them.','주문이 늘어도 마칠 때 필요한 현금이나 인력은 나중에 마련될 수 있습니다.'),
 'business-plan':pair('Several commitments can fall due together even when each looks manageable on its own.','하나씩 감당할 수 있어 보여도 여러 약속의 기한이 겹칠 수 있습니다.'),
 'next-moves':pair('A turning point is a change of focus, not a promise that every part of life changes at once.','전환점은 중심 주제의 변화이며 인생의 모든 부분이 동시에 바뀐다는 약속이 아닙니다.'),
 'two-directions':pair('Feeling drawn to someone and wanting the same kind of relationship are different questions.','서로 끌리는 것과 같은 관계를 원하는 것은 다른 질문입니다.'),
 'close-conversation':pair('A gesture can be caring in intention but miss the kind of care the other person asked for.','배려하려는 행동도 상대가 원한 도움과는 다를 수 있습니다.'),
 'shared-routine':pair('Agreeing in a conversation does not settle who handles the recurring work.','대화에서 동의한 것만으로 반복 업무의 담당까지 정해지지는 않습니다.'),
 'shared-money':pair('A shared payment can mean different things to each person if ownership is never discussed.','소유권을 말하지 않으면 함께 낸 돈의 의미를 서로 다르게 여길 수 있습니다.'),
 'chart-patterns':pair('A strong point in closeness does not automatically resolve differences in everyday responsibilities.','친밀함의 강점이 일상 책임의 차이까지 자동으로 해결하지는 않습니다.'),
 'support-each-other':pair('One person’s busy year can reduce the support the other person expected to receive.','한 사람이 바쁜 해에는 다른 사람이 기대한 도움을 주기 어려울 수 있습니다.'),
 'shared-week':pair('An agreement that works for only one person can turn a small difference into a repeated dispute.','한 사람에게만 맞는 약속은 작은 차이를 반복되는 다툼으로 만들 수 있습니다.'),
 'visible-elements':pair('A missing visible element is not a missing ability; the rest of the chart still matters.','겉에 보이는 기운 하나가 없다고 능력이 없는 것은 아닙니다. 사주 전체를 함께 봅니다.'),
 'workload-rhythm':pair('Being capable of handling a demand can make it harder for others to notice its cost to you.','요구를 감당하는 능력이 있으면 다른 사람은 그 부담을 알아보기 어려울 수 있습니다.'),
 'balance-week':pair('A familiar strength can keep you in the same role even when you want something different.','익숙한 강점 때문에 다른 것을 원해도 같은 역할에 머물 수 있습니다.'),
 }
 for(const [id,caution]of Object.entries(cautions))if(out[id])out[id].caution=clone(caution)
 if(targetedProduct01&&plan.kind==='complete'&&out.social)out.social.caution=clone(pressure)
 if(out.love)out.love.caution=clone(closeFriction)
 if(out['close-conversation'])out['close-conversation'].caution=pair(`You value ${RELATIONSHIP_PROFILES[p.dayBranch].need}, and your partner values ${RELATIONSHIP_PROFILES[plan.second?.pillars[1]?.pillar.branch ?? p.dayBranch].need}. A gesture that meets one need may miss the other; ask what each of you wants before assuming.`,`본인의 ${NEED[p.dayBranch]}과 상대방의 ${NEED[plan.second?.pillars[1]?.pillar.branch ?? p.dayBranch]}은 서로 다른 배려를 필요로 할 수 있으므로 한 행동이 둘에게 다 맞는다고 단정하지 않습니다.`)
 if(out['career-plan'])out['career-plan'].caution=clone(pressure)
 if(plan.first.input.unknownTime){
  const basis=clone(capacityPassage(plan.primary))
  const missingCapacity=clone(capacityBasis(p))
  for(const section of Object.values(out))section.lines=section.lines.filter(l=>l.en!==basis.en&&l.en!==missingCapacity.en)
  const first=out[plan.sections[0].id]
  if(plan.includeReadingNotice&&!(plan.kind==='complete'&&targetedProduct01))first.lines.splice(1,0,pair('Reading basis: '+basis.en,'풀이 기준: '+basis.ko))
 }
 const bodySeen=new Set<string>()
 for(const id of [...plan.sections.map(x=>x.id),...(plan.kind==='complete'?['next-moves']:[]),...plan.months.map((_,i)=>'month-'+(i+1))]){
  const section=out[id];if(!section)continue
  section.lines=section.lines.filter((line,index)=>{const key=line.en;if(index===0||id.startsWith('month-')&&/^(Money:|At home:)/.test(key)){bodySeen.add(key);return true}if(bodySeen.has(key))return false;bodySeen.add(key);return true})
  // A caution belongs below the explanation, not twice in the same section.
  if(section.showGuidance)section.lines=section.lines.filter((line,index)=>index===0||line.en!==section.caution.en&&line.en!==section.action.en)
 }
 for(const id of plan.sections.map(s=>s.id))if(!out[id]?.lines.length)throw new Error('Missing customer question '+plan.kind+'/'+id)
 if(targetedProduct01&&rootCauseFix)CACHE.set(plan,out);return out
}
function capacityPassage(p:InterpretationPlan['primary']):Passage{
 if(p.strength.tendency==='supported')return pair('Your chart shows support for putting effort into work and managing resources. This gives you something to use, rather than guaranteeing that every extra commitment is worthwhile.','일과 자원 관리에 힘을 쓸 기반이 있는 쪽으로 읽습니다. 활용할 바탕이 있다는 뜻이며 추가로 맡는 모든 일이 가치 있다는 보장은 아닙니다.')
 if(p.strength.tendency==='support-needed')return pair('Extra work or financial activity can weigh more heavily unless support is in place. An opportunity to earn and the capacity to keep the money are separate parts of this reading.','도움이 갖춰지지 않으면 추가 업무나 재정적인 활동이 더 부담될 수 있습니다. 돈을 벌 기회와 그 돈을 남길 여력은 나누어 읽습니다.')
 if(p.strength.signals.unknownTime)return pair('Your birth time is unknown, so this reading uses your year, month and day signs only. It does not guess an hour.','출생시간을 알 수 없어 연·월·일의 기둥만 사용하며 시주는 추측하지 않습니다.')
 return pair('Finding an opening and carrying the extra work are different strengths in your chart. More customers or responsibility can be useful, but they can also stretch the time and support available.','기회를 찾는 힘과 늘어난 일을 감당하는 힘은 나누어 읽습니다. 고객이나 책임이 늘면 도움이 될 수 있지만 시간과 지원의 부담도 커질 수 있습니다.')
}
function moneyPassage(p:InterpretationPlan['primary'],area:'life'|'career'|'business'='life'):Passage{
 const steady=p.visibleMoney.some(x=>x.god==='正財'),variable=p.visibleMoney.some(x=>x.god==='偏財')
 const hiddenSteady=p.hiddenMoney.some(x=>x.god==='正財'),hiddenVariable=p.hiddenMoney.some(x=>x.god==='偏財')
 const hiddenAreaNames:Record<string,[string,string]>={month:['day-to-day work','일상 업무'],day:['private commitments','개인적인 약속'],year:['wider contacts','주변 인맥'],hour:['long-term plans','장기 계획']}
 const hiddenAreas=[...new Set(p.hiddenMoney.filter(x=>x.god==='正財'||x.god==='偏財').map(x=>hiddenAreaNames[x.position]?.[0]).filter((x):x is string=>Boolean(x)))]
 const hiddenAreasKo=[...new Set(p.hiddenMoney.filter(x=>x.god==='正財'||x.god==='偏財').map(x=>hiddenAreaNames[x.position]?.[1]).filter((x):x is string=>Boolean(x)))]
 const joinHiddenAreas=(items:string[])=>items.length<2?items.join(''):items.length===2?`${items[0]} and ${items[1]}`:`${items.slice(0,-1).join(', ')}, and ${items.at(-1)}`
 if(area==='business')return steady&&variable?pair('Your business money pattern combines repeat customers with new deals. Recurring sales provide continuity, while new buyers bring a less predictable income stream.','사업 재물에서는 반복 고객과 새 거래가 함께 나타납니다. 반복 판매가 수입을 이어 주고 새 구매자는 수입의 변동을 더하는 방식입니다.')
 :steady?pair('Repeat sales and clearly priced ongoing work are the stronger business money theme. The pressure is how much continuing service each sale requires.','반복 판매와 가격이 분명한 지속 업무가 사업 재물의 더 강한 주제입니다. 판매 뒤 계속 제공해야 할 서비스가 부담이 될 수 있습니다.')
 :variable?pair('The business money theme favours finding buyers and making deals over simply maintaining a fixed book of work. Cash can arrive unevenly when the fees depend on new sales.','정해진 업무를 유지하기보다 구매자를 찾고 거래하는 일이 사업 재물의 중심입니다. 새 판매에 수입이 달리면 수금의 간격도 달라질 수 있습니다.')
 :p.hiddenMoney.length?pair(`The chart gives a small income clue connected with ${joinHiddenAreas(hiddenAreas)||'other parts of life'}, but it does not show how sales will become paid income. Check customer demand, fees and delivery costs before relying on this route.`,`차트에서 ${joinHiddenAreas(hiddenAreasKo)||'생활의 다른 영역'}과 연결된 작은 수입 단서가 보이지만, 판매가 실제 수입으로 이어지는 방식까지 보여주지는 않습니다. 이 경로에 의존하기 전에 고객 수요와 수수료, 제공 비용을 확인하세요.`)
 :pair('The checked chart does not give a clear direct business money route. Business suitability and earning power should therefore stay separate in this reading.','확인한 사주에서 직접적인 사업 재물 통로가 분명하지 않습니다. 사업 방식의 적성과 돈 버는 힘은 나누어 풀이합니다.')
 if(area==='career')return steady&&variable?pair('Your income pattern has two routes: regular pay or repeat work, and additional income from projects or new customers. Both kinds of income sign are visible in your chart. When a job offers a base rate plus a fee, check which part you still receive if the sale falls through.','수입 통로는 정기 급여·반복 업무와 프로젝트·새 고객을 통한 추가 수입으로 나뉩니다. 한 가지 고정된 돈벌이보다 두 방식이 함께 나타납니다.')
 :steady?pair('Regular pay and dependable repeat work are your clearer income pattern. A role with defined hours and duties makes that pattern easier to evaluate.','정기 급여와 꾸준한 반복 업무가 더 분명한 수입 방식입니다. 시간과 담당이 정해진 자리에서 그 방식을 판단하기 쉽습니다.')
 :variable?pair('Customer-facing or project-based income stands out more than a purely fixed routine. Your income question is closely tied to access to buyers and control over the terms of the work.','고정된 일상만으로 버는 방식보다 고객이나 프로젝트를 통한 수입이 더 두드러집니다. 구매자를 만날 기회와 업무 조건을 정할 권한이 수입 질문에 중요합니다.')
 :area==='career'&&!steady&&!variable&&hiddenSteady&&hiddenVariable?pair(`Your chart has faint signs of both steady pay and customer or project income. They appear around ${joinHiddenAreas(hiddenAreas)}. The clues are too limited to choose one route, so compare actual pay, hours and costs.`,`명식에는 정기 급여와 고객·프로젝트 수입의 희미한 단서가 함께 있습니다. ${joinHiddenAreas(hiddenAreasKo)}와 연결되지만 어느 쪽이 더 나은 통로인지 정할 만큼 강하지는 않습니다. 실제 보수와 시간, 비용을 비교하세요.`)
 :hiddenSteady&&hiddenVariable?pair(`The chart gives small clues toward both regular pay and customer or project income${hiddenAreas.length?`, connected with ${joinHiddenAreas(hiddenAreas)}`:''}. These are possibilities, not an income forecast.`,`차트에서 정기 급여와 고객·프로젝트 수입 양쪽의 작은 단서가 보입니다${hiddenAreasKo.length?`. ${joinHiddenAreas(hiddenAreasKo)}와 연결됩니다`:''}. 가능한 경로이지 예상 수입은 아닙니다.`)
 :hiddenSteady?pair(`The chart offers a limited clue toward regular pay${hiddenAreas.length?`, tied to ${joinHiddenAreas(hiddenAreas)}`:''}. Treat it as a possible route, not a pay forecast; compare actual salary, hours and work costs with independent work.`,`명식은 정기 수입 쪽에 제한적인 단서를 보여 줍니다${hiddenAreasKo.length?`. 확인된 위치는 ${joinHiddenAreas(hiddenAreasKo)}입니다`:''}. 예상 수입이 아니라 가능한 경로이므로 독립 업무와 비교할 때 실제 급여와 근무 시간, 업무 비용을 살펴보세요.`)
 :hiddenVariable?pair(`The chart offers a limited clue toward customer or project income${hiddenAreas.length?`, linked to ${joinHiddenAreas(hiddenAreas)}`:''}. Treat it as a possible route, not a pay forecast; check actual fees, costs and customer demand before relying on it.`,`명식은 고객·프로젝트 수입 쪽에 제한적인 단서를 보여 줍니다${hiddenAreasKo.length?`. 확인된 위치는 ${joinHiddenAreas(hiddenAreasKo)}입니다`:''}. 예상 수입이 아니라 가능한 경로이므로, 이에 의존하기 전에 실제 수수료와 비용, 고객 수요를 확인하세요.`)
 :p.hiddenMoney.length?pair('The chart does not show a clear route to income, so it cannot choose salary over business or predict which would pay more. Compare real pay, costs and demand.','차트에서 분명한 수입 통로가 보이지 않아 급여와 사업 중 하나를 고르거나 어느 쪽이 더 벌지 예측할 수 없습니다. 실제 보수와 비용, 수요를 비교하세요.')
 :pair(`Your chart doesn't favour a salary over project fees or the other way around. Your birth month points to ${workTask(p)}. For one such task, work out what an employer pays for all the hours involved, then do the same for a project fee after costs.`,'확인한 글자에서 직접적인 수입 방식은 분명하지 않습니다. 특정 돈벌이 통로보다 맞는 업무와 책임에 더 무게를 둡니다.')
 return steady&&variable?pair('Your money pattern combines a steady base with income from new customers or deals. Relying on only one of those routes would leave out part of the reading.','꾸준한 기반 수입과 새 고객·거래의 수입이 함께 나타납니다. 한쪽 통로만 보면 재물 풀이의 일부가 빠집니다.')
 :steady?pair('Steady pay, repeat customers and manageable ongoing duties form the clearest money pattern in your chart.','꾸준한 급여와 단골 고객, 감당할 수 있는 반복 업무가 명식에서 가장 분명한 재물 방식입니다.')
 :variable?pair('New customers, deals and work with changing fees form the clearest money pattern in your chart. A promising deal still needs to turn into paid work.','새 고객과 거래, 수입이 달라지는 일이 명식에서 가장 분명한 재물 방식입니다. 좋은 제안도 실제 대금을 받는 일로 연결되어야 합니다.')
 :p.hiddenMoney.length?pair(`The chart gives a smaller income clue connected with ${joinHiddenAreas(hiddenAreas)||'your skills, support or responsibilities'}. Treat it as a possibility and check the pay, costs and duties before relying on it.`,`차트에서 ${joinHiddenAreas(hiddenAreasKo)||'기술·지원·책임'}과 연결된 작은 수입 단서가 보입니다. 가능성으로만 보고 의존하기 전에 보수와 비용, 책임을 확인하세요.`)
 :pair('The available chart does not establish a direct money pattern. That is not a prediction of poverty or low income; the reading does not invent a money theme that is absent.','확인한 정보에서 직접적인 재물 방식을 정할 수 없습니다. 가난하거나 수입이 적다는 예측이 아니며 없는 재물 주제를 만들어 넣지 않습니다.')
}

function moneyBasis(p:InterpretationPlan['primary'],plain=false):Passage{
 const positions=[...new Set(p.visibleMoney.map(x=>x.position))]
 const name:Record<string,[string,string]>={month:['work and everyday responsibilities','일과 일상 책임'],day:['private commitments','개인적인 약속'],year:['wider contacts','주변 인맥'],hour:['future plans','앞으로의 계획']}
 if(!plain){
  if(positions.length)return pair(`Your money themes appear in these areas: ${positions.map(x=>name[x][0]).join('; ')}. Look at the people, promises and costs involved there when judging a new source of income.`,`재물 주제는 ${positions.map(x=>name[x][1]).join('·')}과 연결됩니다. 새 수입을 판단할 때 그 영역의 사람과 약속, 비용을 함께 봅니다.`)
  return p.hiddenMoney.length?pair('The chart does not show a clear income route through the main work pattern. Smaller clues may connect with your wider contacts or responsibilities, so check the real terms before relying on them.','주된 업무 방식에서 분명한 수입 통로는 보이지 않습니다. 주변 인맥이나 책임과 연결된 작은 단서가 있을 수 있으니 실제 조건을 확인한 뒤 판단하세요.'):pair('The checked parts do not show a direct money sign, so this reading focuses more on work style than on naming an income route.','확인한 부분에 직접적인 재물 표시가 없어 특정 수입 통로보다 업무 방식에 초점을 둡니다.')
 }
 const hiddenPositions=[...new Set(p.hiddenMoney.map(x=>x.position))]
 if(positions.length||hiddenPositions.length)return pair(`${positions.length?`The chart's clearest income clues connect with ${positions.map(x=>name[x][0]).join(' and ')}`:'The main work pattern does not show a clear income clue'}${hiddenPositions.length?`; smaller clues connect with ${hiddenPositions.map(x=>name[x][0]).join(' and ')}`:''}. Check the people, agreements and costs involved before relying on a new income source.`,`${positions.length?`분명한 수입 단서는 ${positions.map(x=>name[x][1]).join('·')}과 연결됩니다`:'주된 업무 방식에서 분명한 수입 단서는 보이지 않습니다'}${hiddenPositions.length?`; 작은 단서는 ${hiddenPositions.map(x=>name[x][1]).join('·')}과 연결됩니다`:''}. 새 수입에 의존하기 전에 관련된 사람과 약속, 비용을 확인하세요.`)
 return p.hiddenMoney.length?pair('The chart does not show a clear income route through the main work pattern. Smaller clues may connect with your wider contacts or responsibilities, so check the real terms before relying on them.','주된 업무 방식에서 분명한 수입 통로는 보이지 않습니다. 주변 인맥이나 책임과 연결된 작은 단서가 있을 수 있으니 실제 조건을 확인한 뒤 판단하세요.'):pair('The checked parts do not show a direct money sign, so this reading focuses more on work style than on naming an income route.','확인한 부분에 직접적인 재물 표시가 없어 특정 수입 통로보다 업무 방식에 초점을 둡니다.')
}

/** Long periods use their own calculated boundaries, not an annual reference or a fabricated event date. */
export function customerPeriod(plan:InterpretationPlan,index:number):Passage[]{
 const cycle=plan.selectedCycles[index], g=LANGUAGE[cycle.stemGod], inner=LANGUAGE[cycle.branchGod]
 const workTheme=publicRoleLabel(plan.primary.monthStemGod),previousCycle=plan.selectedCycles[index-1],cycleContrast=previousCycle
  ?`Compared with ${previousCycle.ganzi}, this cycle shifts the longer-period emphasis from ${LANGUAGE[previousCycle.stemGod].name.en} to ${g.name.en}; the public work role still carries ${workTheme.en}.`
  :`Your public work role carries ${workTheme.en}. This longer cycle adds ${g.name.en}${cycle.stemGod!==cycle.branchGod?` and ${inner.name.en} in daily life`:''}.`
 const start=new Date(cycle.start).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}),end=cycle.next?new Date(cycle.next).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}):null
 const lines=[pair(`Around ${start}${end?` to around ${end}`:''}: a chapter about ${g.name.en}${cycle.stemGod!==cycle.branchGod?`, with ${inner.name.en} shaping everyday life`:''}. Cycle start dates are estimates and can differ across calculation conventions.`,`약 ${cycle.start.slice(0,7)}${cycle.next?`부터 약 ${cycle.next.slice(0,7)}까지`:''}는 ${g.name.ko}의 시기입니다. 대운 시작 시점은 계산 기준에 따라 달라질 수 있는 근사치입니다.${cycle.stemGod!==cycle.branchGod?` 일상에는 ${inner.name.ko}도 함께 나타납니다.`:''}`),pair(`${cycleContrast} ${PERIOD_VOICE[cycle.stemGod].lead.en}`,`${previousCycle?`${previousCycle.ganzi} 대운과 비교하면 긴 흐름의 중심이 ${LANGUAGE[previousCycle.stemGod].name.ko}에서 ${g.name.ko}으로 옮겨갑니다.`:`겉으로 맡는 업무의 중심은 ${workTheme.ko}입니다. 이 긴 흐름에는 ${g.name.ko}${cycle.stemGod!==cycle.branchGod?`와 일상의 ${inner.name.ko}`:''}이 더해집니다.`} ${PERIOD_VOICE[cycle.stemGod].lead.ko}`),pair(`The money side of this chapter: ${g.money.en}`,`이 시기의 재물: ${g.money.ko}`),pair(`In close relationships during this chapter: ${inner.love.en}`,`이 시기의 가까운 관계: ${inner.love.ko}`)]

 for(const {pillar,index:position} of availablePillars(plan.first).filter(c=>c.index===1||c.index===2)){
  const observed=pairObservation(cycle.ganzi,pillar.pillar.ganzi,'Cycle / birth '+POSITION[position])
  if(observed.found.some(p=>['沖','刑','害','破'].includes(p.type)))lines.push(pair(`This longer period puts ${g.name.en} into tension with your ${position===1?'home and relationship side':'work side'}. Review which existing ${position===1?'private promises':'duties'} can fit alongside this demand.`,`긴 흐름의 ${g.name.ko}이 ${position===1?'가정과 관계':'업무'}의 방식과 부딪힙니다. 기존 ${position===1?'사적인 약속':'업무'} 중 이 요구와 함께 감당할 수 있는 것을 확인합니다.`))
 }
 lines.push(g.pressure)
 return lines.map(clone)
}

export function bundleNarrative(plans:{complete:InterpretationPlan;compatibility:InterpretationPlan;annual:InterpretationPlan}):Passage[]{
 const p=plans.complete.primary,b=plans.compatibility.partner!,y=plans.annual.annual[0],m=LANGUAGE[p.monthStemGod],year=LANGUAGE[y.god]
 const sharedPressure=plans.annual.months.filter(point=>['day','month'].every(pos=>point.comparisons.some(c=>c.position===pos&&c.patterns.some(t=>['沖','刑','害','破'].includes(t.type)))))
 const workChange=plans.annual.months.filter(point=>point.comparisons.some(c=>c.position==='month'&&c.patterns.some(t=>['沖','刑','害','破'].includes(t.type))))
 const labels=(rows:typeof sharedPressure)=>rows.map(r=>new Date(r.date+'T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})).join(', ')
 const koLabels=(rows:typeof sharedPressure)=>rows.map(r=>Number(r.date.slice(5,7))+'월').join('·')
 const needsMatch=sharedCareNeed(p.dayBranch,b.dayBranch)
 return [
  pair(`Your chart links work and relationships through shared time: the public work pattern is ${m.name.en}, while your private-life need is ${RELATIONSHIP_PROFILES[p.dayBranch].need}. Taking on a larger role may affect both, but the chart does not say that it must.`,`이 명식에서 일과 관계는 함께 쓰는 시간으로 연결됩니다. 업무의 바깥 역할은 ${m.name.ko}, 사적인 관계에서 필요한 것은 ${NEED[p.dayBranch]}입니다. 더 큰 역할을 맡으면 둘 다 영향을 받을 수 있지만, 반드시 그렇다고 단정하지 않습니다.`),
  pair(`In ${plans.annual.referenceYear}, the annual theme ${year.name.en} ${y.god===p.monthStemGod?'repeats':'differs from'} your natal work theme. ${sharedPressure.length?`The clearest overlap is work and private-life friction in ${labels(sharedPressure)}.`:workChange.length?`Work changes stand out in ${labels(workChange)}, without a matching private-life friction signal.`:'The checked months show no shared work-and-private-life friction.'} These are separate timing comparisons, not predicted events.`,` ${plans.annual.referenceYear}년의 연간 주제 ${year.name.ko}은 타고난 업무 주제와 ${y.god===p.monthStemGod?'같습니다':'다릅니다'}. ${sharedPressure.length?`${koLabels(sharedPressure)}에는 업무와 사적인 관계의 마찰이 가장 뚜렷하게 겹칩니다.`:workChange.length?`${koLabels(workChange)}에는 업무 변화가 두드러지지만 사적인 관계의 마찰이 함께 계산되지는 않습니다.`:'확인한 달에서 업무와 사적인 관계의 마찰이 함께 나타나지 않습니다.'} 이는 시기 비교이며 사건 예측은 아닙니다.`),
  pair(`${needsMatch?'You and your partner share a private-life need':'You and your partner have different private-life needs'}: you value ${RELATIONSHIP_PROFILES[p.dayBranch].need}; your partner values ${RELATIONSHIP_PROFILES[b.dayBranch].need}. Even when one need matches, your charts describe two different people.`,` ${needsMatch?'본인과 상대방은 사적인 관계에서 비슷한 필요를':'본인과 상대방의 사적인 관계에서 필요한 점은 다릅니다'}. 본인은 ${NEED[p.dayBranch]}, 상대방은 ${NEED[b.dayBranch]}을 원합니다. 한 가지 필요가 같아도 두 사람의 사주 전체가 같은 것은 아닙니다.`),
 ].map(clone)
}

const QUESTION_ACTIONS:Record<string,Passage>={
 personality:pair('Compare your personal needs with the role you are most often asked to play at work.','개인적으로 필요한 것과 직장에서 자주 요구받는 역할을 비교합니다.'),
 social:pair('Notice when a strength you choose to use turns into a duty others expect you to carry.','스스로 발휘하고 싶은 강점이 남들이 당연히 맡기는 의무로 바뀌는 지점을 살핍니다.'),
 'everyday-pace':pair('Use a familiar day to compare your preferred pace with the demands actually placed on you.','익숙한 하루를 떠올리며 원하는 속도와 실제로 요구받는 일을 비교합니다.'),
 'visible-elements':pair('Read the element picture as a description of themes, rather than a list of things to buy or avoid.','기운의 분포는 사거나 피해야 할 물건의 목록이 아니라 특징을 설명하는 그림으로 봅니다.'),
 'two-styles':pair('Let each person describe one situation that felt different to them before deciding what it meant.','같은 상황을 서로 어떻게 다르게 느꼈는지 각자 말한 뒤 의미를 판단합니다.'),
 'two-directions':pair('Ask each person separately what they receive from the connection and what feels demanding.','관계에서 무엇을 얻고 무엇을 부담으로 느끼는지 각자에게 따로 물어봅니다.'),
 'close-conversation':pair('Ask whether the other person wants an answer, practical help or time to be heard.','상대가 해결책과 실제 도움, 이야기를 들어줄 시간 중 무엇을 원하는지 물어봅니다.'),
 'chart-patterns':pair('Recall one recent moment of closeness and one recurring task. Discuss what each of you needed in those two different situations.','최근 가까웠다고 느낀 순간 하나와 반복되는 일 하나를 떠올리고, 각 상황에서 서로 무엇을 필요로 했는지 나누어 봅니다.'),
 'support-each-other':pair('Discuss whose work or private responsibilities are changing in the same year.','같은 해에 누구의 업무나 개인적인 책임이 달라지는지 함께 이야기합니다.'),
 'shared-week':pair('Agree on one difference in time, money or responsibility that both people can describe clearly.','시간과 돈, 책임 중 서로 분명하게 설명할 수 있는 차이 하나를 함께 정리합니다.'),
 'annual-connections':pair('Compare temporary pressure this year with the kind of care you usually want in a relationship.','올해의 일시적인 부담과 평소 관계에서 원하는 배려를 비교합니다.'),
 'annual-cycle-context':pair('Read each listed opening with its stated conditions and the monthly explanation before making a commitment.','약속을 정하기 전에 표시된 기회의 조건과 월별 설명을 함께 읽습니다.'),
 'annual-plan':pair('Match the named caution to an actual task or agreement instead of avoiding an entire month.','달 전체를 피하기보다 설명한 주의점을 실제 업무나 약속과 연결해 봅니다.'),
}
