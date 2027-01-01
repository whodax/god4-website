'use strict';
// Independently selected WEB spans and installed Hebrew positions. These are
// engineering adjudications, not independent qualified linguistic approval.
// Each line: WEB ordinals | Hebrew ordinals (- implicit, ~ interpretive) | explanation | optional grammar category.
const expand=s=>s.split(',').flatMap(v=>{const[a,b]=v.split('-').map(Number);return Array.from({length:(b??a)-a+1},(_,i)=>a+i)});
const d=s=>s.trim().split('\n').filter(Boolean).map(line=>{const[english,n,definition,part='phrase']=line.split('|').map(x=>x.trim());return n==='-'||n==='~'?{english,definition,type:n==='~'?'interpretive explanation':'implicit grammar'}:{english,native:expand(n),definition,part};});
module.exports={
'1:1':d(`0-2|1|In the days locates the account in the period of the judges.|temporal phrase
3,6|2|When they judged: the infinitive describes the activity of governing.|temporal grammar
4-5|3|The judges were Israel's leaders before the monarchy.
7-8|4|There was introduces the famine as an event in the story.|verb
9|-|English supplies an indefinite article before famine.
10|5|A shortage of food in the land.
11-13|6|In the land refers to the region affected by famine.|preposition
14-15|-|A certain introduces an unnamed individual; Hebrew simply says a man.
16|8|The man who leaves with his family.
17-18|9-10|From Bethlehem, a place name formed from two Hebrew words.
19|11|Judah identifies the region of Bethlehem.
20|7|He departed from his home.|verb
21-22|12|To reside temporarily as a migrant, not necessarily settle permanently.|infinitive
23-26|13|In the territory or fields of Moab.|preposition
27|14|Moab is the country east of the Dead Sea.
28|~|With expresses the family accompanying him; Hebrew lists he, his wife and sons without a separate with.
29-30|16|His wife accompanies the man; the suffix means his.
31,33|17|And two introduces the number of sons.
32,34|18|His sons: the possessive suffix refers to the departing man.`),
'1:2':d(`0-2|0|The name of introduces the man's personal name.|genitive grammar
3-4|1|The man is the husband and father introduced in verse 1.
5|-|Was supplies the unstated linking verb.
6|2|Elimelech is the man's name.
7-10|3|And the name of introduces his wife's name.|genitive grammar
11-12|4|His wife, with a possessive suffix referring to Elimelech.
13|5|Naomi is Elimelech's wife.
14-16|6|The names of introduces the sons; Hebrew uses singular name collectively.|genitive grammar
17,19|8|His sons, with the suffix belonging to sons rather than to the numeral.
18|7|Two specifies how many sons.
20|-|Were supplies the linking verb before the names.
21|9|Mahlon is one son's name.
22-23|10|And Chilion names the other son.
24|11|People associated with Ephrath, the Bethlehem region.
25-26|12-13|From Bethlehem, the two-part place name.
27|14|Judah specifies which Bethlehem.
28-29|15|They arrived, referring to the family.|verb
30-33|16|The territory of Moab; into makes the destination relation explicit without a separate Hebrew preposition.|noun phrase
34|17|Moab is their destination.
35-36|18|And they remained or lived there.|verb
37|19|There refers to Moab.`),
'1:3':d(`0|1|Elimelech, the family's father.
1|3|Naomi's identifies whose husband he was.|genitive grammar
2|2|Husband is the marital sense of the word man.
3|0|Elimelech died.|verb
4,6-7|4|And was left describes Naomi surviving her husband.|passive grammar
5|5|She explicitly refers to Naomi.|pronoun
8|~|With expresses the association in Hebrew she and her two sons.
9,11|7|Her sons are Naomi's surviving children.
10|6|Two specifies both sons.`),
'1:4':d(`0-1|0|They took wives: a Hebrew expression for marrying.|idiom
2-3|1|For themselves refers to the two sons.|preposition
4|2|Wives are the women they married.
5-9|3|Moabite women; WEB expands the feminine nationality adjective into women of Moab.
10-12|4|The name of introduces the first woman's name.|genitive grammar
13-14|5|The one means the first of the two women.
15,23|-|Was supplies the linking verb before each name.
16|6|Orpah is the first named wife.
17-20|7|And the name of introduces the second name.|genitive grammar
21-22|8|The other is literally the second woman.
24|9|Ruth is the second named wife.
25-26|10|They lived or remained in Moab.|verb
27|11|There refers to Moab.
28-29|12|Approximately ten, rather than an exact dated interval.
30|13|Years measures the duration of their stay.`),
'1:5':d(`0|3|Mahlon is one of Naomi's sons.
1-2|4|And Chilion names her other son.
3|1-2|Both emphasizes that the two sons also died.
4|0|They died, leaving Naomi and their wives.|verb
5,8-9|5|And was left describes Naomi bereaved, not a different Hebrew verb for mourning.|passive grammar
6-7|6|The woman is Naomi.
10,12|7|Of two expresses the loss of both children.
11,13|8|Her children: the suffix refers to Naomi.
14-17|9|And of her husband completes the list of those she had lost.|preposition`),
'1:6':d(`0,2|0|Then arose begins Naomi's action of setting out.|verb
1|1|She explicitly identifies Naomi.|pronoun
3|~|With expresses accompaniment; Hebrew connects the daughters-in-law with and.
4-5|2|Her daughters-in-law, the widows of her sons.
6-9|3|She returned: WEB presents the journey as the intended return, though Hebrew uses the narrative return verb.|verb
10-13|4|From the territory of Moab.|preposition
14|5|Moab is the country being left.
15|6|For introduces the reason for returning.|conjunction
16-18|7|She had heard the report while in Moab.|verb
19-22|8|In the country identifies where she heard it.|preposition
23|9|Moab is repeated as the place of hearing.
24|10|How introduces the content of the report.|conjunction
25|-|The is English usage before the divine title LORD.
26|12|LORD renders the divine name YHWH.
27-28|11|Had attended to his people, here by helping them rather than punishing them.|verb
29-30|14|His people refers to the LORD's people, with an explicit possessive suffix.
31-32|15|By giving explains how the favorable visitation took place.|infinitive
33|16|To them identifies the recipients.|pronoun
34|17|Bread stands for food and relief from famine.`),
'1:7':d(`0-2|0|She left, beginning the journey away from Moab.|verb
3|1|From marks the starting place.|preposition
4-5|2|The place where Naomi had been living.
6|3|Where introduces the description of that place.|relative grammar
7-8|4|She had been living there.|verb
9,11|6|And two counts the accompanying daughters-in-law.
10,12|7|Her daughters-in-law refers to Ruth and Orpah.
13-14|8|With her explicitly marks their accompaniment.|preposition
15-16|9|They went, with feminine plural agreement for the women.|verb
17-19|10|On the road or journey toward Judah.|preposition
20-21|11|To return describes the purpose of setting out.|infinitive
22|12|To marks the destination.|preposition
23|-|The supplies an English article in the land-of phrase.
24-25|13|Land of introduces Judah as the region.
26|14|Judah is Naomi's destination.`),
'1:8':d(`0|1|Naomi addresses the two younger women.
1|0|She said, introducing Naomi's instructions.|verb
2,4|2|To two marks the recipients of the speech.|preposition
3,5|3|Her daughters-in-law, whose husbands had died.
6|4|Go is an imperative addressed to both women.|imperative
7|5|Return tells them to go back.|imperative
8-10|6|Each of you renders distributive woman: each woman separately.
11,14|7|To the house specifies the destination.|preposition
12-13|8|Her mother's identifies each woman's maternal home.
15,18|9|May he deal expresses a wish for the LORD's action; the installed form has the longer written spelling.|verb grammar
16|-|The is English usage before LORD, not a separate Hebrew article.
17|10|LORD renders YHWH.
19|12|Loyal kindness, here the care shown within family relationships.
20-21|11|With you refers to both daughters-in-law.|preposition
22|13|As introduces the comparison with their conduct.|conjunction
23-25|14|You have acted describes their demonstrated kindness.|verb
26|15|With or toward marks the recipients of their care.|preposition
27-28|16|The dead refers to the deceased family members.
29-31|17|And with me adds Naomi as a recipient of their kindness.|preposition`),
'1:9':d(`0,3|0|May he grant expresses Naomi's wish, not a command to God.|verb grammar
1|-|The is supplied before LORD in English.
2|1|LORD renders YHWH.
4|2|To you refers to the two women.|pronoun
5-8|3|That you may find expresses the desired outcome; Hebrew uses a feminine plural command form joined to the wish.|verb grammar
9|4|Rest here is security in a household, not merely sleep.
10-12|5|Each of you is the distributive use of woman.
13-16|6|In the house of expresses the household setting; English makes the locative relation explicit.|noun phrase
17-18|7|Her husband anticipates a new marriage for each widow.
19-21|8|Then she kissed, a farewell gesture.|verb
22|9|Them refers to the daughters-in-law.|pronoun
23-26|10|They raised their voices; the verb is feminine plural.|verb grammar
27-28|11|Their voices: the suffix identifies the women as the speakers.
29-30|12|And they wept expresses their grief.|verb`),
'1:10':d(`0-1|0|They replied to Naomi.|verb
2-3|1|To her identifies Naomi as the addressee.|pronoun
4-5|2|No, but conveys their emphatic refusal to leave her; the Hebrew conjunction introduces their insistence.|conjunction
6-8|4|We will return states their shared intention.|verb
9-10|3|With you emphasizes accompanying Naomi.|preposition
11-13|5|To your people means joining Naomi's people in Judah.|preposition`),
'1:11':d(`0|1|Naomi responds to their intention.
1|0|She said introduces her question.|verb
2-3|2|Return is a command to both women.|imperative
4-5|3|My daughters is Naomi's affectionate address, with a first-person suffix.
6|4|Why asks the reason for accompanying her.|interrogative
7-11|5|Do you want to go renders the question about their going; no separate Hebrew verb means want.|verb grammar
12-13|6|With me refers to Naomi.|preposition
14,16|7|Still introduces the rhetorical question about more sons.|interrogative
15,17|8|Have I is expressed by to me in the Hebrew possessive construction.|possessive grammar
18|9|Sons would be possible future husbands, not the sons already dead.
19-21|10|In my womb makes the hypothetical childbirth explicit.|preposition
22-25|11|That they may be expresses the hypothetical result.|verb grammar
26|12|For you refers to the widowed daughters-in-law.|pronoun
27|13|Husbands is the marital sense of men.`),
'1:12':d(`0-1|0|Go back repeats Naomi's command.|imperative
2-3|1|My daughters addresses Ruth and Orpah.
4|2|Go tells them to depart.|imperative
5-6|-|Your way completes the English expression go your way; there is no separate Hebrew possessive or road here.
7|3|For introduces Naomi's explanation.|conjunction
8-11|4|I have grown old: Naomi considers herself too old for remarriage and childbirth.|verb
12-13|5|To be expresses the prospect ruled out by her age.|infinitive
14|-|A supplies an indefinite article before husband.
15|6|A husband is the contemplated marital partner.
16|7|If introduces a hypothetical concession.|conjunction
17-19|8|I should say poses a possible claim.|verb
20-21|9-10|I have is literally there is to me, a possessive construction.|possessive grammar
22|11|Hope refers to the possibility of further children.
23|-|If carries forward the hypothetical condition in English.
24-25,27|13|I should have continues the imagined marital situation.|verb
26|12|Even heightens the unlikely scenario.
28|-|A is supplied before husband.
29|15|Husband is the man Naomi hypothetically marries.
30|14|Tonight means this very night.
31,33|16|And also adds the further hypothetical step.
32,34|17|Should bear refers to Naomi giving birth.|verb
35|18|Sons would have to grow up before becoming husbands.`),
'1:13':d(`0,2|0|Would you then introduces the first rhetorical question.|interrogative
1,3|1|You would wait, addressed to both women.|verb
4|2-3|Until introduces the time required.|temporal grammar
5-7|4|They grew up refers to the hypothetical sons.|verb
8,10|5|Would you then introduces the second rhetorical question.|interrogative
9,11|6|You would keep yourselves bound or held back.|verb
12|7|From or so as not to marks the excluded outcome.|negative grammar
13|8|Being or having carries the marital construction.|infinitive
14|9|Husbands refers to remarriage.
15|10|No rejects this proposed course.
16-17|11|My daughters affectionately addresses both women.
18|12|For gives the reason for her refusal.|conjunction
19-20|13|It is bitter describes Naomi's distress.|verb
21|14|To me identifies Naomi as the one suffering.|pronoun
22|15|Very or greatly intensifies the bitterness.
23-25|16|For your sakes is WEB's reading of a phrase that can also be understood more than you; its meaning is disputed.|interpretive phrase
26|17|For introduces Naomi's explanation of her suffering.|conjunction
27|-|The is English usage before the possessive phrase.
28|21|The LORD's identifies whose hand Naomi describes.
29|20|Hand figuratively means power or action, not a claim about God's anatomy.
30-32|18|Has gone out pictures that power acting against Naomi.|verb
33-34|19|Against me identifies Naomi as the affected person.|preposition`),
'1:14':d(`0-2|0|They lifted up, beginning another expression of grief.|verb
3-4|1|Their voices, with a suffix referring to the two women.
5-6|2|And they wept.|verb
7|3|Again repeats their earlier weeping.
8,10|4|Then kissed describes Orpah's farewell.|verb
9|5|Orpah is the daughter-in-law who leaves.
11-12|6|Her mother-in-law is Naomi.
13-14|7|But Ruth contrasts Ruth with Orpah.
15|8|Clung to or stayed closely attached, indicating Ruth's determination.|verb
16-17|9|To her identifies Naomi as the person Ruth refuses to leave.|preposition`),
'1:15':d(`0-1|0|Naomi said, the subject understood from the preceding context.|verb
2|1|Look calls Ruth's attention to Orpah.
3-4|3|Your sister-in-law identifies Orpah in relation to Ruth.
5-7|2|Has returned describes Orpah's departure.|verb
8|4|To marks the destination.|preposition
9-10|5|Her people is Orpah's Moabite community.
11-12|6|And to introduces her religious allegiance.|preposition
13-14|7|Her god is WEB's contextual rendering of the plural-form Hebrew deity word; it is not an added divine name.
15|8-9|Return after her: WEB's follow combines the return command with after.|imperative
16-17|10|Your sister-in-law repeats Orpah as the example to follow.`),
'1:16':d(`0|1|Ruth is the speaker of the pledge.
1|0|She said introduces her reply.|verb
2|2|Do not marks a prohibition.|negative grammar
3|3|Press or entreat, here urging Ruth to leave.|verb
4|4|Me identifies Ruth as the person being urged.|pronoun
5-7|5|To abandon you, with Naomi as the object suffix.|infinitive
8|-|And connects the two descriptions in English; no separate conjunction precedes the Hebrew return infinitive.
9-10|6|To return means turning back.|infinitive
11-13|7|From following you describes leaving Naomi's company.|preposition
14|8|For introduces Ruth's commitment.|conjunction
15|9-10|Where introduces the place to which Naomi goes.|relative grammar
16-17|11|You go addresses Naomi in the feminine singular.|verb grammar
18-20|12|I will go states Ruth's own commitment.|verb
21-22|13|And wherever connects the parallel promise.|relative grammar
23-24|14|You lodge refers to where Naomi stays overnight or resides.|verb
25-27|15|I will lodge commits Ruth to staying with her.|verb
28-29|16|Your people identifies Naomi's community.
30-31|-|Will be supplies the linking verb of the pledge.
32-33|17|My people makes Naomi's people Ruth's own.
34-36|18|And your God connects religious allegiance with the preceding promise.
37-38|19|My God is Ruth's acceptance of Naomi's God.`),
'1:17':d(`0|0|Where introduces the place of Naomi's death.|relative grammar
1-2|1|You die addresses Naomi.|verb
3-5|2|I will die is Ruth's commitment to remain with her lifelong.|verb
6-7|3|And there adds the place of burial.
8-11|4|I will be buried uses a passive verb, not an act Ruth performs on herself.|passive grammar
12,15|6|May he do is the oath's invocation.|verb grammar
13|-|The is supplied before LORD.
14|7|LORD renders YHWH, invoked as witness to the oath.
16|5|So points to the unstated penalty of the oath.
17-18|8|To me makes Ruth the person accepting that penalty.|preposition
19|9|And so continues the conventional oath formula.
20-21|10|Add more intensifies the invoked consequence.|verb
22|11|If introduces WEB's expression of the oath condition.|conjunction
23-24|~|Anything but expresses WEB's understanding of the oath: only death may separate them. Hebrew does not contain separate words for anything and but.
25|12|Death is the separation contemplated in the oath.
26|13|Separates is a causative verb describing division between persons.|verb grammar
27|15|You corresponds to the second between-phrase's suffix, Naomi.
28|-|And joins the two English objects; the Hebrew conjunction is attached to the second between-phrase rendered by you.
29|14|Me corresponds to the first between-phrase's suffix, Ruth.`),
'1:18':d(`0|~|When expresses the narrative circumstance; no independent temporal word precedes saw.
1|~|Naomi names the understood subject of she saw; her name is not repeated in this Hebrew verse.
2|0|She saw or recognized Ruth's determination.|verb
3|1|That introduces what Naomi recognized.|conjunction
4|3|She explicitly refers to Ruth.|pronoun
5-6|2|Was firmly resolved: the participle depicts Ruth making herself strong in her purpose.|verb grammar
7-8|4|To go is the purpose of Ruth's determination.|infinitive
9-10|5|With her identifies Naomi as Ruth's companion.|preposition
11-12|6|She ceased, with Naomi understood as subject.|verb
13|7|Speaking is contextualized as urging Ruth to turn back.|infinitive
14|8|To her identifies Ruth as the person Naomi stopped urging.|pronoun`),
'1:19':d(`0-1,3|0|So they went, referring to the two women.|verb
2|1|Both stresses that Naomi and Ruth continued together.
4|2|Until marks the journey's endpoint.|temporal grammar
5-6|3|They came or arrived.|verb
7|-|To supplies the destination relation before the place name.
8|4-5|Bethlehem is a two-word Hebrew place name.
9-12|7|When they came introduces the arrival scene; the infinitive and suffix express their coming.|temporal grammar
13|-|To supplies the destination relation.
14|8-9|Bethlehem is repeated as the place of arrival.
15|11|All describes the extent of the town's response.
16-17|12|The city means its inhabitants collectively.
18-19|10|Was stirred or in commotion at their arrival.|verb
20-21|13|About them refers to the two returning women.|preposition
22-24|14|And they said; feminine plural agreement points to the women of the town.|verb grammar
25-26|15|Is this is an interrogative demonstrative, expressing surprise.|interrogative
27|16|Naomi is the person the townspeople recognize.`),
'1:20':d(`0-1|0|She said introduces Naomi's answer.|verb
2-3|1|To them refers to the townspeople.|preposition
4|2|Do not prohibits the old form of address.|negative grammar
5|3|Call means address by name.|verb
6|4|Me identifies Naomi.|pronoun
7|5|Naomi means pleasant, contrasting with her present bitterness.
8|6|Call is Naomi's positive instruction.|imperative
9|7|Me is the person to receive the new name.|pronoun
10|8|Mara evokes bitterness, the name Naomi asks them to use.
11|9|For explains the requested change of name.|conjunction
12|-|The is supplied in the English divine title.
13|11|Almighty renders Shaddai, the divine title used by Naomi.
14-15,17|10|Has made bitter describes Naomi's experience of suffering.|verb
16|13|Very intensifies that bitterness.
18-19|12|To me identifies Naomi as the affected person.|preposition`),
'1:21':d(`0|0|I is an explicit first-person pronoun emphasizing Naomi's experience.|pronoun
1-2|2|I went away refers to her earlier departure from Bethlehem.|verb
3|1|Full contrasts her former family circumstances with her present loss.
4,12|3|And empty describes returning bereaved, in contrast with full.
5|-|The is supplied before LORD.
6|5|LORD renders YHWH.
7-11|4|Has brought me back is a causative return verb with a first-person object suffix. Home is the contextual destination, not a separate Hebrew noun.|verb grammar
13|6|Why introduces Naomi's question about her name.|interrogative
14-16|7|Do you call addresses the women of the town.|verb
17|8|Me is Naomi as the person being named.|pronoun
18|9|Naomi again evokes pleasantness in contrast to her suffering.
19|~|Since expresses WEB's causal relation; Hebrew introduces the following clause with and.
20|-|The is supplied before LORD.
21|10|LORD names the one Naomi believes has acted against her.
22-23|11|Has testified uses a legal witness image; Naomi presents her affliction as testimony against her.|verb
24-25|12|Against me identifies Naomi as the object of that testimony.|preposition
26,28|13|And Almighty repeats the divine title Shaddai.
27|-|The is supplied with the divine title.
29-30|14|Has brought harm describes the suffering Naomi attributes to God.|verb
31|15|To me identifies Naomi as the affected person.|pronoun`),
'1:22':d(`0,2|0|So returned resumes the account of Naomi's homecoming.|verb
1|1|Naomi is the returning widow.
3-4|2|And Ruth introduces her companion.
5-6|3|The Moabitess identifies Ruth's Moabite origin.
7-8|4|Her daughter-in-law describes Ruth's relationship to Naomi.
9-10|5|With her identifies Naomi as Ruth's companion.|preposition
11-12|6|Who returned is a feminine singular description associated with the return from Moab; the wording does not assign a new Hebrew name.|relative grammar
13-17|7|From the country of marks the place they left.|preposition
18|8|Moab is that country.
19|9|They explicitly refers to Naomi and Ruth.|pronoun
20|10|Came describes their arrival.|verb
21|-|To supplies the destination relation.
22|11-12|Bethlehem is their destination.
23-26|13|At the beginning of dates their arrival.|temporal grammar
27|15|Barley identifies the crop being harvested.
28|14|Harvest is the season when the grain is gathered.`),
'2:1':d(`0|0|To Naomi introduces the person who has this family connection.
1|~|Had makes the Hebrew to-Naomi construction into an English possessive statement; no separate have verb occurs.
2,7|-|A supplies English indefinite articles before the descriptions.
3|1|A relative or acquaintance connected with Naomi's husband. The installed written form differs from the traditional read form; WEB's kinship sense is supported by the following family clause.
4-6|2|Of her husband identifies the relationship through Elimelech.|preposition
8|4|Mighty or notable describes Boaz's standing.
9|3|Man is the person described as prominent.
10-11|5|Wealth renders capacity or substance in this context, not a claim that he is a soldier.
12-15|6|From the family of identifies the clan relationship.|preposition
16|7|Elimelech is Naomi's deceased husband.
17-19|8|And his name introduces the relative's personal name.
20|-|Was supplies the linking verb.
21|9|Boaz is the relative's name.`),
'2:2':d(`0|1|Ruth is the speaker.
1-2|2|The Moabitess identifies her origin.
3|0|She said begins Ruth's request.|verb
4|3|To marks the addressee.|preposition
5|4|Naomi is the person asked.
6-7,9|5|Let me go is a first-person cohortative expressing Ruth's intention or request.|verb grammar
8|6|Now here conveys the request particle, often translated please, not an exact time marker.
10|~|To makes the field the destination; Hebrew has no separate destination preposition here.
11-12|7|The field is where Ruth hopes to gather grain.
13-14|8|And glean means gathering stalks left behind the harvesters.|verb
15-19|9|Among the ears of grain describes the material Ruth seeks to collect.|preposition
20|10|After places Ruth behind the person whose workers are harvesting.|preposition
21,23|11|Him whose introduces the owner who may show favor.|relative grammar
22,24|14|In his eyes is the idiom for in his estimation; the suffix refers to the field owner.|idiom
25-26|12|I find expresses Ruth's hope of receiving favor.|verb
27|13|Favor means gracious acceptance or permission.
28-29|15|Naomi replied; the Hebrew subject is understood.|verb
30-31|16|To her identifies Ruth as the recipient.|pronoun
32|17|Go grants Ruth permission.|imperative
33-34|18|My daughter is Naomi's affectionate address.`),
'2:3':d(`0-1|0|Ruth went out to find a place to glean.|verb
2-3|1|And came continues her arrival at the field.|verb
4-5|2|And gleaned describes collecting remaining grain.|verb
6-8|3|In the field locates her work.|preposition
9|4|After means behind the harvesters.|preposition
10-11|5|The reapers are the people cutting the crop.
12-16|6-7|Her chance happened: the Hebrew repeats the chance root; WEB describes an apparently incidental arrival without claiming Ruth knew the owner.|idiom
17|-|To supplies the relation to the plot reached.
18-20|8|The portion of is a particular plot of ground.
21-22|9|The field is the larger cultivated area.
23-25|10|Belonging to Boaz identifies the plot's owner.|preposition
26|11|Who introduces Boaz's family connection.|relative grammar
27|-|Was supplies the linking verb.
28-31|12|From the family of describes the clan relationship.|preposition
32|13|Elimelech is the family member linking Boaz and Naomi.`),
'2:4':d(`0|0|Look draws attention to Boaz's arrival.
1|1|Boaz is the field owner.
2|2|Came describes his arrival; Hebrew uses a participle.|verb grammar
3-4|3-4|From Bethlehem identifies where he came from.|preposition
5-6|5|And said introduces his greeting.|verb
7-9|6|To the reapers addresses the harvest workers.|preposition
10-11,13|-|May and be express a wish with an unstated linking verb; the is English usage before LORD.
12|7|LORD renders YHWH in Boaz's greeting.
14-15|8|With you wishes God's presence among the workers.|preposition
16-17|9|They said in response, returning the greeting.|verb
18|10|To him refers to Boaz.|pronoun
19,22-23|11|May he bless you is a wish with a second-person singular object suffix referring to Boaz.|verb grammar
20|-|The is supplied before LORD.
21|12|LORD is repeated as the one asked to bless Boaz.`),
'2:5':d(`0,2|0|Then said introduces Boaz's question.|verb
1|1|Boaz asks about Ruth.
3-5|2|To his servant identifies the worker reporting to Boaz.|preposition
6-8|3|The one stationed or appointed describes his supervisory role.|passive grammar
9|4|Over marks his responsibility.|preposition
10-11|5|The reapers are the workers he supervises.
12|6|Whose asks about the young woman's household connection, not ownership of her person.|interrogative
13-14|7|Young lady refers to Ruth.
15|-|Is supplies the linking verb in the question.
16|8|This points to Ruth in the field.`),
'2:6':d(`0-1|1|The servant is the overseer Boaz questioned.
2-4|2|Who was appointed describes his supervisory position.|passive grammar
5|3|Over marks the workers under his direction.|preposition
6-7|4|The reapers are the harvest workers.
8|0|Answered introduces his reply.|verb
9|8|It is she, the explicit feminine pronoun identifying Ruth.|pronoun
10-11|-|Is the supplies the English linking verb and article.
12|7|Moabite describes Ruth's nationality.
13|6|Lady is the young woman about whom Boaz asked.
14-16|9|Who returned identifies her as Naomi's returning companion.|relative grammar
17|10|With marks her association with Naomi.|preposition
18|11|Naomi is the woman Ruth accompanied.
19-23|12|From the territory of identifies where they came from.|preposition
24|13|Moab is the country left behind.`),
'2:7':d(`0-1|0|She said reports Ruth's earlier request.|verb
2|2|Please is the request particle.|particle
3-5|1|Let me glean is a first-person request to gather leftover grain.|verb grammar
6-7|3|And gather describes collecting the gleanings.|verb
8|5|After places her behind the reapers.|preposition
9-10|6|The reapers are those harvesting.
11-13|4|Among the sheaves means among the tied or gathered stalks.|preposition
14-16|7|So she came describes Ruth's arrival.|verb
17-19|8|And stood or continued describes her sustained presence at work.|verb
20-21|9|Since or from that time introduces the duration.|temporal grammar
22-23|10|The morning is when her work began.
24|11|Until marks the endpoint of the report.|temporal grammar
25|12|Now is the present reporting time.
26-27|~|Except that is WEB's interpretation of a difficult Hebrew clause; the demonstrative literally means this, not a separate exception conjunction.
28-29|14|Her sitting or resting describes Ruth's brief pause.|verb grammar
30|-|A supplies the indefinite article in a little.
31|16|Little qualifies the amount of rest.
32|~|In makes the relation to the house explicit; no separate in preposition is written here.
33-34|15|The house may be a shelter associated with the field; the precise setting of this difficult clause remains a reviewer question.`),
'2:8':d(`0,2|0|Then said introduces Boaz's instructions.|verb
1|1|Boaz addresses Ruth.
3|2|To marks the addressee.|preposition
4|3|Ruth is named as the recipient.
5|4-5|Listen renders a negative rhetorical question, have you not heard, as an appeal for attention.|idiom
6-7|6|My daughter is Boaz's respectful, protective address.
8|7|Do not is a prohibition.|negative grammar
9|8|Go refers to seeking another place to glean.|verb
10-11|9|To glean describes Ruth's work of gathering leftovers.|infinitive
12,14|10|In a field identifies the place of gleaning.|preposition
13|11|Another distinguishes other owners' fields.
15|12|And also adds a further instruction.|conjunction
16|13|Not negates the following departure.|negative grammar
17|14|Pass or move away means leaving this field.|verb
18-19|15|From here identifies the field she should remain in.|preposition
20,22|16|But here contrasts remaining in this place with going elsewhere.
21,23|17|Stay closely attached means remain with the same group of workers.|verb
24|18|With marks association with Boaz's women workers.|preposition
25-26|19|My maidens are the young women working for Boaz.`),
'2:9':d(`0,3|-|Let and be supply the English directive and linking verb; Hebrew begins your eyes on the field.
1-2|0|Your eyes means Ruth's attentive gaze.
4-6|1|On the field directs her attention to the harvesting area.|preposition
7|2|That introduces the field's description.|relative grammar
8-9|3|They reap refers to the harvesters cutting grain.|verb
10-11|4|And go is a continuing instruction to Ruth.|verb grammar
12-13|5|After them has a feminine plural suffix referring to the women workers.|preposition
14|6|Have not introduces a rhetorical question expecting agreement.|interrogative
15-16|7|I commanded refers to Boaz's instructions to his workers.|verb
17-19|9|The young men are the male workers Boaz has instructed.
20|10|Not to introduces the prohibited action.|negative grammar
21-23|11|Touch you here concerns harming or molesting Ruth; the suffix is the direct object.|infinitive
24-27|12|When you become thirsty introduces the circumstance for drinking.|verb grammar
28|13|Go directs Ruth to the water supply.|verb
29|14|To marks the destination.|preposition
30-31|15|The vessels are containers holding water.
32-33|16|And drink grants access to that water.|verb
34-36|17|From what introduces the water made available.|relative grammar
37-39|19|The young men are the workers drawing water.
40-41|18|Have drawn refers to bringing water from its source.|verb`),
'2:10':d(`0-2|0|Then she fell describes Ruth lowering herself before Boaz.|verb
3|1|On marks the position of her face.|preposition
4-5|2|Her face is the bodily expression of deep respect.
6-8|3|And bowed herself is a reflexive act of homage.|verb grammar
9-11|4|Toward the ground uses the Hebrew directional ending.|directional grammar
12-13|5|And said introduces Ruth's grateful question.|verb
14-15|6|To him identifies Boaz.|pronoun
16|7|Why asks the reason for his kindness.|interrogative
17-19|8|Have I found is a first-person verb referring to Ruth.|verb
20|9|Favor means gracious acceptance.
21-23|10|In your eyes means in your estimation, with Boaz as the addressee.|idiom
24-30|11|To recognize me is a causative infinitive with an object suffix; WEB expands it into take knowledge of me, meaning pay favorable attention to Ruth.|infinitive grammar
31-32|12|And I contrasts Ruth's position with the favor shown her.
33-34|-|Am a supplies the English linking verb and indefinite article.
35|13|A foreign woman, emphasizing Ruth's outsider status.`),
'2:11':d(`0|1|Boaz is the speaker.
1|0|Answered introduces his response.|verb
2|3|To her identifies Ruth.|pronoun
3-6|4-6|It has certainly been reported to me: the infinitive absolute repeats the report root for emphasis.|passive grammar
7|7|All emphasizes the extent of what he has heard.
8|-|About makes the relation of all to the following account natural in English.
9|8|What introduces Ruth's actions.|relative grammar
10-12|9|You have done refers to Ruth's care for Naomi.|verb
13|10|With or toward marks the recipient of Ruth's conduct.|preposition
14-15|11|Your mother-in-law is Naomi.
16|12|After locates Ruth's conduct following the bereavement.|temporal grammar
17|-|The is supplied in the English death-of phrase.
18-19|13|Death of introduces the person who died.
20-21|14|Your husband is Ruth's deceased husband.
22,24-26|15|And you left describes Ruth's departure from her former home.|verb
23|~|How connects the report's content in English; no separate Hebrew how word occurs.
27-28|16|Your father is one of the family members Ruth left.
29-30|17|Your mother is joined to father by the Hebrew conjunction.
31,33-34|18|And the land of identifies Ruth's homeland.
32|-|The is supplied before the construct noun land.
35-36|19|Your birth refers to Ruth's place of origin.
37-39|20|And you came describes Ruth's journey to Judah.|verb
40|21|To marks the new community she joined.|preposition
41|-|A is supplied before people.
42|22|People refers to Naomi's Israelite community.
43|23|That introduces the description of that community.|relative grammar
44,46|25|You knew refers to Ruth's previous personal knowledge.|verb
45|24|Not negates that prior knowledge.|negative grammar
47|26-27|Before renders yesterday and the day before as an idiom for former times.|idiom`),
'2:12':d(`0,3|0|May he repay is Boaz's prayer that Ruth's kindness receive a fitting return.|verb grammar
1,15|-|The is English usage before LORD in both occurrences.
2|1|LORD renders YHWH, the one invoked in the blessing.
4-5|2|Your work refers to Ruth's demonstrated care for Naomi.
6,10|3|And may it be continues the wish; Hebrew has a jussive linking verb.|verb grammar
7|-|A supplies the indefinite article before reward.
8|5|Full means complete, qualifying the reward.
9,13|4|Your reward is the recompense Boaz wishes Ruth to receive; WEB expresses its possessive as to you.
11-12|~|Given to makes receiving the reward explicit; Hebrew does not add a separate give verb here.
14|6|From marks the source of the desired reward.|preposition
16|7|LORD is repeated as that source.
17|-|The is supplied before God of Israel.
18-19|8|God of identifies Israel's God.
20|9|Israel is the people whose God Ruth has sought.
21|13|Under introduces the protection image.|preposition
22|10|Whose connects the image to Israel's God.|relative grammar
23|14|His wings is a protective metaphor, recalling shelter beneath a bird's wings.
24-26|11|You have come describes Ruth's movement toward that protection.|verb
27-29|12|To seek refuge means trusting in protection rather than merely entering a location.|infinitive`),
'2:13':d(`0-2|0|Then she said introduces Ruth's reply.|verb
3-5|1|May I find expresses Ruth's wish for continued acceptance.|verb grammar
6|2|Favor is gracious regard from Boaz.
7-9|3|In your eyes means in your estimation.|idiom
10-11|4|My lord is a respectful human address to Boaz, not the divine name.
12|5|Because introduces the reason for Ruth's gratitude.|conjunction
13-16|6|You have comforted me includes a first-person object suffix referring to Ruth.|verb grammar
17-18|7|And because adds the second reason.|conjunction
19-21|8|You have spoken refers to Boaz's encouraging words.|verb
22-23|9-10|To the heart is a Hebrew idiom for speaking reassuringly or kindly.|idiom
24-25|11|Your servant is Ruth's humble way of referring to herself.
26-27|12|Though I introduces the contrast with her lowly status.
28|14|Am renders the Hebrew be verb in the comparison.|verb
29|13|Not negates her membership in the servant group.|negative grammar
30-32|15|As one of introduces the comparison.|comparison grammar
33-34|16|Your servants are Boaz's established women workers.`),
'2:14':d(`0,2|3|At the time locates the invitation.|temporal grammar
1|4|The meal identifies the workers' eating time.
3|2|Boaz gives the invitation.
4|0|Said introduces his words.|verb
5-6|1|To her identifies Ruth.|pronoun
7|5|Come near is an imperative to Ruth.|imperative
8|6|Here identifies the meal's location.
9-10|7|And eat is an instruction continuing the invitation.|verb grammar
11|8|Some renders the partitive from, a share of the food.|preposition
12|9|Bread is the food offered.
13-14|10|And dip continues the meal instructions.|verb
15-16|11|Your morsel is Ruth's piece of bread.
17-19|12|In the vinegar refers to the sour liquid used with the meal.|preposition
20-21|13|She sat down to share the meal.|verb
22|14|Beside marks her place next to the workers.|preposition
23-24|15|The reapers are those sharing the meal.
25,27|16|And passed renders a masculine singular verb, referring to Boaz or a distributor. WEB's plural subject is explained separately rather than assigned to this singular form.|verb grammar
26|~|They is WEB's plural subject for an installed singular he passed verb; no separate plural Hebrew pronoun is present, so this subject receives no invented ownership.
28|17|To her identifies Ruth as recipient.|pronoun
29-30|18|Parched grain is roasted grain suitable for eating.
31-32|19|She ate describes Ruth's participation.|verb
33-34|20|Was satisfied means she had enough food.|verb
35-36|21|And left means she had food remaining.|verb
37-39|-|Some of it supplies the understood object of left; no separate object words occur here.`),
'2:15':d(`0-4|0|She arose begins the next action; when expresses the narrative timing of this Hebrew verb.|verb grammar
5-6|1|To glean states why she got up.|infinitive
7|3|Boaz gives further instructions.
8|2|Commanded is a direct order to his workers.|verb
9-11|5|His young men are the harvest workers under his authority.
12|6|Saying introduces the content of the command.|infinitive grammar
13-15|10|Let her glean permits Ruth to gather grain.|verb grammar
16|7|Even extends permission beyond the usual edges and leftovers.
17|8|Among places Ruth between the gathered stalks.|preposition
18-19|9|The sheaves are bundles of harvested grain.
20-21|11|And not prohibits the following action.|negative grammar
22-23|12|Shame her or humiliate her: the causative verb includes Ruth as object.|verb grammar`),
'2:16':d(`0|0|Also adds deliberate help beyond permission to glean.
1-2|1-2|Pull out is emphasized by an infinitive absolute and matching verb; workers are to draw stalks out deliberately.|verb grammar
3|-|Some supplies the understood quantity to be pulled out.
4-5|3|For her identifies Ruth as beneficiary.|preposition
6|4|From marks the source of the stalks.|preposition
7-8|5|The bundles are the collected stalks.
9-10|6|And leave directs the workers to leave grain for Ruth.|verb
11|-|It supplies the understood object of leave.
12-14|7|Let her glean states the intended result of leaving grain.|verb grammar
15-16|8|And do not prohibits rebuking her.|negative grammar
17|9|Rebuke means scold or reprimand.|verb
18|10|At her identifies Ruth as the person not to be rebuked.|pronoun`),
'2:17':d(`0-2|0|So she gleaned resumes Ruth's work.|verb
3-5|1|In the field locates the work.|preposition
6|2|Until marks its duration.|temporal grammar
7|3|Evening is when she stopped gathering.
8-11|4|She beat out the stalks to separate grain from them.|verb
12-13|6|That which introduces the grain she collected.|relative grammar
14-16|7|She had gleaned refers to her gathered stalks.|verb
17-19|8|And it was introduces the resulting quantity.|verb
20,22|9|About an ephah is an approximate dry measure, commonly estimated around 22 liters; the ancient capacity is not exact.
21,23|-|An and of supply English article and measure syntax.
24|10|Barley is the crop Ruth brought back.`),
'2:18':d(`0-1,3|0|She lifted up the grain to carry it.|verb
2|-|It supplies the understood object, the gathered barley.
4-5|1|And came describes Ruth's return.|verb
6|~|Into makes the city the destination; no separate into preposition stands here.
7-8|2|The city is Bethlehem.
9,12|3|Then saw describes Naomi seeing Ruth's gleanings.|verb
10-11|4|Her mother-in-law is Naomi.
13|6|What introduces the gathered produce.|relative grammar
14-16|7|She had gleaned refers to Ruth's work.|verb
17-20|8|And she brought out describes Ruth producing her remaining food.|verb
21-22|9|And gave is Ruth's sharing action.|verb
23-24|10|To her identifies Naomi as recipient.|pronoun
25-26|12|That which introduces the leftover food.|relative grammar
27-29|13|She had left refers to what remained of Ruth's meal.|verb
30-33|14|From her satisfaction means after she had eaten enough.|noun phrase`),
'2:19':d(`0-1|2|Her mother-in-law is Naomi.
2|0|Said introduces Naomi's questions.|verb
3-4|1|To her identifies Ruth.|pronoun
5|3|Where asks the place of gleaning.|interrogative
6-8|4|Have you gleaned addresses Ruth's work.|verb
9|5|Today is this day of harvesting.
10|6|Where repeats the question about location.|interrogative
11-13|7|Have you worked uses the general verb do for Ruth's labor.|verb
14|10|Blessed expresses Naomi's wish for the benefactor.
15|8|May he be supplies the expressed Hebrew wish verb.|verb grammar
16-19|9|The one recognizing you is a participle with a second-person object suffix, referring to the person who favored Ruth.|participle grammar
20-21|11|She told introduces Ruth's account.|verb
22-23|12|To her mother-in-law identifies Naomi as recipient.
24|16|With him marks the person associated with Ruth's work.|preposition
25|14|Whom introduces that person's identification.|relative grammar
26-28|15|She had worked refers to Ruth's labor that day.|verb
29-30|19|The man's refers to the owner or overseer she encountered.
31|18|Name introduces his personal identity.
32|22|With him is the second occurrence of the association phrase.|preposition
33|20|Whom introduces the description of the man.|relative grammar
34-35|21|I worked is Ruth's own first-person account.|verb
36|23|Today repeats the time of the work.
37|-|Is supplies the linking verb before his name.
38|24|Boaz is the man Ruth names.`),
'2:20':d(`0|1|Naomi responds to Ruth's report.
1|0|Said introduces Naomi's blessing.|verb
2-4|2|To her daughter-in-law identifies Ruth as recipient.|preposition
5,7|-|May and be express the blessing in English; no separate linking verb is written here.
6|4|He explicitly refers to Boaz.|pronoun
8|3|Blessed is the blessing invoked on Boaz.
9,11|5|By the LORD renders the Hebrew relation to YHWH.|preposition
10|-|The is supplied before LORD.
12|6|Who introduces the one whose kindness continues; whether the relative clause refers to the LORD or Boaz is debated and is not settled by the highlight.|relative grammar
13,15|8|Has abandoned means ceased or left behind.|verb
14|7|Not negates abandonment.|negative grammar
16-17|9|His kindness is continuing loyal care; its referent follows the relative-clause interpretation.
18|10|Toward marks those receiving that care.|preposition
19-20|11|The living are the surviving family members.
21-22|12|And toward adds the deceased to the relationship.|preposition
23-24|13|The dead refers to the deceased family whose interests remain involved.
25|16|Naomi is named again as speaker.
26|14|Said introduces her explanation of Boaz's kinship.|verb
27-28|15|To her identifies Ruth.|pronoun
29-30|19|The man refers to Boaz.
31-32|-|Is a supplies the linking verb and article.
33-34|17|Close relative describes Boaz's family proximity.
35-36|18|To us includes Naomi and Ruth in that relationship.|preposition
37-41|20|One of our redeemers: a family member with a role in recovering family property and protecting family interests; the term is more specific than merely any relative.`),
'2:21':d(`0|1|Ruth is the speaker.
1-2|2|The Moabitess repeats her origin.
3|0|Said introduces her report.|verb
4|3-4|Yes or moreover adds what Boaz had told her.|conjunction
5-6|5|He said reports Boaz's words.|verb
7-8|6|To me identifies Ruth as addressee.|pronoun
9-12|11|You shall remain closely attached is addressed to Ruth in the feminine singular.|verb grammar
13|7|With marks association with the workers.|preposition
14|9-10|Who belong to me supplies the possessive relation for Boaz's workers.|possessive grammar
15-16|8|Young men is the masculine plural worker term Ruth uses in reporting his instruction.
17|12-13|Until introduces the endpoint.|temporal grammar
18-20|14|They finish refers to the workers completing the harvest.|verb
21|16|All means the whole harvest.
22|18-19|Which belongs to me supplies the possessive relation for Boaz's crop.|possessive grammar
23|17|Harvest is the crop being gathered.`),
'2:22':d(`0|1|Naomi gives Ruth advice.
1|0|Said introduces that advice.|verb
2|2|To marks the addressee.|preposition
3|3|Ruth is named as recipient.
4-5|4|Her daughter-in-law describes Ruth's relationship to Naomi.
6-7|-|It is supplies the unstated linking construction.
8|5|Good means advisable or beneficial in these circumstances.
9-10|6|My daughter is Naomi's affectionate address.
11|7|That introduces the course she recommends.|conjunction
12-14|8|You go out refers to Ruth going to work.|verb
15|9|With marks the companions she should remain among.|preposition
16-17|10|His maidens are Boaz's young women workers, a feminine term distinct from young men in Ruth's report.
18,21|11|And not states the harm to avoid.|negative grammar
19|-|That carries forward the English subordinate clause.
20,22|12|They encounter or harm describes the threatening treatment Naomi wants Ruth to avoid.|verb
23|13|You identifies Ruth as the potential target.|pronoun
24,27|14|In a field identifies the place of possible danger.|preposition
25|-|Any makes the indefinite scope explicit in English.
26|15|Other distinguishes fields outside Boaz's protection.`),
'2:23':d(`0-3|0|So she kept close describes Ruth following the advice.|verb
4-7|1|With the maidens of identifies the women she worked alongside.|preposition
8|2|Boaz is their employer or household head.
9-10|3|To glean states her purpose.|infinitive
11|4|Until marks how long she continued.|temporal grammar
12|-|The is supplied in the English completion phrase.
13-14|5|Completion of describes the harvest's ending.|infinitive grammar
15|7|Barley identifies the first crop.
16|6|Harvest refers to gathering that grain.
17,20|8|And harvest adds the later crop-gathering period.
18|-|Of is supplied to join wheat to harvest in English.
19|9|Wheat identifies the second crop.
21-23|10|And she lived describes Ruth's residence.|verb
24|11|With marks her household companion.|preposition
25-26|12|Her mother-in-law is Naomi.`),
'3:1':d(`0|2|Naomi is the speaker.
1-2|3|Her mother-in-law identifies Naomi's relationship to Ruth.
3|0|Said introduces Naomi's proposal.|verb
4-5|1|To her identifies Ruth.|pronoun
6-7|4|My daughter is Naomi's affectionate address.
8,10|5|Shall not introduces a rhetorical question expecting agreement.|interrogative
9,11|6|I seek describes Naomi's intention to find security for Ruth.|verb
12|8|Rest means a secure settled household, here associated with marriage.
13-14|7|For you identifies Ruth as beneficiary.|preposition
15|9|That introduces the intended result.|relative grammar
16-19|10|It may be well means that Ruth's situation may prosper.|verb
20-21|11|For you repeats Ruth as beneficiary.|preposition`),
'3:2':d(`0|0|Now introduces the practical basis of Naomi's proposal.
1|1|Is not asks for agreement about the family connection.|interrogative
2|2|Boaz is the man Naomi has in mind.
3-4|3|Our kinsman describes a known family connection, including Naomi and Ruth.
5|6|With marks Ruth's association with the workers.|preposition
6|4|Whose connects the women to Boaz.|relative grammar
7|7|His maidens are the women workers Ruth accompanied.
8-9|5|You were refers to Ruth's time working alongside them.|verb
10|8|Look directs Ruth's attention to the opportunity.
11|9|He explicitly identifies Boaz.|pronoun
12-14|10|Will be winnowing uses a participle for his anticipated work separating grain from chaff.|verb grammar
15|13|Barley is the grain being processed.
16|14|Tonight is this night's work period.
17-18|~|On the expresses WEB's setting relation; the Hebrew construct phrase connects threshing floor and barley without a separate on preposition.
19-20|12|Threshing floor is the place or operation where grain is processed.`),
'3:3':d(`0-2|0|Therefore wash yourself continues Naomi's instructions; the feminine second-person verb addresses Ruth.|verb grammar
3-4|1|Anoint yourself means apply oil, part of personal preparation.|verb
5-6|2-4|Put your garment on yourself: WEB compresses this into get dressed; the written and read traditions differ in the garment's number.|verb grammar
7-9|~|And go down follows the traditional second-person reading. The installed written witness at position 5 instead has a first-person form, and is not assigned gold ownership for WEB's instruction.
10|~|To makes the destination relation explicit; no separate to preposition occurs here.
11-13|6|The threshing floor is the place where Boaz is working.
14|-|But supplies the contrast between going there and remaining unnoticed.
15|7|Do not introduces the prohibition.|negative grammar
16-18|8|Make yourself known is a reflexive or passive recognition verb, warning Ruth not to reveal her presence yet.|verb grammar
19-21|9|To the man refers to Boaz.|preposition
22|10|Until marks the endpoint of remaining unnoticed.|temporal grammar
23-25|11|His finishing is an infinitive with a masculine suffix referring to Boaz.|infinitive grammar
26|12|Eating is one part of the meal.|infinitive
27-28|13|And drinking completes the meal description.|infinitive`),
'3:4':d(`0-2|0|Let it be introduces the next step in the instructions.|verb grammar
3-6|1|When he lies down is an infinitive with a suffix referring to Boaz.|temporal grammar
7-10|2|You shall take note directs Ruth to recognize the location.|verb
11-12|4|The place is where Boaz settles for the night.
13|5|Where introduces the location clause.|relative grammar
14-16|6|He lies down describes Boaz's sleeping position.|verb
17-21|8|Then you shall come in continues the instruction to Ruth.|verb
22|9|Uncover is an instruction to expose what covers the foot-place.|verb
23-24|10|His feet renders the place of his feet. Suggestions of a sexual euphemism are disputed; the highlight does not assert that interpretation.
25-27|~|And lie down follows the traditional second-person reading. Installed written position 11 is first-person, so these WEB words receive an explanation without fabricated ownership of that form.
28-29|12|And he explicitly shifts attention to Boaz.|pronoun
30-31|13|Will tell describes Boaz explaining the next action.|verb
32|14|To you identifies Ruth as recipient.|pronoun
33|16|What introduces the action to be explained.|relative grammar
34-35|17|You should do is addressed to Ruth in the feminine singular.|verb grammar`),
'3:5':d(`0-1|0|Ruth said in response to Naomi.|verb
2-3|1|To her refers to Naomi.|pronoun
4|2|All expresses the completeness of Ruth's agreement.
5|3|That introduces Naomi's instructions.|relative grammar
6-7|4|You say addresses Naomi in the feminine singular.|verb grammar
8-10|5|I will do states Ruth's intention to carry them out.|verb`),
'3:6':d(`0-2|0|Ruth went down to the working area.|verb
3|~|To makes the destination explicit; no separate preposition occurs before threshing floor.
4-6|1|The threshing floor is Boaz's location.
7-8|2|And did describes Ruth carrying out the instructions.|verb
9|3|According to all conveys complete compliance.
10|4|That introduces what Naomi had commanded.|relative grammar
11-12|6|Her mother-in-law is Naomi.
13-14|5|Commanded her is a verb with Ruth as its object suffix.|verb grammar`),
'3:7':d(`0,2-3|0|When he had eaten places Boaz's meal before the following action.|verb grammar
1|1|Boaz is the man at the threshing floor.
4-5|2|And drank completes the meal description.|verb
6,9-10|3|And was glad describes a contented state; it does not by itself establish intoxication.|verb
7-8|4|His heart denotes Boaz's inner disposition.
11-12|5|He came or went to the sleeping place.|verb
13-15|6|To lie down states his purpose.|infinitive
16-19|7|At the end of locates his resting place.|preposition
20-21|8|The heap is the gathered pile.
22-23|-|Of grain identifies the understood contents of the heap in English; no separate grain word stands here.
24-25|9|She came refers to Ruth approaching.|verb
26|10|Quietly or secretly describes her approach.
27|11|She uncovered the foot-place.|verb
28-29|12|His feet again renders the place at his feet; disputed euphemistic interpretations are not asserted.
30-32|13|And she lay down describes Ruth's action.|verb`),
'3:8':d(`0-1|1-2|At the middle of the night gives the time.|temporal grammar
2-3|4|The man is Boaz.
4-5|3|Was startled describes his sudden alarm.|verb
6-8|5|And turned himself describes his movement in response; the exact physical motion is uncertain.|verb
9-10|6|And look introduces what he discovers.
11|-|A supplies the indefinite article before woman.
12|7|Woman refers to Ruth, initially unrecognized by Boaz.
13|8|Lying is a feminine participle describing Ruth's position.|participle grammar
14|~|At supplies the spatial relation; no separate at preposition occurs with foot-place here.
15-16|9|His feet refers to the place by Boaz's feet.`),
'3:9':d(`0-1|0|Boaz said, beginning his question.|verb
2|1|Who asks the woman's identity.|interrogative
3|-|Are supplies the unstated linking verb.
4|2|You addresses Ruth in the feminine singular.|pronoun
5-6|3|She said in response, introducing Ruth's identification.|verb
7|4|I is an explicit first-person pronoun.|pronoun
8|-|Am supplies the linking verb.
9|5|Ruth gives her name.
10-11|6|Your servant is Ruth's humble self-designation.
12-13|7|And spread asks Boaz to extend his covering.|verb
14-18|8|Your wing or garment-edge is rendered corner of your garment. The covering image recalls refuge under divine wings in 2:12 and here conveys a request for marital protection.
19|9|Over marks the person to be covered.|preposition
20-21|10|Your servant repeats Ruth's self-designation.
22|11|For introduces the basis for her request.|conjunction
23|13|You explicitly identifies Boaz.|pronoun
24-25|-|Are a supplies the linking verb and article.
26-27|12|A family redeemer is a relative with a role in recovering family interests; the phrase is more specific than any near acquaintance.`),
'3:10':d(`0-1|0|Boaz said in reply.|verb
2|2|You explicitly addresses Ruth.|pronoun
3|-|Are supplies the linking verb.
4|1|Blessed is the blessing Boaz pronounces.
5,7|3|By the LORD relates the blessing to YHWH.|preposition
6|-|The is supplied before LORD.
8-9|4|My daughter is Boaz's affectionate address.
10-13|5|You have made better describes an increase in the kindness Ruth shows.|verb
14|6|Your loyal kindness concerns her care for the family.
15-18|7|The latter describes the later act of kindness, her present request.
19|8|Than introduces the comparison.|comparison grammar
20-22|9|The former describes her earlier kindness, especially accompanying Naomi.
23,25|10|In not introduces the conduct explaining that kindness.|negative grammar
24,26|11-12|Going after means pursuing as a potential partner.|idiom
27-28|13|Young men are the men Ruth has not chosen to pursue.
29|14|Whether introduces the first alternative.|conjunction
30|15|Poor describes men lacking wealth.
31|16|Or introduces the second alternative.|conjunction
32|17|Rich describes men with wealth.`),
'3:11':d(`0|0|Now introduces reassurance and commitment.
1-2|1|My daughter addresses Ruth.
3|2|Do not negates the fear command.|negative grammar
4-5|3|Be afraid means fear the outcome of her request.|verb
6-8|7|I will do is Boaz's commitment.|verb
9-10|8|For you identifies Ruth as beneficiary.|preposition
11|4|All expresses the extent of his commitment.
12|5|That introduces the request he will fulfill.|relative grammar
13-14|6|You say refers to Ruth's request.|verb
15|9|For introduces the reason for his confidence.|conjunction
16|11|All stresses the community's shared recognition.
17-19|12|The gate of is rendered the city of: the gate represents the public community, not a different Hebrew word meaning city.
20-21|13|My people is Boaz's community.
22|10|Knows uses a participle for the community's recognition.|participle grammar
23|14|That introduces what is known.|conjunction
24|17|You explicitly addresses Ruth.|pronoun
25-26|-|Are a supplies the linking verb and article.
27|16|Worth or strength describes Ruth's excellence of character and capability.
28|15|Woman is Ruth in the expression woman of worth.`),
'3:12':d(`0|0|Now introduces a qualification.
1-2|-|It is supplies an English linking construction.
3|1-2|Truly or indeed affirms Boaz's family role.
4|3|That introduces the statement about his status.|conjunction
5|6|I explicitly refers to Boaz.|pronoun
6-7|-|Am a supplies the linking verb and article.
8-9|5|A redeemer is a family member with a recognized recovery role.
10|7|And moreover introduces the competing relative's claim.
11-12|8|There is states that another relative exists.|existential grammar
13|-|A supplies the indefinite article.
14|9|Redeemer is the second occurrence, referring to the other man.
15|10|Nearer describes a closer family relationship.
16-17|11|Than me makes Boaz the point of comparison.|comparison grammar`),
'3:13':d(`0|0|Stay overnight is an instruction to Ruth.|imperative
1-2|1|This night is the current night at the threshing floor.
3|-|And connects the next clause in English; Hebrew also has a be clause not separately rendered.
4-6|3|In the morning gives the time for resolving the matter.|temporal grammar
7|4|If introduces the first possible outcome.|conjunction
8-17|5|He redeems you: one Hebrew verb with Ruth as object supplies the expanded English perform for you the part of a kinsman.|verb grammar
18|6|Good approves that outcome.
19-24|7|Let him redeem expresses permission for the nearer relative to exercise his role; the expanded English phrase renders one verb.|verb grammar
25-26|8|But if introduces the alternative.|conjunction
27-28|10|He is willing supplies the volitional element of the Hebrew verb; WEB expresses its negation with will not.|verb grammar
29|9|Not negates his willingness.|negative grammar
30-37|11|To redeem you is an infinitive with Ruth as object; WEB expands the family duty rather than naming a different action.|infinitive grammar
38,40-48|12|Then I will redeem you is Boaz's own commitment, with Ruth as object suffix.|verb grammar
39|13|I explicitly emphasizes Boaz as the alternative redeemer.|pronoun
49|~|As introduces the English oath formula; no separate as word occurs in Hebrew.
50|-|The is supplied before LORD.
51|15|LORD renders YHWH, invoked as oath witness.
52|14|Lives supplies the living divine witness of the oath.
53-54|16|Lie down tells Ruth to remain resting.|imperative
55|17|Until marks the endpoint.|temporal grammar
56-57|18|The morning is when she may leave.`),
'3:14':d(`0-1|0|She lay down describes Ruth remaining through the night.|verb
2|~|At supplies the spatial relation without a separate Hebrew preposition.
3-4|1|His foot-place: the installed written form is singular; the traditional read form is plural. WEB feet identifies the same location without settling the form's number.
5|2|Until marks the duration.|temporal grammar
6-7|3|The morning is the end of the night.
8-11|4|Then she arose describes Ruth preparing to leave.|verb
12|5|Before introduces the low-light time; the written and read spellings differ without changing this temporal sense.|temporal grammar
13|7|One is literally a man, used generically.
14-15|6|Could recognize describes seeing clearly enough to identify someone.|verb
16|9|Another is literally his fellow, the other person recognized.
17|-|For expresses the explanatory relation in English; Hebrew joins the next speech with and.
18-19|10|He said refers to Boaz's instruction.|verb
20-21,23-24|12|Let it be known uses a passive recognition verb in a negative wish.|passive grammar
22|11|Not prohibits disclosure.|negative grammar
25|13|That introduces the information not to be disclosed.|conjunction
26-27|15|The woman is Ruth.
28|14|Came describes her arrival at the threshing floor.|verb
29|~|To supplies the destination relation.
30-32|16|The threshing floor is the location of the encounter.`),
'3:15':d(`0-1|0|Boaz said, introducing the gift of grain.|verb
2|1|Bring or give here is an imperative asking Ruth to hold out her covering.|imperative
3-4|2|The mantle is a wrap or outer cloth capable of holding grain.
5|3|That introduces its relation to Ruth.|relative grammar
6|-|Is supplies the linking verb.
7-8|4|On you identifies the covering Ruth is wearing.|preposition
9-10|5|And hold is an instruction to grasp the cloth.|imperative
11|6|It refers to the mantle.|pronoun
12-13|7|She held describes Ruth complying.|verb
14|8|It is the same mantle, in the repeated hold phrase.|pronoun
15-17|9|And he measured refers to Boaz portioning the grain.|verb
18|10|Six states the number of portions.
19-20|-|Measures of makes the elliptical quantity natural in English. Hebrew gives no unit, so the size of the gift is not fixed by this phrase.
21|11|Barley is the grain given.
22-23|12|And placed describes Boaz putting the load on Ruth.|verb
24|-|It supplies the understood grain object.
25-26|13|On her identifies Ruth as the carrier.|preposition
27-29|14|Then he went follows the installed masculine Hebrew verb. Other witnesses read she; WEB here agrees with the installed form.|verb grammar
30|~|Into supplies the destination relation.
31-32|15|The city is Bethlehem.`),
'3:16':d(`0-2|0|When she came introduces Ruth's return.|verb grammar
3|1|To marks the person she approached.|preposition
4-5|2|Her mother-in-law is Naomi.
6-7|3|She said refers to Naomi addressing Ruth.|verb
8-11|4-5|Who are you is rendered how did it go: WEB understands the question as asking Ruth's changed situation, not failing to recognize her.|idiom
12-13|6|My daughter is Naomi's address.
14-15|7|She told refers to Ruth recounting events.|verb
16|8|To her identifies Naomi as recipient.|pronoun
17|10|All describes the scope of Ruth's account.
18|11|That introduces Boaz's actions.|relative grammar
19-20|14|The man is Boaz.
21-22|12|Had done refers to his response and gift.|verb
23-24|13|For her identifies Ruth as beneficiary.|preposition`),
'3:17':d(`0-1|0|Ruth said, continuing her account.|verb
2-3|4|He gave refers to Boaz giving the barley.|verb
4|5|To me identifies Ruth as recipient.|pronoun
5|3|These points to the grain she brought home.
6|1|Six is the number of portions.
7-8|-|Measures of supplies the unspecified measure construction; the Hebrew does not name a unit.
9|2|Barley is the grain given.
10|6|For introduces Boaz's stated reason.|conjunction
11-12|7|He said reports Boaz's instruction. The traditional reading adds to me, but WEB does not need a fabricated primary position for it.|verb grammar
13|8|Do not negates going empty.|negative grammar
14|9|Go or come describes Ruth's return.|verb
15|10|Empty means without anything to bring.
16|11|To marks the destination person.|preposition
17-18|12|Your mother-in-law is Naomi.`),
'3:18':d(`0-2|0|Naomi said in response to Ruth's report.|verb
3|1|Sit or remain is rendered wait, advising patience.|imperative
4-5|2|My daughter addresses Ruth.
6|3-4|Until introduces the endpoint of waiting.|temporal grammar
7-8|5|You know refers to Ruth learning the outcome.|verb
9|6|How is rendered what in WEB's natural question about the outcome.
10-11|7-8|The matter falls is an idiom for how the affair turns out.|idiom
12|9|For explains why the wait should be short.|conjunction
13-14|12|The man is Boaz.
15,17|11|Will rest means remain inactive or quiet.|verb
16|10|Not negates his resting.|negative grammar
18|13-14|Until introduces the condition for his stopping.|temporal grammar
19-21|15|He finishes means he brings the affair to a conclusion.|verb
22|16|The matter is the family redemption question.
23|17|Today emphasizes Naomi's expectation of prompt action.`),
'4:1':d(`0-1|0|And Boaz resumes his action after the night encounter.
2-3|1|Went up describes his movement to the public meeting place.|verb
4|~|To makes the destination relation explicit.
5-6|2|The gate is the town's place of public business.
7-9|3|And sat down describes Boaz taking a place there.|verb
10|4|There refers to the gate.
11|5|Look draws attention to the relative's arrival.
12-14|6|The redeemer is the nearer relative discussed in chapter 3.
15-16|8|Of whom introduces Boaz's earlier reference to him.|relative grammar
17|10|Boaz is the subject of the earlier speaking.
18|9|Spoke refers to the previous conversation.|verb
19-20|7|Passing by uses a participle to describe the man's arrival.|participle grammar
21|~|Boaz names the understood speaker; Hebrew does not repeat his name here.
22|11|Said introduces the invitation.|verb
23-24|-|To him supplies the understood recipient of the invitation.
25-26|12|Turn aside is a masculine singular command to the relative.|imperative
27|14|Here identifies the place beside Boaz.
28|15-16|Friend renders an anonymous placeholder, roughly so-and-so; the text does not preserve the man's personal name.
29|-|And joins the commands in English without a separate Hebrew conjunction.
30-31|13|Sit is the second command.|imperative
32-34|17|He turned aside describes compliance.|verb
35-37|18|And sat down completes his response.|verb`),
'4:2':d(`0|~|Boaz supplies the understood subject; no name is repeated in the Hebrew verse.
1|0|He took means selected or brought together the witnesses.|verb
2|1|Ten counts the selected men.
3|2|Men are the persons chosen.
4-7|3|From the elders of identifies the town's recognized senior representatives.|preposition
8-9|4|The city is Bethlehem.
10-11|5|And said introduces his instruction.|verb
12-13|6|Sit is a plural command to the selected men.|imperative
14|7|Here identifies the meeting place.
15-18|8|And they sat down describes their compliance.|verb`),
'4:3':d(`0-1|0|Boaz said, beginning the property discussion.|verb
2-5|1|To the redeemer identifies the nearer relative.|preposition
6|8|Naomi is the widow connected with the land.
7-10|9|Who returned describes her coming back from Moab.|relative grammar
11-15|10|From the territory of identifies the place left behind.|preposition
16|11|Moab is that country.
17-18|7|Has sold or is selling describes the land transaction; WEB presents the sale as the current matter.|verb grammar
19-21|2|The portion of is the particular plot.
22|3|The field is the land under discussion.
23|4|Which introduces its family ownership.|relative grammar
24|-|Was supplies the English linking verb.
25-26|5|Our brother means a male relative, not necessarily a biological sibling.
27|6|Elimelech's identifies the family member whose land it was.`),
'4:4':d(`0|0|I is an explicit pronoun emphasizing Boaz's initiative.|pronoun
1|1|I said or thought introduces his decision to inform the relative.|verb
2-5|2-3|Uncover your ear is an idiom for telling or informing you, not a physical uncovering.|idiom
6|4|Saying introduces the offer.|infinitive grammar
7|5|Buy is a direct command to acquire the land.|imperative
8|-|It supplies the understood field as object.
9|6|Before marks the public witnesses to the transaction.|preposition
10-12|7|Those sitting are the people present at the gate.|participle grammar
13|-|Here supplies the understood location of those seated.
14-15|8|And before adds the elders as witnesses.|preposition
16|-|The is supplied before the construct elders phrase.
17-18|9|Elders of introduces the senior representatives.
19-20|10|My people identifies Boaz's community.
21|11|If introduces the condition.|conjunction
22-24|12|You will redeem addresses the nearer relative in the second person.|verb grammar
25,27|-|It supplies the understood property in both redemption clauses.
26|13|Redeem is a direct instruction to exercise that right.|imperative
28-29|14|But if introduces the alternative.|conjunction
30-31,33|~|You will redeem follows a second-person reading also used by WEB. Installed position 16 is third person, he redeems, so no false second-person ownership is attached to it.
32|15|Not negates the alternative redemption.|negative grammar
34|-|It supplies the understood property.
35|-|Then makes the conditional result explicit in English.
36|17|Tell is a command to make the decision known.|imperative
37|18|To me identifies Boaz as recipient.|pronoun
38-41|19|And I may know expresses the purpose or result of being told.|verb grammar
42|20|For introduces the reason.|conjunction
43-46|21|There is no one is a negative existence construction.|existential grammar
47-48|23|To redeem is the action for which the man has priority.|infinitive
49|-|It supplies the understood property.
50-51|22|Except you identifies the nearer relative's first claim.|preposition
52-53|24|And I explicitly introduces Boaz's own position.|pronoun
54|-|Am supplies the linking verb.
55-56|25|After you means next in the order of family entitlement.|preposition
57-58|26|He said introduces the nearer relative's reply.|verb
59|27|I is the relative's explicit commitment.|pronoun
60-61|28|Will redeem accepts the offered family role.|verb
62|-|It supplies the understood property.`),
'4:5':d(`0,2|0|Then said introduces the additional condition.|verb
1|1|Boaz is the speaker.
3-5|2|On the day locates the condition with the purchase.|temporal grammar
6-7|3|Your buying is an infinitive with a second-person suffix.|infinitive grammar
8-9|4|The field is the property being acquired.
10-13|5|From the hand of means from the control or disposal of.|idiom
14|6|Naomi is the person transferring the property.
15-18|~|You must buy it follows the traditional second-person reading. Installed written position 12 says I acquire, so it is not assigned to WEB's you. The relationship between land acquisition and marriage in this difficult clause requires qualified review.
19-20|7|And from is WEB's also from, introducing Ruth's involvement in the transaction.|preposition
21|8|Ruth is the widow whose family interests are involved.
22-23|9|The Moabitess identifies her origin.
24|-|The is supplied before wife of.
25-26|10|Wife of identifies Ruth's marriage to the deceased man.
27-28|11|The dead is the deceased husband.
29-31|13|To establish is a causative infinitive expressing the transaction's purpose.|infinitive grammar
32|-|The is supplied before name.
33-34|14|Name of means the continuing family identity, not only a spoken label.
35-36|15|The deceased is the man whose family line is to continue.
37|16|Upon relates that family continuity to the property.|preposition
38-39|17|His inheritance is the deceased man's hereditary estate.`),
'4:6':d(`0-2|1|The redeemer is the nearer relative.
3|0|Said introduces his refusal.|verb
4|3|I can expresses his assessment of ability.|verb
5|2-3|Cannot combines the explicit negative with the ability verb.|negative grammar
6|4|To redeem is the family-property action he declines.|infinitive
7|-|It supplies the understood transaction as object.
8-9|5|For myself means on his own account.|preposition
10|6|Lest introduces the feared result.|conjunction
11-12|7|I damage is a causative verb describing risk to his estate.|verb grammar
13-15|9|My inheritance is his own hereditary estate; own emphasizes the possessive suffix.
16|10|Redeem is addressed to Boaz; WEB's take makes the transfer of responsibility natural in English.|imperative
17-20|14|My redemption means the right or responsibility he is declining.
21-22|11-12|For yourself combines the beneficiary phrase and emphatic you.|preposition
23|15|For explains his transfer of responsibility.|conjunction
24|17|I can repeats his assessment of ability.|verb
25|16-17|Cannot repeats the negative ability construction.|negative grammar
26|18|To redeem repeats the declined action.|infinitive
27|-|It supplies the understood object.`),
'4:7':d(`0-1|0|And this introduces the explanatory account of the custom.
2-4|-|Was the custom makes the Hebrew explanatory construction explicit; there is no separate custom noun here.
5-7|1|Formerly is a time expression, literally to the faces or before.|temporal grammar
8-9|2|In Israel identifies the community where the practice applied.|preposition
10|3|Concerning introduces the first kind of transaction.|preposition
11|4|Redemption is recovery of family property or rights.
12-13|5|And concerning introduces the second kind.|preposition
14|6|Exchange is a transfer or substitution of property.
15-16|7|To establish or confirm states the custom's legal purpose.|infinitive
17|8|Every describes the scope of the practice.
18|9|Matter means a transaction or agreement in this context.
19|-|A supplies the indefinite article before man.
20|11|A man is the person making the transfer.
21-22|10|Took off describes removing footwear.|verb
23-24|12|His sandal is the object used as a transfer token.
25-26|13|And gave describes handing it over.|verb
27|-|It supplies the understood sandal object.
28-30|14|To his fellow means the other party to the agreement.|preposition
31-32|15|And this points back to the sandal action.
33|-|Was supplies the linking verb.
34-38|16|The attestation is rendered the way of formalizing transactions: a public confirmation, not a separate list of Hebrew legal verbs.
39-40|17|In Israel repeats the setting of the custom.|preposition`),
'4:8':d(`0,4|0|So said introduces the nearer relative's decision.|verb
1-3|1|The redeemer is the man relinquishing his claim.
5-6|2|To Boaz identifies the recipient.|preposition
7|3|Buy tells Boaz to acquire the property.|imperative
8|-|It supplies the understood property.
9-10|4|For yourself addresses Boaz as beneficiary. The installed morphology labels the suffix feminine despite the masculine addressee; the surface and context support the second-person relation without changing the source label.|preposition
11-14|5|Then he removed describes the relative's confirming action.|verb
15-16|6|His sandal is the token described in verse 7.`),
'4:9':d(`0|1|Boaz publicly declares the transaction.
1|0|Said introduces that declaration.|verb
2-4|2|To the elders addresses the formal witnesses.|preposition
5,7|3|And all includes the whole gathering.
6|-|To carries forward the English address relation; no second to preposition is written.
8-9|4|The people are the community present at the gate.
10|6|You explicitly identifies the witnesses.|pronoun
11|-|Are supplies the linking verb.
12|5|Witnesses are those who can attest the transaction.
13|7|Today dates the public declaration.
14|8|That introduces what they witness.|conjunction
15-17|9|I have acquired declares Boaz's purchase.|verb
18|11|All includes the full property interest described.
19|12|That introduces the ownership relation.|relative grammar
20-21|13|Belonged to Elimelech identifies the original family interest.
22|14|And links the second set of property interests through the Hebrew conjunction on the object marker.
23|15|All repeats the full scope.
24|16|That introduces the second ownership relation.|relative grammar
25-26|17|Belonged to Chilion identifies one deceased son's interest.
27-28|18|And Mahlon's adds the other son's interest.
29-32|19|From the hand of means acquired through the person disposing of the interest.|idiom
33|20|Naomi is the person through whom Boaz acquires it.`),
'4:10':d(`0|0|Moreover adds Ruth to the public declaration.
1|2|Ruth is the woman Boaz is marrying.
2-3|3|The Moabitess identifies her origin.
4|-|The is supplied before wife of.
5-6|4|Wife of identifies her previous marital relationship.
7|5|Mahlon is Ruth's deceased husband.
8-10|6|I have acquired uses the purchase verb in the legal declaration about marriage and family succession; it should not be expanded into a general claim that women are merchandise.|verb
11-12,14|8|As a wife expresses the marital relationship.|preposition
13|7|For me supplies the first-person possessive relation in my wife.|pronoun
15-17|9|To establish states the purpose of preserving the deceased man's line.|infinitive
18|-|The is supplied before name.
19-20|10|Name of means continuing family identity.
21-22|11|The dead refers to the deceased husband.
23|12|Upon connects family continuity with the estate.|preposition
24-25|13|His inheritance is the deceased man's hereditary property.
26,33|14|And not introduces the outcome to be prevented.|negative grammar
27|-|The is supplied before name.
28-29|16|Name of is the second occurrence, again family continuity.
30-31|17|The dead is the deceased family member.
32,34-36|15|Be cut off is a passive image for losing continuing recognition or descendants.|passive grammar
37-38|18|From among marks exclusion from the family group.|preposition
39-40|19|His brothers means his relatives or kin.
41-45|20|And from the gate of means from the public community associated with his home.|preposition
46-47|21|His place is the deceased man's home locality.
48|23|You explicitly addresses the gathered witnesses.|pronoun
49|-|Are supplies the linking verb.
50|22|Witnesses repeats their public role.
51|24|Today repeats the declaration's date.`),
'4:11':d(`0|1|All includes the assembled community.
1-2|2|The people are the public gathering.
3|3|Who introduces their location.|relative grammar
4|-|Were supplies the unstated linking verb.
5-7|4|In the gate locates the public assembly.|preposition
8-10|5|And the elders adds the formal representatives.
11|0|Said introduces the communal response.|verb
12-13|-|We are supplies the understood subject and linking verb before witnesses.
14|6|Witnesses accepts the public attestation role.
15,18|7|May he make is the community's blessing for Ruth.|verb grammar
16|-|The is supplied before LORD.
17|8|LORD renders YHWH as the one asked to bless.
19-20|10|The woman is Ruth.
21-23|11|Who comes is a feminine participle describing Ruth joining Boaz's household.|participle grammar
24|12|Into marks the household she joins.|preposition
25-26|13|Your house is Boaz's household.
27-28|14|Like Rachel invokes one of Israel's ancestral mothers.|comparison grammar
29-31|15|And like Leah invokes the other named ancestral mother.|comparison grammar
32|16|Who introduces their founding role.|relative grammar
33|18|Both identifies Rachel and Leah together.
34|17|Built is a family-building metaphor for bearing and establishing descendants.|verb
35|-|The is supplied before house of.
36-37|20|House of means the people or family descended from the ancestors.
38|21|Israel is the family or nation in the blessing.
39-42|~|And treat you worthily is WEB's interpretation. The installed Hebrew commands Boaz to do worthily or act with strength; it does not contain a second-person object you for God to treat. The mismatch is explained without gold ownership.
43-44|24|In Ephrathah identifies Boaz's home region.|preposition
45-47|25-26|And call a name is an idiom for gaining renown; WEB renders it be famous. The Hebrew is addressed to Boaz as an imperative.|idiom grammar
48-49|27-28|In Bethlehem names the town where that reputation is desired.|preposition`),
'4:12':d(`0,3|0|May it be is the expressed wish verb.|verb grammar
1-2|1|Your house means Boaz's family line.
4-7|2|Like the house of introduces the comparison.|comparison grammar
8|3|Perez is the ancestor whose flourishing family is invoked.
9|4|Whom introduces his birth account.|relative grammar
10|6|Tamar is Perez's mother.
11|5|Bore means gave birth to.|verb
12-13|7|To Judah identifies the father.|preposition
14|8|From connects the hoped-for family with descendants.|preposition
15-16|9|The seed means offspring, not agricultural grain here.
17|10|Which introduces the gift of descendants.|relative grammar
18|-|The is supplied before LORD.
19|12|LORD renders YHWH.
20-21|11|Will give describes the hoped-for divine gift.|verb
22|13|To you identifies Boaz as recipient.|pronoun
23|14|From or through identifies the mother of the descendants.|preposition
24|16|This points to Ruth.
25-26|15|Young woman is Ruth in the blessing.`),
'4:13':d(`0,2|0|So took is the narrative marriage expression.|verb
1|1|Boaz is the husband.
3|3|Ruth is the woman he marries.
4-6|4|And she became describes the new relationship.|verb
7|5|To him supplies the possessive relation his.|pronoun
8|6|As wife states the marital relationship.
9-12|7|And he went in is part of a conventional expression for marital intercourse.|idiom
13-14|8|To her completes that expression, referring to Ruth.|preposition
15,18|9|And gave is rendered enabled, describing divine provision.|verb
16|-|The is supplied before LORD.
17|10|LORD renders YHWH.
19|11|To her identifies Ruth as recipient.|pronoun
20-21|12|Conception is rendered to conceive, the beginning of pregnancy.
22-24|13|And she bore describes Ruth giving birth.|verb
25|-|A supplies the indefinite article.
26|14|Son is the child born to Ruth.`),
'4:14':d(`0-1|1|The women are the community members speaking the blessing.
2|0|Said introduces their words.|verb
3|2|To marks the addressee.|preposition
4|3|Naomi is the person they congratulate.
5|4|Blessed is a statement of praise.
6-7|-|Be the supplies the English blessing construction and article.
8|5|LORD renders YHWH.
9|6|Who introduces the reason for praise.|relative grammar
10,12,15|8|Has caused to cease is rendered left without; the negated causative expresses not depriving Naomi of a redeemer.|verb grammar
11|7|Not negates the deprivation.|negative grammar
13|9|For you identifies Naomi as beneficiary.|pronoun
14|11|Today refers to the present provision.
16|-|A supplies the indefinite article.
17-18|10|A redeemer describes the family restorer; in this birth scene the child is central, while the family's recovery also involves Boaz.
19,22-23|12|May be called is a passive wish for recognized renown, rendered be famous.|passive grammar
20-21|13|His name is the reputation or identity to be known.
24-25|14|In Israel is the community where that name is to be known.|preposition`),
'4:15':d(`0-2|0|He shall be refers to the child's future benefit to Naomi.|verb
3-4|1|To you identifies Naomi as beneficiary.|preposition
5|-|A supplies the indefinite article.
6-7|2|A restorer of is a causative participle, one who brings back vitality.|participle grammar
8|3|Life or inner vitality is what Naomi is expected to regain.
9-10|4|And to sustain describes providing support.|infinitive
11-12|-|You in expresses the English relation of support to Naomi's old age; no separate you object and in preposition occur here.
13-15|6|Your gray age means Naomi's old age, the object of sustaining.
16|7|For introduces the reason for confidence.|conjunction
17-18|8|Your daughter-in-law is Ruth.
19|9|Who introduces Ruth's love.|relative grammar
20-21|10|Loves you is a verb with Naomi as object suffix.|verb grammar
22|12|Who introduces the comparison.|relative grammar
23|13|She is explicitly identifies Ruth in that comparison.|pronoun
24|14|Better expresses her value to Naomi.
25-26|15|To you identifies Naomi as the one benefiting.|preposition
27-28|16|Than seven uses a comparative prefix with seven, emphasizing abundant family support.|comparison grammar
29|17|Sons are the comparison for Ruth's extraordinary worth to Naomi.
30-32,34|11|Has borne him is a birth verb with the child as object suffix.|verb grammar
33|-|To completes the English idiom give birth to; Hebrew has no separate to preposition here.`),
'4:16':d(`0|1|Naomi is the subject.
1|0|Took describes receiving the child.|verb
2-3|3|The child is Ruth's newborn son.
4-5|4|Laid him includes the child as a masculine object suffix.|verb grammar
6-8|5|In her bosom means holding him close against her chest.|preposition
9-10|6|And became describes Naomi's new caregiving role.|verb
11|8|A caregiver or foster-mother, not a statement that Naomi biologically bore or necessarily breastfed him.
12-13|7|To him identifies the child receiving her care.|pronoun`),
'4:17':d(`0-1,3|2|The neighboring women is a feminine plural description; WEB expresses both their gender and neighbor relationship.
2|-|Her supplies Naomi as the understood neighbor relation; no possessive suffix is attached to neighbors.
4|0|They called is the first naming verb.|verb
5|1|To him identifies the child.|pronoun
6|-|A supplies the indefinite article.
7|3|Name is the identity the women give him.
8|4|Saying introduces their explanation.|infinitive grammar
9|-|A supplies the indefinite article before son.
10|6|Son is the child born into the family.
11-12|5|Is born uses a passive birth verb.|passive grammar
13-14|7|To Naomi describes the child's benefit to her family, not biological maternity.|preposition
15-16|8|They called is the second naming verb.|verb
17|9|His name is expressed as him in WEB's naming construction.
18|10|Obed is the child's personal name.
19|11|He explicitly refers to Obed.|pronoun
20-21|-|Is the supplies the linking verb and article.
22-23|12|Father of introduces Obed's descendant.
24|13|Jesse is Obed's son.
25|-|The is supplied before father of.
26-27|14|Father of is the second occurrence, referring to Jesse.
28|15|David is Jesse's son, connecting the account to the royal line.`),
'4:18':d(`0-1|0|And these introduces the genealogy; WEB uses singular this for the account.
2-3|-|Is the supplies the linking verb and article.
4-8|1|Generations or descendants is expanded as history of the generations of, introducing the family record.
9|2|Perez is the genealogy's ancestor, the first occurrence of his name.
10|3|Perez is repeated as the subject of the first birth statement.
11-14|4|Fathered is a causative birth verb rendered became the father of.|verb grammar
15|6|Hezron is Perez's son.`),
'4:19':d(`0-1|0|And Hezron continues the genealogy as the next father.
2-5|1|Fathered is the first birth verb in this verse.|verb grammar
6|3|Ram is the object of Hezron fathered, the first Ram occurrence.
7-8|4|And Ram is the second Ram occurrence, now the subject of the next clause.
9-12|5|Fathered is the second birth verb in this verse.|verb grammar
13|7|Amminadab is Ram's son.`),
'4:20':d(`0-1|0|And Amminadab becomes the next father in the line.
2-5|1|Fathered is the first birth verb in this verse.|verb grammar
6|3|Nahshon is the object of Amminadab fathered, the first Nahshon occurrence.
7-8|4|And Nahshon is repeated as the subject of the next clause.
9-12|5|Fathered is the second birth verb in this verse.|verb grammar
13|7|Salmon renders the name's Salmah form in this verse; the following verse uses the Salmon spelling.`),
'4:21':d(`0-1|0|And Salmon continues the line, with the fuller name form used here.
2-5|1|Fathered is the first birth verb in this verse.|verb grammar
6|3|Boaz is the object of Salmon fathered, the first Boaz occurrence.
7-8|4|And Boaz is the second Boaz occurrence, now the subject of the next clause.
9-12|5|Fathered is the second birth verb in this verse.|verb grammar
13|7|Obed is Boaz's son.`),
'4:22':d(`0-1|0|And Obed continues the genealogy.
2-5|1|Fathered is the first birth verb in this verse.|verb grammar
6|3|Jesse is the object of Obed fathered, the first Jesse occurrence.
7-8|4|And Jesse is repeated as the subject of the next clause.
9-12|5|Fathered is the second birth verb in this verse.|verb grammar
13|7|David is Jesse's son and the endpoint of this genealogy.`)
};
