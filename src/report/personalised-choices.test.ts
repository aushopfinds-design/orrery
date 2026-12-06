import { describe,it,expect } from 'vitest'
import { calculateSaju } from '@orrery/core/saju'
import { answerReportQuestions } from '../../packages/core/src/report-answers.ts'
import { PERSONAL_PROFILES } from '../../packages/core/src/report/reading-profiles.ts'
import { plainReadingText } from '../../packages/core/src/report/reading-text.ts'
import { CATEGORY_SCENARIOS } from './category-catalog.ts'
import { buildInterpretationPlan, bundleInterpretationPlans } from './interpretation-plan.ts'
import { customerNarrative, bundleNarrative } from './purchase-narrative.ts'
import { roleChoice, businessDivision, relationshipRepair, personalBoundary, personalBoundaryAction, monthlyFit } from './personalised-choices.ts'
import { RELATIONSHIP_PROFILES } from './reading-profiles.ts'
const a=calculateSaju(CATEGORY_SCENARIOS[0].first),b=calculateSaju(CATEGORY_SCENARIOS[0].second)
const plan=buildInterpretationPlan('year',a,2026)
describe('r24 chart-specific customer choices',()=>{
 it('uses both observed work roles and changes the answer when only daily work changes',()=>{
  const p=plan.primary,same={...p,monthBranchGod:p.monthStemGod}
  const other={...same,monthBranchGod:p.monthStemGod==='食神'?'偏印':'食神'}
  expect(roleChoice(same).en).toContain('clear remit')
  expect(roleChoice(same,true).en).toContain('clear role with defined duties')
  expect(roleChoice(other).en).toContain('most of your week is spent on')
  expect(roleChoice(other).en).toContain('Even a role that uses')
  expect(roleChoice(other).en).not.toContain('being hired for the first')
  expect(roleChoice(same).en).not.toBe(roleChoice(other).en)
  expect(roleChoice(same).ko).not.toBe(roleChoice(other).ko)
  expect(roleChoice(other,true,true).en).toContain('Your strongest fit combines')
  expect(roleChoice(other,true,true).en).toContain('In practice, this can mean')
  expect(roleChoice(other,true,true).en).toContain('It can also include')
  expect(roleChoice(other,true,true).en).not.toContain('most of your week is spent on')
  expect(roleChoice(same,true,true).en).toContain('Your chart points toward')
  expect(customerNarrative(buildInterpretationPlan('career',a,2026))['two-work-layers'].lines.some(l=>l.en===roleChoice(p).en)).toBe(true)
 })
 it('distinguishes an observed skill-to-sales link from absent outward money',()=>{
  const p=plan.primary
  const linked={...p,resolution:{...p.resolution,circuits:[{code:'output-to-money'}]}} as typeof p
  const hidden={...p,resolution:{...p.resolution,circuits:[]},visibleMoney:[],hiddenMoney:[p.hiddenMoney[0]??{}]} as typeof p
  expect(businessDivision(linked).en).toContain('handover')
  expect(businessDivision(hidden).en).toContain('does not show how customers will find you or what they will pay')
  expect(businessDivision(linked).ko).not.toBe(businessDivision(hidden).ko)
 })
 it('gives each partner the appropriate response without calling shared needs different',()=>{
  const p=plan.primary
  const repair=relationshipRepair({...p,dayBranch:'子'},{...p,dayBranch:'午'})
  expect(repair.en).toMatch(/^To reach you,/)
  expect(repair.en).toContain('time to think');expect(repair.en).toContain('undivided attention')
  expect(relationshipRepair({...p,dayBranch:'未'},{...p,dayBranch:'申'}).en).toContain('first response can be similar')
  expect(relationshipRepair({...p,dayBranch:'午'},{...p,dayBranch:'子'}).en).not.toBe(repair.en)
 })
 it('keeps monthly friction scoped to observed positions and separates repetition from a new theme',()=>{
  const p=plan.primary,m=plan.months[0]
  const neutral={...m,god:p.monthStemGod,comparisons:[]}
  expect(monthlyFit(p,neutral).en).toContain('repeats')
  expect(monthlyFit(p,neutral).en).not.toContain('No direct friction')
  const work={...neutral,comparisons:[{position:'month',patterns:[{type:'沖',detail:'',layer:'branch'}]}]} as typeof m
  expect(monthlyFit(p,work).en).toContain('adjustment concerns your working arrangements')
  expect(monthlyFit(p,work).en).not.toContain('adjustment concerns both')
  const sections=customerNarrative(plan)
  for(let i=1;i<=12;i++)expect(sections['month-'+i].lines.some(l=>l.en.startsWith('Compared with your usual emphasis'))).toBe(true)
 })
 it('makes the temperament boundary depend on private as well as work roles and gives the collection a joint question',()=>{
  const p=plan.primary
  const shared=personalBoundary({...p,dayBranchGod:p.monthStemGod}).en
  expect(shared).toContain('The same pattern appears in your work and private life:')
  expect(shared).not.toContain('while your private-life pattern adds')
  expect(shared).toContain('the very thing you need a break from')
  const different=personalBoundary({...p,dayBranchGod:p.monthStemGod==='正財'?'食神':'正財'}).en
  expect(different).toContain('while your private-life pattern adds')
  expect(different).toContain('more than simply leaving')
  const collection=bundleNarrative(bundleInterpretationPlans(a,b,2026,2026))
  expect(collection[0].en).toContain('shared time')
  for(const passage of [...collection,roleChoice(p),businessDivision(p),personalBoundary(p)]){expect(passage.ko).toMatch(/[가-힣]/);expect(passage.en).not.toMatch(/undefined|NaN/)}
 })
 it('keeps the pressure clue and the reader’s own listening request in the delivered answers',()=>{
  const answers=answerReportQuestions('wellbeing',a,{referenceYear:2026})
  const trigger=answers.find(item=>item.id==='workload-rhythm')!.answer
  expect(trigger).toContain('an existing buyer is still waiting for a reply')
  expect(trigger).toContain('Your birth month points to finding new customers.')
  const need=answers.find(item=>item.id==='support-and-space')!.answer
  expect(need).toContain('being heard before someone offers a solution')
  expect(need).toContain('ask the other person to listen before suggesting a fix.')
 })
 it('ties the Product 06 work boundary to the reader’s chart-specific close-life need',()=>{
  const answers=Object.entries(RELATIONSHIP_PROFILES).map(([dayBranch,profile])=>personalBoundaryAction({...plan.primary,dayBranch}))
  for(const [index,[dayBranch,profile]] of Object.entries(RELATIONSHIP_PROFILES).entries()){
   expect(answers[index].en).toContain(profile.need)
   expect(answers[index].en).toContain('With someone close, you could say, "')
   if (dayBranch === '未') expect(answers[index].en).toContain('Could you hear me out')
   else if (dayBranch === '申') expect(answers[index].en).toContain('Can I tell you what happened first?')
   else if (dayBranch === '午') expect(answers[index].en).toContain('leave one evening for my own plans')
   else expect(answers[index].en).toContain(profile.words)
   expect(answers[index].ko).toMatch(/[가-힣]/)
   expect(dayBranch).toBeTruthy()
  }
  expect(new Set(answers.map(answer=>answer.en)).size).toBe(12)
 })
 it('answers the pressure-response question with the reader’s personal chart tendency and a practical adjustment',()=>{
  const inputs=[...CATEGORY_SCENARIOS.map(s=>s.first),{year:1980,month:3,day:25,hour:0,minute:0,unknownTime:true,gender:'M' as const,timezone:'Asia/Seoul',latitude:37.5665,longitude:126.978}]
  const answers=inputs.map(input=>{
   const chart=calculateSaju(input),profile=PERSONAL_PROFILES[buildInterpretationPlan('wellbeing',chart,2026).primary.dayStem]
   const answer=answerReportQuestions('wellbeing',chart,{referenceYear:2026}).find(item=>item.id==='q-pressure')!.answer
   const pressure=profile.pressure.replace(/^./u,letter=>letter.toLowerCase())
   expect(answer).toContain(`Under pressure, your personal chart links ${profile.focus} with this tendency: ${pressure}`)
   expect(answer).toContain(plainReadingText(profile.balance))
   expect(answer).not.toContain('variety can be energising while too many open commitments')
   return answer
  })
  expect(new Set(answers).size).toBeGreaterThan(2)
  expect(answers.at(-1)).not.toMatch(/ten-year cycle|decade/i)
 })
 it('keeps the new passages usable across four different known and unknown-hour charts',()=>{
  const inputs=[...CATEGORY_SCENARIOS.map(x=>x.first),{year:1980,month:3,day:25,hour:0,minute:0,unknownTime:true,gender:'M' as const,timezone:'Asia/Seoul',latitude:37.5665,longitude:126.978}]
  const choices=new Set<string>()
  for(const input of inputs){
   const chart=calculateSaju(input),year=buildInterpretationPlan('year',chart,2026)
   choices.add(roleChoice(year.primary).en)
   for(const kind of ['complete','career','business','wellbeing','compatibility','year'] as const){
    const sections=customerNarrative(buildInterpretationPlan(kind,chart,2026,b))
    for(const section of Object.values(sections))for(const line of section.lines){
     expect(line.en).not.toMatch(/undefined|NaN|signes|must fit around (.*)must fit around/)
     expect(line.ko).toMatch(/[가-힣]/)
    }
   }
   if(input.unknownTime)expect(year.primary.positions.some(p=>p.position==='hour')).toBe(false)
  }
  expect(choices.size).toBeGreaterThan(2)
 })

})
