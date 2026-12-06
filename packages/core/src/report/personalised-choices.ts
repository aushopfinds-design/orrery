/** Editorial examples from observed roles; never new calculation or event rules. */
import type { InterpretationPlan } from './interpretation-plan.ts'
import { pair, WORKING_LANGUAGE as WORDS, type Passage } from './purchase-language.ts'
import { CARE_NEED } from './relationship-needs.ts'
import { RELATIONSHIP_PROFILES } from './reading-profiles.ts'
type Subject=InterpretationPlan['primary']
const TASKS:Record<string,Passage>={
 比肩:pair('owning a specialist assignment from start to finish','전문 업무를 처음부터 끝까지 맡는 일'),
 劫財:pair('negotiating a shared project or bringing in work through contacts','공동 프로젝트를 협상하거나 인맥으로 업무를 연결하는 일'),
 食神:pair('making, teaching or delivering something to a dependable standard','만들거나 가르치거나 일정한 품질로 제공하는 일'),
 傷官:pair('diagnosing a problem and improving the method or explaining the solution','문제를 찾아 방법을 개선하거나 해결책을 설명하는 일'),
 正財:pair('managing repeat customers, stock, schedules or ongoing accounts','단골 고객과 재고, 일정, 지속 거래를 관리하는 일'),
 偏財:pair('finding buyers, developing accounts or opening a sales channel','구매자를 찾고 고객을 키우거나 판매 경로를 여는 일'),
 正官:pair('leading a defined team or maintaining professional standards','담당 팀을 이끌거나 전문 기준을 지키는 일'),
 偏官:pair('taking charge of a difficult deadline or resolving an urgent problem','어려운 기한을 책임지거나 긴급 문제를 해결하는 일'),
 正印:pair('training others, documenting a method or giving dependable guidance','교육과 방법의 문서화, 믿을 수 있는 안내를 제공하는 일'),
 偏印:pair('researching a narrow problem or developing a specialist solution','좁은 문제를 연구하거나 전문적인 해결책을 만드는 일'),
}
export function workTask(p:Subject):string{return TASKS[p.monthStemGod].en}
const LIFE_CAREER_DIRECTIONS:Record<string,string>={
 比肩:'specialist or technical roles',劫財:'partnerships, negotiation or project coordination',食神:'craft, teaching or production',傷官:'design, product improvement or problem-solving',正財:'operations, account service or resource planning',偏財:'sales, business development or client growth',正官:'team leadership or standards-focused roles',偏官:'technical operations or deadline-led project roles',正印:'training, education or research',偏印:'specialist research, analysis or advisory work',
}
export function roleChoice(p:Subject, simpleEnglish=false, lifeReading=false):Passage{
 const visible=TASKS[p.monthStemGod],daily=TASKS[p.monthBranchGod]
 if(lifeReading){
  const direction=LIFE_CAREER_DIRECTIONS[p.monthStemGod]
  return p.monthStemGod===p.monthBranchGod
   ?pair(`Your chart points toward ${direction}, especially work such as ${visible.en}. Because this work theme repeats in your chart, a role with clear duties and ownership should fit better than an unrelated catch-all job.`,`명식은 ${direction} 쪽을 가리키며, 특히 ${visible.ko} 같은 업무가 어울립니다. 같은 업무 주제가 반복되므로 관련 없는 일을 모두 맡는 자리보다 담당과 권한이 분명한 역할이 더 잘 맞습니다.`)
   :pair(`Your strongest fit combines ${direction} with ${LIFE_CAREER_DIRECTIONS[p.monthBranchGod]}. In practice, this can mean ${visible.en}. It can also include ${daily.en}. Look for a role that gives both parts time and clear responsibility. If one takes over, the job may use only half of your work strengths.`,`가장 잘 맞는 방향은 ${direction}과 ${LIFE_CAREER_DIRECTIONS[p.monthBranchGod]}을 함께 쓰는 일입니다. 실제로는 ${visible.ko} 업무가 포함될 수 있습니다. ${daily.ko} 업무도 맡을 수 있습니다. 두 부분에 시간과 책임이 분명한 역할을 찾으세요. 한쪽이 대부분을 차지하면 업무 강점의 절반만 쓰게 될 수 있습니다.`)
 }
 return p.monthStemGod===p.monthBranchGod
 ?pair(`A good career fit includes work such as ${visible.en}. Both sides of your birth-month pattern repeat this preference, so ${simpleEnglish?'a clear role with defined duties':'a clear remit'} fits better than a title that spreads you across unrelated tasks. These are examples of work, not a fixed list of careers.`,`잘 맞는 직업에는 ${visible.ko} 같은 업무가 포함됩니다. 태어난 달의 겉과 안이 같은 특징을 반복하므로 관련 없는 일을 넓게 맡는 직함보다 담당 범위가 분명한 쪽에 맞습니다. 정해진 직업 목록이 아니라 업무의 예시입니다.`)
 :lifeReading
  ?pair(`Look for a role that makes room for both ${visible.en} and ${daily.en}. If one fills most of your week, the job may not use your full work pattern.`,`본인에게 잘 맞는 일은 ${visible.ko}과 ${daily.ko}을 함께 할 수 있어야 합니다. 한쪽이 주중 대부분을 차지하면 자신의 전체 업무 성향을 쓰기 어려울 수 있습니다.`)
  :pair(`Your best fit combines ${visible.en} with enough time for ${daily.en}. Even a role that uses ${visible.en} can be a poor fit if most of your week is spent on ${daily.en}. This comes from comparing the two different roles in your birth month, not from your job title.`,`본인에게 가장 잘 맞는 일은 ${visible.ko}과 ${daily.ko}을 위한 시간을 함께 담습니다. 겉으로 드러난 역할을 활용하는 직업이라도 한 주 대부분을 일상의 다른 업무에 쓴다면 잘 맞지 않을 수 있습니다. 직업명보다 태어난 달의 서로 다른 두 역할을 비교한 풀이입니다.`)
}
export function businessDivision(p:Subject):Passage{
 const delivery=TASKS[p.monthBranchGod],front=TASKS[p.monthStemGod]
 const output=p.resolution.circuits.some(c=>c.code==='output-to-money')
 const hidden=p.visibleMoney.length===0&&p.hiddenMoney.length>0
 const opening=p.monthStemGod===p.monthBranchGod?pair(`Both work roles emphasise ${front.en}. That gives the business a clear centre, but the repeat does not establish a second strength in operations or finance.`,`업무의 두 역할이 ${front.ko}을 강조합니다. 사업의 중심은 분명하지만 같은 특징의 반복만으로 운영이나 재무에도 별도 강점이 있다고 정하지 않습니다.`):pair(`Your part of the business is clearest in ${front.en}; the work that must still get done includes ${delivery.en}.`,`사업에서 자신의 역할은 ${front.ko}에서 더 분명하고, 실제로 계속 해야 하는 일에는 ${delivery.ko}도 있습니다.`)
 return pair(`${opening.en} ${output?'The chart also connects output with money, making the handover from a finished result to a paying buyer especially relevant.':hidden?'The chart gives less guidance about turning sales into paid income. Being good at delivery does not show how customers will find you or what they will pay.':'The work pattern alone does not establish demand; finding buyers and completing their orders remain separate responsibilities.'} A useful partner would take ownership of a gap in this chain, rather than duplicate your preferred task.`,`${opening.ko} ${output?'결과물과 재물이 연결되어 완성한 결과를 유료 고객에게 넘기는 과정이 특히 중요합니다.':hidden?'차트만으로 판매가 실제 수입으로 이어지는 방식을 알기는 어렵습니다. 일을 잘 해내는 능력만으로 고객을 어떻게 찾고 얼마를 받을지 알 수는 없습니다.':'업무의 특징만으로 수요를 정하지 않습니다. 고객 확보와 주문 완료는 별도 책임입니다.'} 자신의 선호 업무를 반복하는 사람보다 이 과정에서 비어 있는 역할을 책임지는 동업자가 더 유용합니다.`)
}
const REPAIR:Record<string,Passage>={
 space:pair('offer time to think and agree when to return to the conversation','생각할 시간을 주고 다시 이야기할 때를 정하기'),
 autonomy:pair('offer a choice instead of deciding on the other person’s behalf','대신 결정하기보다 선택권을 주기'),
 reliability:pair('name the promise you can keep and follow through','지킬 약속을 구체적으로 말하고 실행하기'),
 attention:pair('give undivided attention before returning to other plans','다른 약속으로 돌아가기 전에 온전히 관심을 주기'),
 listening:pair('listen to the full concern before offering a solution','해결책을 말하기 전에 걱정을 끝까지 듣기'),
}
export function relationshipRepair(a:Subject,b:Subject):Passage{
 const ar=REPAIR[CARE_NEED[a.dayBranch]],br=REPAIR[CARE_NEED[b.dayBranch]]
 const shared=CARE_NEED[a.dayBranch]===CARE_NEED[b.dayBranch]
 const response=shared?pair(`For either of you, a useful first response is to ${ar.en}.`,`두 사람에게 공통으로 도움이 될 첫 대응은 ${ar.ko}입니다.`):pair(`To reach you, your partner could ${ar.en}; to reach your partner, you could ${br.en}.`,`본인에게는 상대가 ${ar.ko}, 상대방에게는 본인이 ${br.ko}로 시작할 수 있습니다.`)
 return pair(`${response.en} For example, imagine a difficult conversation after a long day. ${shared?'The first response can be similar, but each person still needs a turn receiving it.':'Starting with the same response for both of you could miss one person’s need.'} This is an illustration of your compared private-life needs, not an event the chart predicts.`,`먼저 ${response.ko}을 살핍니다. 예를 들어 긴 하루 뒤 어려운 대화를 한다고 생각해 봅니다. ${shared?'첫 대응이 비슷할 수 있지만 두 사람 모두 배려를 받을 차례가 필요합니다.':'두 사람에게 같은 방식으로만 대응하면 한 사람의 필요를 놓칠 수 있습니다.'} 사적인 필요를 비교한 예시이며 일어날 사건을 예측한 것이 아닙니다.`)
}
const PRESSURE_TRIGGER: Record<string,string> = {
 比肩:'Interruptions can put you under pressure when you are responsible for finishing a job on your own.',
 劫財:'A shared project can put you under pressure when two people expect you to deliver different things.',
 食神:'One more order can put you under pressure when the only way to finish on time is to rush the work already promised.',
 傷官:'Being asked to fix the whole process can put you under pressure when you only have time to solve the immediate problem.',
 正財:'A last-minute change can put you under pressure when customers are already relying on the schedule you set.',
 偏財:'A new sales enquiry can put you under pressure when an existing buyer is still waiting for a reply.',
 正官:'Being held responsible for a result can put you under pressure when someone else controls the decision.',
 偏官:'A second urgent deadline can put you under pressure when two people are counting on you to step in first.',
 正印:'Repeated requests for help can put you under pressure when they leave no time to finish your own work.',
 偏印:'Being pressed for an immediate answer can put you under pressure before you have had time to check the cause.',
}
export function personalBoundary(p:Subject):Passage{
 const task=TASKS[p.monthStemGod],privateRole=WORDS[p.dayBranchGod]
 const workRole=WORDS[p.monthStemGod].name,privateName=privateRole.name
 const shared=p.monthStemGod===p.dayBranchGod
 const contrast=shared
  ? pair(`The same pattern appears in your work and private life: ${workRole.en}. The role others rely on may be the very thing you need a break from.`,`일과 사적인 생활에서 모두 ${workRole.ko}이 나타납니다. 남들이 의지하는 역할이 자신에게는 쉬고 싶은 일이 될 수 있습니다.`)
  : pair(`Your work role emphasises ${workRole.en}, while your private-life pattern adds ${privateName.en}. Changing from the work role to the private one may take more than simply leaving the workplace.`,`일에서는 ${workRole.ko}, 사적인 생활에서는 ${privateName.ko}이 나타납니다. 일하는 역할에서 개인적인 역할로 바꾸는 데는 퇴근하는 것 이상의 전환이 필요할 수 있습니다.`)
 return pair(`${PRESSURE_TRIGGER[p.monthStemGod]} Your birth month points to ${workRole.en}. ${contrast.en}`,`이미 하루가 꽉 찼는데도 ${task.ko}을 계속 부탁받는 순간을 떠올려 봅니다. ${contrast.ko} 매일 그렇다고 단정하지 않고 특징을 알아보는 예시로 사용합니다.`)
}
const WORK_BOUNDARIES: Record<string, Passage> = {
 比肩:pair('Keep one block of time for work you own from start to finish. If someone needs you during that time, ask whether their request can wait until the block ends.','처음부터 끝까지 맡은 일을 위한 시간을 확보하세요. 그 시간에 부탁을 받으면 업무를 마친 뒤에 처리할 수 있는지 확인하세요.'),
 劫財:pair('Before taking on a shared project, agree which part you own and who handles the rest. Keep any extra work outside that agreement until the team decides who can take it on.','공동 프로젝트를 맡기 전에 자신의 담당과 나머지 담당을 정하세요. 추가 업무는 누가 맡을지 정한 뒤에 받으세요.'),
 食神:pair('Set a limit on how many jobs or orders you take at once so you can finish them to your usual standard. If another request comes in, offer the next available slot.','평소 품질을 지킬 수 있도록 한 번에 받을 일이나 주문 수를 정하세요. 추가 요청에는 다음 가능한 시간을 제시하세요.'),
 傷官:pair('Agree on what a finished job needs before you start improving the whole process. Set aside changes beyond that agreement for a separate conversation.','방식을 전부 개선하기 전에 이번 일의 완료 기준부터 정하세요. 그 범위를 벗어난 개선은 별도로 이야기하세요.'),
 正財:pair('Set a time when you stop taking on extra account, stock or scheduling work. Keep recurring tasks in that window so they leave time for the rest of your day.','고객 관리나 재고, 일정 업무를 추가로 받는 마감 시간을 정하고 반복 업무를 그 범위에 두세요.'),
 偏財:pair('Set a time when you stop following up new customers or deals. Unless a buyer and a deadline are confirmed, leave new enquiries for your next work block.','새 고객이나 거래의 후속 연락을 끝내는 시간을 정하세요. 구매자와 기한이 확정되지 않은 문의는 다음 업무 시간에 처리하세요.'),
 正官:pair('Accept a new duty after agreeing which decisions are yours and which existing task can move. A clear handover keeps a defined role from turning into responsibility for everything.','새 업무를 맡기 전에 결정할 권한과 미룰 기존 업무를 합의하세요. 담당을 분명히 하면 모든 일을 떠안지 않을 수 있어요.'),
 偏官:pair('Decide which urgent problems need you personally before taking another on. If a second deadline lands at the same time, agree which one comes first and who can cover the other.','새 긴급 업무를 받기 전에 자신이 직접 처리할 문제를 정하세요. 기한이 겹치면 우선순위와 대신 맡을 사람을 합의하세요.'),
 正印:pair('Give training and support a fixed time in your week so you still have room for your own tasks. Outside that time, ask people to keep non-urgent questions for the next session.','교육과 지원 시간을 주간 일정에 정해 두고 자신의 업무 시간도 확보하세요. 급하지 않은 질문은 다음 교육 시간에 받으세요.'),
 偏印:pair('Protect uninterrupted time for the problem you need to think through. If someone brings a second question, set a time to return to it before switching.','깊게 생각해야 할 문제에 집중할 시간을 지키세요. 두 번째 질문을 받으면 바로 바꾸기 전에 다시 볼 시간을 정하세요.'),
}
const RELATIONSHIP_NEEDS_KO: Record<string, string> = {
 子:'어려운 대화 전에 생각할 시간',丑:'작더라도 지켜지는 약속',寅:'두 사람 모두 선택할 수 있는 기회',卯:'친절한 말과 솔직한 답',
 辰:'분명한 결정과 함께 나누는 책임',巳:'사생활과 신뢰, 서로를 이해할 만큼의 정보',午:'따뜻한 관심과 자신의 관심사를 위한 시간',未:'해결책을 듣기 전에 내 이야기를 들어 주는 것',
 申:'실질적인 도움과 함께 이야기를 들어 주는 것',酉:'각자의 취향에 대한 존중',戌:'꾸준한 일상 행동으로 쌓는 신뢰',亥:'재촉받지 않고 감정을 말할 시간',
}
export function workBoundary(p: Subject): Passage {
 return WORK_BOUNDARIES[p.monthStemGod]
}
// First-person boundary requests where the relationship script offers help or leaves the limit implicit.
const BOUNDARY_REQUESTS: Partial<Record<string, string>> = {
 未: 'Could you hear me out before we look for a solution?',
 申: 'Can I tell you what happened first? Then we can work out what to do.',
 午: 'I want to spend time with you. Can we pick a time together and leave one evening for my own plans?',
}
export function personalBoundaryAction(p:Subject):Passage{
 const boundary=workBoundary(p)
 const relationship = RELATIONSHIP_PROFILES[p.dayBranch]
 const request = BOUNDARY_REQUESTS[p.dayBranch] ?? relationship.words
 return pair(`${boundary.en} Your birth day points to ${relationship.need}. With someone close, you could say, "${request}"`,`${boundary.ko} 가까운 관계에서 필요한 점은 ${RELATIONSHIP_NEEDS_KO[p.dayBranch]}입니다. 새 부탁이 이를 밀어낼 수 있다면 맡기 전에 지금 할 일 중 무엇을 미루거나 나눌 수 있는지 물어보세요.`)
}
export function monthlyFit(p:Subject,month:InterpretationPlan['months'][number]):Passage{
 const g=WORDS[month.god],work=WORDS[p.monthStemGod]
 const tension=(position:string)=>month.comparisons.some(c=>c.position===position&&c.patterns.some(t=>['沖','刑','害','破'].includes(t.type)))
 const workPressure=tension('month'),homePressure=tension('day')
 const area=workPressure&&homePressure?pair('both your working arrangements and private commitments','업무 방식과 사적인 약속 모두'):workPressure?pair('your working arrangements','업무 방식'):homePressure?pair('your private commitments','사적인 약속'):pair('neither work nor private life through a direct friction pattern','직접적인 마찰 관계로는 업무와 사적인 생활 어느 쪽도')
 return pair(`Compared with your usual emphasis on ${work.name.en}, this month ${month.god===p.monthStemGod?`repeats ${g.name.en}; the familiar demand may take up more of your attention`:`adds ${g.name.en}, so the new demand needs a place alongside your normal work`}. ${workPressure||homePressure?`The direct adjustment concerns ${area.en}.`:''}`,`평소 업무의 ${work.name.ko}과 비교하면 이번 달은 ${month.god===p.monthStemGod?`${g.name.ko}이 반복되어 익숙한 요구에 더 신경을 쓸 수 있습니다`:`${g.name.ko}이 더해져 기존 업무 안에서 새 요구를 담을 자리를 살핍니다`}. ${workPressure||homePressure?`직접 조정할 부분은 ${area.ko}입니다.`:''}`)
}
