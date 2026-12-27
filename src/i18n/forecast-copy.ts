const keys = ['home.forecast.title','home.forecast.highlight','home.forecast.intro','home.forecast.cta','home.forecast.examples','home.forecast.noPayment','home.forecast.unknownTime','buyer.forecast.freeNote','buyer.forecast.period'] as const
const copy = (values: readonly string[]) => Object.fromEntries(keys.map((key, index) => [key, values[index]]))
const baseForecastLocaleCopy = {
  ko: copy(['2027년, 당신에게','어떤 기회가 기다리고 있을까요?','출생 정보를 바탕으로 직업, 재물, 관계를 살펴보는 개인 맞춤 사주 리딩입니다. 무료 미리보기와 운명카드부터 만나보세요.','내 2027년 무료 운세 보기','실제 비교 예시 두 개 보기','무료 미리보기 · 이메일과 결제 불필요','출생 시간을 몰라도 괜찮아요.','무료 미리보기에는 이메일이나 결제가 필요 없어요. 생년월일과 출생지를 입력하세요. 출생 시간을 모르면 모름으로 두세요.','운세 기간']),
  zh: copy(['2027 年','会为你带来什么？','通过依据出生资料的个性化四柱解读，探索事业、财务与关系。先免费预览，并认识你的命运卡。','免费预览我的 2027 运势','查看两个真实计算示例','免费预览 · 无需邮箱或付款','不知道出生时间也可以。','免费预览无需邮箱或付款。输入出生日期和出生地；如果不知道出生时间，可以留为未知。','预测期间']),
  ja: copy(['2027年は','あなたに何をもたらすでしょうか？','出生情報に基づく四柱推命の個人鑑定で、仕事・お金・人間関係を探ってみましょう。無料プレビューと運命カードから始められます。','2027年の無料鑑定を見る','実際に計算した2つの例を見る','無料プレビュー・メールや支払い不要','出生時刻が不明でも大丈夫。','無料プレビューにメールや支払いは不要です。生年月日と出生地を入力し、出生時刻が不明なら不明のままで構いません。','鑑定期間']),
  de: copy(['Was hält 2027','für dich bereit?','Entdecke Arbeit, Geld und Beziehungen mit einer persönlichen Saju-Deutung auf Basis deiner Geburtsdaten. Starte mit der kostenlosen Vorschau und entdecke deine Schicksalskarte.','Kostenlose Vorschau für 2027','Zwei berechnete Beispiele ansehen','Kostenlose Vorschau · Keine E-Mail oder Zahlung nötig','Geburtszeit unbekannt? Kein Problem.','Die kostenlose Vorschau benötigt keine E-Mail und keine Zahlung. Gib dein Geburtsdatum und deinen Geburtsort ein; eine unbekannte Geburtszeit kannst du offenlassen.','Zeitraum der Vorschau']),
  es: copy(['¿Qué te depara','el año 2027?','Explora el trabajo, el dinero y las relaciones con una lectura de Saju basada en tus datos de nacimiento. Empieza con una vista previa gratuita y descubre tu carta del destino.','Mi lectura gratuita de 2027','Ver dos ejemplos calculados','Vista previa gratis · Sin correo ni pago','¿No sabes tu hora de nacimiento? No pasa nada.','La vista previa es gratuita, sin correo ni pago. Introduce tu fecha y lugar de nacimiento; deja la hora como desconocida si no la sabes.','Período de la lectura']),
}

const stepKeys = ['home.forecast.stepsTitle','home.forecast.stepBirth','home.forecast.stepCard','home.forecast.stepReport'] as const
const stepCopy = (values: readonly string[]) => Object.fromEntries(stepKeys.map((key, index) => [key, values[index]]))
export const forecastLocaleCopy = {
  ko: {...baseForecastLocaleCopy.ko, ...stepCopy(['무료 미리보기, 간단한 3단계','출생정보 입력','나의 운명카드','나의 운세 확인'])},
  zh: {...baseForecastLocaleCopy.zh, ...stepCopy(['三步免费预览','输入出生资料','认识命运卡','查看个人运势'])},
  ja: {...baseForecastLocaleCopy.ja, ...stepCopy(['3ステップで無料プレビュー','出生情報を入力','運命カードを見る','自分の運勢を読む'])},
  de: {...baseForecastLocaleCopy.de, ...stepCopy(['Kostenlose Vorschau in 3 Schritten','Geburtsdaten eingeben','Schicksalskarte entdecken','Deine Vorschau lesen'])},
  es: {...baseForecastLocaleCopy.es, ...stepCopy(['Tu vista previa en 3 pasos','Introduce tus datos','Descubre tu carta','Lee tu pronóstico'])},
}
