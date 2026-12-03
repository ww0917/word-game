// The word list Sparkchain plays with: common English words, 3 to 8 letters long, written out
// by hand for this game. The list is the game's whole vocabulary: a guess only counts when it is
// in here. Words are grouped by their first letter so the list stays easy to extend.
const WORD_TEXT = [
  // A
  'able about above absent accept access across action active actor acute adapt admit adopt adult advice advise afraid after again agent agree ahead alarm album alert alike alive allow almost alone aloud alpha altar amend among amount anchor ancient anger angle angry animal answer antique anxious apart apple apply april area argue arise armed around arrange arrest arrive arrow aside asleep aspect assess asset assign assist assume athlete atlas atom attach attack attempt attend august aunt author autumn avenue average avoid awake award aware away awful',
  // B
  'baby back bacon badge bag bake balance ball band bank bar bare bark barn base basic basket bath battle bay beach beam bean bear beard beast beat beauty become bed bee beef beer before begin behave behind being belief bell belong below belt bench bend benefit berry beside best bet better beyond big bike bill bind bird birth bit bite black blade blame blank blast blaze bleed blend bless blind block blood bloom blow blue board boat body boil bold bolt bomb bond bone book boost boot border borrow boss both bother bottle bottom bound bowl box boy brain branch brave bread break breath breeze brick bridge brief bright bring broad broken brook brother brown brush bubble bucket budget build bulb bulk bull bump bunch burn burst bury bus bush business busy but butter button buy buyer buzz',
  // C
  'cabin cable cage cake call calm camera camp canal cancel cancer candle canvas cap capital captain capture car carbon card care career careful carpet carry cart case cash cast castle cat catch cattle cause cease ceiling cell cent center century cereal certain chain chair chalk chance change chaos chapter charge charity chart chase cheap check cheese chef chest chicken chief child choice choose chop church circle citizen city civil claim class clean clear clerk clever click client climate climb clock close cloth cloud club coach coast coat code coffee coin cold collapse collar collect college color column combat come comedy comfort comic command comment common company compare compete complete complex compose compound computer concept concert conclude condition conduct confess confirm conflict congress connect consent consider consist constant contact contain content contest context control cook cool cope copy core corn corner correct cost cotton couch could count county couple courage course court cousin cover crack craft crash crazy cream create credit creek crew crime crisis crisp critic crop cross crowd crown crucial cruel cruise crush cry culture cup cure curious current curtain curve custom cut cycle',
  // D
  'dad daily dairy damage dance danger dare dark data date daughter dawn day dead deal dear death debate debt decade decide deck declare deep deer defeat defend define degree delay deliver demand dense deny depart depend deposit depth deputy derive describe desert design desk despite detail detect develop device devote diagram dial diamond diary dice die diet differ difficult dig digital dinner direct dirt dirty disagree discover discuss disease dish dismiss display distance distinct dive divide doctor dog doll domain donate door double doubt down dozen draft drag drain drama draw dream dress drift drink drive drop drum dry duck due dull dump dust duty',
  // E
  'each eager eagle early earn earth ease east easy eat echo edge edit educate effect effort egg eight either elbow elder elect elegant element elephant else email embark ember emerge emotion employ empty enable end enemy energy engage engine enjoy enough enter entire entry envelope equal equip error escape essay essential estate estimate ethics even evening event every evidence evil exact exam example exceed except exchange excite excuse exercise exhaust exhibit exist exit expect expense expert explain explode export expose express extend extra extreme eye',
  // F
  'face fact factor fail fair faith fall false family famous fancy far farm fashion fast fat fate father fault favor fear feather feature february federal fee feed feel fellow fence fever few fiction field fierce fight figure file fill film final finance find fine finger finish fire firm first fish fit fitness fix flag flame flash flat flavor flee fleet flesh flight float flood floor flour flow flower fluent fly focus fog fold folk follow food fool foot for force forest forget fork form formal former forth fortune forward found frame free freeze frequent fresh friend from front frost fruit fuel full fun function fund funny future',
  // G
  'gain galaxy gallery game gap garage garden garlic gas gate gather gay gear gender general gentle genuine gesture get ghost giant gift girl give glad glass global glory glove glow goal goat god gold golf good govern grab grace grade grain grand grant grape graph grasp grass grateful gray great green greet grief grin grind grip grocery ground group grow growth guard guess guest guide guilt guitar gun guy',
  // H
  'habit hair half hall hand handle hang happen happy harbor hard harm harvest hat hate have hawk hay hazard head heal health hear heart heat heaven heavy height hello helmet help hence her herb here hero hidden high hill hint hire his history hit hobby hold hole holiday hollow home honest honor hope horizon horn horse hospital host hotel hour house however huge human humor hunt hurry hurt husband',
  // I
  'ice icon idea ideal identify idle ignore ill image imagine impact import improve inch income increase indeed index indicate indoor industry infant inform injury inner input insect inside insight insist inspire install instance instead instrument insult intact intake integer intend intense interact interest internal internet interval invent invest invite involve iron island issue item itself',
  // J
  'jacket jail january japan jazz jeans jet jewel job join joint joke journal journey joy judge juice july jump june junior jury just justice justify',
  // K
  'keen keep key kick kid kill kind king kingdom kiss kitchen kite knee knife knock know known',
  // L
  'lab label labor lack ladder lady lake lamp land language lap large largely laser last late laugh launch law layer lazy lead leaf league learn leather leave lecture left leg legal lemon lend length lens less lesson let letter level library license lid life lift light like likely limit line link lion lip liquid list listen little live load loan local locate lock log lone long look loose lose loss lost lot loud love low lower luck luggage lunch',
  // M
  'machine mad magazine magic mail main major make male mall man manage manner many map march margin mark market marriage married marry mask mass master match mate math matter may maybe mayor meal mean measure meat media medical meet melody member memory mental mention menu mercy mere merge merit mess metal method middle might mild mile milk mill mind mine minor minute mirror miss mistake mix mode model modern modest moment money monitor monkey month mood moon moral more morning most mother motion motor mount mouse mouth move movie much mud multiple muscle museum music must mutual my',
  // N
  'nail name narrow nation native natural nature near neat neck need needle negative neglect neighbor neither nerve nest net network neutral never new news next nice night nine no noble nobody nod noise none noon nor normal north nose note nothing notice notion novel now nuclear number nurse nut',
  // O
  'oak object observe obtain obvious occasion occupy ocean october odd off offer officer official often oil old on once one only open opera opinion opponent option or orange orbit order ordinary organ origin other our out outcome outer outfit outline output outside oven over owe own owner',
  // P
  'pace pack page pain paint pair palace pale pan panel paper parade parent park part party pass past path patient pattern pause pay peace peak peanut pearl pen pencil people pepper perfect perform perhaps period permit person pet phase phone photo phrase physical piano pick picture piece pig pilot pin pink pioneer pipe pitch place plain plan plane planet plant plastic plate play pleasant please plenty plot plug plus pocket poem poet point polar police policy polite pond pool poor pop popular port pose position possible post pot potato pound pour powder power praise pray precise predict prefer prepare present press pressure pretty prevent price pride priest prime prince print prior prison private prize probably problem proceed process produce product profile profit program progress project promise prompt proof proper property propose protect proud prove provide public pull pulse pump punch pupil pure purpose push put',
  // Q
  'quality quarter queen question quick quiet quit quite',
  // R
  'race radio rail rain raise range rank rapid rare rate rather raw ray reach read ready real reason rebel recall receive recent recipe record recover red reduce refer reflect reform refuse regard region regret regular rehearse reign relax release relief rely remain remark remember remind remote remove rent repair repeat replace reply report require rescue research reserve resign resist resolve resort resource respect respond rest result return reveal revenue review reward rice rich ride right ring rise risk river road roast rock rocket role roll roof room root rope rose rough round route row royal rub rude rug rule run rural rush',
  // S
  'sad safe sail salad sale salt same sample sand save say scale scan scare scene scheme school science score scout scrap screen screw sea seal search season seat second secret section sector secure see seed seek seem select sell send sense sentence separate series serious serve session set settle seven several severe shade shadow shake shall shame shape share sharp she sheep sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shower shut shy sick side sigh sight sign signal silent silk silly silver similar simple since sing single sink sir sister sit site six size skate sketch ski skill skin skirt sky sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap snow soap soccer social sock soft soil solar solid solve some son song soon sorry sort soul sound soup source south space spare speak special speed spell spend sphere spill spin spirit split spoke sport spot spray spread spring square squeeze stable staff stage stair stand star start state station stay steady steak steal steam steel steep steer stem step stick still stir stock stomach stone stop store storm story stove straight strange stream street stress stretch strict strike string strip stroke strong struggle student studio study stuff style subject submit success such sudden suffer sugar suggest suit summer sun super supply support sure surface surge surprise surround survey survive suspect sustain swear sweep sweet swim swing switch symbol system',
  // T
  'table tackle tail take tale talent talk tall tank tape target task taste tax tea teach team tear tell temple ten tend tennis tent term test text than thank that the their them then theory there these they thick thin thing think third this those though thought thousand threat three throat through throw thumb thursday thus ticket tide tie tight time tin tiny tip tire title toast today toe together toilet tomato tomorrow ton tone tongue tonight too tool tooth top topic total touch tough tour toward towel tower town toy trace track trade trail train transfer trap travel tray tread treat tree trend trial tribe trick trip troop truck true trust truth try tube tuesday tune turn twelve twenty twice twin two type',
  // U
  'ugly ultimate unable uncle under unfair uniform union unit united universe unless until update upon upper upset urban urge use used useful usual',
  // V
  'vacation valley value van various vary vast vehicle vendor venture verb verse version very vessel veteran via victim victory view village vine vintage violence violet virtual virus visible vision visit visual vital vivid vocal voice volume vote voyage',
  // W
  'wage wait wake walk wall want war warm warn wash waste watch water wave way weak wealth weapon wear weather web wedding week weird welcome well west wet what wheat wheel when where whether which while whisper white who whole whose why wide wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish with within without witness wolf woman wonder wood wool word work world worry worth would wound wrap wrist write wrong',
  // Y
  'yard year yell yellow yes yet yield you young your youth',
  // Z
  'zero zone zoo',
].join(' ');

/** Every word in the list, as a Set for O(1) lookup. */
export const WORDS = new Set(WORD_TEXT.split(' ').filter((word) => word.length >= 3 && word.length <= 8));

/** Words grouped by first letter, for picking candidates fast. */
export const WORDS_BY_START = new Map();
for (const word of WORDS) {
  const first = word[0];
  if (!WORDS_BY_START.has(first)) WORDS_BY_START.set(first, []);
  WORDS_BY_START.get(first).push(word);
}

/** Seed words that start a round: each ends in a common letter so the chain can get going. */
export const SEED_WORDS = ['ember', 'candle', 'rocket', 'garden', 'travel', 'winter', 'silver', 'market', 'bridge', 'planet', 'forest', 'harbor'];
