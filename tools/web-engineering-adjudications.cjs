'use strict';
// One translation-wide exception ledger, consumed by the common compiler.
// Exact WEB ordinals, installed native ordinals; - is explicit implicit grammar,
// ~ is an interpretive rendering with no invented native ownership.
const expand=s=>s.split(',').flatMap(v=>{const[a,b]=v.split('-').map(Number);return Array.from({length:(b??a)-a+1},(_,i)=>a+i)});
const d=s=>s.trim().split('\n').map(line=>{const[english,n,definition,part='phrase']=line.split('|').map(x=>x.trim());return n==='-'||n==='~'?{english,definition,type:n==='~'?'interpretive explanation':'implicit grammar'}:{english,native:expand(n),definition,part};});
module.exports={
'2-john:1:1':d(`0-1|0-1|The writer calls himself the elder, a title of senior leadership; the letter does not give his personal name here.
2|~|To makes the dative recipients explicit in English; Greek has no separate to preposition here.
3|-|The supplies an English article before chosen lady.
4|2|Chosen or elect describes the recipient as belonging to God's people.
5|3|Lady is the addressee; whether an individual woman or a congregation represented as a woman remains a reviewer question.
6|4|And joins her children to the address.|conjunction
7|7|Her refers to the chosen lady.|pronoun
8|5-6|The children may denote her household or members of the represented community; the text does not settle the identification.
9|8|Whom refers to the recipients as objects of the writer's love.|relative grammar
10|9|I explicitly identifies the writer.|pronoun
11|10|Love means caring for the recipients in Christian fellowship.|verb
12|11|In marks the character or sphere of that love.|preposition
13|12|Truth is the shared truth of Christian faith.
14|13|And introduces the wider circle sharing that love.|conjunction
15|14|Not negates the restriction to the writer.|negative grammar
16|15|I is repeated, distinct from the earlier pronoun.|pronoun
17|16|Alone would restrict that love to the writer.
18|17|But introduces the contrasting wider group.|conjunction
19|18|Also includes others in the same love.
20|19|All includes everyone in the described group.
21-23|20-21|Those who have known the truth: a perfect participle describes people whose recognition of it continues.|participle grammar
24-25|22-23|The truth is the second occurrence of the noun, the object of knowing.`),
'2-john:1:2':d(`0,3|0|For the sake of expresses the reason for the writer's love.|preposition
1-2|1-2|The truth is the shared Christian message giving that reason.
4-5|3-4|Which remains is a present participle describing truth as abiding, not a temporary acquaintance.|participle grammar
6|5|In marks where that truth abides.|preposition
7|6|Us includes the writer and fellow believers.|pronoun
8|7|And connects its present presence with the future promise.|conjunction
9|-|It supplies truth as the understood subject of the future verb.
10-11|10|Will be is the future linking verb.|verb grammar
12|8|With marks continuing association.|preposition
13|9|Us is the second first-person plural expression.|pronoun
14|11-13|Into the age is the conventional expression for forever, describing continuing fellowship with the truth.|idiom`),
'2-john:1:3':d(`0|3|Grace is God's favor and help in the greeting.
1|4|Mercy is compassionate help for those in need.
2|-|And joins the three blessings in English; the Greek list has no conjunction between mercy and peace.
3|5|Peace is well-being and harmony in fellowship with God.
4-5|0|Will be is the future promise accompanying the greeting.|verb grammar
6|1|With expresses the presence of these blessings.|preposition
7|2|Us follows the installed first-person plural witness; other editions read you, which is not substituted here.|pronoun
8|6|From identifies the source of the blessings.|preposition
9|7|God is the source named first.
10|-|The is supplied before Father in English.
11|8|Father identifies God in relation to the Son.
12|9|And connects the second source expression.|conjunction
13|10|From is repeated before the Lord Jesus Christ.|preposition
14|-|The is supplied before Lord.
15|11|Lord is the title applied to Jesus in the installed witness.
16|12|Jesus is the personal name.
17|13|Christ is the title Anointed One.
18-19|14-15|The Son identifies Jesus in relation to the Father.
20-22|16-17|Of the Father states that relationship in a genitive phrase.|genitive grammar
23|18|In introduces the character of the blessing and fellowship.|preposition
24|19|Truth is the Christian message shared by writer and recipients.
25|20|And joins love to truth.|conjunction
26|21|Love is the caring fellowship accompanying that truth.`),
'2-john:1:4':d(`0-1|0|I rejoiced describes the writer's glad response; Greek uses an aorist form.|verb grammar
2|1|Greatly intensifies the joy.
3|2|That introduces its reason.|conjunction
4-6|3|I have found is a perfect verb reporting an encounter with continuing significance.|verb grammar
7-8|4|Some of is expressed by from or out of, selecting members of the group.|preposition
9|7|Your refers to the addressed lady.|pronoun
10|5-6|The children are members of her household or represented community.
11|8|Walking figuratively describes their conduct or way of life.|participle grammar
12|9|In marks the standard or sphere of their conduct.|preposition
13|10|Truth is the Christian truth by which they live.
14-15|11|Just as introduces conformity to the received instruction.|comparison grammar
16-19|12-13|We received a commandment is rendered we have been commanded; the clause reports receiving instruction, not a separate Greek passive command verb.|verb grammar
20|14|From identifies the source of that command.|preposition
21-22|15-16|The Father is the divine source named here.`),
'2-john:1:5':d(`0|1|Now introduces the writer's present appeal.
1-2|2|I ask or urge expresses a direct request rather than a demand.|verb
3|3|You is the person addressed.|pronoun
4|-|Dear adds respectful warmth in English; Greek simply addresses lady.
5|4|Lady is the vocative address to the recipient.
6|5|Not denies that the command is a novelty.|negative grammar
7-8|6|As though describes the interpretation the writer rejects.|comparison grammar
9-10|8|Writing is a present participle; WEB expresses it as I wrote in the comparison.|participle grammar
11-12|9|To you is the dative pronoun identifying the recipient.|pronoun
13|-|A is supplied before commandment.
14|10|New means newly introduced, contrasted with what was received from the beginning.
15|7|Commandment is the instruction to love.
16|11|But introduces the familiar instruction instead.|conjunction
17-18|12|That which refers to the previously received command.|relative grammar
19-20|13|We had uses an imperfect verb for possessing that instruction already.|verb grammar
21|14|From marks its starting point.|preposition
22|-|The is supplied before beginning.
23|15|Beginning refers to the recipients' foundational Christian instruction.
24|16|That introduces the command's content.|conjunction
25-26|17|We love is a first-person plural subjunctive, expressing what the command requires.|verb grammar
27-28|18|One another is reciprocal love within the community.|pronoun`),
'2-john:1:6':d(`0|1|This points forward to the description of love.|pronoun
1|2|Is links love with the described conduct.|verb
2|3-4|Love is the caring allegiance expressed through obedience.
3|5|That introduces what love involves.|conjunction
4-6|6|We should walk means we should conduct our lives; the verb is first-person plural subjunctive.|verb grammar
7-8|7|According to marks the standard for conduct.|preposition
9|10|His refers to the giver of the commandments.|pronoun
10|8-9|The commandments are the instructions governing that conduct.
11|11|This is the second demonstrative, introducing the command again.|pronoun
12|12|Is is the second linking verb.|verb
13-14|13-14|The commandment refers back to the received instruction.
15-16|15|Just as connects it with what the recipients heard.|comparison grammar
17-18|16|You heard addresses the recipients collectively.|verb grammar
19|17|From marks the starting point.|preposition
20|-|The is supplied before beginning.
21|18|Beginning is the start of their Christian instruction.
22|19|That introduces the instruction's intended conduct.|conjunction
23-25|22|You should walk describes the recipients' way of life, using a second-person plural subjunctive.|verb grammar
26|20|In marks the sphere of their conduct.|preposition
27|21|It refers back to the commandment, with a feminine singular pronoun.|pronoun`),
'2-john:1:7':d(`0|0|For gives the reason for the warning and command.|conjunction
1|1|Many stresses the number of misleading teachers.
2|2|Deceivers are people who lead others into error.
3-5|~|Have gone out follows an outgoing reading used by WEB. Installed position 3 instead says entered or came in, G1525; no outgoing G1831 form is invented or assigned gold here.
6|4|Into marks the sphere in which the deceivers appear.|preposition
7-8|5-6|The world is the wider human setting of their activity.
9-10|7|Those who turns the Greek article into a natural English relative description.|relative grammar
11|8|Not negates the confession.|negative grammar
12|9|Confessing means openly acknowledging; Greek uses a present participle.|participle grammar
13|-|That introduces the content of the confession in English without a separate Greek that word.
14|10|Jesus is the person named in the confession.
15|11|Christ is his title, Anointed One.
16|12|Coming is a present participle applied to Jesus Christ; WEB's came expresses its understood historical reference, not a Greek past-tense finite verb.|participle grammar
17|13|In marks the embodied condition of the coming.|preposition
18|-|The is supplied before flesh.
19|14|Flesh here refers to real human embodiment.
20|15|This points to the sort of person just described.|pronoun
21|16|Is identifies the described person.|verb
22-23|17-18|The deceiver is one who misleads by rejecting that confession.
24|19|And joins the second description.|conjunction
25-26|20-21|The antichrist is the opponent of Christ described by this denial; the term does not add an unrelated named individual.`),
'2-john:1:8':d(`0|0|Watch is a plural command to pay careful attention.|imperative
1|1|Yourselves is the reflexive object of that warning.|pronoun
2|2|That introduces the intended result.|conjunction
3,5|4|We lose uses the installed first-person plural subjunctive; other editions use a different person, which is not substituted here.|verb grammar
4|3|Not negates that loss.|negative grammar
6-8|5|The things which is the plural relative referring to the work already done.|relative grammar
9-11|6|We have worked or accomplished describes the shared labor; the installed form is first-person plural.|verb grammar
12|7|But contrasts receiving a reward with suffering loss.|conjunction
13|-|That carries the result construction forward in English.
14-15|10|We receive is a first-person plural subjunctive expressing the hoped-for outcome.|verb grammar
16|-|A is supplied before reward.
17|9|Full means complete rather than diminished.
18|8|Reward is the recompense associated with faithful work.`),
'2-john:1:9':d(`0|0-1|Everyone who introduces the general warning.|relative grammar
1|2|Transgressing means going beyond the proper boundary; this is the installed word, rather than the different advancing reading in some editions.|participle grammar
2|3|And joins departure from the boundary with failure to remain.|conjunction
3|4|Not negates remaining.|negative grammar
4|5|Remaining is continuing faithfully in the received teaching.|participle grammar
5|6|In marks the teaching in which one must remain.|preposition
6-7|7-8|The teaching is the instruction concerning or associated with Christ.
8-9|9-10|Of Christ identifies whose teaching is in view.|genitive grammar
10|12|Not negates having God.|negative grammar
11|13|Has describes possessing fellowship with God in this warning.|verb
12|11|God is the one with whom fellowship is denied.
13-15|14-15|The one remaining contrasts with the earlier person who does not remain.|participle grammar
16|16|In is repeated with the positive description.|preposition
17-18|17-18|The teaching is repeated; the installed witness also repeats of Christ, which WEB does not separately express here.
19|28|Has describes the positive fellowship of the faithful person.|verb
20-22|22-24|Both the Father includes the Father in the twofold relationship.
23-25|25-27|And the Son adds the Son to that same relationship.`),
'2-john:1:10':d(`0|0|If introduces a conditional warning.|conjunction
1|1|Anyone leaves the visiting person's identity unspecified.|pronoun
2|2|Comes describes approaching the recipients.|verb
3|3|To marks those approached.|preposition
4|4|You is plural, addressing the community.|pronoun
5|5|And adds the visitor's relation to the teaching.|conjunction
6|9|Not negates bringing the teaching.|negative grammar
7|10|Brings means presenting or carrying this teaching to the community.|verb
8|6|This identifies the teaching just described.|pronoun
9|7-8|The teaching is the required instruction about Christ.
10|11|Do not introduces the first prohibition.|negative grammar
11|12|Receive is a plural command concerning welcoming the visitor.|imperative
12|13|Him is the visitor who lacks that teaching.|pronoun
13|14|Into marks entry into the house.|preposition
14|-|Your supplies the understood household relation; Greek has no possessive here.
15|15|House is the setting of the reception under discussion.
16|16|And introduces the second prohibition.|conjunction
17|19|Do not is the second negative, distinct from the earlier prohibition.|negative grammar
18|17,20|Say a greeting is rendered welcome: the finite say verb and greeting infinitive form one expression.|idiom
19|18|To him refers to the same visitor.|pronoun`),
'2-john:1:11':d(`0|1|For explains the preceding warning.|conjunction
1-3|0,2,4|The one saying a greeting is the person welcoming the visitor; the article, saying participle and greeting infinitive form the description.|idiom grammar
4|3|To him refers to the visitor.|pronoun
5|5|Shares in means taking part in or becoming associated with the activity.|verb
6|~|In makes the Greek dative relationship natural in English; there is no separate in preposition here.
7|8|His refers to the visitor.|pronoun
8|9-10|Evil characterizes the deeds in this warning.
9|6-7|The deeds are the visitor's actions in spreading the false teaching.`),
'2-john:1:12':d(`0|1|Having is a participle describing the writer's present material to communicate.|participle grammar
1-2|0|Many things is the neuter plural adjective used substantivally.
3-4|3|To write names the communication contemplated.|infinitive
5-6|2|To you addresses the recipients collectively.|pronoun
7,9|5|I wished or wanted describes the writer's decision about the medium.|verb
8|4|Not negates that wish.|negative grammar
10-12|-|To do so supplies the understood act of communicating in English.
13|6|Through identifies the means of writing.|preposition
14|7|Paper is the writing material.
15|8|And connects the two writing materials.|conjunction
16|9|Ink is the substance used to write on the paper.
17|10|But contrasts written communication with a visit.|conjunction
18-19|11|I hope expresses the writer's expectation or desire.|verb
20-21|12|To come describes the intended visit.|infinitive
22|13|To marks its destination.|preposition
23|14|You identifies the recipients of the visit.|pronoun
24|15|And joins speaking to coming.|conjunction
25-26|19|To speak is the intended personal communication.|infinitive
27-29|16-18|Mouth to mouth is the Greek idiom rendered face to face, meaning direct personal conversation.|idiom
30|20|That introduces the intended outcome.|conjunction
31|23|Our includes writer and recipients, following the installed first-person plural reading.|pronoun
32|21-22|The joy is their shared gladness in fellowship.
33-36|24-25|May be fulfilled combines a subjunctive be verb and a perfect passive participle, expressing complete joy as the desired result.|passive grammar`),
'2-john:1:13':d(`0-1|2-3|The children are the people associated with the recipient's chosen sister.
2|4|Of introduces the sister relationship in a genitive phrase.|genitive grammar
3|6|Your refers to the addressed lady.|pronoun
4|7-8|Chosen describes the sister as belonging to God's people.
5|5|Sister may refer to an individual or a related congregation, parallel to the earlier lady address; the identification remains a reviewer question.
6|0|Greet expresses the sending of good wishes; Greek uses a singular verb with the neuter plural children.|verb grammar
7|1|You is the person receiving the greeting.|pronoun
8|9|Amen is the concluding affirmation, truly or so be it, present in the installed witness.`),
'obadiah:1:1':d(`0|-|The supplies the English article before the vision heading.
1-2|0|Vision of introduces the prophetic revelation associated with the named prophet.
3|1|Obadiah is the prophet named in the heading; the text does not identify him with another Obadiah.
4-6|2|Thus is expanded as this is what, introducing the message.
7|-|The is supplied before the title Lord.
8|4|Lord is the title Adonai, identifying the sovereign speaker.
9|5|GOD renders the divine name here, using the installed H3069 form rather than an invented second god.
10|3|Says introduces the divine pronouncement; the Hebrew form is perfect, conventional in a prophetic speech formula.|verb grammar
11-12|6|Concerning Edom identifies the nation addressed, descended from Esau.|preposition
13-15|8|We have heard reports receiving the message.|verb
16|7|News is the report or message that has been heard.
17|9|From marks the source of that message.|preposition
18|-|The is supplied before LORD.
19|10|LORD renders YHWH, the source of the report.
20,22|11|And a messenger describes the envoy dispatched to the nations.
21|-|An supplies the indefinite article.
23-24|13|Is sent is a passive verb describing the envoy's mission.|passive grammar
25-27|12|Among the nations is the setting of his announcement.|preposition
28|-|Saying introduces the envoy's understood speech; no separate say verb occurs here.
29|14|Arise is a plural command calling the nations to action.|imperative
30-33|15|And let us rise is a first-person plural cohortative, a call to join the action.|verb grammar
34-35|16|Against her refers to Edom, treated as a feminine national entity.|preposition
36-37|17|For battle gives the purpose of the rising.|preposition`),
'obadiah:1:2':d(`0|0|Look draws attention to the announced reversal.
1-4|2|I have made you uses give in the sense of placing Edom in a reduced condition; the suffix addresses Edom.|verb grammar
5|1|Small describes Edom's diminished standing.
6-8|3|Among the nations identifies the sphere of that humiliation.|preposition
9|5|You explicitly addresses Edom.|pronoun
10|-|Are supplies the linking verb before the passive description.
11|6|Greatly intensifies the contempt.
12|4|Despised means held in low regard; the Hebrew participle is passive.|passive grammar`),
'obadiah:1:3':d(`0|-|The supplies the article in the pride-of phrase.
1-2|0|Pride of means arrogant confidence, identified as the source of deception.
3-4|1|Your heart is Edom's inward attitude or self-confidence.
5-7|2|Has deceived you is a causative verb with Edom as its object.|verb grammar
8-10|3|The one dwelling addresses Edom through its inhabitants; a participle describes their residence.|participle grammar
11-14|4|In the clefts of refers to cracks or recesses in the rocky heights.|preposition
15|-|The is supplied before rock.
16|5|Rock is the naturally fortified terrain; a connection with the place name Sela is a reviewer question rather than an inserted identity.
17-18|7|His dwelling is rendered whose habitation, relating the high residence to the people addressed.
19|-|Is supplies the linking verb.
20|6|Height describes the elevated position.
21-22|8|The one saying introduces Edom's boast.|participle grammar
23-25|9|In his heart means in the inward confidence of the speaker.|preposition
26|10|Who asks the boastful rhetorical question.|interrogative
27-30|11|Will bring me down is a causative descent verb with the speaker as object.|verb grammar
31-32|-|To the supplies the destination relation and article in English.
33|12|Ground is the low level to which Edom thinks no one can bring it.`),
'obadiah:1:4':d(`0|0|Though introduces a hypothetical concession.|conjunction
1-4|1|You make high describes ascending or setting oneself beyond reach.|verb grammar
5-7|2|Like the eagle compares Edom's high position with the bird's lofty flight or nesting.|comparison grammar
8-9|3|And though introduces the second concession.|conjunction
10-11|7|Your nest continues the bird image for Edom's secure residence.
12-13|6|Set is the passive description of the nest's placement.|passive grammar
14|4|Between or among places it amid the stars.|preposition
15|-|The is supplied before stars.
16|5|Stars gives a deliberately lofty image, not a literal location of an inhabited nest.
17-21|9|I will bring you down is the LORD's direct answer to Edom's boast.|verb grammar
22-23|8|From there includes even that imagined height.|preposition
24|10|An oracle or declaration introduces the authoritative speaker.
25|-|The is supplied before LORD.
26|11|LORD renders YHWH as the one declaring the downfall.`),
'obadiah:1:5':d(`0|0|If begins the comparison with ordinary thieves.|conjunction
1|1|Thieves are people who steal property.
2|2|Came is the first arrival verb in the comparison.|verb
3-4|3|To you addresses Edom.|preposition
5|4|If begins a parallel comparison.|conjunction
6|5|Robbers are people who plunder or devastate.
7|-|By makes night an English time expression without a separate Hebrew preposition.
8|6|Night is the time of the hypothetical raid.
9|-|Oh gives the lament an English interjection.
10|7|How introduces the exclamation of destruction.|interrogative
11-13|8|You have been destroyed is a passive perfect; WEB presents the announced disaster as awaiting Edom. It is one destruction predicate, not a separate Hebrew await verb.|passive grammar
14|9|Would not is a rhetorical question expecting agreement.|interrogative
15,17|10|They would steal describes the thieves' action.|verb
16|~|Only is WEB's contextual restriction: ordinary thieves stop at enough, unlike the total devastation being announced. There is no separate only particle here.
18-21|11|Their sufficiency is rendered until they had enough, describing a limit to what thieves take.
22|12|If begins the harvest comparison.|conjunction
23-24|13|Grape harvesters are people gathering the crop.
25|14|Came is the second arrival verb, distinct from the earlier one.|verb
26-27|15|To you repeats Edom as the place of the hypothetical visit; the installed suffix is feminine here, unlike the earlier masculine suffix.|preposition grammar
28|16|Would not is the second rhetorical question.|interrogative
29-30|17|They would leave is a causative verb for allowing something to remain.|verb grammar
31|-|Some supplies an indefinite quantity in English.
32-33|18|Gleanings are grapes left behind after the main harvest.`),
'obadiah:1:6':d(`0|0|How introduces an exclamation of astonishment.|interrogative
1|2|Esau represents Edom and its possessions, not the patriarch personally being searched centuries later.
2-4|1|Are searched out is a passive plural verb describing the ransacking of Edom.|passive grammar
5|-|How repeats the exclamatory force in English; Hebrew has one how at the start.
6-8|4|His hidden things are Edom's concealed stores or treasures.
9-11|3|Are sought out describes them being exposed and searched for.|passive grammar`),
'obadiah:1:7':d(`0|3|All includes Edom's allied partners.
1|-|The is supplied before the men-of phrase.
2-3|4|Men of introduces the people bound by the alliance.
4-5|5|Your covenant or alliance is the agreement on which Edom relied.
6-8|2|Have sent you is a verb with Edom as object; WEB describes being escorted away toward the border.|verb grammar
9-11|-|On your way makes the sending expression natural in English; no separate way noun or possessive occurs here.
12|-|Even adds emphasis to the limit in English.
13|0|As far as marks the endpoint.|preposition
14-15|1|The border is the boundary to which the allies send Edom.
16|-|The is supplied before men.
17|9|Men is the second occurrence, describing the supposed friends.
18-23|10|Your peace means those in peaceful relations with Edom; WEB expands it as who were at peace with you.
24-26|6|Have deceived you repeats the deception theme, now through Edom's allies.|verb grammar
27|-|And joins the verbs in English without a separate conjunction between these Hebrew verbs.
28|7|They prevailed describes gaining the upper hand.|verb
29-30|8|Against you identifies Edom as the defeated party.|preposition
31-33|~|Friends who eat is WEB's expansion of the association conveyed by your bread. No separate Hebrew friend or eat word occurs here.
34-35|11|Your bread evokes the closeness of those who shared Edom's hospitality.
36|12|They place describes the allies setting something against Edom.|verb
37|-|A supplies the indefinite article.
38|~|Snare is WEB's contextual interpretation of the difficult noun at position 13; wound or injury readings are also discussed. The uncertain sense is explained without forcing a lexical ownership claim.
39-40|14|Under you identifies Edom as the target.|preposition
41-43|15|There is no is a negative existence expression.|negative grammar
44|16|Understanding is the discernment Edom lacks in trusting these allies.
45-46|17|In him shifts to a third-person singular reference to the nation or its representative, rather than naming another individual.|preposition grammar`),
'obadiah:1:8':d(`0|0|Will not introduces a rhetorical question expecting the announced judgment.|interrogative
1,8|5|I will destroy is the LORD's first-person causative verb.|verb grammar
2,4|1|In the day dates the announced action.|preposition
3|2|That identifies the day of judgment under discussion.|pronoun
5|3|An oracle or declaration identifies the following speaker.
6|-|The is supplied before LORD.
7|4|LORD renders YHWH.
9-11|6|Wise ones is an adjective used for Edom's people of wisdom.
12-14|7|From Edom identifies the nation losing its wise people.|preposition
15-16|8|And understanding adds the loss of discernment.
17-18,20-21|9|From the mountain of identifies Edom's highland territory.|preposition
19|-|The is supplied before mountain.
22|10|Esau identifies Edom through its ancestral name.`),
'obadiah:1:9':d(`0-2|1|Your warriors are Edom's strong fighting men, addressed through Teman.
3|2|Teman is an Edomite region or group addressed here, not an assertion about an individual warrior's name.
4-6|0|Will be shattered or dismayed describes their loss of courage.|verb
7-10|3|So that introduces the intended result.|purpose grammar
11|5|A person is used distributively, everyone in the threatened group.
12-15|4|May be cut off is a passive destruction verb.|passive grammar
16,18-19|6|From the mountain of identifies the territory losing its people.|preposition
17|-|The is supplied before mountain.
20|7|Esau again names Edom through its ancestor.
21-22|8|By slaughter specifies violent killing.|preposition`),
'obadiah:1:10':d(`0,2|0|Because of violence gives the reason for Edom's judgment.|preposition
1|-|The is supplied before violence.
3-4|-|Done to makes the relation between violence and its victim explicit in English.
5-6|1|Your brother expresses the relatedness of Edom and Israel through Esau and Jacob.
7|2|Jacob represents the related people harmed by Edom, not only the ancestral individual.
8|4|Shame is the disgrace coming on Edom.
9-11|3|Will cover you is an image of overwhelming disgrace, with Edom as object.|verb grammar
12-17|5|And you will be cut off describes the threatened removal of Edom.|passive grammar
18|6|Forever states the lasting force of the judgment.|temporal grammar`),
'obadiah:1:11':d(`0-3|0|In the day introduces the occasion of Edom's conduct.|temporal grammar
4-5|1|Your standing is an infinitive with Edom as its subject suffix.|infinitive grammar
6-9|2|From opposite or at a distance is rendered on the other side, describing Edom standing aloof.|preposition
10-13|3|In the day repeats the time setting.|temporal grammar
14|5|Strangers are the outsiders attacking the related people.
15-16|4|Taking captive or carrying off describes the invaders' action.|infinitive
17-18|6|His substance may refer to wealth or strength; the possessive refers to the attacked people collectively.
19-20|7|And foreigners adds the invading outsiders.
21|8|Came describes their entry.|verb
22|~|Into makes the destination relation explicit; no separate into preposition stands here.
23|9|His is the installed possessive suffix, referring to the attacked community.
24|~|Gates follows a plural reading; the installed written form at position 9 is singular gate. The discrepancy is explicit rather than inserting a plural native form.
25,28|10|And over or concerning introduces the city subjected to lot-casting.|preposition
26|12|They cast describes the lot-casting action.|verb
27|13|A lot is the means used to divide or allocate the spoils.
29|11|Jerusalem is the city attacked and divided.
30|14|Even intensifies Edom's involvement.
31|15|You explicitly addresses Edom.|pronoun
32|-|Were supplies the linking verb.
33-34|16|Like one compares Edom with the attackers.|comparison grammar
35-36|17|Of them identifies the invading group.|preposition`),
'obadiah:1:12':d(`0-1|0|And do not introduces the first prohibition; WEB uses but for the contrast.|negative grammar
2-4|1|Look is rendered look down on, a contextual warning against gloating over another's disaster.|verb
5-6|3|Your brother is the related people, identified through Jacob and Judah.
7-10|4|In the day of introduces the time of the calamity; Hebrew also has an earlier day phrase that WEB does not separately repeat.|temporal grammar
11-12|5|His estrangement or misfortune is rendered his disaster; the precise force of this rare noun remains a reviewer question.
13-14|6|And do not introduces the second prohibition.|negative grammar
15|7|Rejoice means take pleasure in another people's ruin.|verb
16-19|8|Over the children of describes the people whose suffering must not cause gloating.|preposition
20|9|Judah is the related people facing destruction.
21-24|10|In the day of repeats the calamity setting.|temporal grammar
25-26|11|Their perishing is an infinitive with a plural subject suffix.|infinitive grammar
27|12|Do not introduces the third prohibition.|negative grammar
28-29|13-14|Make your mouth great is the idiom rendered speak proudly, warning against arrogant boasting.|idiom
30-33|15|In the day of is the third time phrase.|temporal grammar
34|16|Distress is the suffering of the attacked people.`),
'obadiah:1:13':d(`0|0|Do not prohibits participation in the attack.|negative grammar
1|1|Enter is addressed to Edom.|verb
2-5|2|Into the gate of marks entry into the community under attack.|preposition
6-7|3|My people is the LORD's people, with an explicit first-person suffix.
8-11|4|In the day of dates the prohibited action.|temporal grammar
12-13|5|Their calamity refers to the people collectively, with a plural suffix.
14|6|Do not is the second prohibition.|negative grammar
15-17|7|Look is contextually rendered look down on, warning against gloating.|verb
18-19|10|His misfortune is rendered their affliction for the people collectively; the installed suffix is singular.|preposition grammar
20-23|11|In the day of repeats the time setting.|temporal grammar
24-25|12|His calamity is rendered their calamity for the collective people, without inventing a plural native suffix.
26|13|And do not is rendered neither, adding another prohibition.|negative grammar
27|~|Seize is WEB's contextual understanding of send or reach out at position 14, with a hand understood by interpreters but not separately written here. The expansion receives no invented seize lexeme.
28-29|15|At his wealth is rendered their wealth for the people collectively.|preposition grammar
30-33|16|In the day of is repeated a third time.|temporal grammar
34-35|17|His calamity is the final occurrence, again rendered collectively in English.`),
'obadiah:1:14':d(`0|0|Do not begins the warning against blocking escape.|negative grammar
1|1|Stand means take a position to intercept people.|verb
2|2|Upon or at locates that interception.|preposition
3-4|3|The crossroads is the point where fugitives could be intercepted; the noun's exact geographical sense remains a reviewer question.
5-7|4|To cut off is a causative infinitive stating the interception's purpose.|infinitive grammar
8-12|6|His fugitives is expanded as those of his who escape, referring to survivors of the attacked people.
13|7|Do not introduces the second prohibition.|negative grammar
14-15|8|Hand over means surrendering fugitives into an enemy's power.|verb
16-20|9|His survivors is expanded as those of his who remain.
21-24|10|In the day of gives the setting of their flight.|temporal grammar
25|11|Distress is the calamity from which they flee.`),
'obadiah:1:15':d(`0|0|For introduces the announced wider judgment.|conjunction
1|-|The is supplied before day.
2-3|2|Day of introduces the LORD's time of judgment.
4|-|The is supplied before LORD.
5|3|LORD renders YHWH.
6|-|Is supplies the linking verb.
7|1|Near describes the imminence of the day.
8|5|All extends the judgment beyond Edom.
9-10|6|The nations are the peoples facing that day.
11|7|As introduces the principle of corresponding treatment.|comparison grammar
12-14|8|You have done refers to Edom's conduct toward its brother people.|verb
15-18|9|It will be done is a passive verb describing corresponding treatment of Edom.|passive grammar
19-20|10|To you addresses Edom as recipient; the installed suffix is feminine here.|pronoun grammar
21-22|11|Your treatment or recompense refers to the conduct that will return on Edom.
23-24|12|Will return expresses the reversal of that conduct upon its author.|verb
25-28|13|On your head is an idiom for responsibility and consequences falling on the one who acted.|idiom`),
'obadiah:1:16':d(`0|0|For connects the drinking image to the judgment principle.|conjunction
1|1|As introduces the comparison.|comparison grammar
2-4|2|You have drunk is a second-person plural perfect. Whether this recalls hostile celebration or suffering judgment is disputed; the grammatical person and tense are retained.|verb grammar
5|3|Upon locates that drinking.|preposition
6-7|5|My holiness supplies the possessive and holy character of the mountain.
8|4|Mountain refers to the LORD's holy hill, Jerusalem's sanctuary setting.
9|-|So makes the comparison's result explicit in English.
10|7|All extends the image to the nations.
11-12|8|The nations are the peoples receiving judgment.
13-14|6|Will drink continues the drinking image, conventionally associated with experiencing judgment here.|verb
15|9|Continually describes the continuing force of the judgment.
16-19|10|And they will drink is the repeated drinking verb; WEB uses yes to emphasize it.|verb grammar
20-21|11|Swallow describes consuming the drink; the exact force of this rare verb deserves review.|verb
22-24|12|And they will be introduces the resulting condition.|verb
25-26,29|13|As not supplies the comparison and negative.|comparison grammar
27-28,30|14|They had been is the past existence denied within the comparison.|verb`),
'obadiah:1:17':d(`0-2|0|But on the mountain contrasts Zion's rescue with the nations' judgment.|preposition
3|1|Zion is the holy mountain associated with Jerusalem.
4-6|2|There will be introduces the promised rescue.|verb
7-9|3|Escape or a surviving remnant is rendered those who escape.
10-13|4|And it will be introduces the holy condition of the restored place.|verb
14|5|Holy means set apart to the LORD.
15|-|The is supplied before house of.
16-17|7|House of means the family or people descended from the named ancestor.
18|8|Jacob represents Israel as a people.
19-20|6|Will possess describes recovering or taking possession.|verb
21-22|10|Their possessions are the hereditary holdings promised to the restored people; the precise antecedent of their remains a reviewer question.`),
'obadiah:1:18':d(`0|-|The is supplied before house of.
1-2|1|House of denotes a people or family line.
3|2|Jacob represents the restored people of Israel.
4-5|0|Will be introduces the fire comparison.|verb
6|-|A supplies the indefinite article.
7|3|Fire is a metaphor for destructive power against Edom.
8|-|The is supplied before house of Joseph.
9-10|4|House of introduces a second ancestral designation.
11|5|Joseph represents the tribes associated with Joseph.
12|-|A supplies the article in the parallel clause; the linking verb is shared from the first clause.
13|6|Flame parallels fire in the destruction image.
14,16-17|7|And the house of introduces the contrasting family group.
15|-|The is supplied before house.
18|8|Esau represents Edom as a people.
19-20|9|For stubble means as dry stalks easily consumed by fire.|comparison grammar
21-23|10|They will burn describes Jacob and Joseph in the fire image.|verb
24-25|11|Among them refers to the people represented as stubble.|preposition
26-28|12|And devour them is a verb with an explicit plural object suffix.|verb grammar
29-30,32|14|There will be introduces the survivor statement.|verb
31|13|Not negates the presence of a survivor.|negative grammar
33-34|15|A survivor is anyone remaining after the announced destruction.
35-38|16|To the house of identifies the family group threatened.|preposition
39|17|Esau is repeated as Edom's ancestral name.
40|18|For or indeed introduces the basis for the certainty.|conjunction
41|-|The is supplied before LORD.
42|19|LORD renders YHWH.
43-44|20|Has spoken establishes the declaration's divine authority.|verb`),
'obadiah:1:19':d(`0-3|1|The Negev is rendered those of the South, using the region's name for its inhabitants.
4-5|0|Will possess describes the announced territorial recovery.|verb
6|-|The is supplied before mountain.
7-8|3|Mountain of identifies the highland territory.
9|4|Esau denotes Edom's territory.
10-14|5|And the lowland is rendered those of the lowland, the inhabitants of the Shephelah.
15|-|The is supplied before the nationality name.
16|7|Philistines denotes the people or territory to be possessed in this elliptical clause.
17-19|8|And they will possess repeats the possession verb.|verb
20|-|The is supplied before field.
21-22|10|Field of means the territory associated with the named people.
23|11|Ephraim denotes the northern tribal territory.
24|12|And is attached to the Hebrew object marker, joining the next territory.
25|-|The is supplied before field.
26-27|13|Field of is the second territory phrase.
28|14|Samaria is the northern region named here.
29|15|And Benjamin names the tribe in the final parallel clause.
30-31|-|Will possess repeats the understood predicate in English; Hebrew does not repeat a verb in this final clause.
32|17|Gilead is the territory east of the Jordan.`),
'obadiah:1:20':d(`0-2|0|The exile or captive group of introduces the first group being restored.
3|2|This points to the group just identified.|pronoun
4|1|Army or company is WEB's rendering of a difficult expression; its precise identification remains a reviewer question.
5-8|3|Of the children of relates that company to Israel's people.|preposition
9|4|Israel is the people whose captives are in view.
10|5|Who introduces the description of their location.|relative grammar
11|-|Are supplies the linking verb.
12|~|Among is WEB's interpretation of an unexpressed location relation; no separate among preposition is written here.
13|-|The is supplied before Canaanites.
14|6|Canaanites identifies the people or territory associated with the captives in this difficult clause.
15-16|-|Will possess supplies an earlier predicate in English from the possession statement later in the verse; no second Hebrew possession verb is invented.
17-18|7|As far as marks the geographical limit.|preposition
19|8|Zarephath is the coastal place named as that limit.
20-23|9|And the exile of introduces the second group of captives.
24|10|Jerusalem is the community from which those captives came.
25|11|Who introduces their location.|relative grammar
26|-|Are supplies the linking verb.
27-28|12|In Sepharad identifies their place of exile; the ancient location's identification remains debated.|preposition
29-30|13|Will possess is the expressed Hebrew possession verb.|verb
31|-|The is supplied before cities.
32-33|15|Cities of introduces the restored territory's settlements.
34-35|16|The Negev is the southern region named in the promise.`),
'obadiah:1:21':d(`0|1|Deliverers or rescuers are those through whom the announced restoration takes place; the participle is plural, not a new singular personal name.|participle grammar
1-3|0|Will go up describes their ascent.|verb
4-5|2|On the mountain identifies their place of action.|preposition
6|3|Zion is Jerusalem's holy mountain.
7-8|4|To judge means exercise judgment or rule in the announced restoration.|infinitive
9|-|The is supplied before mountains.
10-11|6|Mountain of is singular in Hebrew; WEB uses mountains for the highland region.
12|7|Esau identifies Edom and its territory.
13,16-17|8|And will be introduces the final declaration.|verb
14-15|10|The kingdom is the sovereignty or royal rule being declared.
18-19|9|To the LORD means belonging to YHWH; the Hebrew preposition supplies the possessive relation.|preposition grammar`)
};
