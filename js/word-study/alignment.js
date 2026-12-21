(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.WordStudyAlignment = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';
  function matchingGroups(alignment, selection){
    if(!alignment || alignment.status !== 'available') return [];
    return alignment.groups.filter(function(group){
      return Number.isInteger(selection.tokenIndex) ? group.original.includes(selection.tokenIndex) :
        group.english.some(function(span){ return selection.start < span.end && selection.end > span.start; });
    });
  }
  function valid(entry, context, records){
    if(!context || typeof context.verseText !== 'string' || !Array.isArray(records)) return false;
    if(!['translationId','bookId'].every(function(field){ return typeof context[field] === 'string' && context[field].trim(); }) ||
      !['chapter','verse'].every(function(field){ return Number.isInteger(context[field]) && context[field] > 0; })) return false;
    if(!entry || entry.status !== 'verified' || !entry.source ||
      !['title','reference','revision','reviewedBy'].every(function(field){ return typeof entry.source[field] === 'string' && entry.source[field].trim(); })) return false;
    if(!['translationId','bookId','chapter','verse'].every(function(field){ return entry[field] === context[field]; }) ||
      entry.englishText !== context.verseText || !Array.isArray(entry.originalTokens) || !records.length || entry.originalTokens.length !== records.length) return false;
    if(!records.every(function(record, index){
      var expected = entry.originalTokens[index];
      return record.status === 'authoritative' && expected && ['bookId','chapter','verse','tokenIndex','surface'].every(function(field){ return expected[field] === record[field]; });
    })) return false;
    var indexes = new Set(records.map(function(record){ return record.tokenIndex; }));
    if(indexes.size !== records.length || !records.every(function(record){ return Number.isInteger(record.tokenIndex) && record.tokenIndex >= 0; })) return false;
    return Array.isArray(entry.groups) && entry.groups.length > 0 && entry.groups.every(function(group){
      return group && Array.isArray(group.original) && group.original.length > 0 &&
        group.original.every(function(index){ return Number.isInteger(index) && indexes.has(index); }) &&
        Array.isArray(group.english) && group.english.length > 0 && group.english.every(function(span){
          if(!span || !Number.isInteger(span.start) || !Number.isInteger(span.end) || span.start < 0 || span.end <= span.start || span.end > entry.englishText.length) return false;
          var text = entry.englishText;
          var splitsPair = function(offset){ return offset > 0 && /[\uD800-\uDBFF]/.test(text[offset - 1]) && /[\uDC00-\uDFFF]/.test(text[offset] || ''); };
          return !splitsPair(span.start) && !splitsPair(span.end) && text.slice(span.start, span.end).trim().length > 0;
        });
    });
  }
  function createProvider(catalog){
    var entries = JSON.parse(JSON.stringify(Array.isArray(catalog) ? catalog : []));
    return {lookup:function(context, records){
      var matches = entries.filter(function(entry){ return valid(entry, context, records); });
      if(matches.length !== 1) return {status:'unavailable', groups:[]};
      return {status:'available', groups:matches[0].groups, source:matches[0].source};
    }};
  }
  function wordSpans(verse){
    var number = verse && verse.querySelector('.vnum');
    if(!number) return [];
    var words = Array.from(verse.querySelectorAll('[data-word-study-term]'));
    words.forEach(function(word){ word.removeAttribute('data-word-study-start'); word.removeAttribute('data-word-study-end'); });
    var source = '', offsets = new Map(), wordSet = new Set(words);
    var kjv = verse.getAttribute('data-translation-id') === 'kjv';
    function read(node){
      var supplied = kjv && node.nodeType === 1 && node.tagName === 'I';
      if(supplied) source += '[';
      var start = source.length;
      if(node.nodeType === 3) source += node.nodeValue;
      else Array.from(node.childNodes).forEach(read);
      if(wordSet.has(node)) offsets.set(node, {start:start, end:source.length});
      if(supplied) source += ']';
    }
    var children = Array.from(verse.childNodes), first = children.indexOf(number);
    if(first < 0) return [];
    children.slice(first + 1).forEach(read);
    if(source !== verse.getAttribute('data-verse-text') || words.some(function(word){
      var span = offsets.get(word);
      return !span || source.slice(span.start, span.end) !== word.textContent;
    })) return [];
    return words.map(function(word){
      var span = offsets.get(word);
      word.setAttribute('data-word-study-start', String(span.start));
      word.setAttribute('data-word-study-end', String(span.end));
      return word;
    });
  }
  var reviewedCatalog = [{
    status:'verified',
    translationId:'web',
    bookId:'genesis',
    chapter:1,
    verse:1,
    englishText:'In the beginning, God created the heavens and the earth.',
    originalTokens:['בְּ/רֵאשִׁ֖ית', 'בָּרָ֣א', 'אֱלֹהִ֑ים', 'אֵ֥ת', 'הַ/שָּׁמַ֖יִם', 'וְ/אֵ֥ת', 'הָ/אָֽרֶץ'].map(function(surface, tokenIndex){
      return {bookId:'genesis', chapter:1, verse:1, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'Genesis 1:1 Hebrew interlinear',
      reference:'https://biblehub.com/interlinear/genesis/1-1.htm',
      revision:'Interlinear consulted 2026-11-24',
      reviewedBy:'Codex, checked against the GOD4.us WEB verse and Genesis token shard'
    },
    groups:[
      {english:[{start:0, end:16}], original:[0]},
      {english:[{start:18, end:21}], original:[2]},
      {english:[{start:22, end:29}], original:[1]},
      {english:[{start:30, end:41}], original:[4]},
      {english:[{start:42, end:45}], original:[5]},
      {english:[{start:46, end:55}], original:[6]}
    ]
  },{
    status:'verified',
    translationId:'web',
    bookId:'john',
    chapter:1,
    verse:1,
    englishText:'In the beginning was the Word, and the Word was with God, and the Word was God.',
    originalTokens:['εν','αρχη','ην','ο','λογος','και','ο','λογος','ην','προς','τον','θεον','και','θεος','ην','ο','λογος'].map(function(surface, tokenIndex){
      return {bookId:'john', chapter:1, verse:1, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'John 1:1 Greek interlinear',
      reference:'https://biblehub.com/interlinear/john/1-1.htm',
      revision:'Interlinear consulted 2026-11-25',
      reviewedBy:'Codex, checked against the GOD4.us WEB verse and the Byzantine John token shard'
    },
    groups:[
      {english:[{start:0, end:2}], original:[0]},
      {english:[{start:7, end:16}], original:[1]},
      {english:[{start:17, end:20}], original:[2]},
      {english:[{start:21, end:24}], original:[3]},
      {english:[{start:25, end:29}], original:[4]},
      {english:[{start:31, end:34}], original:[5]},
      {english:[{start:35, end:38}], original:[6]},
      {english:[{start:39, end:43}], original:[7]},
      {english:[{start:44, end:47}], original:[8]},
      {english:[{start:48, end:52}], original:[9]},
      {english:[{start:53, end:56}], original:[11]},
      {english:[{start:58, end:61}], original:[12]},
      {english:[{start:62, end:65}], original:[15]},
      {english:[{start:66, end:70}], original:[16]},
      {english:[{start:71, end:74}], original:[14]},
      {english:[{start:75, end:78}], original:[13]}
    ]
  },{
    status:'verified',
    translationId:'web',
    bookId:'john',
    chapter:1,
    verse:3,
    englishText:'All things were made through him. Without him, nothing was made that has been made.',
    originalTokens:['παντα','δι','αυτου','εγενετο','και','χωρις','αυτου','εγενετο','ουδε','εν','ο','γεγονεν'].map(function(surface, tokenIndex){
      return {bookId:'john', chapter:1, verse:3, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'John 1:3 Greek interlinear',
      reference:'https://biblehub.com/interlinear/john/1-3.htm',
      revision:'Interlinear consulted 2026-11-25',
      reviewedBy:'Codex, checked against the GOD4.us WEB verse and the Byzantine John token shard'
    },
    groups:[
      {english:[{start:0, end:10}], original:[0]},
      {english:[{start:11, end:20}], original:[3]},
      {english:[{start:21, end:28}], original:[1]},
      {english:[{start:29, end:32}], original:[2]},
      {english:[{start:34, end:41}], original:[5]},
      {english:[{start:42, end:45}], original:[6]},
      {english:[{start:47, end:54}], original:[8,9]},
      {english:[{start:55, end:63}], original:[7]},
      {english:[{start:64, end:68}], original:[10]},
      {english:[{start:69, end:82}], original:[11]}
    ]
  },{
    status:'verified',
    translationId:'web',
    bookId:'exodus',
    chapter:10,
    verse:1,
    englishText:'The LORD said to Moses, “Go in to Pharaoh, for I have hardened his heart and the heart of his servants, that I may show these my signs among them;',
    originalTokens:[
      'וַ/יֹּ֤אמֶר', 'יְהוָה֙', 'אֶל', 'מֹשֶׁ֔ה', 'בֹּ֖א', 'אֶל', 'פַּרְעֹ֑ה', 'כִּֽי', 'אֲנִ֞י', 'הִכְבַּ֤דְתִּי',
      'אֶת', 'לִבּ/וֹ֙', 'וְ/אֶת', 'לֵ֣ב', 'עֲבָדָ֔י/ו', 'לְמַ֗עַן', 'שִׁתִ֛/י', 'אֹתֹתַ֥/י', 'אֵ֖לֶּה', 'בְּ/קִרְבּֽ/וֹ'
    ].map(function(surface, tokenIndex){
      return {bookId:'exodus', chapter:10, verse:1, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'Exodus 10:1 Hebrew interlinear',
      reference:'https://biblehub.com/interlinear/exodus/10-1.htm',
      revision:'Interlinear consulted 2026-11-24',
      reviewedBy:'Codex, checked against the GOD4.us WEB verse and Exodus token shard'
    },
    groups:[
      {english:[{start:4, end:8}], original:[1]},
      {english:[{start:17, end:22}], original:[3]}
    ]
  },{
    status:'verified',
    translationId:'web',
    bookId:'mark',
    chapter:2,
    verse:7,
    englishText:'“Why does this man speak blasphemies like that? Who can forgive sins but God alone?”',
    originalTokens:['τι','ουτος','ουτως','λαλει','βλασφημιας','τις','δυναται','αφιεναι','αμαρτιας','ει','μη','εις','ο','θεος'].map(function(surface, tokenIndex){
      return {bookId:'mark', chapter:2, verse:7, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'Mark 2:7 Greek interlinear',
      reference:'https://www.blueletterbible.org/tools/interlinear/tr/mar/2/7/',
      revision:'Interlinear consulted 2026-11-24',
      reviewedBy:'Codex, checked against the GOD4.us WEB verse and the Byzantine Mark token shard'
    },
    groups:[{english:[{start:73, end:76}], original:[13]}]
  },{
    status:'verified',
    translationId:'kjv',
    bookId:'acts',
    chapter:8,
    verse:37,
    englishText:'And Philip said, If thou believest with all thine heart, thou mayest. And he answered and said, I believe that Jesus Christ is the Son of God.',
    originalTokens:['ειπεν','δε','ο','φιλιππος','ει','πιστευεις','εξ','ολης','της','καρδιας','εξεστιν','αποκριθεις','δε','ειπεν','πιστευω','τον','υιον','του','θεου','ειναι','τον','ιησουν','χριστον'].map(function(surface, tokenIndex){
      return {bookId:'acts', chapter:8, verse:37, tokenIndex:tokenIndex, surface:surface};
    }),
    source:{
      title:'Acts 8:37 Textus Receptus interlinear',
      reference:'https://www.textusreceptusbibles.com/Strongs/44008037/G3588',
      revision:'Interlinear consulted 2026-11-25',
      reviewedBy:'Codex, checked against the GOD4.us KJV verse and the Robinson Textus Receptus token shard'
    },
    groups:[
      {english:[{start:0, end:3}], original:[1]},
      {english:[{start:4, end:10}], original:[3]},
      {english:[{start:11, end:15}], original:[0]},
      {english:[{start:17, end:19}], original:[4]},
      {english:[{start:20, end:34}], original:[5]},
      {english:[{start:35, end:55}], original:[6,7,8,9]},
      {english:[{start:57, end:68}], original:[10]},
      {english:[{start:70, end:73}], original:[12]},
      {english:[{start:74, end:85}], original:[11]},
      {english:[{start:90, end:94}], original:[13]},
      {english:[{start:96, end:105}], original:[14]},
      {english:[{start:111, end:116}], original:[21]},
      {english:[{start:117, end:123}], original:[22]},
      {english:[{start:124, end:126}], original:[19]},
      {english:[{start:127, end:130}], original:[15]},
      {english:[{start:131, end:134}], original:[16]},
      {english:[{start:135, end:141}], original:[17,18]}
    ]
  }];
  var crosswireSource = {
    title:'CrossWire KJV with Greek word tags',
    reference:'https://gitlab.com/crosswire-bible-society/kjv',
    revision:'d490be7e34762deb2c76cb2c1306d4808e27890d',
    reviewedBy:'GOD4.us reproducible CrossWire alignment validation'
  };
  var webSource = {
    title:'WEB checked against ULT and the original-language witnesses',
    reference:'/data/word-study/alignment/web/NOTICE.md',
    revision:'ULT 91, UHB 3.0.0 and UGNT 0.34',
    reviewedBy:'GOD4.us reproducible WEB alignment validation'
  };
  var webExpanded = Object.assign({},webSource,{revision:'ULT 92, UHB 3.0.0 and UGNT 0.34'});
  var webBerean = Object.assign({},webSource,{
    title:'WEB checked against the Berean translation tables and the original-language witnesses',
    revision:'Berean Standard Bible third printing, UHB 3.0.0 and UGNT 0.34'
  });
  var webConsensus = Object.assign({},webSource,{
    title:'WEB phrase verified against ULT and Berean',
    revision:'ULT 92, Berean Standard Bible third printing, UHB 3.0.0 and UGNT 0.34'
  });
  var webClearHebrew = Object.assign({},webSource,{
    title:'WEB phrase verified against ULT and Clear.Bible Hebrew',
    revision:'ULT 92 and Clear.Bible c99bd0a WLCM–BSB manual alignment'
  });
  var webClearGreek = Object.assign({},webSource,{
    title:'WEB phrase verified against ULT and Clear.Bible Greek',
    revision:'ULT 92 and Clear.Bible c99bd0a SBLGNT–BSB manual alignment'
  });
  function hasReviewedVerse(context){
    return reviewedCatalog.some(function(entry){
      return ['translationId','bookId','chapter','verse'].every(function(field){ return entry[field] === context[field]; });
    });
  }
  var chapterRequests = new Map();
  var webIndexRequest, editionIndexRequest, corpusIndexRequest;
  var editionBase = '/data/word-study/alignment/editions/';
  var editionNames = {kjv:'KJV',web:'WEB',asv:'ASV',ylt:'YLT',dby:'DBY',webster:'WBS',rv:'RV',gnv:'GNV',dra:'Douay-Rheims'};
  var trBase = '/data/word-study/alignment/kjv-tr/';
  var trRevision = '33af6e9361f8db0afd353714d05c75f44e5555b9';
  var trSource = Object.assign({},crosswireSource,{
    title:"KJV CrossWire and Robinson's Textus Receptus",
    reference:'/data/word-study/alignment/kjv-tr/NOTICE.md',
    revision:trRevision
  });
  var trWitness = {base:trBase,revision:trRevision,source:trSource,
    label:"Textus Receptus, Maurice A. Robinson's parsed edition (" + trRevision + ')',
    token:/^[\u0370-\u03ff]+$/};
  var scrivenerWitness = {
    base:'/data/word-study/alignment/kjv-scrivener/',
    revision:'2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32',
    label:'Scrivener 1894 Textus Receptus, parsed transcription',
    token:/^[\p{Script=Greek}\p{Mark}]+$/u,
    source:Object.assign({},crosswireSource,{
      title:'KJV CrossWire and Scrivener 1894 Textus Receptus',
      reference:'/data/word-study/alignment/kjv-scrivener/NOTICE.md',
      revision:'2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32'
    })
  };
  var webBase = '/data/word-study/alignment/web/';
  function requestJson(url, deadline=3000){
    var abort = new AbortController();
    var timer = setTimeout(function(){ abort.abort(); }, deadline);
    return fetch(url,{signal:abort.signal}).then(function(response){
      if(!response.ok) throw new Error('Alignment data unavailable');
      return response.json();
    }).finally(function(){ clearTimeout(timer); });
  }
  function loadChapter(url){
    if(!chapterRequests.has(url)){
      var request = requestJson(url).catch(function(){
        if(chapterRequests.get(url) === request) chapterRequests.delete(url);
        return null;
      });
      chapterRequests.set(url,request);
      if(chapterRequests.size > 16) chapterRequests.delete(chapterRequests.keys().next().value);
    }
    var cached = chapterRequests.get(url);
    chapterRequests.delete(url);
    chapterRequests.set(url,cached);
    return cached;
  }
  function lookupChapter(context, records){
    var web = context.translationId === 'web';
    if((!web && context.translationId !== 'kjv') || typeof BibleCanon === 'undefined' || !records.length ||
      !Number.isInteger(context.chapter) || context.chapter < 1 || !/^[a-z0-9-]+$/.test(context.bookId)) return null;
    var book = BibleCanon.book(context.bookId);
    if(!book || (!web && book.testament !== 'new')) return null;
    var location = context.bookId + '/' + context.chapter + '.json';
    if(web && !webIndexRequest){
      webIndexRequest = requestJson(webBase + 'index.json').catch(function(){
        webIndexRequest = null;
        return null;
      });
    }
    var chapterData = web ? webIndexRequest.then(function(index){
      return Array.isArray(index?.[context.bookId]) && index[context.bookId].includes(context.chapter)
        ? loadChapter(webBase + location) : null;
    }) : loadChapter('/data/word-study/alignment/kjv/' + location);
    return chapterData.then(function(chapter){
      var row = chapter?.[context.verse];
      var source = !web ? crosswireSource : row?.[3] === 'clear-hebrew-dual' ? webClearHebrew :
        row?.[3] === 'clear-greek-dual' ? webClearGreek : row?.[3] === 'dual-phrase' ? webConsensus :
        row?.[3]?.startsWith('berean-') ? webBerean : row?.[3] ? webExpanded : webSource;
      return matchChapterRow(context,records,row,source);
    }).catch(function(){ return null; });
  }
  function sameWitness(context,records,tokens){
    return Array.isArray(tokens)&&tokens.length===records.length&&records.every(function(record,index){
      var token=tokens[index];
      return record.bookId === context.bookId && record.chapter === context.chapter && record.verse === context.verse &&
        record.tokenIndex === index && Array.isArray(token) &&
        record.language === (token[3] || 'greek') && record.surface === token[0] &&
        record.strongsNumber === token[1] && record.morphology === token[2];
    });
  }
  function matchChapterRow(context,records,row,source){
    if(!Array.isArray(row)||row[0]!==context.verseText||!sameWitness(context,records,row[1])||!Array.isArray(row[2])) return null;
    var groups = row[2].map(function(group){
      return {english:group[0].map(function(span){return {start:span[0],end:span[1]};}),original:group[1]};
    });
    var entry = {status:'verified',source:source,translationId:context.translationId,bookId:context.bookId,
      chapter:context.chapter,verse:context.verse,englishText:row[0],originalTokens:records,groups:groups};
    return valid(entry,context,records) ? {status:'available',groups:groups,source:source} : null;
  }
  function lookupEdition(context,records){
    var edition = context.translationId;
    if(!Object.hasOwn(editionNames,edition) || !records.length || !/^[a-z0-9-]+$/.test(context.bookId) ||
      !Number.isInteger(context.chapter) || context.chapter < 1 || !Number.isInteger(context.verse) || context.verse < 1 ||
      /[[\]{}<>]/.test(context.verseText)) return null;
    if(!editionIndexRequest){
      editionIndexRequest = requestJson(editionBase+'index.json').catch(function(){editionIndexRequest=null;return null;});
    }
    var timeout;
    var data = editionIndexRequest.then(async function(index){
      var list = index?.[edition]?.[context.bookId]?.[context.chapter];
      if(!Array.isArray(list) || !list.includes(context.verse)) return null;
      var location = context.bookId+'/'+context.chapter+'.json';
      var chapter = await loadChapter(editionBase+location);
      var plan = chapter?.[edition]?.[context.verse];
      if(!Array.isArray(plan) || !['web','kjv'].includes(plan[0]) || plan[0]===edition ||
        !['exact','typography','independent-phrase'].includes(plan[1])) return null;
      var original = await loadChapter('/data/word-study/alignment/'+plan[0]+'/'+location);
      var row = original?.[context.verse];
      if(!Array.isArray(row) || /[[\]{}<>]/.test(row[0])) return null;
      var mode = plan[1], basis = plan[0]==='web'?'verified WEB':'CrossWire KJV';
      var label = mode==='independent-phrase'?'confirmed local phrase from CrossWire KJV and verified WEB':
        (mode==='exact'?'exact wording and witness from ':'typography checked against ')+basis;
      var witness = edition==='dra' ? ' ('+({greek:'Greek',hebrew:'Hebrew',aramaic:'Aramaic'}[records[0].language] || 'original-language')+' witness)' : '';
      var source = {title:editionNames[edition]+' · '+label+witness,reference:editionBase+'NOTICE.md',
        revision:'Shell 83 edition plan',editionPlan:true,reviewedBy:'GOD4.us automated text, offset and original-token validation'};
      return matchChapterRow(context,records,mode==='exact'?row:[plan[2],row[1],plan[3]],source);
    }).catch(function(){return null;});
    return Promise.race([data,new Promise(function(resolve){timeout=setTimeout(function(){resolve(null);},3000);})])
      .finally(function(){clearTimeout(timeout);});
  }
  var corpusBase = '/data/word-study/alignment/corpus/';
  var corpusMethods = {
    'dual-hebrew':'Clear.Bible and unfoldingWord Hebrew alignment',
    'dual-greek':'Clear.Bible and unfoldingWord Greek alignment',
    'dual-names':'Clear.Bible and unfoldingWord Hebrew names',
    'dual-hebrew-and-names':'Clear.Bible and unfoldingWord Hebrew alignment and names',
    'crosswire-hebrew':'CrossWire KJV with Clear.Bible and unfoldingWord Hebrew positions',
    'crosswire-and-names':'CrossWire KJV, Clear.Bible and unfoldingWord Hebrew alignment and names',
    'crosswire-title':'CrossWire KJV verified Greek alignment',
    'crosswire-supplied':'CrossWire KJV positions outside supplied words'
  };
  function lookupCorpus(context,records){
    var edition=context.translationId;
    if(!Object.hasOwn(editionNames,edition) || !records.length || !/^[a-z0-9-]+$/.test(context.bookId) ||
      !Number.isInteger(context.chapter) || context.chapter < 1 || !Number.isInteger(context.verse) || context.verse < 1) return null;
    if(!corpusIndexRequest){
      corpusIndexRequest=requestJson(corpusBase+'index.json').catch(function(){corpusIndexRequest=null;return null;});
    }
    var timer;
    var data=corpusIndexRequest.then(async function(index){
      var list=index?.[edition]?.[context.bookId]?.[context.chapter];
      if(!Array.isArray(list) || !list.includes(context.verse)) return null;
      var chapter=await loadChapter(corpusBase+context.bookId+'/'+context.chapter+'.json');
      var row=chapter?.editions?.[edition]?.[context.verse];
      var tokens=chapter?.witnesses?.[context.verse];
      if(!Array.isArray(row) || !Object.hasOwn(corpusMethods,row[2]) || typeof row[0]!=='string') return null;
      var marked=[...row[0].matchAll(/\[[^\[\]{}<>]+\]/g)];
      if(/[[\]{}<>]/.test(row[0].replace(/\[[^\[\]{}<>]+\]/g,'')) || row[1].some(function(group){
        return group[0].some(function(span){
          return marked.some(function(word){return word.index<span[1]&&word.index+word[0].length>span[0];});
        });
      })) return null;
      var witness=({hebrew:'Hebrew',aramaic:'Aramaic',greek:'Greek'})[records[0].language];
      if(!witness) return null;
      var method=corpusMethods[row[2]];
      if(witness==='Aramaic') method=method.replace('Hebrew','Aramaic');
      var source={title:editionNames[edition]+' / '+method+' ('+witness+' witness)',
        reference:corpusBase+'NOTICE.md',revision:'Shell 84 corpus',corpusPlan:true,reviewedBy:'GOD4.us verified source agreement and exact word positions'};
      return matchChapterRow(context,records,[row[0],tokens,row[1]],source);
    }).catch(function(){return null;});
    return Promise.race([data,new Promise(function(resolve){timer=setTimeout(function(){resolve(null);},3000);})])
      .finally(function(){clearTimeout(timer);});
  }
  function matchKjvWitness(context, chapter, witness){
    if(!chapter || chapter.revision !== witness.revision || chapter.bookId !== context.bookId ||
      chapter.chapter !== context.chapter || !chapter.lexicon ||
      !Object.hasOwn(chapter.verses || {}, context.verse)) return null;
    var row = chapter.verses[context.verse];
    if(!Array.isArray(row) || row[0] !== context.verseText ||
      !Array.isArray(row[1]) || !Array.isArray(row[2])) return null;
    if(!row[1].every(function(token){
      return Array.isArray(token) && token.length === 3 && typeof token[0] === 'string' && witness.token.test(token[0]) &&
        typeof token[1] === 'string' && /^G[1-9]\d{0,4}$/.test(token[1]) &&
        typeof token[2] === 'string' && /^[A-Z][A-Z0-9-]+$/.test(token[2]);
    })) return null;
    var records = row[1].map(function(token, index){
      var fields = chapter.lexicon[token[1]];
      var lexical = function(i){ return typeof fields?.[i] === 'string' ? fields[i] : null; };
      return {status:'authoritative',language:'greek',source:witness.label,
        bookId:context.bookId,chapter:context.chapter,verse:context.verse,tokenIndex:index,
        surface:token[0],strongsNumber:token[1],morphology:token[2],lemma:lexical(0),
        transliteration:lexical(1),pronunciation:lexical(2),definition:lexical(3),partOfSpeech:null};
    });
    var groups = row[2].map(function(group){
      return {english:group[0].map(function(span){return {start:span[0],end:span[1]};}),original:group[1]};
    });
    var entry = {status:'verified',source:witness.source,translationId:'kjv',bookId:context.bookId,
      chapter:context.chapter,verse:context.verse,englishText:row[0],originalTokens:records,groups:groups};
    return valid(entry,context,records) ?
      {status:'available',records:records,alignment:{status:'available',groups:groups,source:witness.source}} : null;
  }
  function lookupKjvWitness(context,witness=trWitness){
    if(context.translationId !== 'kjv' || typeof BibleCanon === 'undefined' ||
      !/^[a-z0-9-]+$/.test(context.bookId) || BibleCanon.book(context.bookId)?.testament !== 'new' ||
      !Number.isInteger(context.chapter) || context.chapter < 1 ||
      !Number.isInteger(context.verse) || context.verse < 1) return null;
    if(!witness.indexRequest){
      witness.indexRequest = requestJson(witness.base + 'index.json').catch(function(){
        witness.indexRequest = null;
        return null;
      });
    }
    return witness.indexRequest.then(function(index){
      var verses = index?.[context.bookId]?.[context.chapter];
      return Array.isArray(verses) && verses.includes(context.verse) ?
        loadChapter(witness.base + context.bookId + '/' + context.chapter + '.json') : null;
    }).then(function(chapter){return matchKjvWitness(context,chapter,witness);}).catch(function(){return null;});
  }
  function lookupScrivenerWitness(context){
    return lookupKjvWitness(context,scrivenerWitness);
  }
  var extensionBase='/data/word-study/alignment/extensions/';
  var extensionCatalog={base:extensionBase,revision:'Shell 85 extension'};
  var continuationCatalog={base:'/data/word-study/alignment/continuations/',revision:'Shell 86 continuation'};
  var growthCatalog={base:'/data/word-study/alignment/growth/',revision:'Shell 87 verified expansion'};
  var completionCatalog={base:'/data/word-study/alignment/kjv-completion/',revision:'Shell 88 KJV completion'};
  var kjvExpansionCatalog={base:'/data/word-study/alignment/kjv-expansion/',revision:'Shell 89 KJV alignment'};
  var kjvMorphologyCatalog={base:'/data/word-study/alignment/kjv-morphology/',revision:'Shell 94 KJV alignment'};
  var kjvPhraseCatalog={base:'/data/word-study/alignment/kjv-phrases/',revision:'Shell 95 KJV alignment'};
  var kjvResidualCatalog={base:'/data/word-study/alignment/kjv-residual/',revision:'Shell 96 KJV alignment'};
  var kjvScopesCatalog={base:'/data/word-study/alignment/kjv-scopes/',revision:'Shell 97 KJV alignment'};
  var kjvScopeExpansionCatalog={base:'/data/word-study/alignment/kjv-scope-expansion/',revision:'Shell 98 KJV alignment'};
  var kjvReviewCatalog={base:'/data/word-study/alignment/kjv-reviewed/',revision:'Shell 99 scoped KJV review'};
  var installedGreekRevision='27a45ff1b7be6c17ccbfeac414f3f55732ae8e28';
  var kjvAnchoredCatalog={base:'/data/word-study/alignment/kjv-anchored/',revision:'Shell 93 KJV alignment'};
  var kjvCorpusCompletionCatalog={base:'/data/word-study/alignment/kjv-corpus-completion/',revision:'Shell 92 KJV alignment'};
  var kjvConvergenceCatalog={base:'/data/word-study/alignment/kjv-convergence/',revision:'Shell 91 KJV alignment'};
  var kjvAdvancementCatalog={base:'/data/word-study/alignment/kjv-advancement/',revision:'Shell 90 KJV alignment'};
  var extensionMethods={
    'kjv-independent-phrase-agreement':'KJV phrase and matching unfoldingWord and Berean native positions',
    'kjv-positioned-phrase-ult':'KJV phrase and unfoldingWord native positions',
    'kjv-positioned-phrase-berean':'KJV phrase and Berean native positions',
    'kjv-complete-scope-ult':'Complete KJV scope and unfoldingWord native positions',
    'kjv-complete-scope-berean':'Complete KJV scope and Berean native positions',
    'kjv-decoded-berean-scope':'KJV scope and Berean Hebrew or Aramaic morphology',
    'kjv-morphology-attachment':'Verified Hebrew or Aramaic grammatical expression',
    'kjv-adjacent-hebrew-affix':'Verified grammatical word attached to a positioned Hebrew or Aramaic host',
    'kjv-reviewed-gloss-ult':'Reviewed KJV gloss and unfoldingWord native position',
    'kjv-reviewed-gloss-berean':'Reviewed KJV gloss and Berean native position',
    'kjv-edition-only-reviewed-phrase':'KJV-only independently reviewed Hebrew phrase',
    'kjv-reviewed-hebrew-phrase':'KJV phrase and independently verified Hebrew scope',
    'kjv-ordered-greek-phrase':'KJV words and ordered local Greek phrase',
    'kjv-positioned-greek-frame':'KJV and independently positioned Greek phrase',
    'kjv-greek-tuple-island':'KJV phrase with exact local and Scrivener Greek positions',
    'kjv-finite-greek-subject':'KJV subject supported by Greek finite inflection',
    'kjv-bracketed-hebrew-frame':'KJV and independently anchored Hebrew phrase',
    'kjv-bracketed-hebrew-consensus':'Repeated KJV phrase confirmed by two independently positioned English annotations',
    'kjv-reordered-hebrew-scope':'KJV and two positioned sources with matching Hebrew scope',
    'kjv-compound-hebrew-scope':'KJV and independently positioned Hebrew or Aramaic morphology',
    'kjv-hebrew-construct':'KJV phrase with independently confirmed Hebrew construct',
    'kjv-step-hebrew-scope':'KJV scope and STEP Bible native position and gloss',
    'kjv-step-normalized-morphology':'KJV scope and equivalent STEP Bible morphology notation',
    'kjv-step-segmented-gloss':'KJV scope and independently positioned STEP Bible gloss components',
    'kjv-step-historical-gloss':'Historical KJV wording and an independently positioned STEP Bible gloss',
    'kjv-confirmed-affix-after-anchor':'KJV grammatical affix confirmed against an accepted native owner',
    'kjv-positioned-divine-name':'KJV divine name confirmed at the exact Hebrew position',
    'kjv-step-phrase-consensus':'KJV scope and independently agreeing phrase positions',
    'kjv-positioned-scrivener-phrase':'KJV words and Scrivener-confirmed local Greek positions',
    'hebrew-morphological-scope-ult':'KJV lexical scope and unfoldingWord native morphology',
    'hebrew-morphological-scope-berean':'KJV lexical scope and independently positioned Berean morphology',
    'hebrew-morpheme-ult':'Verified Hebrew grammatical expression with unfoldingWord scope',
    'hebrew-morpheme-berean':'Verified Hebrew grammatical expression with Berean scope',
    'hebrew-reviewed-phrase':'KJV phrase and independently reviewed Hebrew position',
    'scrivener-positioned-scope':'KJV English and ordered Scrivener 1894 Greek positions',
    'hebrew-local-scope':'KJV wording and independently positioned Hebrew or Aramaic phrase',
    'hebrew-anchored-phrase':'KJV phrase with matching independent Hebrew or Aramaic positions',
    'greek-ult-exact-scope':'CrossWire KJV and independently positioned Greek scope',
    'hebrew-lexical-core':'Independently positioned Hebrew or Aramaic lexical phrase',
    'kjv-clause-repair':'Reviewed clause and original Greek positions',
    'crosswire-exact-clause':'CrossWire KJV exact clause and positioned Greek',
    'hebrew-ult-scope':'CrossWire KJV and unfoldingWord positioned scope',
    'hebrew-dual-scope':'CrossWire KJV and independent positioned Hebrew or Aramaic scopes',
    'crosswire-ult-hebrew':'CrossWire KJV English corroborated by unfoldingWord Hebrew positions',
    'crosswire-grammar-label':'CrossWire positions with reconciled Greek grammar labels',
    'crosswire-sparse-frame':'CrossWire positions with intact English and Greek frames',
    'crosswire-berean-hebrew':'CrossWire KJV English and Berean phrase agreement with verified native positions',
    'crosswire-kjv-frame':'CrossWire positions with verified KJV wording',
    'hebrew-kjv-frame':'KJV English tags with corroborated Hebrew and Aramaic positions',
    'kjv-passage-syntax':'verified KJV clause and grammatical correspondence',
    'priority-passage':'verified Greek and English clause evidence',
    'crosswire-anchored':'CrossWire positions and ordered Greek witness',
    'anchored-hebrew-consensus':'anchored Hebrew positions in Berean and unfoldingWord',
    'independent-hebrew-tag':'edition-specific English tags and corroborated Hebrew positions',
    'exact-edition':'exact wording and original-language witness',
    'exact-clause':'exact clause and original-language witness',
    'berean-ult':'Berean and unfoldingWord positional agreement',
    'crosswire-position':'CrossWire KJV positions with a verified Greek witness',
    'greek-inflection':'verified Greek person and tense',
    'terminal-punctuation':'exact verse wording with a different terminal punctuation mark',
    'berean-ult-morphology':'Berean and unfoldingWord positions with compatible morphology'
  };
  function extensionIndex(catalog){
    if(!catalog.indexRequest){
      catalog.indexRequest=requestJson(catalog.base+'index.json').catch(function(){catalog.indexRequest=null;return null;});
    }
    return catalog.indexRequest;
  }
  var kjvRouteCatalogs=[completionCatalog,kjvExpansionCatalog,kjvAdvancementCatalog,kjvConvergenceCatalog,
    kjvCorpusCompletionCatalog,kjvAnchoredCatalog,kjvMorphologyCatalog,kjvPhraseCatalog,kjvResidualCatalog,kjvScopesCatalog,kjvScopeExpansionCatalog,kjvReviewCatalog];
  var kjvRouteDigits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  var kjvRouteRequest, kjvRouteFailed, kjvContextFilterPayload;
  function kjvCatalogRoute(){
    if(!kjvRouteRequest){
      kjvRouteRequest=requestJson('/data/word-study/alignment/kjv-catalog-route/index.json').then(function(route){
        var folders=typeof route?.folders==='string'?route.folders.split(','):route?.folders;
        if(route?.version!==2||!route.books||!Array.isArray(folders)||folders.length!==kjvRouteCatalogs.length||
          !kjvRouteCatalogs.every(function(catalog,i){return catalog.base.endsWith('/'+folders[i]+'/');})) throw Error('Invalid KJV catalog route');
        kjvContextFilterPayload=typeof route.context==='string'?route.context:null;
        return route.books;
      }).catch(function(){kjvRouteFailed=true;return null;});
    }
    return kjvRouteRequest;
  }
  function kjvRouteMask(route,context){
    var chapter=route[context.bookId]?.[context.chapter];
    if(chapter===undefined) return 0;
    if(typeof chapter!=='string'||chapter.length%2!==0) return null;
    var offset=(context.verse-1)*2;
    if(offset>=chapter.length) return 0;
    var high=kjvRouteDigits.indexOf(chapter[offset]),low=kjvRouteDigits.indexOf(chapter[offset+1]);
    return high<0||low<0?null:high*64+low;
  }
  function prepareCompletion(context){
    if(context.translationId!=='kjv') return;
    if(kjvRouteFailed){
      kjvRouteRequest=null;
      kjvRouteFailed=false;
    }
    // Each lookup requests its legacy index if the route is unavailable.
    kjvCatalogRoute();
  }
  function prefetchRoutedChapters(context){
    if(context.translationId!=='kjv') return;
    kjvCatalogRoute().then(function(route){
      var mask=route&&kjvRouteMask(route,context);
      kjvRouteCatalogs.forEach(function(catalog,ordinal){
        if(mask&(1<<ordinal)) loadChapter(catalog.base+context.bookId+'/'+context.chapter+'.json');
      });
    });
  }
  async function extensionContains(catalog,context){
    var ordinal=context.translationId==='kjv'?kjvRouteCatalogs.indexOf(catalog):-1;
    if(ordinal>=0){
      var route=await kjvCatalogRoute();
      var mask=route&&kjvRouteMask(route,context);
      if(mask!==null) return Boolean(mask&(1<<ordinal));
    }
    var index=await extensionIndex(catalog);
    return index?.[context.translationId]?.[context.bookId]?.[context.chapter]?.includes(context.verse);
  }
  function lookupExtension(context,records,previous,catalog=extensionCatalog){
    var edition=context.translationId;
    if(!Object.hasOwn(editionNames,edition)||!/^[a-z0-9-]+$/.test(context.bookId)||
      !Number.isInteger(context.chapter)||context.chapter<1||!Number.isInteger(context.verse)||context.verse<1) return null;
    var timer;
    var data=extensionContains(catalog,context).then(async function(contains){
      if(!contains) return null;
      var chapter=await loadChapter(catalog.base+context.bookId+'/'+context.chapter+'.json');
      var residualCatalog=catalog===kjvResidualCatalog||catalog===kjvScopesCatalog||catalog===kjvScopeExpansionCatalog;
      var phraseCatalog=catalog===kjvPhraseCatalog||residualCatalog;
      var combinedCatalog=phraseCatalog||catalog===kjvMorphologyCatalog;
      var alternateClause=(catalog===kjvAdvancementCatalog||catalog===kjvConvergenceCatalog||combinedCatalog)&&edition==='kjv'&&chapter?.sameVerse?.[context.verse];
      if(alternateClause&&!combinedCatalog) return matchSameVerse(context,records,previous,alternateClause);
      var cross=(catalog===continuationCatalog||phraseCatalog)&&edition==='kjv'&&chapter?.crossVerse?.[context.verse];
      var matchAdjacent=function(alignment){return cross?matchCrossVerse(context,records,alignment,cross,phraseCatalog,residualCatalog?catalog:null):null;};
      var row=chapter?.editions?.[edition]?.[context.verse];
      if(!Array.isArray(row)||row[0]!==context.verseText||!Array.isArray(row[3])||
        !row[3].length||row[3].some(function(method){return !Object.hasOwn(extensionMethods,method);})||
        !['reader','scrivener'].includes(row[4])) return alternateClause?matchSameVerse(context,records,previous,alternateClause,residualCatalog):matchAdjacent(previous);
      var witness=chapter.witnesses?.[row[1]];
      var source={title:editionNames[edition]+' / '+row[3].map(function(method){return extensionMethods[method];}).join(', '),
        reference:catalog.base+'NOTICE.md',revision:catalog.revision,reviewedBy:'GOD4.us exact spans and positional validation'};
      var supplement;
      if(row[4]==='scrivener'){
        if(edition!=='kjv'||previous?.status==='available'||records[0]?.source?.startsWith('Textus Receptus,')) return null;
        var alternate=matchKjvWitness(context,{revision:scrivenerWitness.revision,bookId:context.bookId,
          chapter:context.chapter,lexicon:{},verses:{[context.verse]:[row[0],witness?.map(function(token){return token.slice(0,3);}),row[2]]}},scrivenerWitness);
        if(!alternate) return null;
        records=alternate.records;
        supplement=alternate.alignment;
        source.title=editionNames[edition]+' / CrossWire and Scrivener 1894 Textus Receptus';
      }else{
        var localRecords=residualCatalog&&witness?.length<records.length&&records.slice(witness.length).every(function(record){
          return record.sameVerseAlternate||record.verse!==context.verse||record.chapter!==context.chapter;
        })?records.slice(0,witness.length):records;
        supplement=matchChapterRow(context,localRecords,[row[0],witness,row[2]],source);
      }
      if(!supplement) return matchAdjacent(previous);
      var groups=previous?.status==='available'?previous.groups:[];
      var removed=[];
      if(row[7]!==undefined){
        if((catalog!==kjvCorpusCompletionCatalog&&catalog!==kjvAnchoredCatalog&&catalog!==kjvMorphologyCatalog&&!residualCatalog)||edition!=='kjv'||!row[3].includes('kjv-clause-repair')||
          !Array.isArray(row[7])||!row[7].length) return null;
        var signatures=new Set(row[7].map(item=>JSON.stringify(item)));
        for(var group of groups){
          if(signatures.delete(JSON.stringify([group.english.map(span=>[span.start,span.end]),group.original]))) removed.push(group);
        }
        if(signatures.size||removed.length!==row[7].length) return null;
        groups=groups.filter(group=>!removed.includes(group));
      }
      var sharedGrammar=row[3].includes('greek-inflection')||catalog===kjvMorphologyCatalog&&(row[3].includes('hebrew-morpheme-ult')||row[3].includes('hebrew-morpheme-berean'))||
        (catalog===kjvScopesCatalog||catalog===kjvScopeExpansionCatalog)&&(row[3].includes('kjv-step-normalized-morphology')||row[3].includes('kjv-step-segmented-gloss'))||
        catalog===kjvScopeExpansionCatalog&&(row[3].includes('kjv-step-historical-gloss')||row[3].includes('kjv-confirmed-affix-after-anchor'))||
        residualCatalog&&(row[3].includes('kjv-hebrew-construct')||row[3].includes('kjv-compound-hebrew-scope')||row[3].includes('kjv-step-hebrew-scope')||row[3].includes('kjv-finite-greek-subject'))||
        phraseCatalog&&(row[3].includes('kjv-morphology-attachment')||row[3].includes('kjv-adjacent-hebrew-affix'))||
        (catalog===completionCatalog||catalog===kjvExpansionCatalog||catalog===kjvAdvancementCatalog||catalog===kjvConvergenceCatalog||catalog===kjvCorpusCompletionCatalog||catalog===kjvAnchoredCatalog||combinedCatalog)&&row[3].includes('kjv-passage-syntax');
      var added=supplement.groups.filter(function(candidate,index){
        var grammatical=sharedGrammar&&row[6]?.includes(index);
        return !groups.some(function(group){
          return (!grammatical&&candidate.original.some(function(position){return group.original.includes(position);}))||
            candidate.english.some(function(span){return group.english.some(function(other){
              return span.start<other.end&&other.start<span.end;
            });});
        });
      });
      if(!added.length) return alternateClause?matchSameVerse(context,records,previous,alternateClause,residualCatalog):matchAdjacent(previous);
      if(removed.length&&(added.length!==supplement.groups.length||removed.some(group=>
        group.english.some(span=>!added.some(next=>next.english.some(newSpan=>
          newSpan.start<=span.start&&span.end<=newSpan.end)))))) return null;
      added.forEach(function(group){
        group.source=source;
        if(sharedGrammar&&row[6]?.includes(supplement.groups.indexOf(group))) group.grammatical=true;
      });
      var alignment={status:'available',groups:groups.concat(added),source:groups.length?previous.source:source};
      if(alternateClause){
        var combined=matchSameVerse(context,records,alignment,alternateClause,residualCatalog);
        return combined?Object.assign(combined,removed.length?{removed:removed}:{}):null;
      }
      return matchAdjacent(alignment)||{status:'available',records:records,alignment:alignment,...(removed.length?{removed:removed}:{})};
    }).catch(function(){return null;});
    return Promise.race([data,new Promise(function(resolve){timer=setTimeout(function(){resolve(null);},3000);})])
      .finally(function(){clearTimeout(timer);});
  }
  function matchCrossVerse(context,records,previous,row,installed,residual){
    var witnessLabel=installed?row.source:scrivenerWitness.label;
    var alternateAdjacent=residual===kjvReviewCatalog&&row.adjacentSource===scrivenerWitness.label;
    var revision=installed&&!alternateAdjacent?installedGreekRevision:scrivenerWitness.revision;
    var local=residual&&Array.isArray(row.local)&&records.slice(row.local.length).every(r=>r.sameVerseAlternate)
      ?records.slice(0,row.local.length):records;
    if(context.translationId!=='kjv'||row.revision!==revision||
      installed&&!(typeof witnessLabel==='string'&&(witnessLabel.startsWith('Robinson-Pierpont Byzantine Textform RP2018,')&&witnessLabel.includes('('+installedGreekRevision+')')||
        alternateAdjacent&&witnessLabel===trWitness.label))||
      records[0]?.source!==witnessLabel||previous?.status!=='available'||
      row.text!==context.verseText||!sameWitness(context,local,row.local)||
      !local.every(function(record){return record.status==='authoritative'&&record.source===witnessLabel;})||
      !Array.isArray(row.targets)||!Array.isArray(row.groups)||!row.groups.length) return null;
    var positions=new Map(), foreign=[], claimed=new Set(), groups=[];
    var previouslyOwned=new Set(previous.groups.flatMap(function(group){return group.original;}));
    row.targets.forEach(function(target){
      if(target.chapter!==context.chapter||Math.abs(target.verse-context.verse)!==1||
        !Number.isInteger(target.verse)||target.verse<1||!Array.isArray(target.tokens)) return;
      target.tokens.forEach(function(token){
        if(!Array.isArray(token)||token.length!==5) return;
        var [position,surface,identity,morphology,language]=token;
        var key=[target.chapter,target.verse,position].join(':');
        if(positions.has(key)||!Number.isInteger(position)||position<0||!(position<target.length)||language!=='greek'||
          !scrivenerWitness.token.test(surface)||!/^G[1-9]\d{0,4}$/.test(identity)||
          !/^[A-Z][A-Z0-9-]+$/.test(morphology)){positions.set(key,null);return;}
        var record={status:'authoritative',language:language,surface:surface,strongsNumber:identity,morphology:morphology,
          bookId:context.bookId,chapter:target.chapter,verse:target.verse,tokenIndex:position,
          panelTokenIndex:records.length+foreign.length,source:alternateAdjacent?scrivenerWitness.label:witnessLabel,
          adjacentReference:(context.bookName||BibleCanon.book(context.bookId)?.name||context.bookId)+' '+target.chapter+':'+target.verse};
        positions.set(key,record);
        foreign.push(record);
      });
    });
    var supplied=Array.from(context.verseText.matchAll(/\[[^\]]*\]/g));
    var existing=previous.groups.flatMap(function(group){return group.english;});
    for(var group of row.groups){
      if(!Array.isArray(group.english)||!group.english.length||!Array.isArray(group.native)||!group.native.length) return null;
      if(group.english.some(function(pair){return !Array.isArray(pair)||pair.length!==2;})) return null;
      var spans=group.english.map(function(pair){return {start:pair[0],end:pair[1]};});
      if(spans.some(function(span){
        return !Number.isInteger(span.start)||!Number.isInteger(span.end)||span.start<0||span.end<=span.start||
          span.end>context.verseText.length||!/^\S(?:.*\S)?$/.test(context.verseText.slice(span.start,span.end))||
          /[\p{L}\p{N}]/u.test(context.verseText[span.start-1]||'')&&/[\p{L}\p{N}]/u.test(context.verseText[span.start])||
          /[\p{L}\p{N}]/u.test(context.verseText[span.end]||'')&&/[\p{L}\p{N}]/u.test(context.verseText[span.end-1])||
          supplied.some(function(mark){return mark.index<span.end&&mark.index+mark[0].length>span.start;})||
          existing.some(function(used){return used.start<span.end&&used.end>span.start;});
      })) return null;
      var linked=[];
      for(var ref of group.native){
        if(!Array.isArray(ref)||ref.length!==3||ref.some(function(n){return !Number.isInteger(n);})) return null;
        var key=ref.join(':');
        var local=ref[0]===context.chapter&&ref[1]===context.verse;
        var token=local?records[ref[2]]:positions.get(key);
        if(!token||claimed.has(key)||local&&previouslyOwned.has(ref[2])) return null;
        claimed.add(key);
        linked.push(token.panelTokenIndex??token.tokenIndex);
      }
      existing.push(...spans);
      var labels=[...new Set(foreign.filter(function(record){return linked.includes(record.panelTokenIndex);})
        .map(function(record){return record.adjacentReference;}))];
      if(!labels.length) return null;
      var source=installed&&!alternateAdjacent
        ?{title:'Robinson-Pierpont RP2018 / Greek at '+labels.join(', '),revision:revision,reference:(residual||kjvPhraseCatalog).base+'NOTICE.md'}
        :Object.assign({},scrivenerWitness.source,{title:'Scrivener 1894 Textus Receptus / Greek at '+labels.join(', ')});
      groups.push({english:spans,original:linked,source:source});
    }
    if(foreign.some(function(record){return !claimed.has([record.chapter,record.verse,record.tokenIndex].join(':'));})) return null;
    return {status:'available',records:records.concat(foreign),alignment:{
      status:'available',groups:previous.groups.concat(groups),source:previous.source
    }};
  }
  function lookupContinuation(context,records,previous){
    return lookupExtension(context,records,previous,continuationCatalog);
  }
  function lookupGrowth(context,records,previous){
    return lookupExtension(context,records,previous,growthCatalog);
  }
  function lookupCompletion(context,records,previous){
    if(context.translationId!=='kjv') return null;
    return lookupExtension(context,records,previous,completionCatalog);
  }
  function lookupKjvExpansion(context,records,previous){
    if(context.translationId!=='kjv') return null;
    return lookupExtension(context,records,previous,kjvExpansionCatalog);
  }
  function lookupKjvAdvancement(context,records,previous){
    if(context.translationId!=='kjv') return null;
    return lookupExtension(context,records,previous,kjvAdvancementCatalog);
  }
  function lookupKjvConvergence(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvConvergenceCatalog):null;
  }
  function lookupKjvMorphology(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvMorphologyCatalog):null;
  }
  function lookupKjvPhrases(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvPhraseCatalog):null;
  }
  function lookupKjvResidual(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvResidualCatalog):null;
  }
  function lookupKjvScopes(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvScopesCatalog):null;
  }
  function lookupKjvScopeExpansion(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvScopeExpansionCatalog):null;
  }
  function reviewCoversSpan(start,end,replacementSpans,verseText){
    var words=replacementSpans.filter(([a,b])=>a>=start&&b<=end).sort((a,b)=>a[0]-b[0]);
    return words[0]?.[0]===start&&words.at(-1)[1]===end&&words.every(([a],i)=>
      i===0||/^\s+$/.test(verseText.slice(words[i-1][1],a)));
  }
  function replaceReviewGroups(groups,replaced,corrections,local,replacementSpans,verseText){
    for(var [spans,before,after,narrowed] of corrections||[]){
      var target=groups.findIndex(group=>JSON.stringify([group.english.map(span=>[span.start,span.end]),group.original])===JSON.stringify([spans,before]));
      if(target<0||after.some(position=>!local[position])) return false;
      if(!after.length){
        if(narrowed?.length!==0||!replacementSpans||!spans.every(([start,end])=>reviewCoversSpan(start,end,replacementSpans,verseText)))return false;
        replaced.push(groups[target]);
        groups.splice(target,1);
        continue;
      }
      if(narrowed&&(!narrowed.length||narrowed.some(([start,end],i)=>!Number.isInteger(start)||!Number.isInteger(end)||start>=end||
        !spans.some(([a,b])=>a<=start&&end<=b)||(i>0&&narrowed[i-1][1]>start)))) return false;
      replaced.push(groups[target]);
      groups[target]=Object.assign({},groups[target],{original:after},narrowed&&{
        english:narrowed.map(([start,end])=>({start:start,end:end})),source:kjvBookReviewSource});
    }
    return true;
  }
  function hebrewReadingSource(file,line,revision){
    return {
      title:'Westminster Leningrad Codex (traditional reading)',
      reference:'https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/'+file+'.xml#L'+line,
      revision:revision,reviewedBy:'GOD4.us KJV book review'
    };
  }
  var reviewedHebrewWitnesses={
    "jeremiah:2:15":{"id":"wlc-jeremiah-2-15-9-0-qere","position":9,"length":12,"installed":["נצתה","H3341","HVNp3fs","hebrew"],"alternate":["נִצְּת֖וּ","H3341","HVNp3cp","hebrew"],"words":[[88,91,"are"],[92,98,"burned"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L802","revision":"2:15; source Jer.2.15, Masoretic qere, MorphHB 24Z4D","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:2:20":{"id":"wlc-jeremiah-2-20-8-0-qere","position":8,"length":21,"installed":["אעבד","H5647","HVqi1cs","hebrew"],"alternate":["אֶעֱב֑וֹר","H5674","HVqi1cs","hebrew"],"words":[[80,81,"I"],[82,86,"will"],[91,101,"transgress"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L866","revision":"2:20; source Jer.2.20, Masoretic qere, MorphHB 24x72","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:2:24":{"id":"wlc-jeremiah-2-24-4-0-qere","position":4,"length":16,"installed":["נפש/ו","H5315","HNcbsc/Sp3ms","hebrew"],"alternate":["נַפְשָׁ/הּ֙","H5315","HNcbsc/Sp3fs","hebrew"],"words":[[66,69,"her"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L933","revision":"2:24; source Jer.2.24, Masoretic qere, MorphHB 24Cpt","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:2:25":{"id":"wlc-jeremiah-2-25-3-0-qere","position":3,"length":13,"installed":["ו/גורנ/ך","H1637","HC/Ncbsc/Sp2fs","hebrew"],"alternate":["וּ/גְרוֹנֵ֖/ךְ","H1627","HC/Ncmsc/Sp2fs","hebrew"],"words":[[37,40,"and"],[41,44,"thy"],[45,51,"throat"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L951","revision":"2:25; source Jer.2.25, Masoretic qere, MorphHB 24LZU","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:2:33":{"id":"wlc-jeremiah-2-33-9-0-qere","position":9,"length":12,"installed":["למדתי","H3925","HVpp1cs","hebrew"],"alternate":["לִמַּ֖דְתְּ","H3925","HVpp1cs","hebrew"],"words":[[50,54,"hast"],[55,59,"thou"],[65,71,"taught"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1070","revision":"2:33; source Jer.2.33, Masoretic qere, MorphHB 24WMK","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:3:2":{"id":"wlc-jeremiah-3-2-7-0-qere","position":7,"length":18,"installed":["שגלת","H7693","HVPp2fs","hebrew"],"alternate":["שֻׁכַּ֔בְתְּ","H7901","HVPp2fs","hebrew"],"words":[[55,59,"thou"],[60,64,"hast"],[69,73,"been"],[74,78,"lien"],[79,83,"with"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1162","revision":"3:2; source Jer.3.2, Masoretic qere, MorphHB 24YfW","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:3:5":{"id":"wlc-jeremiah-3-5-6-0-qere","position":6,"length":10,"installed":["דברתי","H1696","HVpp1cs","hebrew"],"alternate":["דִבַּ֛רְתְּ","H1696","HVpp2fs","hebrew"],"words":[[76,80,"thou"],[81,85,"hast"],[86,92,"spoken"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1203","revision":"3:5; source Jer.3.5, Masoretic qere, MorphHB 24wtX","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:3:19":[{"id":"wlc-jeremiah-3-19-15-0-qere","position":15,"length":20,"installed":["תקראו","H7121","HVqi2mp","hebrew"],"alternate":["תִּקְרְאִי","H7121","HVqi2fs","hebrew"],"words":[[139,143,"Thou"],[144,149,"shalt"],[150,154,"call"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1435","revision":"3:19; source Jer.3.19, Masoretic qere, MorphHB 24e5T","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-3-19-19-0-qere","position":19,"length":20,"installed":["תשובו","H7725","HVqi2mp","hebrew"],"alternate":["תָשֽׁוּבִי","H7725","HVqi2fs","hebrew"],"words":[[174,179,"shalt"],[184,188,"turn"],[189,193,"away"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1435","revision":"3:19; source Jer.3.19, Masoretic qere, MorphHB 24jGt","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:4:19":{"id":"wlc-jeremiah-4-19-13-0-qere","position":13,"length":17,"installed":["שמעתי","H8085","HVqp1cs","hebrew"],"alternate":["שָׁמַ֣עַתְּ","H8085","HVqp2fs","hebrew"],"words":[[115,119,"thou"],[120,124,"hast"],[125,130,"heard"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L1802","revision":"4:19; source Jer.4.19, Masoretic qere, MorphHB 249XH","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:6:29":[{"id":"wlc-jeremiah-6-29-2-0-qere","position":2,"length":10,"installed":["מ/אשת/ם","H800","HR/Ncfsc/Sp3mp","hebrew"],"alternate":["מֵ/אֵ֖שׁ","H784","HR/Ncbsa","hebrew"],"words":[[45,47,"of"],[48,51,"the"],[52,56,"fire"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L2850","revision":"6:29; source Jer.6.29, Masoretic qere, MorphHB 243Hf","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-6-29-2-1-qere","position":2,"length":10,"installed":["מ/אשת/ם","H800","HR/Ncfsc/Sp3mp","hebrew"],"alternate":["תַּ֣ם","H8552","HVqp3ms","hebrew"],"words":[[33,35,"is"],[36,44,"consumed"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L2850","revision":"6:29; source Jer.6.29, Masoretic qere, MorphHB 247G6","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:7:22":{"id":"wlc-jeremiah-7-22-8-0-qere","position":8,"length":16,"installed":["הוציא","H3318","HVhc","hebrew"],"alternate":["הוֹצִיאִ֥/י","H3318","HVhc/Sp1cs","hebrew"],"words":[[70,71,"I"],[72,79,"brought"],[85,88,"out"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L3201","revision":"7:22; source Jer.7.22, Masoretic qere, MorphHB 24mn4","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:8:6":{"id":"wlc-jeremiah-8-6-15-0-qere","position":15,"length":19,"installed":["ב/מרצות/ם","H4794","HR/Ncfpc/Sp3mp","hebrew"],"alternate":["בִּ/מְר֣וּצָתָ֔/ם","H4794","HR/Ncfsc/Sp3mp","hebrew"],"words":[[137,140,"his"],[141,147,"course"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L3510","revision":"8:6; source Jer.8.6, Masoretic qere, MorphHB 24Sgi","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:9:8":{"id":"wlc-jeremiah-9-8-1-0-qere","position":1,"length":13,"installed":["שוחט","H7819","HVqrmsa","hebrew"],"alternate":["שָׁח֛וּט","H7819","HVqsmsa","hebrew"],"words":[[30,34,"shot"],[35,38,"out"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L3871","revision":"9:8; source Jer.9.7, Masoretic qere, MorphHB 24hgx","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:10:13":{"id":"wlc-jeremiah-10-13-8-0-qere","position":8,"length":15,"installed":["ארץ","H776","HNcbsa","hebrew"],"alternate":["הָ/אָ֑רֶץ","H776","HTd/Ncbsa","hebrew"],"words":[[131,134,"the"],[135,140,"earth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L4342","revision":"10:13; source Jer.10.13, Masoretic qere, MorphHB 24fZb","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:13:20":[{"id":"wlc-jeremiah-13-20-0-0-qere","position":0,"length":11,"installed":["שאי","H5375","HVqv2fs","hebrew"],"alternate":["שְׂא֤וּ","H5375","HVqv2mp","hebrew"],"words":[[0,4,"Lift"],[5,7,"up"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L5467","revision":"13:20; source Jer.13.20, Masoretic qere, MorphHB 246ev","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-13-20-2-0-qere","position":2,"length":11,"installed":["ו/ראי","H7200","HC/Vqv2fs","hebrew"],"alternate":["וּ/רְא֔וּ","H7200","HC/Vqv2mp","hebrew"],"words":[[19,22,"and"],[23,29,"behold"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L5467","revision":"13:20; source Jer.13.20, Masoretic qere, MorphHB 24dmq","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:14:14":{"id":"wlc-jeremiah-14-14-17-0-qere","position":17,"length":23,"installed":["ו/אלול","H434","HC/Np","hebrew"],"alternate":["וֶֽ/אֱלִיל֙","H457","HC/Ncmsa","hebrew"],"words":[[194,197,"and"],[198,199,"a"],[200,205,"thing"],[206,208,"of"],[209,215,"nought"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L5758","revision":"14:14; source Jer.14.14, Masoretic qere, MorphHB 249Yo","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:15:16":{"id":"wlc-jeremiah-15-16-4-0-qere","position":4,"length":16,"installed":["דברי/ך","H1697","HNcmpc/Sp2ms","hebrew"],"alternate":["דְבָֽרְ/ךָ֙","H1697","HNcmsc/Sp2ms","hebrew"],"words":[[46,49,"thy"],[50,54,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6162","revision":"15:16; source Jer.15.16, Masoretic qere, MorphHB 24Wom","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:17:8":{"id":"wlc-jeremiah-17-8-10-0-qere","position":10,"length":25,"installed":["ירא","H3372","HVqi3ms","hebrew"],"alternate":["יִרְאֶה֙","H7200","HVqi3ms","hebrew"],"words":[[102,107,"shall"],[112,115,"see"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6712","revision":"17:8; source Jer.17.8, Masoretic qere, MorphHB 24agE","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:17:13":{"id":"wlc-jeremiah-17-13-6-0-qere","position":6,"length":16,"installed":["יסור/י","H3249","HNcmpc/Sp1cs","hebrew"],"alternate":["וְ/סוּרַ/י֙","H5493","HC/Vqrmpc/Sp1cs","hebrew"],"words":[[74,78,"they"],[79,83,"that"],[84,90,"depart"],[91,95,"from"],[96,98,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6784","revision":"17:13; source Jer.17.13, Masoretic qere, MorphHB 24q5z","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:17:19":{"id":"wlc-jeremiah-17-19-8-0-qere","position":8,"length":20,"installed":["עם","H5971","HNcmsa","hebrew"],"alternate":["הָ/עָ֔ם","H5971","HTd/Ncmsa","hebrew"],"words":[[72,75,"the"],[76,82,"people"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6862","revision":"17:19; source Jer.17.19, Masoretic qere, MorphHB 24Ddt","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:17:23":{"id":"wlc-jeremiah-17-23-10-0-qere","position":10,"length":14,"installed":["שומע","H8085","HVqrmsa","hebrew"],"alternate":["שְׁמ֔וֹעַ","H8085","HVqc","hebrew"],"words":[[96,100,"hear"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6928","revision":"17:23; source Jer.17.23, Masoretic qere, MorphHB 244aE","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:17:24":{"id":"wlc-jeremiah-17-24-21-0-qere","position":21,"length":24,"installed":["ב/ה",null,"HR/Sp3fs","hebrew"],"alternate":["בּ֖/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[192,199,"therein"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L6942","revision":"17:24; source Jer.17.24, Masoretic qere, MorphHB 248MU","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:18:23":{"id":"wlc-jeremiah-18-23-16-0-qere","position":16,"length":23,"installed":["ו/היו","H1961","HC/Vqq3cp","hebrew"],"alternate":["וְ/יִהְי֤וּ","H1961","HC/Vqi3mp","hebrew"],"words":[[138,141,"but"],[142,145,"let"],[146,150,"them"],[151,153,"be"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L7346","revision":"18:23; source Jer.18.23, Masoretic qere, MorphHB 24CbA","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:21:12":{"id":"wlc-jeremiah-21-12-21-0-qere","position":21,"length":22,"installed":["מעללי/הם","H4611","HNcmpc/Sp3mp","hebrew"],"alternate":["מַעַלְלֵי/כֶֽם","H4611","HNcmpc/Sp2mp","hebrew"],"words":[[230,234,"your"],[235,241,"doings"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L8126","revision":"21:12; source Jer.21.12, Masoretic qere, MorphHB 24ytA","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:22:4":{"id":"wlc-jeremiah-22-4-20-0-qere","position":20,"length":22,"installed":["ו/עבד/ו","H5650","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וַ/עֲבָדָ֖י/ו","H5650","HC/Ncmpc/Sp3ms","hebrew"],"words":[[163,166,"and"],[167,170,"his"],[171,179,"servants"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L8231","revision":"22:4; source Jer.22.4, Masoretic qere, MorphHB 24Xge","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:22:6":{"id":"wlc-jeremiah-22-6-19-0-qere","position":19,"length":20,"installed":["נושבה","H3427","HVNsfsa","hebrew"],"alternate":["נוֹשָֽׁבוּ","H3427","HVNp3cp","hebrew"],"words":[[175,178,"are"],[183,192,"inhabited"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L8267","revision":"22:6; source Jer.22.6, Masoretic qere, MorphHB 24yT7","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:22:23":{"id":"wlc-jeremiah-22-23-0-0-qere","position":0,"length":11,"installed":["ישבתי","H3427","HVqrfsa","hebrew"],"alternate":["יֹשַׁבְתְּ֙","H3427","HVqrfsc","hebrew"],"words":[[2,12,"inhabitant"],[13,15,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L8527","revision":"22:23; source Jer.22.23, Masoretic qere, MorphHB 24zeo","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:23:18":{"id":"wlc-jeremiah-23-18-11-0-qere","position":11,"length":13,"installed":["דבר/י","H1697","HNcmsc/Sp1cs","hebrew"],"alternate":["דְּבָר֖/וֹ","H1697","HNcmsc/Sp3ms","hebrew"],"words":[[102,105,"his"],[106,110,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L8933","revision":"23:18; source Jer.23.18, Masoretic qere, MorphHB 24ght","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:25:7":{"id":"wlc-jeremiah-25-7-6-0-qere","position":6,"length":11,"installed":["הכעסו/ני","H3707","HVhp3cp/Sp1cs","hebrew"],"alternate":["הַכְעִיסֵ֛/נִי","H3707","HVhc/Sp1cs","hebrew"],"words":[[59,64,"might"],[65,72,"provoke"],[73,75,"me"],[76,78,"to"],[79,84,"anger"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L9534","revision":"25:7; source Jer.25.7, Masoretic qere, MorphHB 24nu8","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:26:18":{"id":"wlc-jeremiah-26-18-0-0-qere","position":0,"length":28,"installed":["מיכיה","H4320","HNp","hebrew"],"alternate":["מִיכָה֙","H4318","HNp","hebrew"],"words":[[0,5,"Micah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L10300","revision":"26:18; source Jer.26.18, Masoretic qere, MorphHB 24CTb","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:31:38":{"id":"wlc-jeremiah-31-38-1-0-qere","position":1,"length":11,"installed":["יָמִ֥ים","H3117","HNcmpa","hebrew"],"alternate":["בָּאִ֖ים","H935","HVqrmpa","hebrew"],"words":[[17,21,"come"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L12573","revision":"31:38; source Jer.31.38, Masoretic qere, MorphHB 24hu2","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:31:40":{"id":"wlc-jeremiah-31-40-5-0-qere","position":5,"length":22,"installed":["ה/שרמות","H8309","HTd/Ncfpa","hebrew"],"alternate":["הַ/שְּׁדֵמוֹת֩","H7709","HTd/Ncfpa","hebrew"],"words":[[67,70,"the"],[71,77,"fields"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L12599","revision":"31:40; source Jer.31.40, Masoretic qere, MorphHB 24s5d","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:32:23":{"id":"wlc-jeremiah-32-23-6-0-qere","position":6,"length":23,"installed":["ו/ב/תרות/ך","H8451","HC/R/Ncfpc/Sp2ms","hebrew"],"alternate":["וּ/בְ/תוֹרָתְ/ךָ֣","H8451","HC/R/Ncfsc/Sp2ms","hebrew"],"words":[[82,84,"in"],[85,88,"thy"],[89,92,"law"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L12980","revision":"32:23; source Jer.32.23, Masoretic qere, MorphHB 24qeu","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:33:26":{"id":"wlc-jeremiah-33-26-15-0-qere","position":15,"length":19,"installed":["אשוב","H7725","HVqi1cs","hebrew"],"alternate":["אָשִׁ֥יב","H7725","HVhi1cs","hebrew"],"words":[[170,171,"I"],[172,176,"will"],[177,182,"cause"],[199,201,"to"],[202,208,"return"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L13755","revision":"33:26; source Jer.33.26, Masoretic qere, MorphHB 24K5U","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:37:19":{"id":"wlc-jeremiah-37-19-0-0-qere","position":0,"length":14,"installed":["ו/אי/ו","H335","HC/Ti/Sp3ms","hebrew"],"alternate":["וְ/אַיֵּה֙","H346","HC/Ti","hebrew"],"words":[[0,5,"Where"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L15372","revision":"37:19; source Jer.37.19, Masoretic qere, MorphHB 24sQJ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:41:17":{"id":"wlc-jeremiah-41-17-3-0-qere","position":3,"length":11,"installed":["כמו/הם","H3643","HR/Sp3mp","hebrew"],"alternate":["כִּמְהָ֔ם","H3643","HNp","hebrew"],"words":[[50,57,"Chimham"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L16862","revision":"41:17; source Jer.41.17, Masoretic qere, MorphHB 24aMS","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:42:20":{"id":"wlc-jeremiah-42-20-1-0-qere","position":1,"length":25,"installed":["התעתי/ם","H8582","HVhp1cs/Sp3mp","hebrew"],"alternate":["הִתְעֵיתֶם֮","H8582","HVhp2mp","hebrew"],"words":[[4,6,"ye"],[7,17,"dissembled"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L17235","revision":"42:20; source Jer.42.20, Masoretic qere, MorphHB 24NKg","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:46:11":{"id":"wlc-jeremiah-46-11-8-0-qere","position":8,"length":13,"installed":["הרביתי","H7235","HVhp1cs","hebrew"],"alternate":["הִרְבֵּ֣ית","H7235","HVhp2fs","hebrew"],"words":[[75,80,"shalt"],[81,85,"thou"],[86,89,"use"],[90,94,"many"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L18352","revision":"46:11; source Jer.46.11, Masoretic qere, MorphHB 24RTA","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:48:18":{"id":"wlc-jeremiah-48-18-2-0-qere","position":2,"length":14,"installed":["ישבי","H3427","HVqrmpc","hebrew"],"alternate":["וּ/שְׁבִ֣י","H3427","HC/Vqv2fs","hebrew"],"words":[[67,70,"and"],[71,74,"sit"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L18947","revision":"48:18; source Jer.48.18, Masoretic qere, MorphHB 24MLT","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:48:20":[{"id":"wlc-jeremiah-48-20-4-0-qere","position":4,"length":11,"installed":["הילילי","H3213","HVhv2fs","hebrew"],"alternate":["הֵילִ֣ילוּ","H3213","HVhv2mp","hebrew"],"words":[[43,47,"howl"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L18972","revision":"48:20; source Jer.48.20, Masoretic qere, MorphHB 247z2","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-48-20-5-0-qere","position":5,"length":11,"installed":["ו/זעקי","H2199","HC/Vqv2fs","hebrew"],"alternate":["וּֽ/זְעָ֑קוּ","H2199","HC/Vqv2mp","hebrew"],"words":[[48,51,"and"],[52,55,"cry"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L18972","revision":"48:20; source Jer.48.20, Masoretic qere, MorphHB 24cLh","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:48:27":{"id":"wlc-jeremiah-48-27-8-0-qere","position":8,"length":14,"installed":["נמצאה","H4672","HVNp3fs","hebrew"],"alternate":["נִמְצָ֑א","H4672","HVNp3ms","hebrew"],"words":[[41,44,"was"],[45,47,"he"],[48,53,"found"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L19039","revision":"48:27; source Jer.48.27, Masoretic qere, MorphHB 24teg","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:48:44":{"id":"wlc-jeremiah-48-44-0-0-qere","position":0,"length":20,"installed":["ה/ניס","H5211","HTd/Vqrmsa","hebrew"],"alternate":["הַ/נָּ֞ס","H5127","HTd/Vqrmsa","hebrew"],"words":[[0,2,"He"],[3,7,"that"],[8,14,"fleeth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L19261","revision":"48:44; source Jer.48.44, Masoretic qere, MorphHB 24Rwm","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:49:30":{"id":"wlc-jeremiah-49-30-17-0-qere","position":17,"length":19,"installed":["עלי/הם","H5921","HR/Sp3mp","hebrew"],"alternate":["עֲלֵי/כֶ֖ם","H5921","HR/Sp2mp","hebrew"],"words":[[174,181,"against"],[182,185,"you"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L19770","revision":"49:30; source Jer.49.30, Masoretic qere, MorphHB 24e1F","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:49:39":{"id":"wlc-jeremiah-49-39-3-0-qere","position":3,"length":9,"installed":["אשוב","H7725","HVqi1cs","hebrew"],"alternate":["אָשִׁ֛יב","H7725","HVhi1cs","hebrew"],"words":[[53,54,"I"],[55,59,"will"],[60,65,"bring"],[66,71,"again"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L19911","revision":"49:39; source Jer.49.39, Masoretic qere, MorphHB 249Jg","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:50:6":{"id":"wlc-jeremiah-50-6-7-0-qere","position":7,"length":14,"installed":["שובבים","H7726","HAampa","hebrew"],"alternate":["שֽׁוֹבְב֑וּ/ם","H7725","HVop3cp/Sp3mp","hebrew"],"words":[[79,83,"they"],[84,88,"have"],[89,95,"turned"],[96,100,"them"],[101,105,"away"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20005","revision":"50:6; source Jer.50.6, Masoretic qere, MorphHB 24sjy","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:50:8":{"id":"wlc-jeremiah-50-8-5-0-qere","position":5,"length":10,"installed":["יצאו","H3318","HVqp3cp","hebrew"],"alternate":["צֵ֑אוּ","H3318","HVqv2mp","hebrew"],"words":[[40,42,"go"],[43,48,"forth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20037","revision":"50:8; source Jer.50.8, Masoretic qere, MorphHB 24BBy","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:50:11":[{"id":"wlc-jeremiah-50-11-1-0-qere","position":1,"length":12,"installed":["תשמחי","H8055","HVqi2fs","hebrew"],"alternate":["תִשְׂמְחוּ֙","H8055","HVqi2mp","hebrew"],"words":[[8,10,"ye"],[11,15,"were"],[16,20,"glad"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20078","revision":"50:11; source Jer.50.11, Masoretic qere, MorphHB 24Pdb","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-50-11-3-0-qere","position":3,"length":12,"installed":["תעלזי","H5937","HVqi2fs","hebrew"],"alternate":["תַֽעֲלְז֔וּ","H5937","HVqi2mp","hebrew"],"words":[[30,32,"ye"],[33,41,"rejoiced"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20078","revision":"50:11; source Jer.50.11, Masoretic qere, MorphHB 24Tum","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-50-11-7-0-qere","position":7,"length":12,"installed":["תפושי","H6335","HVqi2fs","hebrew"],"alternate":["תָפ֨וּשׁוּ֙","H6335","HVqi2mp","hebrew"],"words":[[85,87,"ye"],[88,91,"are"],[92,97,"grown"],[98,101,"fat"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20078","revision":"50:11; source Jer.50.11, Masoretic qere, MorphHB 24zT5","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-50-11-10-0-qere","position":10,"length":12,"installed":["ו/תצהלי","H6670","HC/Vqi2fs","hebrew"],"alternate":["וְ/תִצְהֲל֖וּ","H6670","HC/Vqi2mp","hebrew"],"words":[[126,129,"and"],[130,136,"bellow"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20078","revision":"50:11; source Jer.50.11, Masoretic qere, MorphHB 24EJj","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:50:29":{"id":"wlc-jeremiah-50-29-11-0-qere","position":11,"length":28,"installed":["יְהִי","H1961","HVqj3ms","hebrew"],"alternate":["לָ/הּ֙",null,"HR/Sp3fs","hebrew"],"words":[[107,114,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20345","revision":"50:29; source Jer.50.29, Masoretic qere, MorphHB 24CRs","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:50:44":{"id":"wlc-jeremiah-50-44-10-0-qere","position":10,"length":27,"installed":["ארוצ/ם","H7323","HVqi1cs/Sp3mp","hebrew"],"alternate":["אֲרִיצֵ/ם֙","H7323","HVhi1cs/Sp3mp","hebrew"],"words":[[104,105,"I"],[106,110,"will"],[111,115,"make"],[116,120,"them"],[130,133,"run"],[134,138,"away"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L20556","revision":"50:44; source Jer.50.44, Masoretic qere, MorphHB 24eYS","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "jeremiah:51:34":[{"id":"wlc-jeremiah-51-34-0-0-qere","position":0,"length":14,"installed":["אכל/נו","H398","HVqp3ms/Sp1cp","hebrew"],"alternate":["אֲכָלַ֣/נִי","H398","HVqp3ms/Sp1cs","hebrew"],"words":[[35,39,"hath"],[40,48,"devoured"],[49,51,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L21080","revision":"51:34; source Jer.51.34, Masoretic qere, MorphHB 24fqc","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-51-34-1-0-qere","position":1,"length":14,"installed":["הממ/נו","H2000","HVqp3ms/Sp1cp","hebrew"],"alternate":["הֲמָמַ֗/נִי","H2000","HVqp3ms/Sp1cs","hebrew"],"words":[[53,55,"he"],[56,60,"hath"],[61,68,"crushed"],[69,71,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L21080","revision":"51:34; source Jer.51.34, Masoretic qere, MorphHB 24QAy","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-51-34-5-0-qere","position":5,"length":14,"installed":["הציג/נו","H3322","HVhp3ms/Sp1cp","hebrew"],"alternate":["הִצִּיגַ֨/נִי֙","H3322","HVhp3ms/Sp1cs","hebrew"],"words":[[73,75,"he"],[76,80,"hath"],[81,85,"made"],[86,88,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L21080","revision":"51:34; source Jer.51.34, Masoretic qere, MorphHB 24BMJ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-51-34-8-0-qere","position":8,"length":14,"installed":["בלע/נו","H1104","HVqp3ms/Sp1cp","hebrew"],"alternate":["בְּלָעַ֨/נִי֙","H1104","HVqp3ms/Sp1cs","hebrew"],"words":[[106,108,"he"],[109,113,"hath"],[114,123,"swallowed"],[124,126,"me"],[127,129,"up"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L21080","revision":"51:34; source Jer.51.34, Masoretic qere, MorphHB 24GLM","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-jeremiah-51-34-13-0-qere","position":13,"length":14,"installed":["הדיח/נו","H1740","HVhp3ms/Sp1cp","hebrew"],"alternate":["הֱדִיחָֽ/נִי","H1740","HVhp3ms/Sp1cs","hebrew"],"words":[[189,191,"he"],[192,196,"hath"],[197,201,"cast"],[202,204,"me"],[205,208,"out"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L21080","revision":"51:34; source Jer.51.34, Masoretic qere, MorphHB 2464g","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "jeremiah:52:32":{"id":"wlc-jeremiah-52-32-8-0-qere","position":8,"length":12,"installed":["מלכים","H4428","HNcmpa","hebrew"],"alternate":["הַ/מְּלָכִ֛ים","H4428","HTd/Ncmpa","hebrew"],"words":[[66,69,"the"],[70,75,"kings"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Jer.xml#L22009","revision":"52:32; source Jer.52.32, Masoretic qere, MorphHB 24chJ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},

    "psalms:9:12":{"id":"wlc-psalms-9-12-8-0-qere","position":8,"length":9,"installed":["עניים","H6041","HAampa","hebrew"],"alternate":["עֲנָוִֽים","H6035","HAampa","hebrew"],"words":[[92,98,"humble"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1343","revision":"9:12; source Ps.9.13, Masoretic qere, MorphHB 19y7z","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:9:18":{"id":"wlc-psalms-9-18-6-0-qere","position":6,"length":9,"installed":["ענוים","H6035","HAampa","hebrew"],"alternate":["עֲ֝נִיִּ֗ים","H6041","HAampa","hebrew"],"words":[[67,71,"poor"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1408","revision":"9:18; source Ps.9.19, Masoretic qere, MorphHB 19twL","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:10:5":{"id":"wlc-psalms-10-5-1-0-qere","position":1,"length":11,"installed":["דרכ/ו","H1870","HNcbsc/Sp3ms","hebrew"],"alternate":["דְרָכָ֨י/ו","H1870","HNcbpc/Sp3ms","hebrew"],"words":[[0,3,"His"],[4,8,"ways"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1485","revision":"10:5; source Ps.10.5, Masoretic qere, MorphHB 19Fkx","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:10:10":{"id":"wlc-psalms-10-10-0-0-qere","position":0,"length":5,"installed":["ו/דכה","H1794","HC/Vqq3ms","hebrew"],"alternate":["יִדְכֶּ֥ה","H1794","HVqi3ms","hebrew"],"words":[[0,2,"He"],[3,12,"croucheth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1543","revision":"10:10; source Ps.10.10, Masoretic qere, MorphHB 19GV7","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:10:12":{"id":"wlc-psalms-10-12-7-0-qere","position":7,"length":8,"installed":["עניים","H6041","HAampa","hebrew"],"alternate":["עֲנָוִֽים","H6035","HAampa","hebrew"],"words":[[57,63,"humble"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1560","revision":"10:12; source Ps.10.12, Masoretic qere, MorphHB 19zbA","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:11:1":{"id":"wlc-psalms-11-1-7-0-qere","position":7,"length":10,"installed":["נודו","H5110","HVqv2mp","hebrew"],"alternate":["נ֝֗וּדִי","H5110","HVqv2fs","hebrew"],"words":[[94,98,"Flee"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L1639","revision":"11:1; source Ps.11.1, Masoretic qere, MorphHB 195pP","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:17:11":{"id":"wlc-psalms-17-11-2-0-qere","position":2,"length":7,"installed":["סבבו/ני","H5437","HVqp3cp/Sp1cs","hebrew"],"alternate":["סְבָב֑וּ/נוּ","H5437","HVqp3cp/Sp1cp","hebrew"],"words":[[0,4,"They"],[5,9,"have"],[14,23,"compassed"],[24,26,"us"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L2237","revision":"17:11; source Ps.17.11, Masoretic qere, MorphHB 19dV3","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:18:50":{"id":"wlc-psalms-18-50-0-0-qere","position":0,"length":10,"installed":["מגדל","H1431","HVprmsa","hebrew"],"alternate":["מַגְדִּיל֮","H1431","HVhrmsa","hebrew"],"words":[[0,5,"Great"],[18,24,"giveth"],[25,27,"he"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L2794","revision":"18:50; source Ps.18.51, Masoretic qere, MorphHB 19F23","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:24:6":{"id":"wlc-psalms-24-6-2-0-qere","position":2,"length":7,"installed":["דרש/ו","H1875","HVqrmsc/Sp3ms","hebrew"],"alternate":["דֹּרְשָׁ֑י/ו","H1875","HVqrmpc/Sp3ms","hebrew"],"words":[[28,32,"them"],[33,37,"that"],[38,42,"seek"],[43,46,"him"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L3654","revision":"24:6; source Ps.24.6, Masoretic qere, MorphHB 195e6","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:30:3":{"id":"wlc-psalms-30-3-6-0-qere","position":6,"length":8,"installed":["מ/יורדי","H3381","HR/Vqrmpc","hebrew"],"alternate":["מִ/יָּֽרְדִ/י","H3381","HR/Vqc/Sp1cs","hebrew"],"words":[[83,84,"I"],[85,91,"should"],[96,98,"go"],[99,103,"down"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L4402","revision":"30:3; source Ps.30.4, Masoretic qere, MorphHB 192Bh","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:41:2":{"id":"wlc-psalms-41-2-3-0-qere","position":3,"length":9,"installed":["יאשר","H833","HTi","hebrew"],"alternate":["וְ/אֻשַּׁ֣ר","H833","HC/VPq3ms","hebrew"],"words":[[54,56,"he"],[57,62,"shall"],[63,65,"be"],[66,73,"blessed"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L6684","revision":"41:2; source Ps.41.3, Masoretic qere, MorphHB 19P34","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:49:14":{"id":"wlc-psalms-49-14-9-0-qere","position":9,"length":14,"installed":["ו/ציר/ם","H6736","HC/Ncmsc/Sp3mp","hebrew"],"alternate":["וְ֭/צוּרָ/ם","H6697","HC/Ncmsc/Sp3mp","hebrew"],"words":[[131,136,"their"],[137,143,"beauty"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L8015","revision":"49:14; source Ps.49.15, Masoretic qere, MorphHB 19T67","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:51:2":{"id":"wlc-psalms-51-2-0-0-qere","position":0,"length":5,"installed":["הרבה","H7235","HVha","hebrew"],"alternate":["הֶ֭רֶב","H7235","HVhv2ms","hebrew"],"words":[[8,17,"throughly"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L8319","revision":"51:2; source Ps.51.4, Masoretic qere, MorphHB 19M4p","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:54:5":{"id":"wlc-psalms-54-5-0-0-qere","position":0,"length":5,"installed":["ישוב","H7725","HVqi3ms","hebrew"],"alternate":["יָשִׁ֣יב","H7725","HVhi3ms","hebrew"],"words":[[0,2,"He"],[3,8,"shall"],[9,15,"reward"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L8767","revision":"54:5; source Ps.54.7, Masoretic qere, MorphHB 19imY","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:55:15":[{"id":"wlc-psalms-55-15-0-0-qere","position":0,"length":9,"installed":["ישימות","H3451","HNcfpa","hebrew"],"alternate":["יַשִּׁ֤י","H5377","HVhj3ms","hebrew"],"words":[[0,3,"Let"],[10,15,"seize"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L8938","revision":"55:15; source Ps.55.16, Masoretic qere, MorphHB 19LQP","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-psalms-55-15-0-1-qere","position":0,"length":9,"installed":["ישימות","H3451","HNcfpa","hebrew"],"alternate":["מָ֨וֶת","H4194","HNcmsa","hebrew"],"words":[[4,9,"death"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L8938","revision":"55:15; source Ps.55.16, Masoretic qere, MorphHB 19aiP","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "psalms:56:6":{"id":"wlc-psalms-56-6-1-0-qere","position":1,"length":8,"installed":["יצפינו","H6845","HVhi3mp","hebrew"],"alternate":["יִצְפּ֗וֹנוּ","H6845","HVqi3mp","hebrew"],"words":[[33,37,"they"],[38,42,"hide"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L9111","revision":"56:6; source Ps.56.7, Masoretic qere, MorphHB 19Djm","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:58:7":{"id":"wlc-psalms-58-7-6-0-qere","position":6,"length":9,"installed":["חצ/ו","H2671","HNcmsc/Sp3ms","hebrew"],"alternate":["חִ֝צָּ֗י/ו","H2671","HNcmpc/Sp3ms","hebrew"],"words":[[91,94,"his"],[95,101,"arrows"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L9405","revision":"58:7; source Ps.58.8, Masoretic qere, MorphHB 19oxz","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:59:10":{"id":"wlc-psalms-59-10-1-0-qere","position":1,"length":6,"installed":["חסד/ו","H2617","HNcmsc/Sp3ms","hebrew"],"alternate":["חַסְדִּ֣/י","H2617","HNcmsc/Sp1cs","hebrew"],"words":[[11,13,"my"],[14,19,"mercy"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L9563","revision":"59:10; source Ps.59.11, Masoretic qere, MorphHB 19CmJ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:60:5":{"id":"wlc-psalms-60-5-5-0-qere","position":5,"length":6,"installed":["ו/ענ/נו","H6032","HC/Vqv2ms/Sp1cp","hebrew"],"alternate":["וַ/עֲנֵֽ/נִי","H6032","HC/Vqv2ms/Sp1cs","hebrew"],"words":[[63,66,"and"],[67,71,"hear"],[72,74,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L9716","revision":"60:5; source Ps.60.7, Masoretic qere, MorphHB 19LQV","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:71:12":{"id":"wlc-psalms-71-12-6-0-qere","position":6,"length":7,"installed":["חיש/ה","H2439","HVqv2ms/Sh","hebrew"],"alternate":["חֽוּשָׁ/ה","H2363","HVqv2ms/Sh","hebrew"],"words":[[37,41,"make"],[42,47,"haste"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11625","revision":"71:12; source Ps.71.12, Masoretic qere, MorphHB 19RA2","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:71:20":[{"id":"wlc-psalms-71-20-1-0-qere","position":1,"length":11,"installed":["הראית/נו","H7200","HVhp2ms/Sp1cp","hebrew"],"alternate":["הִרְאִיתַ֨/נִי","H7200","HVhp2ms/Sp1cs","hebrew"],"words":[[14,18,"hast"],[19,25,"shewed"],[26,28,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11703","revision":"71:20; source Ps.71.20, Masoretic qere, MorphHB 19Zc7","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-psalms-71-20-6-0-qere","position":6,"length":11,"installed":["תחיי/נו","H2421","HVpi2ms/Sp1cp","hebrew"],"alternate":["תְּחַיֵּ֑י/נִי","H2421","HVpi2ms/Sp1cs","hebrew"],"words":[[54,59,"shalt"],[60,67,"quicken"],[68,70,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11703","revision":"71:20; source Ps.71.20, Masoretic qere, MorphHB 19TPj","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "psalms:72:17":{"id":"wlc-psalms-72-17-5-0-qere","position":5,"length":12,"installed":["ינין","H5125","HVhj3ms","hebrew"],"alternate":["יִנּ֪וֹן","H5125","HVNj3ms","hebrew"],"words":[[41,46,"shall"],[47,49,"be"],[50,59,"continued"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11902","revision":"72:17; source Ps.72.17, Masoretic qere, MorphHB 19LfY","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:73:2":[{"id":"wlc-psalms-73-2-2-0-qere","position":2,"length":7,"installed":["נטוי","H5186","HVqsmsc","hebrew"],"alternate":["נָטָ֣יוּ","H5186","HVqp3cp","hebrew"],"words":[[23,27,"were"],[35,39,"gone"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11958","revision":"73:2; source Ps.73.2, Masoretic qere, MorphHB 19KDJ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},{"id":"wlc-psalms-73-2-5-0-qere","position":5,"length":7,"installed":["שפכה","H8210","HVQp3fs","hebrew"],"alternate":["שֻׁפְּכ֥וּ","H8210","HVQp3cp","hebrew"],"words":[[50,53,"had"],[64,71,"slipped"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L11958","revision":"73:2; source Ps.73.2, Masoretic qere, MorphHB 19ATb","reviewedBy":"GOD4.us KJV source-backed engineering review"}}],
    "psalms:73:10":{"id":"wlc-psalms-73-10-1-0-qere","position":1,"length":8,"installed":["ישיב","H7725","HVhi3ms","hebrew"],"alternate":["יָשׁ֣וּב","H7725","HVqi3ms","hebrew"],"words":[[21,27,"return"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L12023","revision":"73:10; source Ps.73.10, Masoretic qere, MorphHB 19h5B","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:74:11":{"id":"wlc-psalms-74-11-5-0-qere","position":5,"length":7,"installed":["חוק/ך","H2706","HNcmsc/Sp2ms","hebrew"],"alternate":["חֵֽיקְ/ךָ֣","H2436","HNcmsc/Sp2ms","hebrew"],"words":[[70,73,"thy"],[74,79,"bosom"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L12280","revision":"74:11; source Ps.74.11, Masoretic qere, MorphHB 19ngQ","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:77:11":{"id":"wlc-psalms-77-11-0-0-qere","position":0,"length":7,"installed":["אזכיר","H2142","HVhi1cs","hebrew"],"alternate":["אֶזְכּ֥וֹר","H2142","HVqi1cs","hebrew"],"words":[[0,1,"I"],[2,6,"will"],[7,15,"remember"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L12751","revision":"77:11; source Ps.77.12, Masoretic qere, MorphHB 19pcc","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:77:19":{"id":"wlc-psalms-77-19-2-0-qere","position":2,"length":8,"installed":["ו/שבילי/ך","H7635","HC/Ncmpc/Sp2ms","hebrew"],"alternate":["וּֽ֭/שְׁבִֽילְ/ךָ","H7635","HC/Ncmsc/Sp2ms","hebrew"],"words":[[25,28,"and"],[29,32,"thy"],[33,37,"path"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L12833","revision":"77:19; source Ps.77.20, Masoretic qere, MorphHB 19tv5","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:89:17":{"id":"wlc-psalms-89-17-5-0-qere","position":5,"length":7,"installed":["תרים","H7311","HVhi2ms","hebrew"],"alternate":["תָּר֥וּם","H7311","HVqi3fs","hebrew"],"words":[[71,76,"shall"],[77,79,"be"],[80,87,"exalted"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L15110","revision":"89:17; source Ps.89.18, Masoretic qere, MorphHB 19JGx","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:102:23":{"id":"wlc-psalms-102-23-2-0-qere","position":2,"length":5,"installed":["כח/ו","H3581","HNcmsc/Sp3ms","hebrew"],"alternate":["כֹּחִ֗/י","H3581","HNcmsc/Sp1cs","hebrew"],"words":[[12,14,"my"],[15,23,"strength"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L17044","revision":"102:23; source Ps.102.24, Masoretic qere, MorphHB 19tAh","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:105:28":{"id":"wlc-psalms-105-28-6-0-qere","position":6,"length":7,"installed":["דברו/ו","H1697","HNcmpc/Sp3ms","hebrew"],"alternate":["דְּבָרֽ/וֹ","H1697","HNcmsc/Sp3ms","hebrew"],"words":[[66,69,"his"],[70,74,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L17815","revision":"105:28; source Ps.105.28, Masoretic qere, MorphHB 19qs9","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:106:45":{"id":"wlc-psalms-106-45-5-0-qere","position":5,"length":6,"installed":["חסד/ו","H2617","HNcmsc/Sp3ms","hebrew"],"alternate":["חֲסָדָֽי/ו","H2617","HNcmpc/Sp3ms","hebrew"],"words":[[84,87,"his"],[88,95,"mercies"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L18307","revision":"106:45; source Ps.106.45, Masoretic qere, MorphHB 19kem","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:119:147":{"id":"wlc-psalms-119-147-3-0-qere","position":3,"length":5,"installed":["ל/דברי/ך","H1697","HR/Ncmpc/Sp2ms","hebrew"],"alternate":["לִ/דְבָרְ/ךָ֥","H1697","HR/Ncmsc/Sp2ms","hebrew"],"words":[[59,61,"in"],[62,65,"thy"],[66,70,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L21160","revision":"119:147; source Ps.119.147, Masoretic qere, MorphHB 194RR","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:119:161":{"id":"wlc-psalms-119-161-3-0-qere","position":3,"length":6,"installed":["ו/מ/דברי/ך","H1697","HC/R/Ncmpc/Sp2ms","hebrew"],"alternate":["וּ֝/מִ/דְּבָרְ/ךָ֗","H1697","HC/R/Ncmsc/Sp2ms","hebrew"],"words":[[44,47,"but"],[73,75,"of"],[76,79,"thy"],[80,84,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L21266","revision":"119:161; source Ps.119.161, Masoretic qere, MorphHB 19ezr","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:140:9":{"id":"wlc-psalms-140-9-4-0-qere","position":4,"length":5,"installed":["יכסו/מו","H3680","HVpj3mp/Sp3mp","hebrew"],"alternate":["יְכַסֵּֽ/מוֹ","H3680","HVpj3ms/Sp3mp","hebrew"],"words":[[50,53,"let"],[85,90,"cover"],[91,95,"them"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L23247","revision":"140:9; source Ps.140.10, Masoretic qere, MorphHB 19RZH","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:140:10":{"id":"wlc-psalms-140-10-0-0-qere","position":0,"length":8,"installed":["ימיטו","H4131","HVhj3mp","hebrew"],"alternate":["יִמּ֥וֹטוּ","H4131","HVNi3mp","hebrew"],"words":[[0,3,"Let"],[18,22,"fall"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L23256","revision":"140:10; source Ps.140.11, Masoretic qere, MorphHB 19J2t","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:140:12":{"id":"wlc-psalms-140-12-0-0-qere","position":0,"length":8,"installed":["ידעת","H3045","HVqp2ms","hebrew"],"alternate":["יָדַ֗עְתִּי","H3045","HVqp1cs","hebrew"],"words":[[0,1,"I"],[2,6,"know"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L23277","revision":"140:12; source Ps.140.13, Masoretic qere, MorphHB 19cRk","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:145:6":{"id":"wlc-psalms-145-6-3-0-qere","position":3,"length":5,"installed":["ו/גדולתי/ך","H1420","HC/Ncfpc/Sp2ms","hebrew"],"alternate":["וּ/גְדוּלָּתְ/ךָ֥","H1420","HC/Ncfsc/Sp2ms","hebrew"],"words":[[57,60,"and"],[76,79,"thy"],[80,89,"greatness"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L23843","revision":"145:6; source Ps.145.6, Masoretic qere, MorphHB 19QvT","reviewedBy":"GOD4.us KJV source-backed engineering review"}},
    "psalms:148:2":{"id":"wlc-psalms-148-2-5-0-qere","position":5,"length":6,"installed":["צבא/ו","H6635","HNcbsc/Sp3ms","hebrew"],"alternate":["צְבָאָֽי/ו","H6635","HNcbpc/Sp3ms","hebrew"],"words":[[50,53,"his"],[54,59,"hosts"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ps.xml#L24253","revision":"148:2; source Ps.148.2, Masoretic qere, MorphHB 19Hac","reviewedBy":"GOD4.us KJV source-backed engineering review"}},

    "ezekiel:1:8":{"id":"wlc-ezekiel-1-8-0-0-qere","position":0,"length":10,"installed":["ו/יד/ו","H3027","HC/Ncbdc/Sp3ms","hebrew"],"alternate":["וִ/ידֵ֣י","H3027","HC/Ncbdc","hebrew"],"words":[[0,3,"And"],[19,24,"hands"],[25,27,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L416","revision":"1:8; source 1:8, Masoretic qere, MorphHB 26NPq","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:3:15":{"id":"wlc-ezekiel-3-15-9-0-qere","position":9,"length":19,"installed":["ו/אשר","H834","HC/Tr","hebrew"],"alternate":["וָֽ/אֵשֵׁ֔ב","H3427","HC/Vqw1cs","hebrew"],"words":[[85,88,"and"],[89,90,"I"],[91,94,"sat"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L1084","revision":"3:15; source 3:15, Masoretic qere, MorphHB 26H82","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:7:21":{"id":"wlc-ezekiel-7-21-7-0-qere","position":7,"length":8,"installed":["ו/חלל/ה","H2490","HC/Vpq3ms/Sp3fs","hebrew"],"alternate":["וְ/חִלְּלֽוּ/הוּ","H2490","HC/Vpq3cp/Sp3ms","hebrew"],"words":[[107,110,"and"],[111,115,"they"],[116,121,"shall"],[122,129,"pollute"],[130,132,"it"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L2360","revision":"7:21; source 7:21, Masoretic qere, MorphHB 26W6k","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:8:6":[{"id":"wlc-ezekiel-8-6-6-0-qere","position":6,"length":23,"installed":["מ/הם",null,"HR/Sp3mp","hebrew"],"alternate":["מָ֣ה","H4100","HTi","hebrew"],"words":[[52,56,"what"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L2545","revision":"8:6; source 8:6, Masoretic qere, MorphHB 26vua","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-8-6-6-1-qere","position":6,"length":23,"installed":["מ/הם",null,"HR/Sp3mp","hebrew"],"alternate":["הֵ֣ם","H1992","HPp3mp","hebrew"],"words":[[57,61,"they"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L2545","revision":"8:6; source 8:6, Masoretic qere, MorphHB 26v3n","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:9:5":[{"id":"wlc-ezekiel-9-5-7-0-qere","position":7,"length":12,"installed":["על","H5921","HR","hebrew"],"alternate":["אַל","H408","HTn","hebrew"],"words":[[92,95,"not"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L2853","revision":"9:5; source 9:5, Masoretic qere, MorphHB 262XE","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-9-5-9-0-qere","position":9,"length":12,"installed":["עיני/כם","H5869","HNcbdc/Sp2mp","hebrew"],"alternate":["עֵינְ/כֶ֖ם","H5869","HNcbsc/Sp2mp","hebrew"],"words":[[96,100,"your"],[101,104,"eye"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L2853","revision":"9:5; source 9:5, Masoretic qere, MorphHB 26hLv","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:12:14":{"id":"wlc-ezekiel-12-14-3-0-qere","position":3,"length":12,"installed":["עזר/ה","H5828","HNcmsc/Sp3fs","hebrew"],"alternate":["עֶזְר֛/וֹ","H5828","HNcmsc/Sp3ms","hebrew"],"words":[[65,69,"help"],[70,73,"him"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L3853","revision":"12:14; source 12:14, Masoretic qere, MorphHB 26MUZ","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:14:4":{"id":"wlc-ezekiel-14-4-31-0-qere","position":31,"length":34,"installed":["ב/ה",null,"HR/Sp3fs","hebrew"],"alternate":["בָ֖א","H935","HVqp3ms","hebrew"],"words":[[267,273,"cometh"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L4475","revision":"14:4; source 14:4, Masoretic qere, MorphHB 26Hme","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:16:20":{"id":"wlc-ezekiel-16-20-12-0-qere","position":12,"length":13,"installed":["מ/תזנת/ך","H8457","HR/Ncfsc/Sp2fs","hebrew"],"alternate":["מִ/תַּזְנוּתָֽיִ/ךְ","H8457","HR/Ncfpc/Sp2fs","hebrew"],"words":[[153,156,"thy"],[157,166,"whoredoms"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L5205","revision":"16:20; source 16:20, Masoretic qere, MorphHB 26R79","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:16:25":{"id":"wlc-ezekiel-16-25-16-0-qere","position":16,"length":17,"installed":["תזנת/ך","H8457","HNcfsc/Sp2fs","hebrew"],"alternate":["תַּזְנוּתָֽיִ/ךְ","H8457","HNcfpc/Sp2fs","hebrew"],"words":[[167,170,"thy"],[171,180,"whoredoms"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L5260","revision":"16:25; source 16:25, Masoretic qere, MorphHB 26fn2","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:16:51":{"id":"wlc-ezekiel-16-51-11-0-qere","position":11,"length":16,"installed":["אחות/ך","H269","HNcfsc/Sp2fs","hebrew"],"alternate":["אֲחוֹתַ֔יִ/ךְ","H269","HNcfpc/Sp2fs","hebrew"],"words":[[128,131,"thy"],[132,139,"sisters"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L5623","revision":"16:51; source 16:51, Masoretic qere, MorphHB 26kjj","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:16:59":{"id":"wlc-ezekiel-16-59-5-0-qere","position":5,"length":14,"installed":["ו/עשית","H6213","HC/Vqq2fs","hebrew"],"alternate":["וְ/עָשִׂ֥יתִי","H6213","HC/Vqq1cs","hebrew"],"words":[[29,30,"I"],[31,35,"will"],[36,40,"even"],[41,45,"deal"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L5732","revision":"16:59; source 16:59, Masoretic qere, MorphHB 26iDE","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:17:21":{"id":"wlc-ezekiel-17-21-2-0-qere","position":2,"length":16,"installed":["מברח/ו","H4015","HNcmsc/Sp3ms","hebrew"],"alternate":["מִבְרָחָ֤י/ו","H4015","HNcmpc/Sp3ms","hebrew"],"words":[[8,11,"his"],[12,21,"fugitives"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L6111","revision":"17:21; source 17:21, Masoretic qere, MorphHB 26yyS","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:18:20":{"id":"wlc-ezekiel-18-20-19-0-qere","position":19,"length":22,"installed":["רשע","H7563","HAamsa","hebrew"],"alternate":["הָ/רָשָׁ֖ע","H7563","HTd/Aamsa","hebrew"],"words":[[219,222,"the"],[223,229,"wicked"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L6477","revision":"18:20; source 18:20, Masoretic qere, MorphHB 26vf3","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:18:21":{"id":"wlc-ezekiel-18-21-4-0-qere","position":4,"length":18,"installed":["חטאת/ו","H2403","HNcfsc/Sp3ms","hebrew"],"alternate":["חַטֹּאתָי/ו֙","H2403","HNcfpc/Sp3ms","hebrew"],"words":[[37,40,"his"],[41,45,"sins"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L6502","revision":"18:21; source 18:21, Masoretic qere, MorphHB 26cUS","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:21:23":{"id":"wlc-ezekiel-21-23-2-0-qere","position":2,"length":12,"installed":["כ/קסום","H7080","HR/Vqc","hebrew"],"alternate":["כִּ/קְסָם","H7080","HR/Ncmsc","hebrew"],"words":[[26,28,"as"],[37,47,"divination"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L8004","revision":"21:23; source 21:28, Masoretic qere, MorphHB 26MeU","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:23:42":{"id":"wlc-ezekiel-23-42-9-0-qere","position":9,"length":19,"installed":["סובאים","H5433","HVqrmpa","hebrew"],"alternate":["סָבָאִ֖ים","H5433","HNcmpa","hebrew"],"words":[[108,115,"Sabeans"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L9147","revision":"23:42; source 23:42, Masoretic qere, MorphHB 26B9g","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:23:43":{"id":"wlc-ezekiel-23-43-4-0-qere","position":4,"length":7,"installed":["יזנה","H2181","HVqi3ms","hebrew"],"alternate":["יִזְנ֥וּ","H2181","HVqi3mp","hebrew"],"words":[[51,55,"Will"],[56,60,"they"],[65,71,"commit"],[72,81,"whoredoms"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L9165","revision":"23:43; source 23:43, Masoretic qere, MorphHB 26CLp","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:24:2":{"id":"wlc-ezekiel-24-2-2-0-qere","position":2,"length":19,"installed":["כתוב","H3789","HVqa","hebrew"],"alternate":["כְּתָב","H3789","HVqv2ms","hebrew"],"words":[[12,17,"write"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L9272","revision":"24:2; source 24:2, Masoretic qere, MorphHB 26MW7","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:25:7":{"id":"wlc-ezekiel-25-7-7-0-qere","position":7,"length":20,"installed":["ל/בג","H897","HR/Ncmsa","hebrew"],"alternate":["לְ/בַז֙","H957","HR/Ncmsa","hebrew"],"words":[[80,83,"for"],[86,91,"spoil"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L9741","revision":"25:7; source 25:7, Masoretic qere, MorphHB 269n6","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:32:31":{"id":"wlc-ezekiel-32-31-6-0-qere","position":6,"length":15,"installed":["המונ/ה","H1995","HNcmsc/Sp3fs","hebrew"],"alternate":["הֲמוֹנ֑/וֹ","H1995","HNcmsc/Sp3ms","hebrew"],"words":[[56,59,"his"],[60,69,"multitude"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L12516","revision":"32:31; source 32:31, Masoretic qere, MorphHB 26ZQ8","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:32:32":{"id":"wlc-ezekiel-32-32-3-0-qere","position":3,"length":18,"installed":["חתית/ו","H2851","HNcfsc/Sp3ms","hebrew"],"alternate":["חִתִּיתִ֖/י","H2851","HNcfsc/Sp1cs","hebrew"],"words":[[18,20,"my"],[21,27,"terror"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L12529","revision":"32:32; source 32:32, Masoretic qere, MorphHB 26DaS","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:33:13":{"id":"wlc-ezekiel-33-13-11-0-qere","position":11,"length":19,"installed":["צדקת/ו","H6666","HNcfsc/Sp3ms","hebrew"],"alternate":["צִדְקֹתָי/ו֙","H6666","HNcfpc/Sp3ms","hebrew"],"words":[[127,130,"his"],[131,146,"righteousnesses"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L12756","revision":"33:13; source 33:13, Masoretic qere, MorphHB 26Aca","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:33:16":{"id":"wlc-ezekiel-33-16-1-0-qere","position":1,"length":12,"installed":["חטאת/ו","H2403","HNcfsc/Sp3ms","hebrew"],"alternate":["חַטֹּאתָי/ו֙","H2403","HNcfpc/Sp3ms","hebrew"],"words":[[8,11,"his"],[12,16,"sins"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L12801","revision":"33:16; source 33:16, Masoretic qere, MorphHB 26WA2","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:35:9":{"id":"wlc-ezekiel-35-9-5-0-qere","position":5,"length":10,"installed":["תישבנה","H3427","HVqi3fp","hebrew"],"alternate":["תָשֹׁ֑בְנָה","H7725","HVqi3fp","hebrew"],"words":[[65,71,"return"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13643","revision":"35:9; source 35:9, Masoretic qere, MorphHB 26hWa","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:35:12":{"id":"wlc-ezekiel-35-12-14-0-qere","position":14,"length":18,"installed":["שממה","H8074","HVqp3fs","hebrew"],"alternate":["שָׁמֵ֑מוּ","H8074","HVqp3cp","hebrew"],"words":[[150,154,"They"],[155,158,"are"],[159,163,"laid"],[164,172,"desolate"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13686","revision":"35:12; source 35:12, Masoretic qere, MorphHB 26T82","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:36:13":{"id":"wlc-ezekiel-36-13-11-0-qere","position":11,"length":13,"installed":["גוי/ך","H1471","HNcmsc/Sp2fs","hebrew"],"alternate":["גּוֹיַ֖יִ/ךְ","H1471","HNcmpc/Sp2fs","hebrew"],"words":[[100,103,"thy"],[104,111,"nations"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13958","revision":"36:13; source 36:13, Masoretic qere, MorphHB 26Lz9","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:36:14":[{"id":"wlc-ezekiel-36-14-5-0-qere","position":5,"length":12,"installed":["ו/גוי/ך","H1471","HC/Ncmsc/Sp2fs","hebrew"],"alternate":["וְ/גוֹיַ֖יִ/ךְ","H1471","HC/Ncmpc/Sp2fs","hebrew"],"words":[[57,60,"thy"],[61,68,"nations"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13973","revision":"36:14; source 36:14, Masoretic qere, MorphHB 26AKC","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-36-14-7-0-qere","position":7,"length":12,"installed":["תכשלי","H3782","HVpi2fs","hebrew"],"alternate":["תְשַׁכְּלִי","H7921","HVpi2fs","hebrew"],"words":[[49,56,"bereave"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13973","revision":"36:14; source 36:14, Masoretic qere, MorphHB 26d88","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:36:15":{"id":"wlc-ezekiel-36-15-11-0-qere","position":11,"length":18,"installed":["ו/גוי/ך","H1471","HC/Ncmsc/Sp2fs","hebrew"],"alternate":["וְ/גוֹיַ֨יִ/ךְ֙","H1471","HC/Ncmpc/Sp2fs","hebrew"],"words":[[164,167,"thy"],[168,175,"nations"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L13985","revision":"36:15; source 36:15, Masoretic qere, MorphHB 26oZZ","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:37:16":[{"id":"wlc-ezekiel-37-16-12-0-qere","position":12,"length":25,"installed":["חבר/ו","H2270","HNcmsc/Sp3ms","hebrew"],"alternate":["חֲבֵרָ֑י/ו","H2270","HNcmpc/Sp3ms","hebrew"],"words":[[109,112,"his"],[113,123,"companions"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L14560","revision":"37:16; source 37:16, Masoretic qere, MorphHB 26HZ4","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-37-16-24-0-qere","position":24,"length":25,"installed":["חבר/ו","H2270","HNcmsc/Sp3ms","hebrew"],"alternate":["חֲבֵרָֽי/ו","H2270","HNcmpc/Sp3ms","hebrew"],"words":[[237,240,"his"],[241,251,"companions"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L14560","revision":"37:16; source 37:16, Masoretic qere, MorphHB 26uQs","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:37:19":{"id":"wlc-ezekiel-37-19-17-0-qere","position":17,"length":30,"installed":["חבר/ו","H2270","HNcmsc/Sp3ms","hebrew"],"alternate":["חֲבֵרָ֑י/ו","H2270","HNcmpc/Sp3ms","hebrew"],"words":[[141,144,"his"],[145,152,"fellows"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L14608","revision":"37:19; source 37:19, Masoretic qere, MorphHB 263Qd","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:37:22":{"id":"wlc-ezekiel-37-22-13-0-qere","position":13,"length":23,"installed":["יהיה","H1961","HVqi3ms","hebrew"],"alternate":["יִֽהְיוּ","H1961","HVqi3mp","hebrew"],"words":[[118,122,"they"],[123,128,"shall"],[129,131,"be"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L14666","revision":"37:22; source 37:22, Masoretic qere, MorphHB 26Rnv","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:40:9":{"id":"wlc-ezekiel-40-9-6-0-qere","position":6,"length":12,"installed":["ו/איל/ו","H352","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵילָ֖י/ו","H352","HC/Ncmpc/Sp3ms","hebrew"],"words":[[54,57,"and"],[62,67,"posts"],[68,75,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15791","revision":"40:9; source 40:9, Masoretic qere, MorphHB 26M6J","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:40:21":[{"id":"wlc-ezekiel-40-21-0-0-qere","position":0,"length":18,"installed":["ו/תא/ו","H8372","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/תָאָ֗י/ו","H8372","HC/Ncmpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[8,14,"little"],[15,23,"chambers"],[24,31,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15962","revision":"40:21; source 40:21, Masoretic qere, MorphHB 26iyu","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-21-5-0-qere","position":5,"length":18,"installed":["ו/איל/ו","H352","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵילָ֤י/ו","H352","HC/Ncmpc/Sp3ms","hebrew"],"words":[[82,85,"and"],[90,95,"posts"],[96,103,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15962","revision":"40:21; source 40:21, Masoretic qere, MorphHB 26BpP","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-21-6-0-qere","position":6,"length":18,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּי/ו֙","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[104,107,"and"],[112,118,"arches"],[119,126,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15962","revision":"40:21; source 40:21, Masoretic qere, MorphHB 26QeB","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:22":[{"id":"wlc-ezekiel-40-22-0-0-qere","position":0,"length":15,"installed":["ו/חלונ/ו","H2474","HC/Ncbsc/Sp3ms","hebrew"],"alternate":["וְ/חַלּוֹנָ֤י/ו","H2474","HC/Ncbpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[4,9,"their"],[10,17,"windows"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15982","revision":"40:22; source 40:22, Masoretic qere, MorphHB 26ff8","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-22-1-0-qere","position":1,"length":15,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּי/ו֙","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[19,22,"and"],[23,28,"their"],[29,35,"arches"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15982","revision":"40:22; source 40:22, Masoretic qere, MorphHB 26Qr5","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-22-2-0-qere","position":2,"length":15,"installed":["ו/תמר/ו","H8561","HC/Ncfsc/Sp3ms","hebrew"],"alternate":["וְ/תִ֣מֹרָ֔י/ו","H8561","HC/Ncfpc/Sp3ms","hebrew"],"words":[[37,40,"and"],[41,46,"their"],[47,51,"palm"],[52,57,"trees"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15982","revision":"40:22; source 40:22, Masoretic qere, MorphHB 266Qc","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-22-13-0-qere","position":13,"length":15,"installed":["ו/אילמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽילַמָּ֖י/ו","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[167,170,"and"],[175,181,"arches"],[182,189,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L15982","revision":"40:22; source 40:22, Masoretic qere, MorphHB 26pEU","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:24":[{"id":"wlc-ezekiel-40-24-8-0-qere","position":8,"length":12,"installed":["איל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵילָי/ו֙","H352","HNcmpc/Sp3ms","hebrew"],"words":[[99,104,"posts"],[105,112,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16012","revision":"40:24; source 40:24, Masoretic qere, MorphHB 26APL","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-24-9-0-qere","position":9,"length":12,"installed":["ו/אילמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵ֣ילַמָּ֔י/ו","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[113,116,"and"],[121,127,"arches"],[128,135,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16012","revision":"40:24; source 40:24, Masoretic qere, MorphHB 2615v","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:25":{"id":"wlc-ezekiel-40-25-2-0-qere","position":2,"length":14,"installed":["ו/ל/אילמ/ו","H361","HC/R/Ncmsc/Sp3ms","hebrew"],"alternate":["וּ/לְ/אֵֽילַמָּי/ו֙","H361","HC/R/Ncmpc/Sp3ms","hebrew"],"words":[[31,34,"and"],[35,37,"in"],[42,48,"arches"],[49,56,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16025","revision":"40:25; source 40:25, Masoretic qere, MorphHB 26Hoy","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:40:26":[{"id":"wlc-ezekiel-40-26-3-0-qere","position":3,"length":13,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּ֖י/ו","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[45,48,"and"],[53,59,"arches"],[60,67,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16042","revision":"40:26; source 40:26, Masoretic qere, MorphHB 26xLM","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-26-12-0-qere","position":12,"length":13,"installed":["איל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵילָֽי/ו","H352","HNcmpc/Sp3ms","hebrew"],"words":[[164,169,"posts"],[170,177,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16042","revision":"40:26; source 40:26, Masoretic qere, MorphHB 26mqh","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:29":[{"id":"wlc-ezekiel-40-29-0-0-qere","position":0,"length":17,"installed":["ו/תא/ו","H8372","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/תָאָ֞י/ו","H8372","HC/Ncmpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[8,14,"little"],[15,23,"chambers"],[24,31,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16082","revision":"40:29; source 40:29, Masoretic qere, MorphHB 26KCZ","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-29-1-0-qere","position":1,"length":17,"installed":["ו/איל/ו","H352","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵילָ֤י/ו","H352","HC/Ncmpc/Sp3ms","hebrew"],"words":[[33,36,"and"],[41,46,"posts"],[47,54,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16082","revision":"40:29; source 40:29, Masoretic qere, MorphHB 26pi8","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-29-2-0-qere","position":2,"length":17,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּי/ו֙","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[56,59,"and"],[64,70,"arches"],[71,78,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16082","revision":"40:29; source 40:29, Masoretic qere, MorphHB 26cGB","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-29-7-0-qere","position":7,"length":17,"installed":["ו/ל/אלמ/ו","H361","HC/R/Ncmsc/Sp3ms","hebrew"],"alternate":["וּ/לְ/אֵלַמָּ֖י/ו","H361","HC/R/Ncmpc/Sp3ms","hebrew"],"words":[[140,143,"and"],[144,146,"in"],[151,157,"arches"],[158,165,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16082","revision":"40:29; source 40:29, Masoretic qere, MorphHB 2615j","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:31":{"id":"wlc-ezekiel-40-31-6-0-qere","position":6,"length":10,"installed":["איל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵילָ֑י/ו","H352","HNcmpc/Sp3ms","hebrew"],"words":[[85,90,"posts"],[91,98,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16115","revision":"40:31; source 40:31, Masoretic qere, MorphHB 26KVs","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:40:33":[{"id":"wlc-ezekiel-40-33-0-0-qere","position":0,"length":17,"installed":["ו/תא/ו","H8372","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/תָאָ֞י/ו","H8372","HC/Ncmpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[8,14,"little"],[15,23,"chambers"],[24,31,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16137","revision":"40:33; source 40:33, Masoretic qere, MorphHB 26kL5","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-33-1-0-qere","position":1,"length":17,"installed":["ו/אל/ו","H352","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵלָ֤י/ו","H352","HC/Ncmpc/Sp3ms","hebrew"],"words":[[33,36,"and"],[41,46,"posts"],[47,54,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16137","revision":"40:33; source 40:33, Masoretic qere, MorphHB 26pEE","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-33-2-0-qere","position":2,"length":17,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּי/ו֙","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[56,59,"and"],[64,70,"arches"],[71,78,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16137","revision":"40:33; source 40:33, Masoretic qere, MorphHB 266kc","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-33-7-0-qere","position":7,"length":17,"installed":["ו/ל/אלמ/ו","H361","HC/R/Ncmsc/Sp3ms","hebrew"],"alternate":["וּ/לְ/אֵלַמָּ֖י/ו","H361","HC/R/Ncmpc/Sp3ms","hebrew"],"words":[[149,152,"and"],[153,155,"in"],[160,166,"arches"],[167,174,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16137","revision":"40:33; source 40:33, Masoretic qere, MorphHB 26JTd","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:34":[{"id":"wlc-ezekiel-40-34-0-0-qere","position":0,"length":11,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵלַמָּ֗י/ו","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[8,14,"arches"],[15,22,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16157","revision":"40:34; source 40:34, Masoretic qere, MorphHB 26JSR","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-34-5-0-qere","position":5,"length":11,"installed":["אל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵלָ֖י/ו","H352","HNcmpc/Sp3ms","hebrew"],"words":[[87,92,"posts"],[93,100,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16157","revision":"40:34; source 40:34, Masoretic qere, MorphHB 26HTu","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:36":[{"id":"wlc-ezekiel-40-36-0-0-qere","position":0,"length":14,"installed":["תא/ו","H8372","HNcmsc/Sp3ms","hebrew"],"alternate":["תָּאָי/ו֙","H8372","HNcmpc/Sp3ms","hebrew"],"words":[[4,10,"little"],[11,19,"chambers"],[20,27,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16177","revision":"40:36; source 40:36, Masoretic qere, MorphHB 26QQV","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-36-1-0-qere","position":1,"length":14,"installed":["אל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵלָ֣י/ו","H352","HNcmpc/Sp3ms","hebrew"],"words":[[33,38,"posts"],[39,46,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16177","revision":"40:36; source 40:36, Masoretic qere, MorphHB 26Rqg","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-36-2-0-qere","position":2,"length":14,"installed":["ו/אלמ/ו","H361","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵֽלַמָּ֔י/ו","H361","HC/Ncmpc/Sp3ms","hebrew"],"words":[[48,51,"and"],[56,62,"arches"],[63,70,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16177","revision":"40:36; source 40:36, Masoretic qere, MorphHB 26SXR","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:40:37":[{"id":"wlc-ezekiel-40-37-0-0-qere","position":0,"length":11,"installed":["ו/איל/ו","H352","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/אֵילָ֗י/ו","H352","HC/Ncmpc/Sp3ms","hebrew"],"words":[[0,3,"And"],[8,13,"posts"],[14,21,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16194","revision":"40:37; source 40:37, Masoretic qere, MorphHB 26a4E","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-ezekiel-40-37-5-0-qere","position":5,"length":11,"installed":["איל/ו","H352","HNcmsc/Sp3ms","hebrew"],"alternate":["אֵילָ֖י/ו","H352","HNcmpc/Sp3ms","hebrew"],"words":[[84,89,"posts"],[90,97,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L16194","revision":"40:37; source 40:37, Masoretic qere, MorphHB 26tt3","reviewedBy":"GOD4.us KJV book review"}}],
    "ezekiel:42:14":{"id":"wlc-ezekiel-42-14-17-0-qere","position":17,"length":24,"installed":["ילבשו","H3847","HVqi3mp","hebrew"],"alternate":["וְ/לָבְשׁוּ֙","H3847","HC/Vqq3cp","hebrew"],"words":[[185,188,"and"],[189,194,"shall"],[195,198,"put"],[199,201,"on"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L17006","revision":"42:14; source 42:14, Masoretic qere, MorphHB 26EEg","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:42:16":{"id":"wlc-ezekiel-42-16-6-0-qere","position":6,"length":11,"installed":["אמות","H520","HNcfpc","hebrew"],"alternate":["מֵא֥וֹת","H3967","HAcbpa","hebrew"],"words":[[56,63,"hundred"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L17044","revision":"42:16; source 42:16, Masoretic qere, MorphHB 26T6b","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:43:11":{"id":"wlc-ezekiel-43-11-16-0-qere","position":16,"length":32,"installed":["צורת/י","H6699","HNcfpc/Sp1cs","hebrew"],"alternate":["צ֨וּרֹתָ֤י/ו","H6699","HNcfpc/Sp3ms","hebrew"],"words":[[236,241,"forms"],[242,249,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L17255","revision":"43:11; source 43:11, Masoretic qere, MorphHB 26eP8","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:44:24":{"id":"wlc-ezekiel-44-24-4-0-qere","position":4,"length":17,"installed":["ל/שפט","H8199","HR/Vqc","hebrew"],"alternate":["לְ/מִשְׁפָּ֔ט","H4941","HR/Ncmsa","hebrew"],"words":[[36,38,"in"],[39,47,"judgment"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L17905","revision":"44:24; source 44:24, Masoretic qere, MorphHB 26h9i","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:46:9":{"id":"wlc-ezekiel-46-9-32-0-qere","position":32,"length":33,"installed":["יצאו","H3318","HVqi3mp","hebrew"],"alternate":["יֵצֵֽא","H3318","HVqi3ms","hebrew"],"words":[[346,351,"shall"],[352,354,"go"],[355,360,"forth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L18530","revision":"46:9; source 46:9, Masoretic qere, MorphHB 26CHT","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:46:19":{"id":"wlc-ezekiel-46-19-16-0-qere","position":16,"length":18,"installed":["ב/ירכת/ם","H3411","HR/Ncfsc/Sp3mp","hebrew"],"alternate":["בַּ/יַּרְכָתַ֖יִם","H3411","HRd/Ncfda","hebrew"],"words":[[179,181,"on"],[182,185,"the"],[186,189,"two"],[190,195,"sides"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L18707","revision":"46:19; source 46:19, Masoretic qere, MorphHB 26rgN","reviewedBy":"GOD4.us KJV book review"}},
    "ezekiel:48:14":{"id":"wlc-ezekiel-48-14-6-0-qere","position":6,"length":12,"installed":["יעבור","H5674","HVqi3ms","hebrew"],"alternate":["יַעֲבִ֖יר","H5674","HVhi3ms","hebrew"],"words":[[53,61,"alienate"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Ezek.xml#L19380","revision":"48:14; source 48:14, Masoretic qere, MorphHB 26pDo","reviewedBy":"GOD4.us KJV book review"}},

    "isaiah:44:24":{"id":"wlc-isaiah-44-24-16-0-qere","position":16,"length":17,"installed":["את/י","H854","HR/Sp1cs","hebrew"],"alternate":["מֵ/אִתִּֽ/י","H854","HR/R/Sp1cs","hebrew"],"words":[[189,191,"by"],[192,198,"myself"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L12744","revision":"44:24; source 44:24, Masoretic qere, MorphHB 23BvR","reviewedBy":"GOD4.us KJV book review"}},

    "isaiah:5:29":{"id":"wlc-isaiah-5-29-3-0-qere","position":3,"length":11,"installed":["ו/שאג","H7580","HC/Vqq3ms","hebrew"],"alternate":["יִשְׁאַ֨ג","H7580","HVqi3ms","hebrew"],"words":[[38,42,"they"],[43,48,"shall"],[49,53,"roar"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L1794","revision":"5:29; source 5:29, Masoretic qere, MorphHB 23cpd","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:10:32":{"id":"wlc-isaiah-10-32-7-0-qere","position":7,"length":11,"installed":["בית","H1004","HNcmsc","hebrew"],"alternate":["בַּת","H1323","HNcfsc","hebrew"],"words":[[91,99,"daughter"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L3398","revision":"10:32; source 10:32, Masoretic qere, MorphHB 231AV","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:16:3":{"id":"wlc-isaiah-16-3-0-0-qere","position":0,"length":14,"installed":["הביאו","H935","HVhv2mp","hebrew"],"alternate":["הָבִ֤יאִי","H935","HVhv2fs","hebrew"],"words":[[0,4,"Take"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L4564","revision":"16:3; source 16:3, Masoretic qere, MorphHB 23YrG","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:25:10":{"id":"wlc-isaiah-25-10-11-0-qere","position":11,"length":13,"installed":["ב/מי","H1119","HR/Ncmpc","hebrew"],"alternate":["בְּמ֥וֹ","H1119","HR","hebrew"],"words":[[126,129,"for"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L6735","revision":"25:10; source 25:10, Masoretic qere, MorphHB 23E6M","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:28:15":[{"id":"wlc-isaiah-28-15-10-0-qere","position":10,"length":22,"installed":["שיט","H7885","HNcmsa","hebrew"],"alternate":["שׁ֣וֹט","H7752","HNcmsa","hebrew"],"words":[[114,121,"scourge"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L7429","revision":"28:15; source 28:15, Masoretic qere, MorphHB 23VHs","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-isaiah-28-15-13-0-qere","position":13,"length":22,"installed":["עבר","H5674","HVqp3ms","hebrew"],"alternate":["יַֽעֲבֹר֙","H5674","HVqi3ms","hebrew"],"words":[[122,127,"shall"],[128,132,"pass"],[133,140,"through"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L7429","revision":"28:15; source 28:15, Masoretic qere, MorphHB 236WH","reviewedBy":"GOD4.us KJV book review"}}],
    "isaiah:30:5":{"id":"wlc-isaiah-30-5-1-0-qere","position":1,"length":15,"installed":["הבאיש","H887","HVhp3ms","hebrew"],"alternate":["הֹבִ֔ישׁ","H954","HVhp3ms","hebrew"],"words":[[0,4,"They"],[5,9,"were"],[14,21,"ashamed"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L8037","revision":"30:5; source 30:5, Masoretic qere, MorphHB 23ozE","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:32:7":{"id":"wlc-isaiah-32-7-7-0-qere","position":7,"length":13,"installed":["ענוים","H6035","HAampa","hebrew"],"alternate":["עֲנִיִּים֙","H6041","HAampa","hebrew"],"words":[[88,92,"poor"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L8724","revision":"32:7; source 32:7, Masoretic qere, MorphHB 237qo","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:32:15":{"id":"wlc-isaiah-32-15-8-0-qere","position":8,"length":11,"installed":["ו/כרמל","H3759","HC/Ncmsa","hebrew"],"alternate":["וְ/הַ/כַּרְמֶ֖ל","H3759","HC/Td/Ncmsa","hebrew"],"words":[[89,92,"and"],[93,96,"the"],[97,105,"fruitful"],[106,111,"field"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L8817","revision":"32:15; source 32:15, Masoretic qere, MorphHB 23N8o","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:37:30":{"id":"wlc-isaiah-37-30-15-0-qere","position":15,"length":17,"installed":["ו/אכול","H398","HC/Vqa","hebrew"],"alternate":["וְ/אִכְל֥וּ","H398","HC/Vqv2mp","hebrew"],"words":[[205,208,"and"],[209,212,"eat"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L10369","revision":"37:30; source 37:30, Masoretic qere, MorphHB 23SPW","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:39:2":{"id":"wlc-isaiah-39-2-6-0-qere","position":6,"length":35,"installed":["נכת/ה","H5238","HNcfsc/Sp3fs","hebrew"],"alternate":["נְכֹת֡/וֹ","H5238","HNcfsc/Sp3ms","hebrew"],"words":[[60,63,"his"],[64,72,"precious"],[73,79,"things"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L10813","revision":"39:2; source 39:2, Masoretic qere, MorphHB 23X3B","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:41:23":{"id":"wlc-isaiah-41-23-11-0-qere","position":11,"length":13,"installed":["ו/נרא","H7200","HC/Vqi1cp","hebrew"],"alternate":["וְ/נִרְאֶ֥ה","H7200","HC/Vqh1cp","hebrew"],"words":[[132,135,"and"],[136,142,"behold"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L11646","revision":"41:23; source 41:23, Masoretic qere, MorphHB 23BYD","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:42:20":{"id":"wlc-isaiah-42-20-0-0-qere","position":0,"length":8,"installed":["ראית","H7200","HVqp2ms","hebrew"],"alternate":["רָא֥וֹת","H7200","HVqa","hebrew"],"words":[[0,6,"Seeing"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L11979","revision":"42:20; source 42:20, Masoretic qere, MorphHB 23yvx","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:45:2":{"id":"wlc-isaiah-45-2-4-0-qere","position":4,"length":11,"installed":["אושר","H3474","HVhi1cs","hebrew"],"alternate":["אֲיַשֵּׁ֑ר","H3474","HVpi1cs","hebrew"],"words":[[27,31,"make"],[51,59,"straight"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L12831","revision":"45:2; source 45:2, Masoretic qere, MorphHB 23woV","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:46:11":{"id":"wlc-isaiah-46-11-6-0-qere","position":6,"length":14,"installed":["עצת/ו","H6098","HNcfsc/Sp3ms","hebrew"],"alternate":["עֲצָתִ֑/י","H6098","HNcfsc/Sp1cs","hebrew"],"words":[[62,64,"my"],[65,72,"counsel"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L13324","revision":"46:11; source 46:11, Masoretic qere, MorphHB 23a1F","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:49:6":{"id":"wlc-isaiah-49-6-9-0-qere","position":9,"length":20,"installed":["ו/נצירי","H5336","HC/Aampc","hebrew"],"alternate":["וּ/נְצוּרֵ֥י","H5341","HC/Vqsmpc","hebrew"],"words":[[119,128,"preserved"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L13958","revision":"49:6; source 49:6, Masoretic qere, MorphHB 23PiS","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:49:13":{"id":"wlc-isaiah-49-13-4-0-qere","position":4,"length":13,"installed":["יפצחו","H6476","HVqj3mp","hebrew"],"alternate":["וּ/פִצְח֥וּ","H6476","HC/Vqv2mp","hebrew"],"words":[[41,44,"and"],[45,50,"break"],[51,56,"forth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L14069","revision":"49:13; source 49:13, Masoretic qere, MorphHB 23ruf","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:52:2":{"id":"wlc-isaiah-52-2-5-0-qere","position":5,"length":11,"installed":["התפתחו","H6605","HVtv2mp","hebrew"],"alternate":["הִֽתְפַּתְּחִי֙","H6605","HVtv2fs","hebrew"],"words":[[65,70,"loose"],[71,78,"thyself"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L14835","revision":"52:2; source 52:2, Masoretic qere, MorphHB 238eG","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:52:5":[{"id":"wlc-isaiah-52-5-2-0-qere","position":2,"length":19,"installed":["ל/י",null,"HR/Sp1cs","hebrew"],"alternate":["מַה","H4100","HTi","hebrew"],"words":[[15,19,"what"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L14873","revision":"52:5; source 52:5, Masoretic qere, MorphHB 23VCc","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-isaiah-52-5-2-1-qere","position":2,"length":19,"installed":["ל/י",null,"HR/Sp1cs","hebrew"],"alternate":["לִּ/י",null,"HR/Sp1cs","hebrew"],"words":[[20,24,"have"],[25,26,"I"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L14873","revision":"52:5; source 52:5, Masoretic qere, MorphHB 23aeF","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-isaiah-52-5-10-0-qere","position":10,"length":19,"installed":["משל/ו","H4910","HVqrmsc/Sp3ms","hebrew"],"alternate":["מֹשְׁלָ֤י/ו","H4910","HVqrmpc/Sp3ms","hebrew"],"words":[[90,94,"they"],[95,99,"that"],[100,104,"rule"],[105,109,"over"],[110,114,"them"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L14873","revision":"52:5; source 52:5, Masoretic qere, MorphHB 23MNk","reviewedBy":"GOD4.us KJV book review"}}],
    "isaiah:55:13":{"id":"wlc-isaiah-55-13-4-0-qere","position":4,"length":15,"installed":["תחת","H8478","HR","hebrew"],"alternate":["וְ/תַ֥חַת","H8478","HC/R","hebrew"],"words":[[49,52,"and"],[53,60,"instead"],[61,63,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L15616","revision":"55:13; source 55:13, Masoretic qere, MorphHB 23tZn","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:56:10":{"id":"wlc-isaiah-56-10-0-0-qere","position":0,"length":15,"installed":["צפו","H6822","HVqp3cp","hebrew"],"alternate":["צֹפָ֞י/ו","H6822","HVqrmpc/Sp3ms","hebrew"],"words":[[0,3,"His"],[4,12,"watchmen"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L15775","revision":"56:10; source 56:10, Masoretic qere, MorphHB 237Pb","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:60:21":{"id":"wlc-isaiah-60-21-7-0-qere","position":7,"length":11,"installed":["מטע/ו","H4302","HNcmsc/Sp3ms","hebrew"],"alternate":["מַטָּעַ֛/י","H4302","HNcmpc/Sp1cs","hebrew"],"words":[[94,96,"my"],[97,105,"planting"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L16933","revision":"60:21; source 60:21, Masoretic qere, MorphHB 23ML6","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:62:3":{"id":"wlc-isaiah-62-3-5-0-qere","position":5,"length":9,"installed":["ו/צנוף","H6797","HC/Vqa","hebrew"],"alternate":["וּ/צְנִ֥יף","H6797","HC/Ncbsc","hebrew"],"words":[[61,64,"and"],[73,79,"diadem"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L17177","revision":"62:3; source 62:3, Masoretic qere, MorphHB 23xrM","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:63:9":{"id":"wlc-isaiah-63-9-2-0-qere","position":2,"length":16,"installed":["לא","H3808","HTn","hebrew"],"alternate":["ל֣/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[24,26,"he"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L17435","revision":"63:9; source 63:9, Masoretic qere, MorphHB 23vWE","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:65:4":{"id":"wlc-isaiah-65-4-7-0-qere","position":7,"length":10,"installed":["ו/פרק","H6564","HC/Ncmsc","hebrew"],"alternate":["וּ/מְרַ֥ק","H4839","HC/Ncmsc","hebrew"],"words":[[84,87,"and"],[88,93,"broth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L17776","revision":"65:4; source 65:4, Masoretic qere, MorphHB 23b3J","reviewedBy":"GOD4.us KJV book review"}},
    "isaiah:65:7":{"id":"wlc-isaiah-65-7-16-0-qere","position":16,"length":18,"installed":["על","H5921","HR","hebrew"],"alternate":["אֶל","H413","HR","hebrew"],"words":[[201,205,"into"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L17813","revision":"65:7; source 65:7, Masoretic qere, MorphHB 23WZc","reviewedBy":"GOD4.us KJV book review"}},

    "isaiah:3:15":[{"id":"wlc-isaiah-3-15-0-0-qere","position":0,"length":10,"installed":["מ/ל/כם",null,"HR/R/Sp2mp","hebrew"],"alternate":["מַה","H4100","HTi","hebrew"],"words":[[0,4,"What"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L1173","revision":"3:15; source 3:15, Masoretic qere, MorphHB 23UCh","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-isaiah-3-15-0-1-qere","position":0,"length":10,"installed":["מ/ל/כם",null,"HR/R/Sp2mp","hebrew"],"alternate":["לָּ/כֶם֙",null,"HR/Sp2mp","hebrew"],"words":[[5,9,"mean"],[10,12,"ye"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L1173","revision":"3:15; source 3:15, Masoretic qere, MorphHB 23jZZ","reviewedBy":"GOD4.us KJV book review"}}],
    "isaiah:3:16":{"id":"wlc-isaiah-3-16-8-0-qere","position":8,"length":17,"installed":["נטוות","H5186","HVqsfpa","hebrew"],"alternate":["נְטוּי֣וֹת","H5186","HVqsfpa","hebrew"],"words":[[82,91,"stretched"],[92,97,"forth"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Isa.xml#L1186","revision":"3:16; source 3:16, Masoretic qere, MorphHB 234dp","reviewedBy":"GOD4.us KJV book review"}},

    "exodus:4:2":[{"id":"wlc-exodus-4-2-3-0-qere","position":3,"length":7,"installed":["מ/זה","H2088","HTi/Pdxms","hebrew"],"alternate":["מַה","H4100","HTi","hebrew"],"words":[[28,32,"What"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L1316","revision":"4:2; source 4:2, Masoretic qere, MorphHB 02Hmd","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-exodus-4-2-3-1-qere","position":3,"length":7,"installed":["מ/זה","H2088","HTi/Pdxms","hebrew"],"alternate":["זֶּ֣ה","H2088","HPdxms","hebrew"],"words":[[38,42,"that"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L1316","revision":"4:2; source 4:2, Masoretic qere, MorphHB 024Yz","reviewedBy":"GOD4.us KJV book review"}}],
    "exodus:16:2":{"id":"wlc-exodus-16-2-0-0-qere","position":0,"length":10,"installed":["ו/ילינו","H3885","HC/Vhw3mp","hebrew"],"alternate":["וַ/יִּלּ֜וֹנוּ","H3885","HC/VNw3mp","hebrew"],"words":[[0,3,"And"],[53,61,"murmured"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L6454","revision":"16:2; source 16:2, Masoretic qere, MorphHB 02iJj","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:16:7":{"id":"wlc-exodus-16-7-13-0-qere","position":13,"length":15,"installed":["תלונו","H3885","HVNi2mp","hebrew"],"alternate":["תַלִּ֖ינוּ","H3885","HVhi2mp","hebrew"],"words":[[139,141,"ye"],[142,148,"murmur"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L6539","revision":"16:7; source 16:7, Masoretic qere, MorphHB 02yoM","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:21:8":{"id":"wlc-exodus-21-8-5-0-qere","position":5,"length":15,"installed":["לא","H3808","HTn","hebrew"],"alternate":["ל֥/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[53,55,"to"],[56,63,"himself"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L8424","revision":"21:8; source 21:8, Masoretic qere, MorphHB 023Mv","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:22:5":{"id":"wlc-exodus-22-5-8-0-qere","position":8,"length":17,"installed":["בעיר/ה","H1165","HNcmsc/Sp3ms","hebrew"],"alternate":["בְּעִיר֔/וֹ","H1165","HNcmsc/Sp3ms","hebrew"],"words":[[71,74,"his"],[75,80,"beast"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L8852","revision":"22:5; source 22:4, Masoretic qere, MorphHB 02ADR","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:22:27":{"id":"wlc-exodus-22-27-2-0-qere","position":2,"length":17,"installed":["כסות/ה","H3682","HNcfsc/Sp3ms","hebrew"],"alternate":["כְסוּת/וֹ֙","H3682","HNcfsc/Sp3ms","hebrew"],"words":[[14,17,"his"],[18,26,"covering"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L9141","revision":"22:27; source 22:26, Masoretic qere, MorphHB 02CvC","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:27:11":{"id":"wlc-exodus-27-11-7-0-qere","position":7,"length":16,"installed":["ו/עמד/ו","H5982","HC/Ncmsc/Sp3ms","hebrew"],"alternate":["וְ/עַמּוּדָ֣י/ו","H5982","HC/Ncmpc/Sp3ms","hebrew"],"words":[[101,104,"his"],[112,119,"pillars"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L11027","revision":"27:11; source 27:11, Masoretic qere, MorphHB 02Uja","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:28:28":{"id":"wlc-exodus-28-28-3-0-qere","position":3,"length":18,"installed":["מ/טבעת/ו","H2885","HR/Ncfpc/Sp3ms","hebrew"],"alternate":["מִֽ/טַּבְּעֹתָ֞י/ו","H2885","HR/Ncfpc/Sp3ms","hebrew"],"words":[[36,38,"by"],[39,42,"the"],[43,48,"rings"],[49,56,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L11552","revision":"28:28; source 28:28, Masoretic qere, MorphHB 02Kuy","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:32:19":{"id":"wlc-exodus-32-19-13-0-qere","position":13,"length":20,"installed":["מ/יד/ו","H3027","HR/Ncbsc/Sp3ms","hebrew"],"alternate":["מִ/יָּדָי/ו֙","H3027","HR/Ncbdc/Sp3ms","hebrew"],"words":[[150,153,"out"],[154,156,"of"],[157,160,"his"],[161,166,"hands"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L13460","revision":"32:19; source 32:19, Masoretic qere, MorphHB 02Qza","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:37:8":{"id":"wlc-exodus-37-8-14-0-qere","position":14,"length":15,"installed":["קצוות/ו","H7117","HNcfpc/Sp3ms","hebrew"],"alternate":["קְצוֹתָֽי/ו","H7098","HNcbpc/Sp3ms","hebrew"],"words":[[143,147,"ends"],[148,155,"thereof"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L15667","revision":"37:8; source 37:8, Masoretic qere, MorphHB 027VD","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:39:4":{"id":"wlc-exodus-39-4-6-0-qere","position":6,"length":8,"installed":["קצוות/ו","H7117","HNcfpc/Sp3ms","hebrew"],"alternate":["קְצוֹתָ֖י/ו","H7098","HNcbpc/Sp3ms","hebrew"],"words":[[69,74,"edges"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L16464","revision":"39:4; source 39:4, Masoretic qere, MorphHB 02fC7","reviewedBy":"GOD4.us KJV book review"}},
    "exodus:39:33":{"id":"wlc-exodus-39-33-12-0-qere","position":12,"length":15,"installed":["בריח/ו","H1280","HNcmpc/Sp3ms","hebrew"],"alternate":["בְּרִיחָ֖י/ו","H1280","HNcmpc/Sp3ms","hebrew"],"words":[[101,104,"his"],[105,109,"bars"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Exod.xml#L16849","revision":"39:33; source 39:33, Masoretic qere, MorphHB 02V5k","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:1:16":{"id":"wlc-numbers-1-16-1-0-qere","position":1,"length":10,"installed":["קריאי","H7148","HAampc","hebrew"],"alternate":["קְרוּאֵ֣י","H7121","HVqsmpc","hebrew"],"words":[[18,26,"renowned"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L442","revision":"1:16; source 1:16, Masoretic qere, MorphHB 04GK3","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:12:3":{"id":"wlc-numbers-12-3-2-0-qere","position":2,"length":10,"installed":["ענו","H6035","HAamsa","hebrew"],"alternate":["עָנָ֣יו","H6035","HAamsa","hebrew"],"words":[[30,34,"meek"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L6388","revision":"12:3; source 12:3, Masoretic qere, MorphHB 04HkZ","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:14:36":{"id":"wlc-numbers-14-36-8-0-qere","position":8,"length":17,"installed":["ו/ילונו","H3885","HC/VNw3mp","hebrew"],"alternate":["וַ/יַּלִּ֤ינוּ","H3885","HC/Vhw3mp","hebrew"],"words":[[64,67,"and"],[68,72,"made"],[94,96,"to"],[97,103,"murmur"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L7457","revision":"14:36; source 14:36, Masoretic qere, MorphHB 04DkJ","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:16:11":{"id":"wlc-numbers-16-11-11-0-qere","position":11,"length":13,"installed":["תלונו","H3885","HVhi2mp","hebrew"],"alternate":["תַלִּ֖ינוּ","H3885","HVhi2mp","hebrew"],"words":[[116,118,"ye"],[119,125,"murmur"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L8253","revision":"16:11; source 16:11, Masoretic qere, MorphHB 04h7f","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:21:32":{"id":"wlc-numbers-21-32-7-0-qere","position":7,"length":12,"installed":["ו/יירש","H3423","HC/Vqw3ms","hebrew"],"alternate":["וַ/יּ֖וֹרֶשׁ","H3423","HC/Vhw3ms","hebrew"],"words":[[70,73,"and"],[74,79,"drove"],[80,83,"out"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L10719","revision":"21:32; source 21:32, Masoretic qere, MorphHB 044RU","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:23:13":{"id":"wlc-numbers-23-13-3-0-qere","position":3,"length":21,"installed":["לך","H3212","HVqv2ms","hebrew"],"alternate":["לְכָ/ה","H1980","HVqv2ms/Sh","hebrew"],"words":[[25,29,"Come"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L11589","revision":"23:13; source 23:13, Masoretic qere, MorphHB 04TcW","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:26:9":{"id":"wlc-numbers-26-9-8-0-qere","position":8,"length":21,"installed":["קרואי","H7121","HVqsmpc","hebrew"],"alternate":["קְרִיאֵ֣י","H7148","HAampc","hebrew"],"words":[[102,108,"famous"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L12478","revision":"26:9; source 26:9, Masoretic qere, MorphHB 04aXz","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:32:7":{"id":"wlc-numbers-32-7-1-0-qere","position":1,"length":13,"installed":["תנואו/ן","H5106","HVqi2mp/Sn","hebrew"],"alternate":["תְנִיא֔וּ/ן","H5106","HVhi2mp/Sn","hebrew"],"words":[[14,24,"discourage"],[25,27,"ye"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L15373","revision":"32:7; source 32:7, Masoretic qere, MorphHB 046rm","reviewedBy":"GOD4.us KJV book review"}},
    "numbers:34:4":{"id":"wlc-numbers-34-4-8-0-qere","position":8,"length":18,"installed":["ו/היה","H1961","HC/Vqq3ms","hebrew"],"alternate":["וְ/הָיוּ֙","H1961","HC/Vqq3cp","hebrew"],"words":[[117,122,"shall"],[123,125,"be"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Num.xml#L16428","revision":"34:4; source 34:4, Masoretic qere, MorphHB 04t1e","reviewedBy":"GOD4.us KJV book review"}},

    "2-chronicles:30:18":[{"id":"wlc-2-chronicles-30-18-source-30-19-0","position":0,"length":25,"installed":["כִּ֣י","H3588","HC","hebrew"],"alternate":["כָּל","H3605","HNcmsc","hebrew"],"adjacent":{"chapter":30,"verse":19,"position":0,"length":11},"words":[[241,246,"every"],[247,250,"one"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 30:19, source position 0","reviewedBy":"GOD4.us KJV book review"}}],
    "1-samuel:19:2":[{"id":"wlc-1-samuel-19-2-source-19-1-11","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["וִ/יהֽוֹנָתָן֙","H3129","HC/Np","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":11,"length":17},"words":[[0,3,"But"],[4,12,"Jonathan"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 11","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-19-2-source-19-1-12","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["בֶּן","H1121","HNcmsc","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":12,"length":17},"words":[[20,23,"son"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 12","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-19-2-source-19-1-13","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["שָׁא֔וּל","H7586","HNp","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":13,"length":17},"words":[[13,19,"Saul’s"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 13","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-19-2-source-19-1-14","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["חָפֵ֥ץ","H2654","HVqp3ms","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":14,"length":17},"words":[[24,33,"delighted"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 14","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-19-2-source-19-1-15","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["בְּ/דָוִ֖ד","H1732","HR/Np","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":15,"length":17},"words":[[39,41,"in"],[42,47,"David"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 15","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-19-2-source-19-1-16","position":0,"length":15,"installed":["וַ/יַּגֵּ֤ד","H5046","HC/Vhw3ms","hebrew"],"alternate":["מְאֹֽד","H3966","HD","hebrew"],"adjacent":{"chapter":19,"verse":1,"position":16,"length":17},"words":[[34,38,"much"]],"source":{"title":"installed Hebrew at the KJV verse boundary","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml","revision":"MorphHB 3d15126fb1ef74867fc1434be1942e837932691f; Hebrew 19:1, source position 16","reviewedBy":"GOD4.us KJV book review"}}],
    "1-samuel:2:3":{"id":"wlc-1-samuel-2-3-12-0-qere","position":12,"length":15,"installed":["ו/לא","H3808","HC/Tn","hebrew"],"alternate":["וְ/ל֥/וֹ",null,"HC/R/Sp3ms","hebrew"],"words":[[117,120,"and"],[121,123,"by"],[124,127,"him"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L769","revision":"2:3; source 2:3, Masoretic qere, MorphHB 09gXh; source lemma 3808 withheld because it conflicts with preposition/pronoun morphology","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:2:9":{"id":"wlc-1-samuel-2-9-1-0-qere","position":1,"length":11,"installed":["חסיד/ו","H2623","HAamsc/Sp3ms","hebrew"],"alternate":["חֲסִידָי/ו֙","H2623","HAampc/Sp3ms","hebrew"],"words":[[25,28,"his"],[29,35,"saints"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L841","revision":"2:9; source 2:9, Masoretic qere, MorphHB 09jaD","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:2:10":{"id":"wlc-1-samuel-2-10-2-0-qere","position":2,"length":16,"installed":["מריב/ו","H7378","HVhrmsc/Sp3ms","hebrew"],"alternate":["מְרִיבָ֗י/ו","H7378","HVhrmpc/Sp3ms","hebrew"],"words":[[4,15,"adversaries"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L852","revision":"2:10; source 2:10, Masoretic qere, MorphHB 09UXS","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:3:2":{"id":"wlc-1-samuel-3-2-6-0-qere","position":6,"length":12,"installed":["ו/עינ/ו","H5869","HC/Ncbsc/Sp3ms","hebrew"],"alternate":["וְ/עֵינָי/ו֙","H5869","HC/Ncbdc/Sp3ms","hebrew"],"words":[[73,76,"and"],[77,80,"his"],[81,85,"eyes"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L1316","revision":"3:2; source 3:2, Masoretic qere, MorphHB 09Mdv","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:4:13":{"id":"wlc-1-samuel-4-13-6-0-qere","position":6,"length":23,"installed":["יך","H5221","HVhc","hebrew"],"alternate":["יַ֥ד","H3027","HNcbsc","hebrew"],"words":[[42,44,"by"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L1812","revision":"4:13; source 4:13, Masoretic qere, MorphHB 09KHf","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:7:9":{"id":"wlc-1-samuel-7-9-5-0-qere","position":5,"length":17,"installed":["ו/יעלה","H5927","HC/Vhw3ms","hebrew"],"alternate":["וַ/יַּעֲלֵ֧/הוּ","H5927","HC/Vhw3ms/Sp3ms","hebrew"],"words":[[32,35,"and"],[36,43,"offered"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L2739","revision":"7:9; source 7:9, Masoretic qere, MorphHB 09YS7","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:9:1":{"id":"wlc-1-samuel-9-1-3-0-qere","position":3,"length":19,"installed":["ימין","H3225","HNp","hebrew"],"alternate":["מִ/בִּנְיָמִ֗ין","H1144","HR/Np","hebrew"],"words":[[20,22,"of"],[23,31,"Benjamin"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L3170","revision":"9:1; source 9:1, Masoretic qere, MorphHB 09EC9","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:12:10":{"id":"wlc-1-samuel-12-10-3-0-qere","position":3,"length":19,"installed":["ו/יאמר","H559","HC/Vqw3ms","hebrew"],"alternate":["וַ/יֹּאמְר֣וּ","H559","HC/Vqw3mp","hebrew"],"words":[[30,33,"and"],[34,38,"said"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L4525","revision":"12:10; source 12:10, Masoretic qere, MorphHB 09Es6","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:13:19":{"id":"wlc-1-samuel-13-19-7-0-qere","position":7,"length":15,"installed":["אמר","H559","HVqp3ms","hebrew"],"alternate":["אָמְר֣וּ","H559","HVqp3cp","hebrew"],"words":[[84,88,"said"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L5078","revision":"13:19; source 13:19, Masoretic qere, MorphHB 09Y4x","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:14:27":{"id":"wlc-1-samuel-14-27-21-0-qere","position":21,"length":23,"installed":["ו/תראנה","H7200","HC/Vqw3fp","hebrew"],"alternate":["וַ/תָּאֹ֖רְנָה","H215","HC/Vqw3fp","hebrew"],"words":[[214,218,"were"],[219,230,"enlightened"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L5573","revision":"14:27; source 14:27, Masoretic qere, MorphHB 09xwi","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:14:32":[{"id":"wlc-1-samuel-14-32-0-0-qere","position":0,"length":15,"installed":["ו/יעש","H6213","HC/Vqw3ms","hebrew"],"alternate":["וַ/יַּ֤עַט","H5860","HC/Vqw3ms","hebrew"],"words":[[0,3,"And"],[15,19,"flew"],[20,24,"upon"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L5656","revision":"14:32; source 14:32, Masoretic qere, MorphHB 09B7n","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-14-32-3-0-qere","position":3,"length":15,"installed":["שלל","H7998","HNcmsa","hebrew"],"alternate":["הַ/שָּׁלָ֔ל","H7998","HTd/Ncmsa","hebrew"],"words":[[25,28,"the"],[29,34,"spoil"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L5656","revision":"14:32; source 14:32, Masoretic qere, MorphHB 09cMk","reviewedBy":"GOD4.us KJV book review"}}],
    "1-samuel:15:16":{"id":"wlc-1-samuel-15-16-13-0-qere","position":13,"length":16,"installed":["ו/יאמרו","H559","HC/Vqw3mp","hebrew"],"alternate":["וַ/יֹּ֥אמֶר","H559","HC/Vqw3ms","hebrew"],"words":[[97,100,"And"],[101,103,"he"],[104,108,"said"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L6234","revision":"15:16; source 15:16, Masoretic qere, MorphHB 09ExA","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:17:7":{"id":"wlc-1-samuel-17-7-0-0-qere","position":0,"length":14,"installed":["ו/חץ","H2671","HC/Ncmsc","hebrew"],"alternate":["וְ/עֵ֣ץ","H6086","HC/Ncmsc","hebrew"],"words":[[0,3,"And"],[4,7,"the"],[8,13,"staff"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L6983","revision":"17:7; source 17:7, Masoretic qere, MorphHB 09vQR","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:17:23":{"id":"wlc-1-samuel-17-23-11-0-qere","position":11,"length":18,"installed":["מ/מערות","H4630","HR/Ncfpc","hebrew"],"alternate":["מִ/מַּעַרְכ֣וֹת","H4634","HR/Ncfpc","hebrew"],"words":[[105,108,"out"],[109,111,"of"],[112,115,"the"],[116,122,"armies"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L7221","revision":"17:23; source 17:23, Masoretic qere, MorphHB 09d4o","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:18:1":{"id":"wlc-1-samuel-18-1-10-0-qere","position":10,"length":13,"installed":["ו/יאהבו","H157","HC/Vqw3ms","hebrew"],"alternate":["וַ/יֶּאֱהָבֵ֥/הוּ","H157","HC/Vqw3ms/Sp3ms","hebrew"],"words":[[127,130,"and"],[140,145,"loved"],[146,149,"him"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L7836","revision":"18:1; source 18:1, Masoretic qere, MorphHB 097PM","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:18:9":{"id":"wlc-1-samuel-18-9-2-0-qere","position":2,"length":8,"installed":["עון","H5771","HNcbsa","hebrew"],"alternate":["עוֹיֵ֣ן","H5770","HVqrmsa","hebrew"],"words":[[9,13,"eyed"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L7956","revision":"18:9; source 18:9, Masoretic qere, MorphHB 09BVU","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:20:2":[{"id":"wlc-1-samuel-20-2-7-0-qere","position":7,"length":27,"installed":["עשה","H6213","HVqp3ms","hebrew"],"alternate":["לֹֽא","H3808","HTn","hebrew"],"words":[[80,87,"nothing"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L8707","revision":"20:2; source 20:2, Masoretic qere, MorphHB 09uGu","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-samuel-20-2-7-1-qere","position":7,"length":27,"installed":["עשה","H6213","HVqp3ms","hebrew"],"alternate":["יַעֲשֶׂ֨ה","H6213","HVqi3ms","hebrew"],"words":[[72,76,"will"],[77,79,"do"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L8707","revision":"20:2; source 20:2, Masoretic qere, MorphHB 09dRu","reviewedBy":"GOD4.us KJV book review"}}],
    "1-samuel:20:38":{"id":"wlc-1-samuel-20-38-12-0-qere","position":12,"length":16,"installed":["ה/חצי","H2678","HTd/Ncmsa","hebrew"],"alternate":["הַ֣/חִצִּ֔ים","H2678","HTd/Ncmpa","hebrew"],"words":[[94,97,"the"],[98,104,"arrows"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L9293","revision":"20:38; source 20:38, Masoretic qere, MorphHB 09nbe","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:24:4":{"id":"wlc-1-samuel-24-4-14-0-qere","position":14,"length":30,"installed":["איבי/ך","H341","HVqrmpc/Sp2ms","hebrew"],"alternate":["אֹֽיִבְ/ךָ֙","H341","HVqrmsc/Sp2ms","hebrew"],"words":[[108,113,"thine"],[114,119,"enemy"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L10589","revision":"24:4; source 24:5, Masoretic qere, MorphHB 09vNC","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:24:8":{"id":"wlc-1-samuel-24-8-6-0-qere","position":6,"length":21,"installed":["ה/מערה","H4631","HTd/Ncfsa","hebrew"],"alternate":["מֵֽ/הַ/מְּעָרָ֔ה","H4631","HR/Td/Ncfsa","hebrew"],"words":[[41,43,"of"],[44,47,"the"],[48,52,"cave"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L10669","revision":"24:8; source 24:9, Masoretic qere, MorphHB 098Qr","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:25:3":{"id":"wlc-1-samuel-25-3-16-0-qere","position":16,"length":17,"installed":["כ/לב/ו","H3820","HR/Ncmsc/Sp3ms","hebrew"],"alternate":["כָלִבִּֽי","H3614","HNgmsa","hebrew"],"words":[[212,214,"of"],[215,218,"the"],[219,224,"house"],[225,227,"of"],[228,233,"Caleb"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L10969","revision":"25:3; source 25:3, Masoretic qere, MorphHB 09Cyq","reviewedBy":"GOD4.us KJV book review"}},
    "1-samuel:30:6":{"id":"wlc-1-samuel-30-6-14-0-qere","position":14,"length":21,"installed":["בנ/ו","H1121","HNcmsc/Sp3ms","hebrew"],"alternate":["בָּנָ֣י/ו","H1121","HNcmpc/Sp3ms","hebrew"],"words":[[133,136,"his"],[137,141,"sons"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Sam.xml#L13070","revision":"30:6; source 30:6, Masoretic qere, MorphHB 09gLX","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:4:11":{"id":"wlc-2-chronicles-4-11-9-0-qere","position":9,"length":19,"installed":["חירם","H2438","HNp","hebrew"],"alternate":["חוּרָ֗ם","H2361","HNp","hebrew"],"words":[[62,67,"Huram"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L1383","revision":"4:11; source 4:11, Masoretic qere, MorphHB 14Zy7","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:8:10":{"id":"wlc-2-chronicles-8-10-2-0-qere","position":2,"length":10,"installed":["ה/נציבים","H5333","HTd/Ncmpa","hebrew"],"alternate":["הַ/נִּצָּבִ֛ים","H5324","HTd/VNrmpa","hebrew"],"words":[[35,44,"Solomon’s"],[45,53,"officers"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L3048","revision":"8:10; source 8:10, Masoretic qere, MorphHB 14q1J","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:9:10":{"id":"wlc-2-chronicles-9-10-2-0-qere","position":2,"length":14,"installed":["חירם","H2438","HNp","hebrew"],"alternate":["חוּרָם֙","H2361","HNp","hebrew"],"words":[[22,24,"of"],[25,30,"Huram"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L3362","revision":"9:10; source 9:10, Masoretic qere, MorphHB 14VEv","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:11:18":{"id":"wlc-2-chronicles-11-18-6-0-qere","position":6,"length":15,"installed":["בן","H1121","HNcmsc","hebrew"],"alternate":["בַּת","H1323","HNcfsc","hebrew"],"words":[[35,43,"daughter"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L4204","revision":"11:18; source 11:18, Masoretic qere, MorphHB 14jsc","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:18:8":{"id":"wlc-2-chronicles-18-8-8-0-qere","position":8,"length":11,"installed":["מיכהו","H4318","HNp","hebrew"],"alternate":["מִיכָ֥יְהוּ","H4321","HNp","hebrew"],"words":[[81,88,"Micaiah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L6048","revision":"18:8; source 18:8, Masoretic qere, MorphHB 14RDi","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:18:33":{"id":"wlc-2-chronicles-18-33-15-0-qere","position":15,"length":21,"installed":["ידי/ך","H3027","HNcbdc/Sp2ms","hebrew"],"alternate":["יָדְ/ךָ֛","H3027","HNcbsc/Sp2ms","hebrew"],"words":[[152,157,"thine"],[158,162,"hand"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L6434","revision":"18:33; source 18:33, Masoretic qere, MorphHB 14sbC","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:25:17":{"id":"wlc-2-chronicles-25-17-14-0-qere","position":14,"length":17,"installed":["לך",null,"HVqv2ms","hebrew"],"alternate":["לְכָ֖/ה","H1980","HVqv2ms/Sh","hebrew"],"words":[[121,125,"Come"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L8919","revision":"25:17; source 25:17, Masoretic qere, MorphHB 14tNx","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:32:21":{"id":"wlc-2-chronicles-32-21-19-0-qere","position":19,"length":24,"installed":["ו/מ/יציא/ו","H3329","HC/R/Ncmsc/Sp3ms","hebrew"],"alternate":["וּ/מִֽ/יצִיאֵ֣י","H3329","HC/R/Ncmpc","hebrew"],"words":[[236,240,"they"],[241,245,"that"],[246,250,"came"],[251,256,"forth"],[257,259,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L11729","revision":"32:21; source 32:21, Masoretic qere, MorphHB 14mZJ","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:34:5":{"id":"wlc-2-chronicles-34-5-4-0-qere","position":4,"length":10,"installed":["מזבחותים","H4196","HNcmpa","hebrew"],"alternate":["מִזְבְּחוֹתָ֑/ם","H4196","HNcmpc/Sp3mp","hebrew"],"words":[[43,48,"their"],[49,55,"altars"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L12405","revision":"34:5; source 34:5, Masoretic qere, MorphHB 14MNm","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:34:6":{"id":"wlc-2-chronicles-34-6-7-0-qere","position":7,"length":9,"installed":["בתי/הם","H1004","HNcmpc/Sp3mp","hebrew"],"alternate":["בְּ/חַרְבֹתֵי/הֶ֖ם","H2719","HR/Ncfpc/Sp3mp","hebrew"],"words":[[88,92,"with"],[93,98,"their"],[99,107,"mattocks"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L12414","revision":"34:6; source 34:6, Masoretic qere, MorphHB 14CXE","reviewedBy":"GOD4.us KJV book review"}},
    "2-chronicles:34:9":{"id":"wlc-2-chronicles-34-9-25-0-qere","position":25,"length":27,"installed":["ו/ישבי","H3427","HC/Vqrmpc","hebrew"],"alternate":["וַ/יָּשֻׁ֖בוּ","H7725","HC/Vqw3mp","hebrew"],"words":[[265,268,"and"],[269,273,"they"],[274,282,"returned"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Chr.xml#L12461","revision":"34:9; source 34:9, Masoretic qere, MorphHB 14d7c","reviewedBy":"GOD4.us KJV book review"}},
    "deuteronomy:5:10":{"id":"wlc-deuteronomy-5-10-5-0-qere","position":5,"length":6,"installed":["מצות/ו","H4687","HNcfpc/Sp3ms","hebrew"],"alternate":["מִצְוֺתָֽ/י","H4687","HNcfpc/Sp1cs","hebrew"],"words":[[63,65,"my"],[66,78,"commandments"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L2963","revision":"5:10; source 5:10, Masoretic qere, MorphHB 05rMa","reviewedBy":"GOD4.us KJV book review"}},
    "deuteronomy:13:15":{"id":"wlc-deuteronomy-13-15-5-0-qere","position":5,"length":18,"installed":["ה/הוא","H1931","HTd/Pp3ms","hebrew"],"alternate":["הַ/הִ֖יא","H1931","HTd/Pp3fs","hebrew"],"words":[[43,47,"that"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L6535","revision":"13:15; source 13:16, Masoretic qere, MorphHB 05oxJ","reviewedBy":"GOD4.us KJV book review"}},
    "deuteronomy:21:7":{"id":"wlc-deuteronomy-21-7-4-0-qere","position":4,"length":11,"installed":["שפכה","H8210","HVqp3fs","hebrew"],"alternate":["שָֽׁפְכוּ֙","H8210","HVqp3cp","hebrew"],"words":[[41,45,"have"],[50,54,"shed"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L9131","revision":"21:7; source 21:7, Masoretic qere, MorphHB 05aaD","reviewedBy":"GOD4.us KJV book review"}},
    "deuteronomy:28:30":{"id":"wlc-deuteronomy-28-30-4-0-qere","position":4,"length":14,"installed":["ישגל/נה","H7693","HVqi3ms/Sp3fs","hebrew"],"alternate":["יִשְׁכָּבֶ֔/נָּה","H7901","HVqi3ms/Sp3fs","hebrew"],"words":[[43,48,"shall"],[49,52,"lie"],[53,57,"with"],[58,61,"her"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L11927","revision":"28:30; source 28:30, Masoretic qere, MorphHB 0578q","reviewedBy":"GOD4.us KJV book review"}},
    "deuteronomy:33:2":[{"id":"wlc-deuteronomy-33-2-14-0-qere","position":14,"length":16,"installed":["אשדת","H799","HNcfsc","hebrew"],"alternate":["אֵ֥שׁ","H784","HNcbsc","hebrew"],"words":[[177,182,"fiery"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L14577","revision":"33:2; source 33:2, Masoretic qere, MorphHB 059bG","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-deuteronomy-33-2-14-1-qere","position":14,"length":16,"installed":["אשדת","H799","HNcfsc","hebrew"],"alternate":["דָּ֖ת","H1881","HNcfsa","hebrew"],"words":[[183,186,"law"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L14577","revision":"33:2; source 33:2, Masoretic qere, MorphHB 05UNy","reviewedBy":"GOD4.us KJV book review"}}],
    "deuteronomy:33:9":{"id":"wlc-deuteronomy-33-9-10-0-qere","position":10,"length":18,"installed":["בנ/ו","H1121","HNcmsc/Sp3ms","hebrew"],"alternate":["בָּנָ֖י/ו","H1121","HNcmpc/Sp3ms","hebrew"],"words":[[115,118,"his"],[119,122,"own"],[123,131,"children"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Deut.xml#L14667","revision":"33:9; source 33:9, Masoretic qere, MorphHB 05HDg","reviewedBy":"GOD4.us KJV book review"}},

    "2-kings:4:2":{"id":"wlc-2-kings-4-2-10-qere","position":10,"length":21,"installed":["ל/כי","H3588","HR/Sp2fs","hebrew"],"alternate":["לָ֖/ךְ",null,"HR/Sp2fs","hebrew"],"words":[[42,45,"for"],[46,50,"thee"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L1530","revision":"4:2; source 4:2, Masoretic qere, MorphHB 12WRL","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:4:7":{"id":"wlc-2-kings-4-7-13-qere","position":13,"length":16,"installed":["בני/כי","H1121","HNcmpc/Sp2fs","hebrew"],"alternate":["וּ/בָנַ֔יִ/ךְ","H1121","HC/Ncmpc/Sp2fs","hebrew"],"words":[[102,105,"and"],[106,109,"thy"],[110,118,"children"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L1608","revision":"4:7; source 4:7, Masoretic qere, MorphHB 12MVU","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:8:10":{"id":"wlc-2-kings-8-10-5-qere","position":5,"length":13,"installed":["לא","H3808","HTn","hebrew"],"alternate":["ל֖/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[34,38,"unto"],[39,42,"him"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L3750","revision":"8:10; source 8:10, Masoretic qere, MorphHB 125P4","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:9:25":{"id":"wlc-2-kings-9-25-3-qere","position":3,"length":26,"installed":["שלשה","H7991","HAcmsa","hebrew"],"alternate":["שָֽׁלִשׁ֔/וֹ","H7991","HNcmsc/Sp3ms","hebrew"],"words":[[27,30,"his"],[31,38,"captain"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L4474","revision":"9:25; source 9:25, Masoretic qere, MorphHB 12xcf","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:9:33":{"id":"wlc-2-kings-9-33-1-qere","position":1,"length":10,"installed":["שמט/הו","H8058","HVqv2mp/Sp3ms","hebrew"],"alternate":["שִׁמְט֖וּ/הָ","H8058","HVqv2mp/Sp3fs","hebrew"],"words":[[13,18,"Throw"],[19,22,"her"],[23,27,"down"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L4606","revision":"9:33; source 9:33, Masoretic qere, MorphHB 12x2S","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:11:2":{"id":"wlc-2-kings-11-2-16-qere","position":16,"length":28,"installed":["ה/ממותתים","H4463","HTd/VHsmpa","hebrew"],"alternate":["הַ/מּ֣וּמָתִ֔ים","H4191","HTd/VHsmpa","hebrew"],"words":[[147,152,"slain"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L5292","revision":"11:2; source 11:2, Masoretic qere, MorphHB 128fH","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:12:11":{"id":"wlc-2-kings-12-11-8-qere","position":8,"length":18,"installed":["ה/פקדים","H6485","HTd/Vqsmpa","hebrew"],"alternate":["הַ/מֻּפְקָדִ֖ים","H6485","HTd/VHsmpa","hebrew"],"words":[[79,83,"that"],[84,87,"had"],[88,91,"the"],[92,101,"oversight"],[102,104,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L5817","revision":"12:11; source 12:12, Masoretic qere, MorphHB 124Hh","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:14:6":{"id":"wlc-2-kings-14-6-27-qere","position":27,"length":28,"installed":["ימות","H4191","HVqi3ms","hebrew"],"alternate":["יוּמָֽת","H4191","HVHi3ms","hebrew"],"words":[[273,278,"shall"],[279,281,"be"],[282,285,"put"],[286,288,"to"],[289,294,"death"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L6483","revision":"14:6; source 14:6, Masoretic qere, MorphHB 12ywD","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:14:13":{"id":"wlc-2-kings-14-13-14-qere","position":14,"length":27,"installed":["ו/יבאו","H935","HC/Vqw3mp","hebrew"],"alternate":["וַ/יָּבֹא֙","H935","HC/Vqw3ms","hebrew"],"words":[[111,114,"and"],[115,119,"came"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L6605","revision":"14:13; source 14:13, Masoretic qere, MorphHB 12zbT","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:17:13":{"id":"wlc-2-kings-17-13-6-qere","position":6,"length":28,"installed":["נביא/ו","H5030","HNcmsc/Sp3ms","hebrew"],"alternate":["נְבִיאֵ֨י","H5030","HNcmpc","hebrew"],"words":[[65,68,"the"],[69,77,"prophets"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L7972","revision":"17:13; source 17:13, Masoretic qere, MorphHB 12z6T","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:17:21":{"id":"wlc-2-kings-17-21-11-qere","position":11,"length":20,"installed":["ו/ידא","H5077","HC/Vhw3ms","hebrew"],"alternate":["וַ/יַּדַּ֨ח","H5080","HC/Vhw3ms","hebrew"],"words":[[90,93,"and"],[103,108,"drave"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L8114","revision":"17:21; source 17:21, Masoretic qere, MorphHB 12gFy","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:17:31":{"id":"wlc-2-kings-17-31-12-qere","position":12,"length":14,"installed":["אלה","H433","HNcmsc","hebrew"],"alternate":["אֱלֹהֵ֥י","H430","HNcmpc","hebrew"],"words":[[119,122,"the"],[123,127,"gods"],[128,130,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L8299","revision":"17:31; source 17:31, Masoretic qere, MorphHB 12eQ5","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:19:23":{"id":"wlc-2-kings-19-23-5-qere","position":5,"length":23,"installed":["ב/רכב","H7393","HR/Ncmsc","hebrew"],"alternate":["בְּ/רֹ֥ב","H7230","HR/Ncbsc","hebrew"],"words":[[64,68,"With"],[69,72,"the"],[73,82,"multitude"],[83,85,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L9461","revision":"19:23; source 19:23, Masoretic qere, MorphHB 12F7i","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:19:37":{"id":"wlc-2-kings-19-37-7-qere","position":7,"length":19,"installed":["וְ/שַׂרְאֶ֤צֶר","H8272","HC/Np","hebrew"],"alternate":["בָּנָי/ו֙","H1121","HNcmpc/Sp3ms","hebrew"],"words":[[106,109,"his"],[110,114,"sons"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L9674","revision":"19:37; source 19:37, Masoretic qere, MorphHB 12uR9","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:20:4":{"id":"wlc-2-kings-20-4-4-qere","position":4,"length":11,"installed":["ה/עיר","H5892","HTd/Ncfsa","hebrew"],"alternate":["חָצֵ֖ר","H2691","HNcbsa","hebrew"],"words":[[52,55,"the"],[63,68,"court"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L9751","revision":"20:4; source 20:4, Masoretic qere, MorphHB 12kL7","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:20:18":{"id":"wlc-2-kings-20-18-6-qere","position":6,"length":12,"installed":["יקח","H3947","HVqi3ms","hebrew"],"alternate":["יִקָּ֑חוּ","H3947","HVqi3mp","hebrew"],"words":[[68,73,"shall"],[74,78,"they"],[79,83,"take"],[84,88,"away"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L9999","revision":"20:18; source 20:18, Masoretic qere, MorphHB 12Uf2","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:21:12":{"id":"wlc-2-kings-21-12-14-qere","position":14,"length":18,"installed":["שמעי/ו","H8085","HVqrmpc/Sp3ms","hebrew"],"alternate":["שֹׁ֣מְעָ֔/הּ","H8085","HVqrmsc/Sp3fs","hebrew"],"words":[[112,121,"whosoever"],[122,129,"heareth"],[130,132,"of"],[133,135,"it"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L10240","revision":"21:12; source 21:12, Masoretic qere, MorphHB 12FsX","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:22:5":{"id":"wlc-2-kings-22-5-0-qere","position":0,"length":18,"installed":["ו/יתנ/ה","H5414","HC/Vqj3ms/Sp3ms","hebrew"],"alternate":["וְ/יִתְּנֻ֗/הוּ","H5414","HC/Vqj3mp/Sp3ms","hebrew"],"words":[[0,3,"And"],[4,7,"let"],[8,12,"them"],[13,20,"deliver"],[21,23,"it"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L10520","revision":"22:5; source 22:5, Masoretic qere, MorphHB 124SL","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:23:33":{"id":"wlc-2-kings-23-33-6-qere","position":6,"length":17,"installed":["ב/מלך","H4427","HR/Vqc","hebrew"],"alternate":["מִ/מְּלֹ֖ךְ","H4427","HR/Vqc","hebrew"],"words":[[69,73,"that"],[74,76,"he"],[77,82,"might"],[83,86,"not"],[87,92,"reign"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L11432","revision":"23:33; source 23:33, Masoretic qere, MorphHB 12QiP","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:23:36":{"id":"wlc-2-kings-23-36-13-qere","position":13,"length":18,"installed":["זבידה","H2080","HNp","hebrew"],"alternate":["זְבוּדָּ֥ה","H2080","HNp","hebrew"],"words":[[136,143,"Zebudah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L11493","revision":"23:36; source 23:36, Masoretic qere, MorphHB 12aJ7","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:24:10":{"id":"wlc-2-kings-24-10-2-qere","position":2,"length":11,"installed":["עלה","H5927","HVqp3ms","hebrew"],"alternate":["עָל֗וּ","H5927","HVqp3cp","hebrew"],"words":[[60,64,"came"],[65,67,"up"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L11659","revision":"24:10; source 24:10, Masoretic qere, MorphHB 12QFD","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:24:15":{"id":"wlc-2-kings-24-15-13-qere","position":13,"length":19,"installed":["אולי","H193","HNcmpc","hebrew"],"alternate":["אֵילֵ֣י","H352","HNcmpc","hebrew"],"words":[[110,113,"the"],[114,120,"mighty"],[121,123,"of"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L11740","revision":"24:15; source 24:15, Masoretic qere, MorphHB 1258m","reviewedBy":"GOD4.us KJV book review"}},
    "2-kings:25:17":{"id":"wlc-2-kings-25-17-12-qere","position":12,"length":25,"installed":["אמה","H520","HNcfsa","hebrew"],"alternate":["אַמּוֹת֒","H520","HNcfpa","hebrew"],"words":[[127,133,"cubits"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Kgs.xml#L12061","revision":"25:17; source 25:17, Masoretic qere, MorphHB 12YoY","reviewedBy":"GOD4.us KJV book review"}},
    "leviticus:11:21":{"id":"wlc-leviticus-11-21-11-qere","position":11,"length":19,"installed":["לא","H3808","HTn","hebrew"],"alternate":["ל֤/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[86,90,"have"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Lev.xml#L4219","revision":"11:21; source 11:21, Masoretic qere, MorphHB 03iGP","reviewedBy":"GOD4.us KJV book review"}},
    "leviticus:21:5":{"id":"wlc-leviticus-21-5-1-qere","position":1,"length":12,"installed":["יקרחה","H7139","HVqi3fs","hebrew"],"alternate":["יִקְרְח֤וּ","H7139","HVqi3mp","hebrew"],"words":[[0,4,"They"],[5,10,"shall"],[15,19,"make"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Lev.xml#L8929","revision":"21:5; source 21:5, Masoretic qere, MorphHB 03nEy","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:1:27":{"id":"wlc-1-kings-1-27-10-qere","position":10,"length":18,"installed":["עבדי/ך","H5650","HNcmpc/Sp2ms","hebrew"],"alternate":["עַבְדְּ/ךָ֔","H5650","HNcmsc/Sp2ms","hebrew"],"words":[[75,78,"thy"],[79,86,"servant"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L706","revision":"1:27; source 1:27, Masoretic qere, MorphHB 11mrn","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:1:47":{"id":"wlc-1-kings-1-47-11-qere","position":11,"length":24,"installed":["אלהי/ך","H430","HNcmpc/Sp2ms","hebrew"],"alternate":["אֱלֹהִ֜ים","H430","HNcmpa","hebrew"],"words":[[76,79,"God"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L1023","revision":"1:47; source 1:47, Masoretic qere, MorphHB 11H3W","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:7:20":{"id":"wlc-1-kings-7-20-10-qere","position":10,"length":18,"installed":["שבכה","H7639","HNcfsa","hebrew"],"alternate":["הַ/שְּׂבָכָ֑ה","H7639","HTd/Ncfsa","hebrew"],"words":[[108,111,"the"],[112,119,"network"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L3973","revision":"7:20; source 7:20, Masoretic qere, MorphHB 11wu9","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:8:26":{"id":"wlc-1-kings-8-26-5-qere","position":5,"length":11,"installed":["דברי/ך","H1697","HNcmpc/Sp2ms","hebrew"],"alternate":["דְּבָ֣רְ/ךָ֔","H1697","HNcmsc/Sp2ms","hebrew"],"words":[[30,33,"thy"],[34,38,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L4901","revision":"8:26; source 8:26, Masoretic qere, MorphHB 11eUw","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:8:48":{"id":"wlc-1-kings-8-48-23-qere","position":23,"length":25,"installed":["בנית","H1129","HVqp2ms","hebrew"],"alternate":["בָּנִ֥יתִי","H1129","HVqp1cs","hebrew"],"words":[[261,262,"I"],[263,267,"have"],[268,273,"built"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L5290","revision":"8:48; source 8:48, Masoretic qere, MorphHB 11oHn","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:9:9":{"id":"wlc-1-kings-9-9-16-qere","position":16,"length":28,"installed":["ו/ישתחו","H7812","HC/Vvw3ms","hebrew"],"alternate":["וַ/יִּשְׁתַּחֲו֥וּ","H7812","HC/Vvw3mp","hebrew"],"words":[[159,162,"and"],[163,167,"have"],[168,178,"worshipped"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L5772","revision":"9:9; source 9:9, Masoretic qere, MorphHB 11iog","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:9:18":{"id":"wlc-1-kings-9-18-3-qere","position":3,"length":6,"installed":["תמר","H8559","HNp","hebrew"],"alternate":["תַּדְמֹ֥ר","H8412","HNp","hebrew"],"words":[[17,23,"Tadmor"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L5919","revision":"9:18; source 9:18, Masoretic qere, MorphHB 11RKz","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:10:5":{"id":"wlc-1-kings-10-5-5-qere","position":5,"length":18,"installed":["משרת/ו","H8334","HVprmsc/Sp3ms","hebrew"],"alternate":["מְשָׁרְתָ֜י/ו","H8334","HVprmpc/Sp3ms","hebrew"],"words":[[82,85,"his"],[86,95,"ministers"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L6147","revision":"10:5; source 10:5, Masoretic qere, MorphHB 11jg4","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:12:7":{"id":"wlc-1-kings-12-7-0-qere","position":0,"length":20,"installed":["ו/ידבר","H1696","HC/Vpw3ms","hebrew"],"alternate":["וַ/יְדַבְּר֨וּ","H1696","HC/Vpw3mp","hebrew"],"words":[[0,3,"And"],[4,8,"they"],[9,14,"spake"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L7345","revision":"12:7; source 12:7, Masoretic qere, MorphHB 11b8z","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:12:21":{"id":"wlc-1-kings-12-21-0-qere","position":0,"length":27,"installed":["ו/יבאו","H935","HC/Vqw3mp","hebrew"],"alternate":["וַ/יָּבֹ֣א","H935","HC/Vqw3ms","hebrew"],"words":[[0,3,"And"],[4,8,"when"],[9,17,"Rehoboam"],[18,21,"was"],[22,26,"come"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L7607","revision":"12:21; source 12:21, Masoretic qere, MorphHB 11Gfh","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:12:33":{"id":"wlc-1-kings-12-33-15-qere","position":15,"length":24,"installed":["מ/ל/בד","H905","HR/R/Ncmsa","hebrew"],"alternate":["מִ/לִּבּ֑/וֹ","H3820","HR/Ncmsc/Sp3ms","hebrew"],"words":[[138,140,"of"],[141,144,"his"],[145,148,"own"],[149,154,"heart"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L7806","revision":"12:33; source 12:33, Masoretic qere, MorphHB 11H54","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:16:19":{"id":"wlc-1-kings-16-19-1-qere","position":1,"length":17,"installed":["חטאת/ו","H2403","HNcfsc/Sp3ms","hebrew"],"alternate":["חַטֹּאתָי/ו֙","H2403","HNcfpc/Sp3ms","hebrew"],"words":[[4,7,"his"],[8,12,"sins"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L9717","revision":"16:19; source 16:19, Masoretic qere, MorphHB 11mi6","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:16:26":{"id":"wlc-1-kings-16-26-6-qere","position":6,"length":17,"installed":["ו/ב/חטאתי/ו","H2403","HC/R/Ncfpc/Sp3ms","hebrew"],"alternate":["וּ/בְ/חַטָּאת֔/וֹ","H2403","HC/R/Ncfsc/Sp3ms","hebrew"],"words":[[59,62,"and"],[63,65,"in"],[66,69,"his"],[70,73,"sin"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L9834","revision":"16:26; source 16:26, Masoretic qere, MorphHB 11yiC","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:18:36":{"id":"wlc-1-kings-18-36-20-qere","position":20,"length":26,"installed":["ו/ב/דברי/ך","H1697","HC/R/Ncmpc/Sp2ms","hebrew"],"alternate":["וּ/בִ/דְבָרְ/ךָ֣","H1697","HC/R/Ncmsc/Sp2ms","hebrew"],"words":[[253,256,"and"],[293,295,"at"],[296,299,"thy"],[300,304,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L10897","revision":"18:36; source 18:36, Masoretic qere, MorphHB 11VuX","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:22:13":{"id":"wlc-1-kings-22-13-19-qere","position":19,"length":25,"installed":["דברי/ך","H1697","HNcmpc/Sp2ms","hebrew"],"alternate":["דְבָרְ/ךָ֗","H1697","HNcmsc/Sp2ms","hebrew"],"words":[[159,162,"thy"],[163,167,"word"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L12847","revision":"22:13; source 22:13, Masoretic qere, MorphHB 11yBS","reviewedBy":"GOD4.us KJV book review"}},
    "1-kings:22:48":[{"id":"wlc-1-kings-22-48-1-qere","position":1,"length":14,"installed":["עשר","H6240","HAcmsa","hebrew"],"alternate":["עָשָׂה֩","H6213","HVqp3ms","hebrew"],"words":[[12,16,"made"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L13373","revision":"22:48; source 22:49, Masoretic qere, MorphHB 113AH","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-kings-22-48-10-qere","position":10,"length":14,"installed":["נשברה","H7665","HVNp3fs","hebrew"],"alternate":["נִשְׁבְּר֥וּ","H7665","HVNp3cp","hebrew"],"words":[[94,98,"were"],[99,105,"broken"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L13373","revision":"22:48; source 22:49, Masoretic qere, MorphHB 11cyX","reviewedBy":"GOD4.us KJV book review"}}],
    "1-kings:17:15":[{"id":"wlc-1-kings-17-15-5-qere","position":5,"length":9,"installed":["הוא","H1931","HPp3ms","hebrew"],"alternate":["הִֽיא","H1931","HPp3fs","hebrew"],"words":[[60,63,"she"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L10194","revision":"17:15; source 17:15, Masoretic qere, MorphHB 11k9N","reviewedBy":"GOD4.us KJV book review"}},{"id":"wlc-1-kings-17-15-6-qere","position":6,"length":9,"installed":["ו/היא","H1931","HC/Pp3fs","hebrew"],"alternate":["וָ/ה֛וּא","H1931","HC/Pp3ms","hebrew"],"words":[[65,68,"and"],[69,71,"he"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Kgs.xml#L10194","revision":"17:15; source 17:15, Masoretic qere, MorphHB 111M5","reviewedBy":"GOD4.us KJV book review"}}],

    "judges:4:11":{"id":"wlc-judges-4-11-12-qere","position":12,"length":16,"installed":["ב/צענים","H6815","HR/Np","hebrew"],"alternate":["בְּ/צַעֲנַנִּ֖ים","H6815","HR/Np","hebrew"],"words":[[164,171,"Zaanaim"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Judg.xml#L1859","revision":"4:11; source 4:11, Masoretic qere, MorphHB 07aFY","reviewedBy":"GOD4.us KJV book review"}},
    "judges:16:18":{"id":"wlc-judges-16-18-17-qere","position":17,"length":28,"installed":["ל/ה",null,"HR/Sp3fs","hebrew"],"alternate":["לִ֖/י",null,"HR/Sp1cs","hebrew"],"words":[[157,159,"me"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Judg.xml#L7618","revision":"16:18; source 16:18, Masoretic qere, MorphHB 07TmX","reviewedBy":"GOD4.us KJV book review"}},
    "judges:19:3":{"id":"wlc-judges-19-3-7-qere","position":7,"length":20,"installed":["ל/השיב/ו","H7725","HR/Vhc/Sp3ms","hebrew"],"alternate":["לַ/הֲשִׁיבָ֔/הּ","H7725","HR/Vhc/Sp3fs","hebrew"],"words":[[86,89,"her"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/Judg.xml#L8627","revision":"19:3; source 19:3, Masoretic qere, MorphHB 079hY","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:1:46":{"id":"wlc-1-chronicles-1-46-14-qere","position":14,"length":15,"installed":["עיות","H5762","HNp","hebrew"],"alternate":["עֲוִֽית","H5762","HNp","hebrew"],"words":[[144,149,"Avith"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L746","revision":"1:46; source 1:46, Masoretic qere, MorphHB 13V8b","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:3:24":{"id":"wlc-1-chronicles-3-24-2-qere","position":2,"length":10,"installed":["הדיוהו","H1939","HNp","hebrew"],"alternate":["הוֹדַוְיָ֡הוּ","H1938","HNp","hebrew"],"words":[[33,40,"Hodaiah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L1645","revision":"3:24; source 3:24, Masoretic qere, MorphHB 13Gjw","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:4:7":{"id":"wlc-1-chronicles-4-7-3-qere","position":3,"length":5,"installed":["יצחר","H3328","HNp","hebrew"],"alternate":["וְ/צֹ֖חַר","H6714","HC/Np","hebrew"],"words":[[42,48,"Jezoar"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L1732","revision":"4:7; source 4:7, Masoretic qere, MorphHB 13aWe","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:4:20":{"id":"wlc-1-chronicles-4-20-6-qere","position":6,"length":12,"installed":["ו/תולון","H8436","HC/Np","hebrew"],"alternate":["וְ/תִיל֑וֹן","H8436","HC/Np","hebrew"],"words":[[65,70,"Tilon"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L1900","revision":"4:20; source 4:20, Masoretic qere, MorphHB 134i9","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:6:26":{"id":"wlc-1-chronicles-6-26-1-qere","position":1,"length":7,"installed":["בנ/ו","H1121","HNcmsc/Sp3ms","hebrew"],"alternate":["בְּנֵי֙","H1121","HNcmpc","hebrew"],"words":[[22,26,"sons"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L2763","revision":"6:26; source 6:11, Masoretic qere, MorphHB 13cnB","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:6:35":{"id":"wlc-1-chronicles-6-35-1-qere","position":1,"length":8,"installed":["ציף","H6689","HNp","hebrew"],"alternate":["צוּף֙","H6689","HNp","hebrew"],"words":[[11,15,"Zuph"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L2860","revision":"6:35; source 6:20, Masoretic qere, MorphHB 13896","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:7:1":{"id":"wlc-1-chronicles-7-1-4-qere","position":4,"length":7,"installed":["ישיב","H3437","HNp","hebrew"],"alternate":["יָשׁ֥וּב","H3437","HNp","hebrew"],"words":[[49,55,"Jashub"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L3354","revision":"7:1; source 7:1, Masoretic qere, MorphHB 13D5E","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:7:10":{"id":"wlc-1-chronicles-7-10-5-qere","position":5,"length":12,"installed":["יעיש","H3266","HNp","hebrew"],"alternate":["יְע֡וּשׁ","H3266","HNp","hebrew"],"words":[[58,63,"Jeush"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L3489","revision":"7:10; source 7:10, Masoretic qere, MorphHB 13tTX","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:7:31":{"id":"wlc-1-chronicles-7-31-6-qere","position":6,"length":7,"installed":["ברזות","H1269","HNp","hebrew"],"alternate":["בִרְזָֽיִת","H1269","HNp","hebrew"],"words":[[68,77,"Birzavith"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L3741","revision":"7:31; source 7:31, Masoretic qere, MorphHB 13cpy","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:8:25":{"id":"wlc-1-chronicles-8-25-1-qere","position":1,"length":4,"installed":["ו/פניאל","H6439","HC/Np","hebrew"],"alternate":["וּ/פְנוּאֵ֖ל","H6439","HC/Np","hebrew"],"words":[[19,25,"Penuel"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L4014","revision":"8:25; source 8:25, Masoretic qere, MorphHB 13KVb","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:9:4":{"id":"wlc-1-chronicles-9-4-8-qere","position":8,"length":13,"installed":["בני/מן","H1144","HNcmpc/R","hebrew"],"alternate":["בָּנִ֔י","H1137","HNp","hebrew"],"words":[[71,75,"Bani"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L4221","revision":"9:4; source 9:4, Masoretic qere, MorphHB 132VQ","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:9:35":{"id":"wlc-1-chronicles-9-35-4-qere","position":4,"length":8,"installed":["יעואל","H3273","HNp","hebrew"],"alternate":["יְעִיאֵ֑ל","H3273","HNp","hebrew"],"words":[[42,48,"Jehiel"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L4561","revision":"9:35; source 9:35, Masoretic qere, MorphHB 13CrC","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:11:11":{"id":"wlc-1-chronicles-11-11-9-qere","position":9,"length":20,"installed":["ה/שלושים","H7970","HTd/Acbpa","hebrew"],"alternate":["הַ/שָּׁ֣לִישִׁ֔ים","H7991","HTd/Acbpa","hebrew"],"words":[[102,110,"captains"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5027","revision":"11:11; source 11:11, Masoretic qere, MorphHB 13eUm","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:11:20":{"id":"wlc-1-chronicles-11-20-15-qere","position":15,"length":18,"installed":["ו/לא","H3808","HC/Tn","hebrew"],"alternate":["וְ/ל/וֹ",null,"HC/R/Sp3ms","hebrew"],"words":[[128,131,"had"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5168","revision":"11:20; source 11:20, Masoretic qere, MorphHB 13WV1","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:11:44":{"id":"wlc-1-chronicles-11-44-3-qere","position":3,"length":7,"installed":["ו/יעואל","H3273","HC/Np","hebrew"],"alternate":["וִֽ/יעִיאֵ֔ל","H3273","HC/Np","hebrew"],"words":[[34,40,"Jehiel"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5401","revision":"11:44; source 11:44, Masoretic qere, MorphHB 13JnZ","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:12:3":{"id":"wlc-1-chronicles-12-3-6-qere","position":6,"length":13,"installed":["ו/יזואל","H3149","HC/Np","hebrew"],"alternate":["וִ/יזִיאֵ֥ל","H3149","HC/Np","hebrew"],"words":[[77,83,"Jeziel"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5469","revision":"12:3; source 12:3, Masoretic qere, MorphHB 13cLd","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:12:5":{"id":"wlc-1-chronicles-12-5-5-qere","position":5,"length":6,"installed":["ה/חריפי","H2741","HTd/Ngmsa","hebrew"],"alternate":["הַ/חֲרוּפִֽי","H2741","HTd/Ngmsa","hebrew"],"words":[[69,78,"Haruphite"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5499","revision":"12:5; source 12:6, Masoretic qere, MorphHB 13FpW","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:12:18":{"id":"wlc-1-chronicles-12-18-5-qere","position":5,"length":24,"installed":["ה/שלושים","H7970","HTd/Acbpa","hebrew"],"alternate":["הַ/שָּׁלִישִׁים֒","H7970","HTd/Acbpa","hebrew"],"words":[[57,65,"captains"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L5652","revision":"12:18; source 12:19, Masoretic qere, MorphHB 13icS","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:20:5":{"id":"wlc-1-chronicles-20-5-8-qere","position":8,"length":18,"installed":["יעור","H3265","HNp","hebrew"],"alternate":["יָעִ֗יר","H3265","HNp","hebrew"],"words":[[69,73,"Jair"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L8338","revision":"20:5; source 20:5, Masoretic qere, MorphHB 13oQN","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:22:7":{"id":"wlc-1-chronicles-22-7-3-qere","position":3,"length":13,"installed":["בנ/ו","H1121","HNcmsc/Sp3ms","hebrew"],"alternate":["בְּנִ֕/י","H1121","HNcmsc/Sp1cs","hebrew"],"words":[[27,29,"My"],[30,33,"son"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L8977","revision":"22:7; source 22:7, Masoretic qere, MorphHB 13W2d","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:23:9":{"id":"wlc-1-chronicles-23-9-2-qere","position":2,"length":10,"installed":["שלמות","H8013","HNp","hebrew"],"alternate":["שְׁלוֹמִ֧ית","H8019","HNp","hebrew"],"words":[[20,29,"Shelomith"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L9286","revision":"23:9; source 23:9, Masoretic qere, MorphHB 13UFD","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:24:24":{"id":"wlc-1-chronicles-24-24-5-qere","position":5,"length":6,"installed":["שמור","H8053","HNp","hebrew"],"alternate":["שָׁמִֽיר","H8069","HNp","hebrew"],"words":[[56,62,"Shamir"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L9817","revision":"24:24; source 24:24, Masoretic qere, MorphHB 13bXf","reviewedBy":"GOD4.us KJV book review"}},
    "1-chronicles:26:25":{"id":"wlc-1-chronicles-26-25-10-qere","position":10,"length":12,"installed":["ו/שלמות","H8013","HC/Np","hebrew"],"alternate":["וּ/שְׁלֹמִ֥ית","H8013","HC/Np","hebrew"],"words":[[112,121,"Shelomith"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/1Chr.xml#L10519","revision":"26:25; source 26:25, Masoretic qere, MorphHB 13F7i","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:8:3":{"id":"wlc-2-samuel-8-3-11-qere","position":11,"length":12,"installed":["בִּֽ/נְהַר","H5104","HR/Ncmsc","hebrew"],"alternate":["פְּרָֽת","H6578","HNp","hebrew"],"words":[[107,116,"Euphrates"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L3316","revision":"8:3; source 8:3, Masoretic qere, MorphHB 10dp9","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:13:37":{"id":"wlc-2-samuel-13-37-6-qere","position":6,"length":14,"installed":["עמיחור","H5991","HNp","hebrew"],"alternate":["עַמִּיה֖וּד","H5989","HNp","hebrew"],"words":[[49,56,"Ammihud"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L5641","revision":"13:37; source 13:37, Masoretic qere, MorphHB 109ZJ","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:16:18":{"id":"wlc-2-samuel-16-18-14-qere","position":14,"length":18,"installed":["לא","H3808","HTn","hebrew"],"alternate":["ל֥/וֹ",null,"HR/Sp3ms","hebrew"],"words":[[106,109,"his"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L7135","revision":"16:18; source 16:18, Masoretic qere, MorphHB 10yrN","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:18:13":{"id":"wlc-2-samuel-18-13-2-qere","position":2,"length":13,"installed":["ב/נפש/ו","H5315","HR/Ncbsc/Sp3ms","hebrew"],"alternate":["בְ/נַפְשִׁ/י֙","H5315","HR/Ncbsc/Sp1cs","hebrew"],"words":[[50,54,"mine"],[55,58,"own"],[59,63,"life"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L7956","revision":"18:13; source 18:13, Masoretic qere, MorphHB 10NhT","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:20:23":{"id":"wlc-2-samuel-20-23-9-qere","position":9,"length":12,"installed":["ה/כרי","H3746","HTd/Ngmsa","hebrew"],"alternate":["הַ/כְּרֵתִ֖י","H3774","HTd/Ngmsa","hebrew"],"words":[[91,102,"Cherethites"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L9531","revision":"20:23; source 20:23, Masoretic qere, MorphHB 10N2F","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:20:25":{"id":"wlc-2-samuel-20-25-0-qere","position":0,"length":5,"installed":["ו/שיא","H7864","HC/Np","hebrew"],"alternate":["וּ/שְׁוָ֖א","H7724","HC/Np","hebrew"],"words":[[4,9,"Sheva"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L9542","revision":"20:25; source 20:25, Masoretic qere, MorphHB 10buz","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:22:33":{"id":"wlc-2-samuel-22-33-5-qere","position":5,"length":6,"installed":["דרכ/ו","H1870","HNcbsc/Sp3ms","hebrew"],"alternate":["דַּרְכִּֽ/י","H1870","HNcbsc/Sp1cs","hebrew"],"words":[[48,50,"my"],[51,54,"way"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L10254","revision":"22:33; source 22:33, Masoretic qere, MorphHB 109MF","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:22:34":{"id":"wlc-2-samuel-22-34-1-qere","position":1,"length":6,"installed":["רגלי/ו","H7272","HNcfdc/Sp3ms","hebrew"],"alternate":["רַגְלַ֖/י","H7272","HNcfdc/Sp1cs","hebrew"],"words":[[10,12,"my"],[13,17,"feet"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L10258","revision":"22:34; source 22:34, Masoretic qere, MorphHB 10LH8","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:23:13":{"id":"wlc-2-samuel-23-13-1-qere","position":1,"length":17,"installed":["שלשים","H7970","HAcbpa","hebrew"],"alternate":["שְׁלֹשָׁ֜ה","H7969","HAcmsa","hebrew"],"words":[[4,9,"three"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L10597","revision":"23:13; source 23:13, Masoretic qere, MorphHB 10saZ","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:23:18":{"id":"wlc-2-samuel-23-18-7-qere","position":7,"length":19,"installed":["ה/שלשי","H7992","HTd/Aomsa","hebrew"],"alternate":["הַ/שְּׁלֹשָׁ֔ה","H7969","HTd/Acmsa","hebrew"],"words":[[70,75,"three"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L10682","revision":"23:18; source 23:18, Masoretic qere, MorphHB 10aPi","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:24:16":{"id":"wlc-2-samuel-24-16-22-qere","position":22,"length":24,"installed":["ה/אורנה","H728","HTd/Np","hebrew"],"alternate":["הָ/אֲרַ֥וְנָה","H728","HTd/Np","hebrew"],"words":[[246,253,"Araunah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L11179","revision":"24:16; source 24:16, Masoretic qere, MorphHB 10dix","reviewedBy":"GOD4.us KJV book review"}},
    "2-samuel:24:18":{"id":"wlc-2-samuel-24-18-13-qere","position":13,"length":15,"installed":["ארניה","H728","HNp","hebrew"],"alternate":["אֲרַ֥וְנָה","H728","HNp","hebrew"],"words":[[111,118,"Araunah"]],"source":{"title":"Westminster Leningrad Codex (traditional reading)","reference":"https://github.com/openscriptures/morphhb/blob/3d15126fb1ef74867fc1434be1942e837932691f/wlc/2Sam.xml#L11223","revision":"24:18; source 24:18, Masoretic qere, MorphHB 10TEw","reviewedBy":"GOD4.us KJV book review"}},

    'proverbs:1:27':{
      id:'wlc-proverbs-1-27-qere',position:1,length:10,
      installed:['כ/שאוה','H7584','HR/Ncfsa','hebrew'],alternate:['כְ/שׁוֹאָ֨ה','H7722','HR/Ncfsa','hebrew'],
      words:[[22,24,'as'],[25,35,'desolation']],
      source:hebrewReadingSource('Prov',550,'Proverbs 1:27, Masoretic qere, MorphHB 20iee')
    },
    'proverbs:2:7':{
      id:'wlc-proverbs-2-7-qere',position:0,length:6,
      installed:['ו/צפן','H6845','HC/Vqq3ms','hebrew'],alternate:['יִצְפֹּ֣ן','H6845','HVqi3ms','hebrew'],
      words:[[0,2,'He'],[3,9,'layeth'],[10,12,'up']],
      source:hebrewReadingSource('Prov',661,'Proverbs 2:7, Masoretic qere, MorphHB 20GpK')
    },
    'proverbs:2:8':{
      id:'wlc-proverbs-2-8-qere',position:4,length:6,
      installed:['חסיד/ו','H2623','HAamsc/Sp3ms','hebrew'],alternate:['חֲסִידָ֣י/ו','H2623','HAampc/Sp3ms','hebrew'],
      words:[[60,63,'his'],[64,70,'saints']],
      source:hebrewReadingSource('Prov',673,'Proverbs 2:8, Masoretic plural qere, MorphHB 20Unh')
    },
    'proverbs:3:15':{
      id:'wlc-proverbs-3-15-qere',position:2,length:8,
      installed:['מ/פניים','H6443','HR/Ncbpa','hebrew'],alternate:['מִ/פְּנִינִ֑ים','H6443','HR/Ncbpa','hebrew'],
      words:[[23,27,'than'],[28,34,'rubies']],
      source:hebrewReadingSource('Prov',913,'Proverbs 3:15, Masoretic qere, MorphHB 20w1U')
    },
    'proverbs:3:27':{
      id:'wlc-proverbs-3-27-qere',position:6,length:8,
      installed:['ידי/ך','H3027','HNcbdc/Sp2ms','hebrew'],alternate:['יָדְ/ךָ֣','H3027','HNcbsc/Sp2ms','hebrew'],
      words:[[74,79,'thine'],[80,84,'hand']],
      source:hebrewReadingSource('Prov',1009,'Proverbs 3:27, Masoretic qere, MorphHB 20GXq')
    },
    'proverbs:3:28':{
      id:'wlc-proverbs-3-28-qere',position:2,length:9,
      installed:['ל/רעי/ך','H7453','HR/Ncmpc/Sp2ms','hebrew'],alternate:['לְ/רֵֽעֲ/ךָ֨','H7453','HR/Ncmsc/Sp2ms','hebrew'],
      words:[[8,12,'unto'],[13,16,'thy'],[17,26,'neighbour']],
      source:hebrewReadingSource('Prov',1014,'Proverbs 3:28, Masoretic qere, MorphHB 20kCD')
    },
    'proverbs:3:34':{
      id:'wlc-proverbs-3-34-qere',position:4,length:7,
      installed:['ו/ל/עניים','H6041','HC/R/Aampa','hebrew'],alternate:['וְ֝/לַ/עֲנָוִ֗ים','H6035','HC/R/Aampa','hebrew'],
      words:[[33,36,'but'],[53,57,'unto'],[58,61,'the'],[62,67,'lowly']],
      source:hebrewReadingSource('Prov',1066,'Proverbs 3:34, Masoretic qere, MorphHB 20j8W')
    },
    'proverbs:4:16':{
      id:'wlc-proverbs-4-16-qere',position:10,length:11,
      installed:['יכשולו','H3782','HVqi3mp','hebrew'],alternate:['יַכְשִֽׁילוּ','H3782','HVhi3mp','hebrew'],
      words:[[90,94,'they'],[95,100,'cause'],[108,110,'to'],[111,115,'fall']],
      source:hebrewReadingSource('Prov',1213,'Proverbs 4:16, Masoretic qere, MorphHB 20UCh')
    },
    'proverbs:6:16':{
      id:'wlc-proverbs-6-16-qere',position:5,length:7,
      installed:['תועבות','H8441','HNcfpc','hebrew'],alternate:['תּוֹעֲבַ֥ת','H8441','HNcfsc','hebrew'],
      words:[[59,70,'abomination']],
      source:hebrewReadingSource('Prov',1640,'Proverbs 6:16, Masoretic qere, MorphHB 20mY8')
    },
    'proverbs:8:16':{
      id:'bomberg-proverbs-8-16-earth',position:6,length:7,
      installed:['צֶֽדֶק','H6664','HNcmsa','hebrew'],alternate:['אָרֶץ','H776','HNcbsa','hebrew'],
      words:[[61,66,'earth']],
      source:{title:'Second Rabbinic Bible (Bomberg, 1525)',
        reference:'https://www.sbl-site.org/wp-content/uploads/2024/11/Proverbs_Fox_SBL.pdf#page=176',
        revision:'Proverbs 8:16, HBCE Proverbs p. 154, Masoretic reading also attributed to the Hilleli manuscript',
        reviewedBy:'GOD4.us KJV book review'}
    },
    'proverbs:8:17':{
      id:'wlc-proverbs-8-17-qere',position:1,length:5,
      installed:['אהבי/ה','H157','HVqrmpc/Sp3fs','hebrew'],alternate:['אֹהֲבַ֣/י','H157','HVqrmpc/Sp1cs','hebrew'],
      words:[[7,11,'them'],[12,16,'that'],[17,21,'love'],[22,24,'me']],
      source:hebrewReadingSource('Prov',2185,'Proverbs 8:17, Masoretic qere, MorphHB 20eeu')
    },
    'proverbs:8:35':{
      id:'wlc-proverbs-8-35-qere',position:2,length:7,
      installed:['מצאי','H4672','HVqrmpc','hebrew'],alternate:['מָצָ֣א','H4672','HVqp3ms','hebrew'],
      words:[[21,28,'findeth']],
      source:hebrewReadingSource('Prov',2347,'Proverbs 8:35, Masoretic qere, MorphHB 204Th')
    },
    'proverbs:11:3':{
      id:'wlc-proverbs-11-3-qere',position:5,length:6,
      installed:['ו/שד/ם','H7703','HC/Ncmsc/Sp3mp','hebrew'],alternate:['יְשָׁדֵּֽ/ם','H7703','HVqi3ms/Sp3mp','hebrew'],
      words:[[85,90,'shall'],[91,98,'destroy'],[99,103,'them']],
      source:hebrewReadingSource('Prov',2827,'Proverbs 11:3, Masoretic qere, MorphHB 20DUx')
    },
    'proverbs:12:14':{
      id:'wlc-proverbs-12-14-qere',position:8,length:10,
      installed:['ישוב','H7725','HVqi3ms','hebrew'],alternate:['יָשִׁ֥יב','H7725','HVhi3ms','hebrew'],
      words:[[100,105,'shall'],[106,108,'be'],[109,117,'rendered']],
      source:hebrewReadingSource('Prov',3185,'Proverbs 12:14, Masoretic qere, MorphHB 20VcL')
    },
    'proverbs:13:20':[
      {
        id:'wlc-proverbs-13-20-0-qere',position:0,length:7,
        installed:['הלוך','H1980','HVqa','hebrew'],alternate:['הוֹלֵ֣ךְ','H1980','HVqrmsa','hebrew'],
        words:[[0,2,'He'],[3,7,'that'],[8,15,'walketh']],
        source:hebrewReadingSource('Prov',3474,'Proverbs 13:20, Masoretic qere (walking), MorphHB 20Mem')
      },
      {
        id:'wlc-proverbs-13-20-3-qere',position:3,length:7,
        installed:['ו/חכם','H2449','HC/Vqv2ms','hebrew'],alternate:['יֶחְכָּ֑ם','H2449','HVqi3ms','hebrew'],
        words:[[32,37,'shall'],[38,40,'be'],[41,45,'wise']],
        source:hebrewReadingSource('Prov',3478,'Proverbs 13:20, Masoretic qere (become wise), MorphHB 20yr6')
      },
    ],
    'proverbs:15:14':{
      id:'wlc-proverbs-15-14-qere',position:4,length:8,
      installed:['ו/פני','H6440','HC/Ncbpc','hebrew'],alternate:['וּ/פִ֥י','H6310','HC/Ncmsc','hebrew'],
      words:[[60,63,'but'],[64,67,'the'],[68,73,'mouth'],[74,76,'of']],
      source:hebrewReadingSource('Prov',3948,'Proverbs 15:14, Masoretic qere, MorphHB 204qd')
    },
    'proverbs:16:19':{
      id:'wlc-proverbs-16-19-qere',position:4,length:9,
      installed:['עניים','H6041','HAampa','hebrew'],alternate:['עֲנָוִ֑ים','H6035','HAampa','hebrew'],
      words:[[46,49,'the'],[50,55,'lowly']],
      source:hebrewReadingSource('Prov',4284,'Proverbs 16:19, Masoretic qere, MorphHB 20bfm')
    },
    'proverbs:17:13':{
      id:'wlc-proverbs-17-13-qere',position:5,length:8,
      installed:['תמיש','H4185','HVhi3fs','hebrew'],alternate:['תָמ֥וּשׁ','H4185','HVqi3fs','hebrew'],
      words:[[36,41,'shall'],[46,52,'depart']],
      source:hebrewReadingSource('Prov',4524,'Proverbs 17:13, Masoretic qere, MorphHB 202pa')
    },
    'proverbs:17:27':{
      id:'wlc-proverbs-17-27-qere',position:4,length:8,
      installed:['ו/קר','H7119','HC/Aamsc','hebrew'],alternate:['יְקַר','H3368','HAamsc','hebrew'],
      words:[[80,89,'excellent']],
      source:hebrewReadingSource('Prov',4648,'Proverbs 17:27, Masoretic qere, MorphHB 206Fc')
    },
    'proverbs:18:17':{
      id:'wlc-proverbs-18-17-qere',position:3,length:6,
      installed:['יבא','H935','HVqi3ms','hebrew'],alternate:['וּ/בָֽא','H935','HC/Vqq3ms','hebrew'],
      words:[[52,55,'but'],[70,76,'cometh']],
      source:hebrewReadingSource('Prov',4801,'Proverbs 18:17, Masoretic qere, MorphHB 20jvq')
    },
    'proverbs:18:19':{
      id:'wlc-proverbs-18-19-qere',position:4,length:7,
      installed:['ו/מדונים','H4066','HC/Ncmpa','hebrew'],alternate:['וּ֝/מִדְיָנִ֗ים','H4079','HC/Ncmpa','hebrew'],
      words:[[61,64,'and'],[73,84,'contentions']],
      source:hebrewReadingSource('Prov',4816,'Proverbs 18:19, Masoretic qere, MorphHB 205EL')
    },
    'proverbs:19:16':{
      id:'wlc-proverbs-19-16-qere',position:6,length:7,
      installed:['יומת','H4191','HVHi3ms','hebrew'],alternate:['יָמֽוּת','H4191','HVqi3ms','hebrew'],
      words:[[87,92,'shall'],[93,96,'die']],
      source:hebrewReadingSource('Prov',5014,'Proverbs 19:16, Masoretic qere, MorphHB 20SmQ')
    },
    'proverbs:19:19':{
      id:'wlc-proverbs-19-19-qere',position:0,length:9,
      installed:['גרל','H1632','HNcmsc','hebrew'],alternate:['גְּֽדָל','H1419','HAamsc','hebrew'],
      words:[[0,1,'A'],[2,5,'man'],[6,8,'of'],[9,14,'great']],
      source:hebrewReadingSource('Prov',5034,'Proverbs 19:19, Masoretic qere, MorphHB 20yUJ')
    },
    'proverbs:20:16':{
      id:'wlc-proverbs-20-16-qere',position:6,length:8,
      installed:['נכרים','H5237','HAampa','hebrew'],alternate:['נָכְרִיָּ֣ה','H5237','HAafsa','hebrew'],
      words:[[79,80,'a'],[81,88,'strange'],[89,94,'woman']],
      source:hebrewReadingSource('Prov',5266,'Proverbs 20:16, Masoretic qere, MorphHB 20uMy')
    },
    'proverbs:20:21':{
      id:'wlc-proverbs-20-21-qere',position:1,length:6,
      installed:['מבחלת','H973','HVPsfsa','hebrew'],alternate:['מְבֹהֶ֣לֶת','H926','HVPsfsa','hebrew'],
      words:[[24,30,'gotten'],[31,38,'hastily']],
      source:hebrewReadingSource('Prov',5306,'Proverbs 20:21, Masoretic qere, MorphHB 20JoU')
    },
    'proverbs:21:19':{
      id:'wlc-proverbs-21-19-qere',position:5,length:7,
      installed:['מדונים','H4066','HNcmpa','hebrew'],alternate:['מִדְיָנִ֣ים','H4079','HNcmpa','hebrew'],
      words:[[55,66,'contentious']],
      source:hebrewReadingSource('Prov',5548,'Proverbs 21:19, Masoretic qere, MorphHB 20VTa')
    },
    'proverbs:21:29':{
      id:'wlc-proverbs-21-29-qere',position:7,length:8,
      installed:['דרכי/ו','H1870','HNcbpc/Sp3ms','hebrew'],alternate:['דַּרְכּֽ/וֹ','H1870','HNcbsc/Sp3ms','hebrew'],
      words:[[72,75,'his'],[76,79,'way']],
      source:hebrewReadingSource('Prov',5639,'Proverbs 21:29, Masoretic qere, MorphHB 2027y')
    },
    'proverbs:22:20':{
      id:'wlc-proverbs-22-20-qere',position:3,length:6,
      installed:['שלשום','H8032','HD','hebrew'],alternate:['שָׁלִישִׁ֑ים','H7991','HAompa','hebrew'],
      words:[[27,36,'excellent'],[37,43,'things']],
      source:hebrewReadingSource('Prov',5836,'Proverbs 22:20, Masoretic qere, MorphHB 20aYb')
    },
    'proverbs:22:25':{
      id:'wlc-proverbs-22-25-qere',position:2,length:6,
      installed:['ארחת/ו','H734','HNcbsc/Sp3ms','hebrew'],alternate:['אֹֽרְחֹתָ֑י/ו','H734','HNcbpc/Sp3ms','hebrew'],
      words:[[16,19,'his'],[20,24,'ways']],
      source:hebrewReadingSource('Prov',5879,'Proverbs 22:25, Masoretic qere, MorphHB 202eu')
    },
    'proverbs:23:5':{
      id:'wlc-proverbs-23-5-qere',position:0,length:12,
      installed:['ה/תעוף','H5774','HTi/Vqi2ms','hebrew'],alternate:['הֲ/תָ֤עִיף','H5774','HTi/Vhi2ms','hebrew'],
      words:[[0,4,'Wilt'],[5,9,'thou'],[10,13,'set']],
      source:hebrewReadingSource('Prov',5954,'Proverbs 23:5, Masoretic qere, MorphHB 20Tsm')
    },
    'proverbs:23:24':{
      id:'wlc-proverbs-23-24-qere',position:4,length:8,
      installed:['יולד','H3205','HVqrmsa','hebrew'],alternate:['וְ/יוֹלֵ֥ד','H3205','HC/Vqrmsa','hebrew'],
      words:[[51,54,'and'],[55,57,'he'],[58,62,'that'],[63,72,'begetteth']],
      source:hebrewReadingSource('Prov',6118,'Proverbs 23:24, Masoretic qere, MorphHB 209VK')
    },
    'proverbs:23:26':{
      id:'wlc-proverbs-23-26-qere',position:6,length:7,
      installed:['תרצנה','H7521','HVqj3fp','hebrew'],alternate:['תִּצֹּֽרְנָה','H5341','HVqj3fp','hebrew'],
      words:[[33,36,'let'],[48,55,'observe']],
      source:hebrewReadingSource('Prov',6134,'Proverbs 23:26, Masoretic qere, MorphHB 20RFy')
    },
    'proverbs:23:29':{
      id:'wlc-proverbs-23-29-qere',position:5,length:14,
      installed:['מדונים','H4066','HNcmpa','hebrew'],alternate:['מִדְיָנִ֨ים','H4079','HNcmpa','hebrew'],
      words:[[40,51,'contentions']],
      source:hebrewReadingSource('Prov',6159,'Proverbs 23:29, Masoretic qere, MorphHB 20BVw')
    },
    'proverbs:23:31':{
      id:'wlc-proverbs-23-31-qere',position:7,length:11,
      installed:['ב/כיס','H3599','HRd/Ncmsa','hebrew'],alternate:['בַּ/כּ֣וֹס','H3563','HRd/Ncfsa','hebrew'],
      words:[[70,72,'in'],[73,76,'the'],[77,80,'cup']],
      source:hebrewReadingSource('Prov',6183,'Proverbs 23:31, Masoretic qere, MorphHB 20GXn')
    },
    'proverbs:24:17':{
      id:'wlc-proverbs-24-17-qere',position:1,length:8,
      installed:['אויבי/ך','H341','HVqrmpc/Sp2ms','hebrew'],alternate:['אֽ֭וֹיִבְ/ךָ','H341','HVqrmsc/Sp2ms','hebrew'],
      words:[[17,22,'thine'],[23,28,'enemy']],
      source:hebrewReadingSource('Prov',6373,'Proverbs 24:17, Masoretic qere, MorphHB 20UXx')
    },
    'proverbs:25:24':{
      id:'wlc-proverbs-25-24-qere',position:6,length:9,
      installed:['מדונים','H4066','HNcmpa','hebrew'],alternate:['מִ֝דְיָנִ֗ים','H4079','HNcmpa','hebrew'],
      words:[[67,75,'brawling']],
      source:hebrewReadingSource('Prov',6761,'Proverbs 25:24, Masoretic qere, MorphHB 20KEw')
    },
    'proverbs:26:21':{
      id:'wlc-proverbs-26-21-qere',position:5,length:8,
      installed:['מדונים','H4066','HNcmpa','hebrew'],alternate:['מִ֝דְיָנִ֗ים','H4079','HNcmpa','hebrew'],
      words:[[63,74,'contentious']],
      source:hebrewReadingSource('Prov',6981,'Proverbs 26:21, Masoretic qere, MorphHB 20NA8')
    },
    'proverbs:26:24':{
      id:'wlc-proverbs-26-24-qere',position:0,length:6,
      installed:['ב/שפת/ו','H8193','HR/Ncfsc/Sp3ms','hebrew'],alternate:['בִּ֭/שְׂפָתָי/ו','H8193','HR/Ncfdc/Sp3ms','hebrew'],
      words:[[27,31,'with'],[32,35,'his'],[36,40,'lips']],
      source:hebrewReadingSource('Prov',7003,'Proverbs 26:24, Masoretic qere, MorphHB 20RP4')
    },
    'proverbs:27:10':{
      id:'wlc-proverbs-27-10-qere',position:1,length:16,
      installed:['ו/רעה','H7463','HC/Ncmsc','hebrew'],alternate:['וְ/רֵ֪עַ','H7453','HC/Ncmsc','hebrew'],
      words:[[18,21,'and'],[35,41,'friend']],
      source:hebrewReadingSource('Prov',7129,'Proverbs 27:10, Masoretic qere, MorphHB 2044e')
    },
    'proverbs:27:15':{
      id:'wlc-proverbs-27-15-qere',position:5,length:7,
      installed:['מדונים','H4066','HNcmpa','hebrew'],alternate:['מִ֝דְיָנִ֗ים','H4079','HNcmpa','hebrew'],
      words:[[47,58,'contentious']],
      source:hebrewReadingSource('Prov',7187,'Proverbs 27:15, Masoretic qere, MorphHB 20BJQ')
    },
    'proverbs:27:20':{
      id:'wlc-proverbs-27-20-qere',position:1,length:8,
      installed:['ו/אבדה','H10','HC/Ncmsc','hebrew'],alternate:['וַ֭/אֲבַדּוֹ','H10','HC/Ncmsc','hebrew'],
      words:[[5,8,'and'],[9,20,'destruction']],
      source:hebrewReadingSource('Prov',7224,'Proverbs 27:20, Masoretic qere, MorphHB 20mvX')
    },
    'proverbs:28:16':{
      id:'wlc-proverbs-28-16-qere',position:5,length:9,
      installed:['שנאי','H8130','HVqrmpc','hebrew'],alternate:['שֹׂ֥נֵא','H8130','HVqrmsa','hebrew'],
      words:[[73,75,'he'],[76,80,'that'],[81,87,'hateth']],
      source:hebrewReadingSource('Prov',7449,'Proverbs 28:16, Masoretic qere, MorphHB 2052N')
    },
    'proverbs:31:16':{
      id:'wlc-proverbs-31-16-qere',position:5,length:7,
      installed:['נטע','H5193','HVqp3ms','hebrew'],alternate:['נָ֣טְעָה','H5193','HVqp3fs','hebrew'],
      words:[[68,71,'she'],[72,80,'planteth']],
      source:hebrewReadingSource('Prov',8279,'Proverbs 31:16, Masoretic qere, MorphHB 20ATh')
    },
    'job:6:29':{
      id:'wlc-job-6-29-qere',position:5,length:9,
      installed:['ו/שבי','H7725','HC/Vqv2fs','hebrew'],alternate:['וְ/שׁ֥וּבוּ','H7725','HC/Vqv2mp','hebrew'],
      words:[[44,47,'yea'],[49,55,'return']],
      source:hebrewReadingSource('Job',1777,'Job 6:29, Masoretic qere, MorphHB 18zd1')
    },
    'job:7:5':{
      id:'wlc-job-7-5-qere',position:3,length:8,
      installed:['ו/גיש','H1487','HC/Ncmsc','hebrew'],alternate:['וְ/ג֣וּשׁ','H1487','HC/Ncmsc','hebrew'],
      words:[[31,34,'and'],[35,40,'clods'],[41,43,'of']],
      source:hebrewReadingSource('Job',1830,'Job 7:5, Masoretic qere, MorphHB 18Nvj')
    },
    'job:9:30':{
      id:'wlc-job-9-30-qere',position:2,length:7,
      installed:['במו','H1119','HR','hebrew'],alternate:['בְ/מֵי','H4325','HR/Ncmpc','hebrew'],
      words:[[17,21,'with'],[27,32,'water']],
      source:hebrewReadingSource('Job',2400,'Job 9:30, Masoretic qere, MorphHB 181ME')
    },
    'job:10:20':[
      {
        id:'wlc-job-10-20-3-qere',position:3,length:8,
        installed:['יחדל','H2308','HVqj3ms','hebrew'],alternate:['וַ/חֲדָ֑ל','H2308','HC/Vqv2ms','hebrew'],
        words:[[23,28,'cease']],
        source:hebrewReadingSource('Job',2611,'Job 10:20, Masoretic qere, MorphHB 18otL')
      },
      {
        id:'wlc-job-10-20-4-qere',position:4,length:8,
        installed:['ישית','H7896','HVqj3ms','hebrew'],alternate:['וְ/שִׁ֥ית','H7896','HC/Vqv2ms','hebrew'],
        words:[[41,44,'let'],[48,53,'alone']],
        source:hebrewReadingSource('Job',2612,'Job 10:20, Masoretic qere, MorphHB 18KjJ')
      },
    ],
    'job:13:15':{
      id:'wlc-job-13-15-qere',position:2,length:9,
      installed:['לא','H3808','HTn','hebrew'],alternate:['ל֣/וֹ',null,'HR/Sp3ms','hebrew'],
      words:[[36,38,'in'],[39,42,'him']],
      source:hebrewReadingSource('Job',3148,'Job 13:15, Masoretic qere, MorphHB 18Vvg')
    },
    'job:14:5':{
      id:'wlc-job-14-5-qere',position:6,length:10,
      installed:['חק/ו','H2706','HNcmsc/Sp3ms','hebrew'],alternate:['חֻקָּ֥י/ו','H2706','HNcmpc/Sp3ms','hebrew'],
      words:[[96,99,'his'],[100,106,'bounds']],
      source:hebrewReadingSource('Job',3301,'Job 14:5, Masoretic qere, MorphHB 18Vg9')
    },
    'job:15:15':{
      id:'wlc-job-15-15-qere',position:1,length:8,
      installed:['ב/קדש/ו','H6918','HR/Aamsc/Sp3ms','hebrew'],alternate:['בִּ֭/קְדֹשָׁי/ו','H6918','HR/Aampc/Sp3ms','hebrew'],
      words:[[28,30,'in'],[31,34,'his'],[35,41,'saints']],
      source:hebrewReadingSource('Job',3573,'Job 15:15, Masoretic qere, MorphHB 18Vdb')
    },
    'job:21:13':{
      id:'wlc-job-21-13-qere',position:0,length:6,
      installed:['יבלו','H1086','HVpi3mp','hebrew'],alternate:['יְכַלּ֣וּ','H3615','HVpi3mp','hebrew'],
      words:[[0,4,'They'],[5,10,'spend']],
      source:hebrewReadingSource('Job',4859,'Job 21:13, Masoretic qere, MorphHB 18Kmu')
    },
    'job:22:30':{
      id:'ralbag-job-22-30-island',position:1,length:6,
      installed:['אִֽי','H336','HTj','hebrew'],alternate:['אִֽי','H339','HNcmsc','hebrew'],
      words:[[17,20,'the'],[21,27,'island'],[28,30,'of']],
      source:{title:'Gersonides on Job 22:30',
        reference:'https://www.sefaria.org/Ralbag_on_Job.22.30',
        revision:'Traditional noun interpretation of the same written Hebrew, distinct from the installed negative particle',
        reviewedBy:'GOD4.us KJV book review'}
    },
    'job:23:2':{
      id:'bhk-job-23-2-bitter',position:2,length:8,
      installed:['מְרִ֣י','H4805','HNcmsa','hebrew'],alternate:['מַר','H4751','HAamsa','hebrew'],
      words:[[30,36,'bitter']],
      source:{title:'Proposed Hebrew reading supported by ancient translations',
        reference:'https://bible.org/sites/bible.org/resources/download/netbible/ondemand/bybook/job.pdf#page=68',
        revision:'Job 23:2, BHK proposal supported by Targum Job, Peshitta and Vulgate, distinct from the base Hebrew noun for rebellion',
        reviewedBy:'GOD4.us KJV book review'}
    },
    'job:24:1':{
      id:'wlc-job-24-1-qere',position:5,length:9,
      installed:['ו/ידע/ו','H3045','HC/Vqrmsc/Sp3ms','hebrew'],alternate:['וְ֝/יֹדְעָ֗י/ו','H3045','HC/Vqrmpc/Sp3ms','hebrew'],
      words:[[55,59,'they'],[60,64,'that'],[65,69,'know'],[70,73,'him']],
      source:hebrewReadingSource('Job',5439,'Job 24:1, Masoretic qere, MorphHB 186Qq')
    },
    'job:24:6':{
      id:'wlc-job-24-6-qere',position:2,length:6,
      installed:['יקצירו','H7114','HVhi3mp','hebrew'],alternate:['יִקְצ֑וֹרוּ','H7114','HVqi3mp','hebrew'],
      words:[[0,4,'They'],[5,9,'reap']],
      source:hebrewReadingSource('Job',5483,'Job 24:6, Masoretic qere, MorphHB 18Afb')
    },
    'job:27:15':{
      id:'wlc-job-27-15-qere',position:0,length:6,
      installed:['שריד/ו','H8300','HNcmsc/Sp3ms','hebrew'],alternate:['שְׂ֭רִידָי/ו','H8300','HNcmpc/Sp3ms','hebrew'],
      words:[[0,5,'Those'],[6,10,'that'],[11,17,'remain'],[18,20,'of'],[21,24,'him']],
      source:hebrewReadingSource('Job',5956,'Job 27:15, Masoretic qere, MorphHB 18FeL')
    },
    'job:30:11':{
      id:'wlc-job-30-11-qere',position:1,length:7,
      installed:['יתר/ו','H3499','HNcmsc/Sp3ms','hebrew'],alternate:['יִתְרִ֣/י','H3499','HNcmsc/Sp1cs','hebrew'],
      words:[[23,25,'my'],[26,30,'cord']],
      source:hebrewReadingSource('Job',6576,'Job 30:11, Masoretic qere, MorphHB 18EEj')
    },
    'job:30:22':{
      id:'wlc-job-30-22-qere',position:5,length:6,
      installed:['תשוה','H7738','HVPi2ms','hebrew'],alternate:['תּוּשִׁיָּֽה','H8454','HNcfsa','hebrew'],
      words:[[85,94,'substance']],
      source:hebrewReadingSource('Job',6678,'Job 30:22, Masoretic qere, MorphHB 18XBR')
    },
    'job:33:19':{
      id:'wlc-job-33-19-qere',position:4,length:7,
      installed:['ו/ריב','H7379','HC/Ncbsc','hebrew'],alternate:['וְ/ר֖וֹב','H7230','HC/Ncbsc','hebrew'],
      words:[[45,48,'and'],[49,52,'the'],[53,62,'multitude'],[63,65,'of']],
      source:hebrewReadingSource('Job',7483,'Job 33:19, Masoretic qere, MorphHB 18BUv')
    },
    'job:33:21':{
      id:'wlc-job-33-21-qere',position:3,length:7,
      installed:['ו/שפי','H8205','HC/Ncmsc','hebrew'],alternate:['וְ/שֻׁפּ֥וּ','H8192','HC/VPq3cp','hebrew'],
      words:[[52,55,'and'],[87,92,'stick'],[93,96,'out']],
      source:hebrewReadingSource('Job',7499,'Job 33:21, Masoretic qere, MorphHB 18koC')
    },
    'job:33:28':[
      {
        id:'wlc-job-33-28-1-qere',position:1,length:7,
        installed:['נפש/י','H5315','HNcbsc/Sp1cs','hebrew'],alternate:['נַ֭פְשׁ/וֹ','H5315','HNcbsc/Sp3ms','hebrew'],
        words:[[16,19,'his'],[20,24,'soul']],
        source:hebrewReadingSource('Job',7565,'Job 33:28, Masoretic qere, MorphHB 18J2d')
      },
      {
        id:'wlc-job-33-28-4-qere',position:4,length:7,
        installed:['ו/חית/י','H2416','HC/Ncfsc/Sp1cs','hebrew'],alternate:['וְ֝/חַיָּת/וֹ','H2416','HC/Ncfsc/Sp3ms','hebrew'],
        words:[[50,53,'and'],[54,57,'his'],[58,62,'life']],
        source:hebrewReadingSource('Job',7568,'Job 33:28, Masoretic qere, MorphHB 18Vpi')
      },
    ],
    'job:37:12':{
      id:'wlc-job-37-12-qere',position:3,length:12,
      installed:['ב/תחבולת/ו','H8458','HR/Ncfsc/Sp3ms','hebrew'],alternate:['בְּ/תַחְבּוּלֹתָ֣י/ו','H8458','HR/Ncfpc/Sp3ms','hebrew'],
      words:[[29,31,'by'],[32,35,'his'],[36,44,'counsels']],
      source:hebrewReadingSource('Job',8433,'Job 37:12, Masoretic qere, MorphHB 18w2K')
    },
    'job:38:12':[
      {
        id:'wlc-job-38-12-3-qere',position:3,length:6,
        installed:['ידעתה','H3045','HVpp2ms','hebrew'],alternate:['יִדַּ֖עְתָּה','H3045','HVpp2ms','hebrew'],
        words:[[54,60,'caused'],[75,77,'to'],[78,82,'know']],
        source:hebrewReadingSource('Job',8645,'Job 38:12, Masoretic qere, MorphHB 18xRA')
      },
      {
        id:'wlc-job-38-12-4-qere',position:4,length:6,
        installed:['שחר','H7837','HNcmsa','hebrew'],alternate:['הַ/שַּׁ֣חַר','H7837','HTd/Ncmsa','hebrew'],
        words:[[61,64,'the'],[65,74,'dayspring']],
        source:hebrewReadingSource('Job',8645,'Job 38:12, Masoretic qere, MorphHB 18CvE')
      },
    ],
    'job:38:41':{
      id:'wlc-job-38-41-qere',position:5,length:12,
      installed:['ילד/ו','H3206','HNcmsc/Sp3ms','hebrew'],alternate:['יְ֭לָדָי/ו','H3206','HNcmpc/Sp3ms','hebrew'],
      words:[[43,46,'his'],[47,52,'young'],[53,57,'ones']],
      source:hebrewReadingSource('Job',8879,'Job 38:41, Masoretic qere, MorphHB 18CGK')
    },
    'job:39:12':{
      id:'wlc-job-39-12-qere',position:3,length:7,
      installed:['ישוב','H7725','HVqi3ms','hebrew'],alternate:['יָשִׁ֣יב','H7725','HVhi3ms','hebrew'],
      words:[[28,30,'he'],[31,35,'will'],[36,41,'bring'],[42,46,'home']],
      source:hebrewReadingSource('Job',8982,'Job 39:12, Masoretic qere, MorphHB 18kyK')
    },
    'job:39:26':{
      id:'wlc-job-39-26-qere',position:4,length:6,
      installed:['כנפ/ו','H3671','HNcfsc/Sp3ms','hebrew'],alternate:['כְּנָפָ֣י/ו','H3671','HNcfpc/Sp3ms','hebrew'],
      words:[[47,50,'her'],[51,56,'wings']],
      source:hebrewReadingSource('Job',9097,'Job 39:26, Masoretic qere, MorphHB 18upQ')
    },
    'job:39:30':{
      id:'wlc-job-39-30-qere',position:0,length:7,
      installed:['ו/אפרח/ו','H667','HC/Ncmsc/Sp3ms','hebrew'],alternate:['וְ/אֶפְרֹחָ֥י/ו','H667','HC/Ncmpc/Sp3ms','hebrew'],
      words:[[0,3,'Her'],[4,9,'young'],[10,14,'ones'],[15,19,'also']],
      source:hebrewReadingSource('Job',9123,'Job 39:30, Masoretic qere, MorphHB 18dNA')
    },
    'job:40:17':{
      id:'wlc-job-40-17-qere',position:5,length:7,
      installed:['פחד/ו','H6344','HNcmsc/Sp3ms','hebrew'],alternate:['פַחֲדָ֣י/ו','H6344','HNcmdc/Sp3ms','hebrew'],
      words:[[47,50,'his'],[51,57,'stones']],
      source:hebrewReadingSource('Job',9268,'Job 40:17, Masoretic qere, MorphHB 18SUy')
    },
    'job:42:2':{
      id:'wlc-job-42-2-qere',position:0,length:8,
      installed:['ידעת','H3045','HVqp2ms','hebrew'],alternate:['יָ֭דַעְתִּי','H3045','HVqp1cs','hebrew'],
      words:[[0,1,'I'],[2,6,'know']],
      source:hebrewReadingSource('Job',9639,'Job 42:2, Masoretic qere, MorphHB 18Mpf')
    },
    'joshua:2:13':{
      id:'wlc-joshua-2-13-qere',position:8,length:17,
      installed:['אחות/י','H269','HNcfsc/Sp1cs','hebrew'],alternate:['אַחְיוֹתַ֔/י','H269','HNcfpc/Sp1cs','hebrew'],
      words:[[77,79,'my'],[80,87,'sisters']],
      source:hebrewReadingSource('Josh',844,'Joshua 2:13, Masoretic qere, MorphHB 06FYV')
    },
    'joshua:3:16':{
      id:'wlc-joshua-3-16-qere',position:9,length:26,
      installed:['ב/אדם','H121','HRd/Np','hebrew'],alternate:['מֵֽ/אָדָ֤ם','H121','HR/Np','hebrew'],
      words:[[85,89,'from'],[99,103,'Adam']],
      source:hebrewReadingSource('Josh',1284,'Joshua 3:16, Masoretic qere, MorphHB 06rKT')
    },
    'joshua:20:8':{
      id:'wlc-joshua-20-8-qere',position:17,length:21,
      installed:['גלון','H1474','HNp','hebrew'],alternate:['גּוֹלָ֥ן','H1474','HNp','hebrew'],
      words:[[181,186,'Golan']],
      source:hebrewReadingSource('Josh',8205,'Joshua 20:8, Masoretic qere, MorphHB 06H48')
    },
    'joshua:21:27':{
      id:'wlc-joshua-21-27-qere',position:12,length:22,
      installed:['גלון','H1474','HNp','hebrew'],alternate:['גּוֹלָ֤ן','H1474','HNp','hebrew'],
      words:[[120,125,'Golan']],
      source:hebrewReadingSource('Josh',8565,'Joshua 21:27, Masoretic qere, MorphHB 06d3M')
    },
    'joshua:6:7':{
      id:'wlc-joshua-6-7-qere',position:0,length:12,
      installed:['ו/יאמרו','H559','HC/Vqw3mp','hebrew'],alternate:['וַ/יֹּ֨אמֶר֙','H559','HC/Vqw3ms','hebrew'],
      words:[[0,3,'And'],[4,6,'he'],[7,11,'said']],
      source:hebrewReadingSource('Josh',2085,'Joshua 6:7, Masoretic qere, MorphHB 06UF1')
    },
    'joshua:6:9':{
      id:'wlc-joshua-6-9-qere',position:4,length:13,
      installed:['תקעו','H8628','HVqp3cp','hebrew'],alternate:['תֹּקְעֵ֖י','H8628','HVqrmpc','hebrew'],
      words:[[42,46,'that'],[47,51,'blew']],
      source:hebrewReadingSource('Josh',2123,'Joshua 6:9, Masoretic qere, MorphHB 068HL')
    },
    'joshua:6:13':{
      id:'wlc-joshua-6-13-qere',position:21,length:24,
      installed:['הולך','H1980','HVqrmsa','hebrew'],alternate:['הָל֖וֹךְ','H1980','HVqa','hebrew'],
      words:[[231,236,'going'],[237,239,'on']],
      source:hebrewReadingSource('Josh',2196,'Joshua 6:13, Masoretic qere, MorphHB 06o3f')
    },
    'joshua:18:19':[
      {
        id:'wlc-joshua-18-19-7-qere',position:7,length:22,
        installed:['ו/היה','H1961','HC/Vqq3ms','hebrew'],alternate:['וְ/הָי֣וּ','H1961','HC/Vqq3cp','hebrew'],
        words:[[66,69,'and'],[98,102,'were']],
        source:hebrewReadingSource('Josh',7432,'Joshua 18:19, Masoretic qere, MorphHB 06RMp')
      },
      {
        id:'wlc-joshua-18-19-8-qere',position:8,length:22,
        installed:['תצאותי/ו','H8444','HNcfpc/Sp3ms','hebrew'],alternate:['תֹּצְא֣וֹת','H8444','HNcfpc','hebrew'],
        words:[[70,73,'the'],[74,83,'outgoings'],[84,86,'of']],
        source:hebrewReadingSource('Josh',7434,'Joshua 18:19, Masoretic qere, MorphHB 06JXW')
      },
    ],
    'joshua:15:47':{
      id:'wlc-joshua-15-47-qere',position:10,length:12,
      installed:['ה/גבול','H1366','HTd/Ncmsa','hebrew'],alternate:['הַ/גָּד֖וֹל','H1419','HTd/Aamsa','hebrew'],
      words:[[107,110,'the'],[111,116,'great']],
      source:hebrewReadingSource('Josh',6524,'Joshua 15:47, Masoretic qere, MorphHB 06S8w')
    },
    'joshua:15:53':{
      id:'wlc-joshua-15-53-qere',position:0,length:4,
      installed:['ו/ינים','H3241','HC/Np','hebrew'],alternate:['וְ/יָנ֥וּם','H3241','HC/Np','hebrew'],
      words:[[0,3,'And'],[4,9,'Janum']],
      source:hebrewReadingSource('Josh',6559,'Joshua 15:53, Masoretic qere, MorphHB 06MUh')
    },
    'joshua:15:63':{
      id:'wlc-joshua-15-63-qere',position:5,length:18,
      installed:['יוכלו','H3201','HVqi3mp','hebrew'],alternate:['יָכְל֥וּ','H3201','HVqp3cp','hebrew'],
      words:[[73,78,'could']],
      source:hebrewReadingSource('Josh',6639,'Joshua 15:63, Masoretic qere, MorphHB 06Enx')
    },
    'joshua:19:22':{
      id:'wlc-joshua-19-22-qere',position:3,length:14,
      installed:['ו/שחצומ/ה','H7831','HC/Np/Sd','hebrew'],alternate:['וְ/שַׁחֲצִ֨ימָ/ה֙','H7831','HC/Np/Sd','hebrew'],
      words:[[33,36,'and'],[37,47,'Shahazimah']],
      source:hebrewReadingSource('Josh',7740,'Joshua 19:22, Masoretic qere, MorphHB 06Xp8')
    },
    'nehemiah:12:9':{
      id:'wlc-nehemiah-12-9-qere',position:1,length:5,
      installed:['ו/ענו','H6042','HC/Np','hebrew'],alternate:['וְ/עֻנִּ֧י','H6042','HC/Np','hebrew'],
      words:[[15,18,'and'],[19,23,'Unni']],
      source:hebrewReadingSource('Neh',5057,'Nehemiah 12:9, Masoretic qere, MorphHB 16ZT8')
    },
    'nehemiah:12:14':{
      id:'wlc-nehemiah-12-14-qere',position:0,length:4,
      installed:['ל/מלוכי','H4409','HR/Np','hebrew'],alternate:['לִ/מְלִ֨יכוּ֙','H4409','HR/Np','hebrew'],
      words:[[0,2,'Of'],[3,9,'Melicu']],
      source:hebrewReadingSource('Neh',5099,'Nehemiah 12:14, Masoretic qere, MorphHB 16mHM')
    },
    'nehemiah:12:16':{
      id:'wlc-nehemiah-12-16-qere',position:0,length:4,
      installed:['ל/עדיא','H5714','HR/Np','hebrew'],alternate:['לְ/עִדּ֥וֹא','H5714','HR/Np','hebrew'],
      words:[[0,2,'Of'],[3,7,'Iddo']],
      source:hebrewReadingSource('Neh',5111,'Nehemiah 12:16, Masoretic qere, MorphHB 16rRa')
    },
    'nehemiah:7:52':{
      id:'wlc-nehemiah-7-52-qere',position:5,length:6,
      installed:['נפושסים','H5300','HNgmpa','hebrew'],alternate:['נְפִֽישְׁסִֽים','H5304','HNgmpa','hebrew'],
      words:[[63,74,'Nephishesim']],
      source:hebrewReadingSource('Neh',2927,'Nehemiah 7:52, Masoretic qere, MorphHB 16t2f')
    },
    'nehemiah:11:17':{
      id:'wlc-nehemiah-11-17-qere',position:20,length:21,
      installed:['ידיתון','H3038','HNp','hebrew'],alternate:['יְדוּתֽוּן','H3038','HNp','hebrew'],
      words:[[225,227,'of'],[228,236,'Jeduthun']],
      source:hebrewReadingSource('Neh',4826,'Nehemiah 11:17, Masoretic qere, MorphHB 16v9T')
    },
    'nehemiah:4:13':{
      id:'wlc-nehemiah-4-13-qere',position:5,length:14,
      installed:['ב/צחחיים','H6708','HRd/Ncmpa','hebrew'],alternate:['בַּ/צְּחִיחִ֑ים','H6706','HRd/Ncmpa','hebrew'],
      words:[[59,61,'on'],[62,65,'the'],[66,72,'higher'],[73,79,'places']],
      source:hebrewReadingSource('Neh',1580,'Nehemiah 4:13 (Hebrew 4:7), Masoretic qere, MorphHB 16j2a')
    },
    'nehemiah:5:9':{
      id:'wlc-nehemiah-5-9-qere',position:0,length:14,
      installed:['ו/יאמר','H559','HC/Vqw3ms','hebrew'],alternate:['וָ/אוֹמַ֕ר','H559','HC/Vqw1cs','hebrew'],
      words:[[0,4,'Also'],[5,6,'I'],[7,11,'said']],
      source:hebrewReadingSource('Neh',1882,'Nehemiah 5:9, Masoretic qere, MorphHB 16TmV')
    },
    'nehemiah:7:3':{
      id:'wlc-nehemiah-7-3-qere',position:0,length:24,
      installed:['ו/יאמר','H559','HC/Vqw3ms','hebrew'],alternate:['וָ/אֹמַ֣ר','H559','HC/Vqw1cs','hebrew'],
      words:[[0,3,'And'],[4,5,'I'],[6,10,'said']],
      source:hebrewReadingSource('Neh',2443,'Nehemiah 7:3, Masoretic qere, MorphHB 16EAA')
    },
    'nehemiah:3:15':{
      id:'wlc-nehemiah-3-15-qere',position:14,length:29,
      installed:['ו/יעמידו','H5975','HC/Vhi3mp','hebrew'],alternate:['וְ/יַעֲמִיד֙','H5975','HC/Vhi3ms','hebrew'],
      words:[[126,129,'and'],[130,133,'set'],[134,136,'up']],
      source:hebrewReadingSource('Neh',1123,'Nehemiah 3:15, Masoretic qere, MorphHB 16BYi')
    },
    'nehemiah:3:30':{
      id:'wlc-nehemiah-3-30-qere',position:0,length:18,
      installed:['אחר/י','H310','HR/Sp1cs','hebrew'],alternate:['אַחֲרָ֨י/ו','H310','HR/Sp3ms','hebrew'],
      words:[[0,5,'After'],[6,9,'him']],
      source:hebrewReadingSource('Neh',1342,'Nehemiah 3:30, Masoretic qere, MorphHB 16Y6k')
    },
    'nehemiah:3:31':{
      id:'wlc-nehemiah-3-31-qere',position:0,length:15,
      installed:['אחרי','H310','HR','hebrew'],alternate:['אַחֲרָ֣י/ו','H310','HR/Sp3ms','hebrew'],
      words:[[0,5,'After'],[6,9,'him']],
      source:hebrewReadingSource('Neh',1361,'Nehemiah 3:31, Masoretic qere, MorphHB 166R1')
    },
    'ezra:2:46':{
      id:'wlc-ezra-2-46-qere',position:3,length:6,
      installed:['שמלי','H8073','HNp','hebrew'],alternate:['שַׁלְמַ֖י','H8014','HNp','hebrew'],
      words:[[39,46,'Shalmai']],source:hebrewReadingSource('Ezra',930,'Ezra 2:46, Masoretic qere, MorphHB 15Sjh')
    },
    'ezra:2:50':[
      {
        id:'wlc-ezra-2-50-mehunim-qere',position:3,length:6,
        installed:['מעינים','H4586','HNgmpa','hebrew'],alternate:['מְעוּנִ֖ים','H4586','HNgmpa','hebrew'],
        words:[[39,46,'Mehunim']],source:hebrewReadingSource('Ezra',954,'Ezra 2:50, Masoretic qere, MorphHB 15Abd')
      },
      {
        id:'wlc-ezra-2-50-nephusim-qere',position:5,length:6,
        installed:['נפיסים','H5304','HNgmpa','hebrew'],alternate:['נְפוּסִֽים','H5304','HNgmpa','hebrew'],
        words:[[64,72,'Nephusim']],source:hebrewReadingSource('Ezra',956,'Ezra 2:50, Masoretic qere, MorphHB 15gMU')
      }
    ],
    'ezra:3:3':{
      id:'wlc-ezra-3-3-qere',position:9,length:16,
      installed:['ו/יעל','H5927','HC/Vhw3ms','hebrew'],alternate:['וַ/יַּעֲל֨וּ','H5927','HC/Vhw3mp','hebrew'],
      words:[[106,109,'and'],[110,114,'they'],[115,122,'offered']],
      source:hebrewReadingSource('Ezra',1232,'Ezra 3:3, Masoretic plural qere, MorphHB 156Tj')
    },
    'ezra:4:2':{
      id:'wlc-ezra-4-2-qere',position:14,length:25,
      installed:['ו/לא','H3808','HC/Tn','hebrew'],alternate:['וְ/ל֣/וֹ',null,'HC/R/Sp3ms','hebrew'],
      words:[[140,143,'and'],[160,164,'unto'],[165,168,'him']],
      source:hebrewReadingSource('Ezra',1469,'Ezra 4:2, Masoretic qere, MorphHB 15ozy')
    },
    'ezra:4:9':{
      id:'wlc-ezra-4-9-qere',position:15,length:17,
      installed:['ד/הוא','H1768','ATr/Ta','aramaic'],alternate:['דֶּהָיֵ֖/א','H1723','ANgmpd/Td','aramaic'],
      words:[[211,214,'the'],[215,224,'Dehavites']],
      source:hebrewReadingSource('Ezra',1595,'Ezra 4:9, Masoretic Aramaic qere, MorphHB 15QHV')
    },
    'ezra:5:12':{
      id:'wlc-ezra-5-12-qere',position:13,length:20,
      installed:['כסדי/א','H3679','ANgmpd/Td','aramaic'],alternate:['כַּסְדָּאָ֑/ה','H3679','ANgmsd/Td','aramaic'],
      words:[[136,139,'the'],[140,148,'Chaldean']],
      source:hebrewReadingSource('Ezra',2090,'Ezra 5:12, Masoretic singular Aramaic qere, MorphHB 15mxT')
    },
    'ezra:6:17':{
      id:'wlc-ezra-6-17-qere',position:14,length:23,
      installed:['ל/חטיא','H2409','AR/Vpc','aramaic'],alternate:['לְ/חַטָּאָ֤ה','H2402','AR/Vpc','aramaic'],
      words:[[114,117,'for'],[118,119,'a'],[120,123,'sin'],[124,132,'offering']],
      source:hebrewReadingSource('Ezra',2530,'Ezra 6:17, Masoretic Aramaic qere, MorphHB 15Upn')
    },
    'ezra:8:17':[
      {
        id:'wlc-ezra-8-17-command-qere',position:0,length:22,
        installed:['ו/אוצא/ה','H3318','HC/Vhw1cs/Sh','hebrew'],alternate:['וָ/אֲצַוֶּ֤ה','H6680','HC/Vpw1cs','hebrew'],
        words:[[16,20,'with'],[21,32,'commandment']],
        source:hebrewReadingSource('Ezra',3246,'Ezra 8:17, Masoretic qere, MorphHB 15D5E')
      },
      {
        id:'wlc-ezra-8-17-servants-qere',position:14,length:22,
        installed:['ה/נתונים','H5411','HTd/Vqsmpa','hebrew'],alternate:['הַ/נְּתִינִים֙','H5411','HTd/Ncmpa','hebrew'],
        words:[[146,149,'the'],[150,159,'Nethinims']],
        source:hebrewReadingSource('Ezra',3258,'Ezra 8:17, Masoretic qere, MorphHB 15x1h')
      }
    ],
    'ezra:10:2':{
      id:'wlc-ezra-10-2-qere',position:5,length:22,
      installed:['עולם','H5867','HNp','hebrew'],alternate:['עֵילָם֙','H5867','HNp','hebrew'],
      words:[[55,59,'Elam']],
      source:hebrewReadingSource('Ezra',3888,'Ezra 10:2, Masoretic qere, MorphHB 15GwE')
    },
    'ezra:10:12':{
      id:'wlc-ezra-10-12-qere',position:7,length:10,
      installed:['כ/דברי/ך','H1697','HR/Ncmpc/Sp2ms','hebrew'],alternate:['כִּ/דְבָרְ/ךָ֥','H1697','HR/Ncmsc/Sp2ms','hebrew'],
      words:[[63,65,'As'],[66,70,'thou'],[71,75,'hast'],[76,80,'said']],
      source:hebrewReadingSource('Ezra',4052,'Ezra 10:12, Masoretic qere, MorphHB 15Kbe')
    },
    'ezra:10:29':{
      id:'wlc-ezra-10-29-qere',position:7,length:8,
      installed:['ירמות','H3406','HNp','hebrew'],alternate:['וְ/רָמֽוֹת','H3406','HC/Np','hebrew'],
      words:[[76,79,'and'],[80,86,'Ramoth']],
      source:hebrewReadingSource('Ezra',4282,'Ezra 10:29, Masoretic qere, MorphHB 15SCH')
    },
    'ezra:10:35':{
      id:'wlc-ezra-10-35-qere',position:2,length:3,
      installed:['כלהי','H3622','HNp','hebrew'],alternate:['כְּלֽוּהוּ','H3622','HNp','hebrew'],
      words:[[18,25,'Chelluh']],
      source:hebrewReadingSource('Ezra',4338,'Ezra 10:35, Masoretic qere, MorphHB 15wi3')
    },
    'ezra:10:44':{
      id:'wlc-ezra-10-44-qere',position:2,length:10,
      installed:['נשא/י','H5375','HVqp3ms/Sp1cs','hebrew'],alternate:['נָשְׂא֖וּ','H5375','HVqp3cp','hebrew'],
      words:[[10,13,'had'],[14,19,'taken']],
      source:hebrewReadingSource('Ezra',4389,'Ezra 10:44, Masoretic qere, MorphHB 15wX7')
    },
    'zechariah:4:2':{
      id:'wlc-zechariah-4-2-qere',position:5,length:24,
      installed:['ו/יאמר','H559','HC/Vqw3ms','hebrew'],alternate:['וָ/אֹמַ֡ר','H559','HC/Vqw1cs','hebrew'],
      words:[[35,38,'And'],[39,40,'I'],[41,45,'said']],
      source:hebrewReadingSource('Zech',1040,'Zechariah 4:2, Masoretic qere, MorphHB 38CVM')
    },
    'zechariah:11:2':{
      id:'wlc-zechariah-11-2-qere',position:14,length:15,
      installed:['ה/בצור','H1208','HTd/Vqsmsa','hebrew'],alternate:['הַ/בָּצִֽיר','H1219','HTd/Ncmsa','hebrew'],
      words:[[118,121,'the'],[122,129,'vintage']],
      source:hebrewReadingSource('Zech',2607,'Zechariah 11:2, Masoretic qere, MorphHB 38ckH')
    },
    'zechariah:14:6':{
      id:'wlc-zechariah-14-6-qere',position:7,length:8,
      installed:['יקפאו/ן','H7087','HVqi3mp/Sn','hebrew'],alternate:['וְ/קִפָּאֽוֹן','H7087','HC/Ncmsa','hebrew'],
      words:[[82,86,'dark']],
      source:hebrewReadingSource('Zech',3329,'Zechariah 14:6, Masoretic qere, MorphHB 38eb2')
    },
    'zephaniah:3:15':{
      id:'bomberg-1525',position:10,length:13,
      installed:['תִֽירְאִ֥י','H3372','HVqi2fs','hebrew'],
      alternate:['תִרְאִי','H7200','HVqi2fs','hebrew'],
      words:[[134,138,'thou'],[139,144,'shalt'],[149,152,'see']],
      source:{
        title:'Second Rabbinic Bible (Bomberg, 1524–1525)',
        reference:'https://archive.org/details/The_Second_Rabbinic_Bible_Vol_3/page/n395/mode/1up',
        revision:'Volume III, folio 199 recto, Zephaniah 3:15',
        reviewedBy:'GOD4.us KJV book review'
      }
    },
    'joel:3:1':{
      id:'wlc-joel-4-1-qere',position:7,length:12,
      installed:['אשוב','H7725','HVqi1cs','hebrew'],
      alternate:['אָשִׁ֛יב','H7725','HVhi1cs','hebrew'],
      words:[[51,52,'I'],[53,58,'shall'],[59,64,'bring'],[65,70,'again']],
      source:hebrewReadingSource('Joel',1061,'Joel 4:1, Masoretic qere, MorphHB 29VRt')
    },
    'ruth:1:8':{
      id:'wlc-ruth-1-8-qere',position:9,length:18,
      installed:['יעשה','H6213','HVqi3ms','hebrew'],alternate:['יַ֣עַשׂ','H6213','HVqj3ms','hebrew'],
      words:[[94,98,'deal']],source:hebrewReadingSource('Ruth',440,'Ruth 1:8, Masoretic qere, MorphHB 08nRZ')
    },
    'ruth:2:1':{
      id:'wlc-ruth-2-1-qere',position:1,length:10,
      installed:['מידע','H3045','HVPsmsa','hebrew'],alternate:['מוֹדַ֣ע','H4129','HNcmsa','hebrew'],
      words:[[14,15,'a'],[16,23,'kinsman']],source:hebrewReadingSource('Ruth',669,'Ruth 2:1, Masoretic qere, MorphHB 08swV')
    },
    'ruth:3:3':{
      id:'wlc-ruth-3-3-qere',position:5,length:14,
      installed:['ו/ירדתי','H3381','HC/Vqq1cs','hebrew'],alternate:['וְ/יָרַ֣דְתְּ','H3381','HC/Vqq2fs','hebrew'],
      words:[[72,75,'and'],[76,79,'get'],[80,84,'thee'],[85,89,'down']],
      source:hebrewReadingSource('Ruth',1091,'Ruth 3:3, Masoretic qere, MorphHB 08XPV')
    },
    'ruth:3:4':{
      id:'wlc-ruth-3-4-qere',position:11,length:18,
      installed:['ו/שכבתי','H7901','HC/Vqq1cs','hebrew'],alternate:['וְ/שָׁכָ֑בְתְּ','H7901','HC/Vqq2fs','hebrew'],
      words:[[132,135,'and'],[136,139,'lay'],[140,144,'thee'],[145,149,'down']],
      source:hebrewReadingSource('Ruth',1110,'Ruth 3:4, Masoretic qere, MorphHB 08fE2')
    },
    'ruth:3:5':{
      id:'wlc-ruth-3-5-qere',position:5,length:6,
      installed:['אֶֽעֱשֶֽׂה','H6213','HVqi1cs','hebrew'],alternate:['אֵלַ֖/י','H413','HR/Sp1cs','hebrew'],
      words:[[44,48,'unto'],[49,51,'me']],
      source:hebrewReadingSource('Ruth',1124,'Ruth 3:5, Masoretic qere before the final verb, MorphHB 08k23')
    },
    'ruth:3:15':{
      id:'hebrew-ruth-3-15-feminine',position:14,length:16,
      installed:['וַ/יָּבֹ֖א','H935','HC/Vqw3ms','hebrew'],alternate:['וַ/תָּבֹא','H935','HC/Vqw3fs','hebrew'],
      words:[[152,155,'and'],[156,159,'she'],[160,164,'went']],
      source:{title:'Hebrew manuscripts (feminine reading)',reference:'https://bible.org/sites/bible.org/resources/download/netbible/ondemand/bybook/rut.pdf#page=11',
        revision:'Ruth 3:15 textual note, also supported by Syriac and Vulgate',reviewedBy:'GOD4.us KJV book review'}
    },
    'ruth:3:17':{
      id:'wlc-ruth-3-17-qere',position:8,length:13,
      installed:['אַל','H408','HTn','hebrew'],alternate:['אֵלַ֔/י','H413','HR/Sp1cs','hebrew'],
      words:[[69,71,'to'],[72,74,'me']],
      source:hebrewReadingSource('Ruth',1296,'Ruth 3:17, Masoretic qere before the prohibition, MorphHB 086C3')
    },
    'ruth:4:4':{
      id:'hebrew-ruth-4-4-second-person',position:16,length:29,
      installed:['יִגְאַ֜ל','H1350','HVqi3ms','hebrew'],alternate:['תִּגְאַל','H1350','HVqi2ms','hebrew'],
      words:[[156,160,'thou'],[161,165,'wilt'],[170,176,'redeem']],
      source:{title:'Hebrew manuscripts (second-person reading)',reference:'https://hebrewsyntax.org/rbh/Hebrew34_Bible_notes.pdf#page=121',
        revision:'Ruth 4:4, discussion of the second-person Hebrew manuscript reading',reviewedBy:'GOD4.us KJV book review'}
    },
    'ruth:4:5':{
      id:'wlc-ruth-4-5-qere',position:12,length:18,
      installed:['קניתי','H7069','HVqp1cs','hebrew'],alternate:['קָנִ֔יתָה','H7069','HVqp2ms','hebrew'],
      words:[[69,73,'thou'],[74,78,'must'],[79,82,'buy']],
      source:hebrewReadingSource('Ruth',1404,'Ruth 4:5, Masoretic qere, MorphHB 08cqw')
    },
    'micah:1:10':{
      id:'wlc-micah-1-10-qere',position:9,length:10,
      installed:['התפלשתי','H6428','HVtp1cs','hebrew'],alternate:['הִתְפַּלָּֽשִׁי','H6428','HVtv2fs','hebrew'],
      words:[[72,76,'roll'],[77,84,'thyself']],source:hebrewReadingSource('Mic',456,'Micah 1:10, Masoretic qere, MorphHB 33aMT')
    },
    'lamentations:2:2':{
      id:'wlc-lamentations-2-2-qere',position:2,length:18,
      installed:['לא','H3808','HTn','hebrew'],alternate:['וְ/לֹ֣א','H3808','HC/Tn','hebrew'],
      words:[[57,60,'and'],[66,69,'not']],
      source:hebrewReadingSource('Lam',749,'Lamentations 2:2, Masoretic qere, MorphHB 25rGa')
    },
    'lamentations:3:20':{
      id:'wlc-lamentations-3-20-qere',position:2,length:5,
      installed:['ו/תשיח','H7743','HC/Vhi3fs','hebrew'],alternate:['וְ/תָשׁ֥וֹחַ','H7743','HC/Vqi3fs','hebrew'],
      words:[[42,45,'and'],[46,48,'is'],[49,56,'humbled']],
      source:hebrewReadingSource('Lam',1285,'Lamentations 3:20, Masoretic qere, MorphHB 253MS')
    },
    'lamentations:3:32':{
      id:'wlc-lamentations-3-32-qere',position:5,length:6,
      installed:['חסד/ו','H2617','HNcmsc/Sp3ms','hebrew'],alternate:['חֲסָדָֽי/ו','H2617','HNcmpc/Sp3ms','hebrew'],
      words:[[85,88,'his'],[89,96,'mercies']],
      source:hebrewReadingSource('Lam',1382,'Lamentations 3:32, Masoretic qere, MorphHB 25941')
    },
    'lamentations:3:39':{
      id:'wlc-lamentations-3-39-qere',position:6,length:7,
      installed:['חטא/ו','H2399','HNcmsc/Sp3ms','hebrew'],alternate:['חֲטָאָֽי/ו','H2399','HNcmpc/Sp3ms','hebrew'],
      words:[[66,69,'his'],[70,74,'sins']],
      source:hebrewReadingSource('Lam',1442,'Lamentations 3:39, Masoretic qere, MorphHB 25wKF')
    },
    'lamentations:4:3':{
      id:'wlc-lamentations-4-3-qere',position:10,length:12,
      installed:['ענים','H3283','HNcmpa','hebrew'],alternate:['כַּ/יְעֵנִ֖ים','H3283','HRd/Ncmpa','hebrew'],
      words:[[124,128,'like'],[129,132,'the'],[133,142,'ostriches']],
      source:hebrewReadingSource('Lam',1686,'Lamentations 4:3, Masoretic qere, MorphHB 25Zzg')
    },
    'lamentations:4:17':{
      id:'wlc-lamentations-4-17-qere',position:0,length:12,
      installed:['עוד/ינה','H5750','HD/Sp3fp','hebrew'],alternate:['עוֹדֵ֨י/נוּ֙','H5750','HD/Sp1cp','hebrew'],
      words:[[0,2,'As'],[3,6,'for'],[7,9,'us'],[20,22,'as'],[23,26,'yet']],
      source:hebrewReadingSource('Lam',1873,'Lamentations 4:17, Masoretic qere, MorphHB 25fQG')
    },
    'lamentations:5:3':{
      id:'wlc-lamentations-5-3-qere',position:2,length:6,
      installed:['אין','H369','HTn','hebrew'],alternate:['וְ/אֵ֣ין','H369','HC/Tn','hebrew'],
      words:[[15,18,'and']],source:hebrewReadingSource('Lam',1972,'Lamentations 5:3, Masoretic qere, MorphHB 25vD2')
    },
    'lamentations:5:7':{
      id:'wlc-lamentations-5-7-qere',position:3,length:6,
      installed:['אנחנו','H587','HPp1cp','hebrew'],alternate:['וַ/אֲנַ֖חְנוּ','H587','HC/Pp1cp','hebrew'],
      words:[[40,43,'and'],[44,46,'we']],source:hebrewReadingSource('Lam',2009,'Lamentations 5:7, Masoretic qere, MorphHB 25DUZ')
    },
    'amos:8:8':{
      id:'wlc-amos-8-8-qere',position:13,length:16,
      installed:['ו/נשקה','H8248','HC/VNq3fs','hebrew'],alternate:['וְ/נִשְׁקְעָ֖ה','H8257','HC/VNq3fs','hebrew'],
      words:[[145,148,'and'],[149,156,'drowned']],
      source:hebrewReadingSource('Amos',2101,'Amos 8:8, Masoretic qere, MorphHB 306mC')
    },
    'ecclesiastes:4:8':{
      id:'wlc-ecclesiastes-4-8-qere',position:14,length:31,
      installed:['עיני/ו','H5869','HNcbdc/Sp3ms','hebrew'],alternate:['עֵינ֖/וֹ','H5869','HNcbsc/Sp3ms','hebrew'],
      words:[[143,146,'his'],[147,150,'eye']],
      source:hebrewReadingSource('Eccl',1334,'Ecclesiastes 4:8, Masoretic qere, MorphHB 21ycY')
    },
    'ecclesiastes:5:1':{
      id:'wlc-ecclesiastes-4-17-qere',position:1,length:17,
      installed:['רגלי/ך','H7272','HNcfdc/Sp2ms','hebrew'],alternate:['רַגְלְ/ךָ֗','H7272','HNcfsc/Sp2ms','hebrew'],
      words:[[5,8,'thy'],[9,13,'foot']],
      source:hebrewReadingSource('Eccl',1450,'Ecclesiastes 4:17, Masoretic qere, MorphHB 21to2')
    },
    'ecclesiastes:6:10':{
      id:'wlc-ecclesiastes-6-10-qere',position:13,length:15,
      installed:['ש/התקיף','H8630','HTr/Vhc','hebrew'],alternate:['שֶׁ/תַּקִּ֖יף','H8623','HTd/Aamsa','hebrew'],
      words:[[101,104,'him'],[105,109,'that'],[110,112,'is'],[113,121,'mightier']],
      source:hebrewReadingSource('Eccl',1893,'Ecclesiastes 6:10, Masoretic qere, MorphHB 21fTQ')
    },
    'ecclesiastes:9:4':{
      id:'wlc-ecclesiastes-9-4-qere',position:3,length:17,
      installed:['יבחר','H977','HVPi3ms','hebrew'],alternate:['יְחֻבַּ֔ר','H2266','HVPi3ms','hebrew'],
      words:[[16,18,'is'],[19,25,'joined']],
      source:hebrewReadingSource('Eccl',2616,'Ecclesiastes 9:4, Masoretic qere, MorphHB 21t8g')
    },
    'ecclesiastes:12:6':{
      id:'wlc-ecclesiastes-12-6-qere',position:3,length:17,
      installed:['ירחק','H7368','HVqi3ms','hebrew'],alternate:['יֵרָתֵק֙','H7576','HVNi3ms','hebrew'],
      words:[[24,26,'be'],[27,33,'loosed']],
      source:hebrewReadingSource('Eccl',3309,'Ecclesiastes 12:6, Masoretic qere, MorphHB 21cWZ')
    },
    'esther:9:27':{
      id:'wlc-esther-9-27-qere',position:1,length:23,
      installed:['ו/קבל','H6901','HC/Vpp3ms','hebrew'],alternate:['וְ/קִבְּל֣וּ','H6901','HC/Vpp3cp','hebrew'],
      words:[[19,22,'and'],[23,27,'took']],
      source:hebrewReadingSource('Esth',3181,'Esther 9:27, traditional plural reading, MorphHB 17VLE')
    },
    'daniel:2:43':{
      id:'wlc-daniel-2-43-qere',position:0,length:23,
      installed:['די','H1768','AC','aramaic'],alternate:['וְ/דִ֣י','H1768','AC/C','aramaic'],
      words:[[0,3,'And'],[4,11,'whereas']],
      source:hebrewReadingSource('Dan',1357,'Daniel 2:43, Masoretic qere, MorphHB 27tkv')
    },
    'daniel:5:8':{
      id:'wlc-daniel-5-8-qere',position:9,length:12,
      installed:['ו/פשר/א','H6591','AC/Ncmsd/Td','aramaic'],alternate:['וּ/פִשְׁרֵ֖/הּ','H6591','AC/Ncmsd/Sp3ms','aramaic'],
      words:[[104,107,'the'],[108,122,'interpretation'],[123,130,'thereof']],
      source:hebrewReadingSource('Dan',2961,'Daniel 5:8, Masoretic qere, MorphHB 27BK2')
    },
    'daniel:7:6':{
      id:'wlc-daniel-7-6-qere',position:13,length:20,
      installed:['גבי/ה','H1355','ANcmpd/Td','aramaic'],alternate:['גַּבַּ֑/הּ','H1355','ANcmsc/Sp3fs','aramaic'],
      words:[[68,71,'the'],[72,76,'back'],[77,79,'of'],[80,82,'it']],
      source:hebrewReadingSource('Dan',4035,'Daniel 7:6, Masoretic qere, MorphHB 278Um')
    },
    'daniel:7:8':{
      id:'wlc-daniel-7-8-qere',position:15,length:25,
      installed:['קדמי/ה','H6925','AAamsd/Td','aramaic'],alternate:['קֳדָמַ֑/הּ','H6925','AR/Sp3fs','aramaic'],
      words:[[83,89,'before'],[90,94,'whom']],
      source:hebrewReadingSource('Dan',4089,'Daniel 7:8, Masoretic qere, MorphHB 271kz')
    },
    'daniel:8:11':{
      id:'wlc-daniel-8-11-qere',position:5,length:10,
      installed:['הרים','H7311','HVhp3ms','hebrew'],alternate:['הוּרַ֣ם','H7311','HVHp3ms','hebrew'],
      words:[[93,96,'was'],[97,102,'taken'],[103,107,'away']],
      source:hebrewReadingSource('Dan',4614,'Daniel 8:11, Masoretic qere, MorphHB 272vK')
    },
    'daniel:9:24':{
      id:'wlc-daniel-9-24-qere',position:10,length:23,
      installed:['ו/ל/חתם','H2856','HC/R/Vqc','hebrew'],alternate:['וּ/לְ/הָתֵ֤ם','H8552','HC/R/Vhc','hebrew'],
      words:[[98,101,'and'],[102,104,'to'],[105,109,'make'],[110,112,'an'],[113,116,'end']],
      source:hebrewReadingSource('Dan',5229,'Daniel 9:24, Masoretic qere, MorphHB 27np9')
    },
    'daniel:11:10':[
      {
        id:'wlc-daniel-11-10-sons-qere',position:0,length:14,
        installed:['ו/בנ/ו','H1121','HC/Ncmsc/Sp3ms','hebrew'],alternate:['וּ/בָנָ֣י/ו','H1121','HC/Ncmpc/Sp3ms','hebrew'],
        words:[[0,3,'But'],[4,7,'his'],[8,12,'sons']],
        source:hebrewReadingSource('Dan',5800,'Daniel 11:10, Masoretic plural qere, MorphHB 27q7V')
      },
      {
        id:'wlc-daniel-11-10-stirred-qere',position:11,length:14,
        installed:['ו/יתגרו','H1624','HC/Vti3mp','hebrew'],alternate:['וְ/יִתְגָּרֶ֖ה','H1624','HC/Vti3ms','hebrew'],
        words:[[168,171,'and'],[172,174,'be'],[175,182,'stirred'],[183,185,'up']],
        source:hebrewReadingSource('Dan',5811,'Daniel 11:10, Masoretic singular qere, MorphHB 27gS3')
      },
      {
        id:'wlc-daniel-11-10-fortress-qere',position:13,length:14,
        installed:['מעז/ה','H4581','HNcmsc/Sp3fs','hebrew'],alternate:['מָעֻזּֽ/וֹ','H4581','HNcmsc/Sp3ms','hebrew'],
        words:[[197,200,'his'],[201,209,'fortress']],
        source:hebrewReadingSource('Dan',5812,'Daniel 11:10, Masoretic masculine-possessor qere, MorphHB 27JA8')
      }
    ],
    'daniel:11:39':{
      id:'wlc-daniel-11-39-qere',position:7,length:15,
      installed:['הכיר','H5234','HVhp3ms','hebrew'],alternate:['יַכִּ֖יר','H5234','HVhi3ms','hebrew'],
      words:[[67,69,'he'],[70,75,'shall'],[76,87,'acknowledge']],
      source:hebrewReadingSource('Dan',6218,'Daniel 11:39, Masoretic qere, MorphHB 275vz')
    }
  };
  function reviewedHebrewWitness(context,records,spans){
    if(context.translationId!=='kjv'||!Array.isArray(spans))return null;
    var registered=reviewedHebrewWitnesses[[context.bookId,context.chapter,context.verse].join(':')];
    return [registered].flat().find(function(witness){
      if(!witness||records.length!==witness.length||spans.length!==witness.words.length)return false;
      var base=records[witness.position];
      return base?.tokenIndex===witness.position&&
        JSON.stringify([base.surface,base.strongsNumber,base.morphology,base.language])===JSON.stringify(witness.installed)&&
        witness.words.every(([start,end,word],i)=>Array.isArray(spans[i])&&spans[i].length===2&&
          spans[i][0]===start&&spans[i][1]===end&&context.verseText.slice(start,end)===word);
    })||null;
  }
  function matchReviewedHebrewAlternate(context,records,local,alignment,spans){
    var witness=reviewedHebrewWitness(context,local,spans);
    if(!witness||alignment.reviewNotes.some(([start,end])=>spans.some(([a,b])=>a<end&&b>start)))return null;
    var english=spans.map(([start,end])=>({start:start,end:end}));
    if(english.some(span=>matchingGroups(alignment,span).length))return null;
    var [surface,strongsNumber,morphology,language]=witness.alternate;
    var adjacent=witness.adjacent;
    if(adjacent&&(language!=='hebrew'||adjacent.chapter!==context.chapter||
      Math.abs(adjacent.verse-context.verse)!==1||!Number.isInteger(adjacent.position)||adjacent.position<0||
      !Number.isInteger(adjacent.length)||adjacent.position>=adjacent.length))return null;
    var alternate={
      status:'authoritative',bookId:context.bookId,chapter:adjacent?.chapter??context.chapter,verse:adjacent?.verse??context.verse,
      tokenIndex:records.length,sourceTokenIndex:adjacent?.position??witness.position,language:language,
      surface:surface,strongsNumber:strongsNumber,morphology:morphology,source:witness.source.title,hebrewAlternate:!adjacent
    };
    if(adjacent)alternate.adjacentReference=(context.bookName||BibleCanon.book(context.bookId)?.name||context.bookId)+' '+adjacent.chapter+':'+adjacent.verse;
    alignment.groups.push({english:english,original:[alternate.tokenIndex],source:witness.source});
    return records.concat(alternate);
  }
  async function lookupKjvReview(context,records,previous){
    if(context.translationId!=='kjv'||!records.length||!/^[a-z0-9-]+$/.test(context.bookId)||
      !Number.isInteger(context.chapter)||context.chapter<1||!Number.isInteger(context.verse)||context.verse<1||
      !await extensionContains(kjvReviewCatalog,context)) return null;
    var chapter=await loadChapter(kjvReviewCatalog.base+context.bookId+'/'+context.chapter+'.json');
    var row=chapter?.[context.verse];
    if(!Array.isArray(row)||row[0]!==context.verseText||!Array.isArray(row[1])||!Array.isArray(row[2])||!Array.isArray(row[3])) return null;
    var local=records.slice(0,row[1].length);
    if(!sameWitness(context,local,row[1])||!local.every(function(record){return record.status==='authoritative'&&!record.sameVerseAlternate&&!record.adjacentReference;})||
      !records.slice(local.length).every(function(record){return record.sameVerseAlternate||record.adjacentReference;})) return null;
    var source=records[0].language==='greek'?kjvAdjudicationSource:kjvHebrewReviewSource;
    var groups=previous?.status==='available'?previous.groups.slice():[];
    var replaced=[];
    if(!replaceReviewGroups(groups,replaced,row[6],local))return null;
    var bookCorrections=row[8], bookStart=bookCorrections?.[0];
    var alternateScopes=row[9]?(Array.isArray(row[9][0]?.[0])?row[9]:[row[9]]):[];
    var replacementSpans=alternateScopes.flat().concat(row[3].map(([start,end])=>[start,end]));
    if(bookCorrections&&(!Number.isInteger(bookStart)||bookStart<0||bookStart>row[2].length))return null;
    var matching=function(selection){return matchingGroups({status:'available',groups:groups},selection);};
    if(row[2].length){
      var supplement=matchChapterRow(context,local,row,source);
      if(!supplement) return null;
      for(var [index,group] of supplement.groups.entries()){
        if(index===bookStart&&!replaceReviewGroups(groups,replaced,bookCorrections[1],local,replacementSpans,context.verseText))return null;
        var [, ,part,definition,grammar,priorSpans]=row[2][index];
        if(group.english.some(span=>matching(span).length)||!group.original.every(function(tokenIndex){
          var expected=priorSpans?.[tokenIndex]||[];
          var owners=matching({tokenIndex:tokenIndex}).flatMap(owner=>owner.english.map(span=>[span.start,span.end]));
          return JSON.stringify(owners)===JSON.stringify(expected);
        })) return null;
        var oet=part?.startsWith('ot-oet');
        if(part==='ot-syntax-phrase'||part==='ot-syntax-phrase-ult'||part==='ot-oet-phrase'||part==='ot-oet-phrase-ult'||part==='ot-book-phrase')group.completePhrase=true;
        if(part==='ot-syntax-tense'||part==='ot-syntax-tense-ult'||part==='ot-oet-tense'||part==='ot-oet-tense-ult')group.tenseAuxiliary=true;
        group.source=oet?(group.completePhrase?kjvOetPhraseSource:kjvOetSource):group.completePhrase?kjvCompletePhraseSource:
          part==='ot-book'?kjvBookReviewSource:
          part==='ot-cpb'||part==='ot-cpb-ult'?kjvCpbSource:
          part==='ot-tipnr'?kjvNamedEntitySource:
          part==='ot-ubs-scope'||part==='ot-ubs-scope-ult'?kjvUbsScopeSource:
          group.tenseAuxiliary||part==='ot-syntax'||part==='ot-syntax-ult'?kjvHebrewSyntaxSource:
          part==='ot-clause'||part==='ot-clause-ult'?kjvHebrewClauseSource:
          part==='ot-sequence'||part==='ot-sequence-ult'?kjvHebrewSequenceSource:
          part==='ot-scope'||part==='ot-scope-ult'?kjvHebrewPhraseSource:source;
        if(grammar) group.grammatical=true;
        if(part&&definition) group.adjudicated={partOfSpeech:part,definition:definition,source:grammar?'Scripture grammar · Greek':'Scripture context · '+part};
        groups.push(group);
      }
    }
    if(bookStart===row[2].length&&!replaceReviewGroups(groups,replaced,bookCorrections[1],local,replacementSpans,context.verseText))return null;
    if(!groups.length) return null;
    var alignment={status:'available',groups:groups,source:previous?.source||source,reviewNotes:row[3]};
    if(row[7])alignment.bookMeanings=row[7];
    if(row[4]){
      var alternate=matchSameVerse(context,records,alignment,row[4],true);
      if(!alternate) return null;
      alternate.alignment.groups.slice(groups.length).forEach(function(group,index){
        var [, ,partOfSpeech,definition]=row[4].groups[index];
        if(partOfSpeech&&definition) group.adjudicated={partOfSpeech,definition,source:'Scripture context · Scrivener 1894 Greek'};
      });
      alternate.alignment.reviewNotes=row[3];
      alternate.replacedGroups=replaced;
      return alternate;
    }
    if(row[5]){
      var adjacent=matchCrossVerse(context,records,alignment,row[5],true,kjvReviewCatalog);
      if(!adjacent) return null;
      adjacent.alignment.groups.slice(groups.length).forEach(function(group,index){
        var {partOfSpeech,definition}=row[5].groups[index];
        group.adjudicated={partOfSpeech,definition,source:'Scripture context · Scrivener 1894 adjacent Greek'};
      });
      adjacent.alignment.reviewNotes=row[3];
      adjacent.replacedGroups=replaced;
      return adjacent;
    }
    for(var spans of alternateScopes){
      records=matchReviewedHebrewAlternate(context,records,local,alignment,spans);
      if(!records)return null;
    }
    return {status:'available',records:records,alignment:alignment,replacedGroups:replaced};
  }
  function lookupKjvAnchored(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvAnchoredCatalog):null;
  }
  function lookupKjvCorpusCompletion(context,records,previous){
    return context.translationId==='kjv'?lookupExtension(context,records,previous,kjvCorpusCompletionCatalog):null;
  }
  function matchSameVerse(context,records,previous,row,residual){
    var local=residual&&Array.isArray(row.local)?records.slice(0,row.local.length):records;
    var earlier=records.slice(local.length);
    if(previous?.status!=='available'||row.revision!==scrivenerWitness.revision||
      row.text!==context.verseText||!sameWitness(context,local,row.local)||
      earlier.some(r=>!r.sameVerseAlternate||r.source!==scrivenerWitness.label||row.sourcePositions?.includes(r.sourceTokenIndex))||
      records.some(record=>record.status!=='authoritative'||record.language!=='greek')||
      !Array.isArray(row.tail)||!row.tail.length||!Array.isArray(row.groups)||!row.groups.length) return null;
    if(row.tail.some(token=>!Array.isArray(token)||token.length!==4||token[3]!=='greek'||
      !scrivenerWitness.token.test(token[0])||!/^G[1-9]\d{0,4}$/.test(token[1])||
      !/^[A-Z][A-Z0-9-]+$/.test(token[2]))) return null;
    if(row.sourcePositions&&(!Array.isArray(row.sourcePositions)||row.sourcePositions.length!==row.tail.length||
      new Set(row.sourcePositions).size!==row.tail.length||
      row.sourcePositions.some(position=>!Number.isInteger(position)||position<0||position>=160))) return null;
    var appended=row.tail.map(function([surface,strongsNumber,morphology,language],i){
      return {status:'authoritative',bookId:context.bookId,chapter:context.chapter,verse:context.verse,
        tokenIndex:records.length+i,surface:surface,strongsNumber:strongsNumber,morphology:morphology,language:language,
        source:scrivenerWitness.label,sameVerseAlternate:true,sourceTokenIndex:row.sourcePositions?.[i]};
    });
    var all=records.concat(appended);
    var positions=row.groups.flatMap(group=>group[1]);
    var existing=new Set(previous.groups.flatMap(group=>group.original));
    var additions=positions.filter(position=>position>=records.length);
    if(additions.length!==appended.length||new Set(positions).size!==positions.length||
      positions.some(position=>!Number.isInteger(position)||position<0||position>=all.length||
        existing.has(position)||position<records.length&&!row.sourcePositions)) return null;
    var source=Object.assign({},scrivenerWitness.source,{title:'Scrivener 1894 Textus Receptus / same verse alternate clause'});
    var earlierTuples=earlier.map(r=>[r.surface,r.strongsNumber,r.morphology,r.language]);
    var added=matchChapterRow(context,all,[row.text,row.local.concat(earlierTuples,row.tail),row.groups],source);
    if(!added) return null;
    var used=previous.groups.flatMap(group=>group.english);
    for(var mark of context.verseText.matchAll(/\[[^\[\]]*\]/g)) used.push({start:mark.index,end:mark.index+mark[0].length});
    for(var span of added.groups.flatMap(group=>group.english)){
      var word=/[\p{L}\p{N}]/u;
      if(word.test(context.verseText[span.start-1]||'')||word.test(context.verseText[span.end]||'')||
        used.some(prior=>prior.start<span.end&&prior.end>span.start)) return null;
      used.push(span);
    }
    added.groups.forEach(group=>{group.source=source;});
    return {status:'available',records:all,alignment:{status:'available',groups:previous.groups.concat(added.groups),source:previous.source}};
  }
  function passageSense(study){
    var {displayWord,verseText,englishStart,englishEnd,bookId,chapter,verse}=study;
    if(!Number.isInteger(englishStart)||!Number.isInteger(englishEnd)||englishEnd<=englishStart||
      verseText.slice(englishStart,englishEnd)!==displayWord) return null;
    var word=displayWord.toLowerCase(),before=verseText.slice(0,englishStart),after=verseText.slice(englishEnd);
    if(bookId==='hebrews'&&chapter===3&&verse===7){
      if(word==='today') return ['G4594',/^ADV$/,'The present day. The appeal calls for a response now.','Greek semeron','adverb'];
      if(word==='says') return ['G3004',/^V-PAI-3S$/,'Speaks these words. The writer introduces the quotation as the Holy Spirit speaking.','Greek lego','verb'];
    }
    if(bookId==='mark'&&chapter===4&&verse===3&&word==='listen'){
      return ['G191',/^V-PAM-2P$/,'Pay attention to what Jesus is about to tell the crowd.','Greek akouo','verb'];
    }
    if(bookId==='romans'&&chapter===12&&verse===1&&word==='brothers'){
      return ['G80',/^N-VPM$/,'Fellow believers in Rome, whom Paul addresses as members of one family.','Greek adelphos'];
    }
    var hebrewNoun=/^H(?:[^/]+\/)*N/,greekName=/^N-(?:PRI|[NGDAV][SPD][MFN])$/;
    if(word==='jesus'&&(/\b(?:Lord|Christ)\s+$/i.test(before)||/^\s+Christ\b/i.test(after))){
      return ['G2424',greekName,'Jesus of Nazareth, identified here as the Lord or Messiah.','Greek Iesous','proper noun'];
    }
    if(word==='lord'&&/\bthe\s+$/i.test(before)&&bookId==='exodus'&&chapter===3&&verse===15){
      return ['H3068',hebrewNoun,'The LORD gives Moses his name to use when speaking to the Israelites.','Hebrew YHWH'];
    }
    if(word==='lord'&&/\bangel of the\s+$/i.test(before)){
      return ['H3068',hebrewNoun,'The divine name YHWH in the phrase “angel of the LORD.”','Hebrew YHWH'];
    }
    if(word==='angel'&&/^\s+of the LORD\b/.test(after)){
      return ['H4397',hebrewNoun,'A messenger sent by the LORD in this event.','Hebrew malakh'];
    }
    if(word==='moses'&&['exodus','leviticus','numbers','deuteronomy'].includes(bookId)&&
      !(bookId==='exodus'&&chapter===10&&verse===1)){
      if(/\b(?:spoke|spake|said)(?:\s+unto|\s+to)\s+$/i.test(before)){
        return ['H4872',hebrewNoun,'Moses, the Israelite leader being addressed here.','Hebrew Mosheh','proper noun'];
      }
      if(/^\s+(?:answered|said|spoke|spake|told|called)\b/i.test(after)){
        return ['H4872',hebrewNoun,'Moses, the Israelite leader speaking in this passage.','Hebrew Mosheh','proper noun'];
      }
    }
    if(word==='moab'&&bookId==='numbers'&&/\bplains of\s+$/i.test(before)){
      return ['H4124',/^HNp$/,'Moab, the land east of the Jordan. Here the name identifies the plains where the Israelites camped.','Hebrew Moav','proper noun'];
    }
    if(word==='israel'){
      if(/\b(?:children|sons) of\s+$/i.test(before)){
        return ['H3478',hebrewNoun,'Jacob, also called Israel, whose descendants are named in this phrase.','Hebrew Yisrael','proper noun'];
      }
      if(bookId==='2-kings'&&chapter<=17&&/\bking of\s+$/i.test(before)){
        return ['H3478',hebrewNoun,'The northern kingdom of Israel. This phrase identifies its ruler.','Hebrew Yisrael','proper noun'];
      }
    }
    if(word==='egypt'&&/\bland of\s+$/i.test(before)&&['genesis','exodus','numbers','deuteronomy'].includes(bookId)){
      return ['H4714',hebrewNoun,'The country where the Israelites lived before the exodus.','Hebrew Mitsrayim','proper noun'];
    }
    if(word==='king'&&bookId==='exodus'&&chapter<=14&&/^\s+of Egypt\b/i.test(after)){
      return ['H4428',hebrewNoun,'Pharaoh, the ruler of Egypt in this account.','Hebrew melekh'];
    }
    if(bookId==='revelation'&&((chapter===17&&verse===14)||(chapter===19&&verse===16))){
      if(word==='king'&&/^\s+of kings\b/i.test(after)){
        return ['G935',/^N-[NGDAV]SM$/,'A title for Christ as ruler over every other king.','Greek basileus'];
      }
      if(word==='kings'&&/\bking of\s+$/i.test(before)){
        return ['G935',/^N-[NGDAV]PM$/,'The kings over whom Christ has authority.','Greek basileus'];
      }
    }
    if((word==='spirit'||word==='ghost')&&/\bholy\s+$/i.test(before)){
      return ['G4151',/^N-[NGDAV]SN$/,"God\'s Spirit, identified here as the Holy Spirit.",'Greek pneuma'];
    }
    if(word==='faith'&&/^\s+(?:in|of)\s+(?:the Lord\s+)?(?:Christ Jesus|Jesus Christ)\b/i.test(after)){
      // "Faith of" can refer to trust in Christ or Christ's own faithfulness.
      if(!/^\s+in\b/i.test(after)) return null;
      return ['G4102',/^N-[NGDAV]SF$/,'Trust in Jesus Christ, the person explicitly named here.','Greek pistis'];
    }
    return null;
  }
  function kjvSense(study){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord) return null;
    var word=study.displayWord.toLowerCase(), book=study.bookId;
    var ref=[book,study.chapter,study.verse].join(':'), noun=/^N-/, verb=/^V-/;
    if(word==='charity'&&['1-corinthians','colossians','1-timothy','2-timothy','titus','1-peter','2-peter','3-john','jude','revelation'].includes(book)){
      return ['G26',noun,book==='1-corinthians'&&study.chapter===13?
        'Love shown through patience, kindness and care for others. This chapter describes how that love acts.':
        'Love that seeks the good of others.','Greek agape'];
    }
    if(word==='conversation'){
      if(ref==='philippians:3:20') return ['G4175',noun,'Citizenship. Paul says that believers belong to heaven.','Greek politeuma'];
      return ['G391',noun,'Conduct or way of life. The passage speaks about how a person lives.','Greek anastrophe'];
    }
    if(word==='prevent'&&ref==='1-thessalonians:4:15'){
      return ['G5348',verb,'Go before or precede. Paul says believers still alive will not go ahead of those who have died.','Greek phthano','verb'];
    }
    if(word==='letteth'&&ref==='2-thessalonians:2:7'){
      return ['G2722',verb,'Holds back or restrains what is described in the passage.','Greek katecho','verb'];
    }
    if(word==='quick'&&['acts:10:42','2-timothy:4:1','1-peter:4:5'].includes(ref)){
      return ['G2198',verb,'Living people, contrasted here with those who have died.','Greek zao','adjective'];
    }
    if(word==='scrip'&&['matthew:10:10','mark:6:8','luke:9:3','luke:10:4','luke:22:35','luke:22:36'].includes(ref)){
      return ['G4082',noun,'A bag carried on a journey for provisions or other belongings.','Greek pera'];
    }
    if(word==='concupiscence'&&['romans:7:8','colossians:3:5','1-thessalonians:4:5'].includes(ref)){
      return ['G1939',noun,'A strong desire that the passage presents as wrong.','Greek epithymia'];
    }
    if(word==='hosts'&&/\bLORD of\s+$/.test(study.verseText.slice(0,study.englishStart))){
      return ['H6635',/^HNcbpa$/,'Armies. Here the phrase is a title for the LORD as commander.','Hebrew tsava'];
    }
    if(word==='families'&&book==='numbers'&&/\bafter their\s+$/.test(study.verseText.slice(0,study.englishStart))){
      return ['H4940',/^HR\/Ncfpc\/Sp3mp$/,'Clans or extended family groups. The census counts the Israelites by these groups.','Hebrew mishpachah'];
    }
    if(word==='succour'&&ref==='hebrews:2:18'){
      return ['G997',verb,'Come to the aid of those being tempted.','Greek boetheo','verb'];
    }
    if(word==='wot'&&['acts:3:17','acts:7:40','romans:11:2','philippians:1:22'].includes(ref)){
      return ['G1492',verb,'Know or understand what is happening or what is being said.','Greek oida','verb'];
    }
    if(word==='wist'&&['mark:9:6','mark:14:40','luke:2:49','john:5:13','acts:12:9','acts:23:5'].includes(ref)){
      return ['G1492',verb,'Knew or realized what was happening.','Greek oida','verb'];
    }
    if(word==='leasing'&&['psalms:4:2','psalms:5:6'].includes(ref)){
      return ['H3577',/^H(?:[^/]+\/)*N/,'Falsehood or lying. The psalm speaks about deceit.','Hebrew kazav'];
    }
    if(word==='meet'&&['matthew:3:8','acts:26:20'].includes(ref)){
      return ['G514',/^A-/,'Fitting for repentance. The actions should show that a person has turned from wrongdoing.','Greek axios','adjective'];
    }
    if(word==='nephews'&&ref==='1-timothy:5:4'){
      return ['G1549',noun,'Grandchildren. These descendants, along with the widow’s children, are to care for her.','Greek ekgonos'];
    }
    if(word==='let'&&ref==='romans:1:13'){
      return ['G2967',verb,'Prevented or hindered. Paul had wanted to visit Rome and had been kept from doing so.','Greek kolyo','verb'];
    }
    if(word==='divers'&&['1-corinthians:12:10','hebrews:2:4','hebrews:9:10','hebrews:13:9','james:1:2','1-peter:1:6'].includes(ref)){
      return ['G4164',/^A-/,'Of several different kinds. The phrase describes variety.','Greek poikilos','adjective'];
    }
    if(word==='lucre'&&['1-timothy:3:3','1-timothy:3:8','titus:1:7','titus:1:11','1-peter:5:2'].includes(ref)){
      var gain='Money or personal gain. The passage warns against seeking gain dishonestly.';
      if(ref==='titus:1:11') return ['G2771',noun,gain,'Greek kerdos'];
      if(ref==='1-peter:5:2') return ['G147',/^ADV$/,gain,'Greek aischrokerdos'];
      return ['G146',/^A-/,gain,'Greek aischrokerdes'];
    }
    if(['exodus','leviticus','numbers'].includes(book)){
      var before=study.verseText.slice(0,study.englishStart),after=study.verseText.slice(study.englishEnd);
      var hebrewNoun=/^H(?:[^/]+\/)*N/;
      if(word==='tabernacle'&&study.chapter>=(book==='exodus'?25:1)&&!/^\s+of Korah\b/i.test(after)){
        return ['H4908',hebrewNoun,'The portable sanctuary where the Israelites worshiped during their wilderness journey.','Hebrew mishkan'];
      }
      if((word==='meat'&&/^\s+offerings?\b/i.test(after))||
        (/^offerings?$/.test(word)&&/\bmeat\s+$/i.test(before))){
        return ['H4503',hebrewNoun,'A grain offering presented in worship. Here “meat” is the older English word for food.','Hebrew minchah'];
      }
      if(word==='ephah') return ['H374',hebrewNoun,'An ancient measure of volume for dry goods such as grain or flour.','Hebrew ephah'];
      if(word==='hin') return ['H1969',hebrewNoun,'An ancient measure of liquid volume, used here for oil or wine.','Hebrew hin'];
      if(word==='staves'&&book==='exodus'&&study.chapter>=25&&/\b(?:ark|rings|altar|table)\b/i.test(study.verseText)){
        return ['H905',hebrewNoun,'Poles for lifting and carrying sacred furnishings.','Hebrew bad'];
      }
    }
    if(word==='replenish'&&['genesis:1:28','genesis:9:1'].includes(ref)){
      return ['H4390',/^H(?:[^/]+\/)*V/,'Fill the earth. Here the command follows the instruction to multiply.','Hebrew male','verb'];
    }
    var hebrewNoun=/^H(?:[^/]+\/)*N/;
    if(book==='psalms'&&study.chapter===119){
      if(word==='law') return ['H8451',hebrewNoun,'God’s instruction for how to live. The psalmist asks to understand and follow it.','Hebrew torah'];
      if(/^commandments?$/.test(word)) return ['H4687',hebrewNoun,'Directions God gives his people to obey. This psalm speaks of learning and keeping them.','Hebrew mitsvah'];
      if(/^statutes?$/.test(word)) return ['H2706',hebrewNoun,'Rules God has established. The psalmist asks to be taught to follow them.','Hebrew choq'];
    }
    if(word==='mercy'&&book==='psalms'&&study.chapter===136&&/\bhis mercy endureth for ever\b/i.test(study.verseText)){
      return ['H2617',hebrewNoun,'God’s faithful love. Each verse repeats that this love lasts forever.','Hebrew chesed'];
    }
    if(word==='covenant'&&book==='genesis'&&[6,9].includes(study.chapter)&&/\b(?:my covenant|the covenant)\b/i.test(study.verseText)){
      return ['H1285',hebrewNoun,'The binding promise God makes to Noah. In chapter 9, God promises never again to destroy all life with a flood.','Hebrew berit'];
    }
    if(word==='acknowledgeth'&&ref==='1-john:2:23'){
      return ['G3670',/^V-PAP-NSM$/,'Openly acknowledges the Son, the response contrasted with denying him earlier in this verse.','Greek homologeo','verb'];
    }
    if(word==='church'&&book==='3-john'&&[6,9,10].includes(study.verse)){
      return ['G1577',noun,'The local community of believers. The letter speaks of testimony before the community and of people being put out of it.','Greek ekklesia'];
    }
    if(word==='witness'&&/^3-john:1:(6|12)$/.test(ref)){
      return ['G3140',verb,'Gives testimony about what someone knows.','Greek martureo','verb'];
    }
    return null;
  }

  function kjvUsage(study){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord) return null;
    var word=study.displayWord.toLowerCase(), book=study.bookId, text=study.verseText;
    var noun=/^N-/, verb=/^V-/, hebrewNoun=/^H(?:[^/]+\/)*N/, hebrewVerb=/^H(?:[^/]+\/)*V/;
    var narrative=['matthew','mark','luke','john','acts'].includes(book);
    if(narrative){
      if(/^publicans?$/.test(word)){
        return ['G5057',noun,book==='luke'&&study.chapter===18?
          'A tax collector. Jesus contrasts the collector’s humble prayer with the Pharisee’s prayer.':
          'A tax collector in the Roman system. The Gospels often mention them alongside people who were looked down on.','Greek telones'];
      }
      if(/^pharisees?$/.test(word)) return ['G5330',noun,'A member of the Jewish movement known for careful observance of the law and its traditions.','Greek Pharisaios','proper noun'];
      if(/^sadducees?$/.test(word)) return ['G4523',noun,'A member of a Jewish group associated with the priestly leadership. The New Testament records that they rejected resurrection.','Greek Saddoukaios','proper noun'];
      if(/^scribes?$/.test(word)&&/\b(?:Pharisees|priests|elders|law)\b/i.test(text)){
        return ['G1122',noun,'A scholar who copied or interpreted Scripture and the Jewish law. These scribes appear alongside other religious leaders or teachers.','Greek grammateus'];
      }
      if(/^sabbaths?$/.test(word)&&/\b(?:day| synagogue|healed|rest|lawful|keep|on the sabbath|on the sabbaths)\b/i.test(text)){
        return ['G4521',noun,'The weekly Jewish day of rest. The passage refers to keeping it or to something that happened on that day.','Greek sabbaton'];
      }
      if(/^synagogues?$/.test(word)&&/\b(?:teach\w*|read|preach\w*|entered?|ruler|went|councils|cast)\b/i.test(text)){
        return ['G4864',noun,'A local Jewish meeting place for prayer and the reading and teaching of Scripture.','Greek synagoge'];
      }
    }
    if(/^gentiles?$/.test(word)&&/\b(?:Jews?|Israel|circumcision|uncircumcision|law|apostle|preach\w*|gospel|faith)\b/i.test(text)){
      return ['G1484',noun,'People from nations other than Israel. The verse speaks about them in relation to Israel or the message about Jesus.','Greek ethnos'];
    }
    if(/^remission$/.test(word)&&/\b(?:sin|sins)\b/i.test(text)){
      return ['G859',noun,'Forgiveness of sins. The person is released from the guilt or debt of wrongdoing.','Greek aphesis'];
    }
    if(/^perish(?:eth|ed)?$/.test(word)&&/\b(?:life|live|death|die|destroy|sword|hunger)\b/i.test(text)){
      return ['G622',verb,'To die or be destroyed. The passage places perishing alongside life, death or a threat to life.','Greek apollymi','verb'];
    }
    if(word==='lord'&&study.displayWord==='LORD'&&/\b(?:said|spake|commanded)\b/i.test(text)){
      return ['H3068',hebrewNoun,'The personal name of Israel’s God, YHWH. In this verse it identifies God as the one speaking or giving a command.','Hebrew YHWH','proper noun'];
    }
    if(word==='pharaoh'&&['genesis','exodus','deuteronomy'].includes(book)){
      return ['H6547',hebrewNoun,'The title of the ruler of Egypt. Here the title identifies the ruler involved in this account.','Hebrew paroh','proper noun'];
    }
    if(word==='begat'&&['genesis','1-chronicles','ruth'].includes(book)&&/\bbegat\s+[A-Z]/.test(text)){
      return ['H3205',hebrewVerb,'Became the father of the next person named in this family line.','Hebrew yalad','verb'];
    }
    if(word==='spake'&&/\b(?:unto|saying)\b/i.test(text)){
      if(['genesis','exodus','leviticus','numbers','deuteronomy','joshua','judges','1-samuel','2-samuel'].includes(book)){
        return ['H1696',hebrewVerb,'Spoke. The words that follow name who was addressed or tell what was said.','Hebrew dabar','verb'];
      }
      if(narrative) return ['G2980',verb,'Spoke. The words that follow name who was addressed or tell what was said.','Greek laleo','verb'];
    }
    if(/^smote$/.test(word)&&/\b(?:sword|battle|slew|war|slay)\b/i.test(text)){
      return ['H5221',hebrewVerb,'Struck in a fight or attack. The surrounding account indicates whether the blow killed the person.','Hebrew nakah','verb'];
    }
    if(/^incense$/.test(word)&&/\b(?:altar|priest|tabernacle|sanctuary)\b/i.test(text)){
      return ['H7004',hebrewNoun,'A fragrant material burned in worship. The verse connects the incense with the priests, altar or sanctuary.','Hebrew qetoreth'];
    }
    if(word==='hallow'&&/\b(?:sabbath|altar|priest|temple)\b/i.test(text)){
      return ['H6942',hebrewVerb,'Set apart as holy, for God’s use or worship.','Hebrew qadash','verb'];
    }
    if(word==='mercy'&&book==='psalms'&&study.chapter===136&&/\bhis mercy (?:\[endureth\]|endureth) for ever\b/i.test(text)){
      return ['H2617',hebrewNoun,'God’s faithful love for his people. This psalm repeats that the love lasts forever.','Hebrew chesed'];
    }
    return null;
  }

  function kjvContext(study){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord) return null;
    var word=study.displayWord.toLowerCase(), book=study.bookId, text=study.verseText;
    var after=text.slice(study.englishEnd);
    var noun=/^N-/, verb=/^V-/, hebrewNoun=/^H(?:[^/]+\/)*N/;
    if(word==='gospel'){
      if(['matthew','mark','luke'].includes(book)&&/^\s+of the kingdom\b/i.test(after)){
        return ['G2098',noun,'The good news that God’s kingdom is drawing near. Jesus or his disciples announce it here.','Greek euangelion'];
      }
      if(/\b(?:preach\w*|believ\w*|Christ|Jesus)\b/i.test(text)){
        return ['G2098',noun,'The good news about Jesus Christ. The verse describes the message people announce, hear or believe.','Greek euangelion'];
      }
    }
    if(word==='faith'&&['romans','galatians','ephesians','philippians','colossians'].includes(book)&&
      /\b(?:trust\w*|believ\w*|justifi\w*|righteousness)\b/i.test(text)&&!/^\s+of (?:Jesus|Christ)\b/i.test(after)){
      return ['G4102',noun,'Trust placed in God or in Christ. The verse connects that trust with believing or being put right with God.','Greek pistis'];
    }
    if(/^justifi(?:ed|eth)$/.test(word)&&['romans','galatians'].includes(book)&&/\b(?:faith|law|righteousness)\b/i.test(text)){
      return ['G1344',verb,'Declared to be in the right before God. The verse discusses how this standing is received.','Greek dikaioo','verb'];
    }
    if(word==='redemption'&&/\b(?:blood|Christ|forgiveness)\b/i.test(text)){
      return ['G629',noun,'Release secured through Christ. The verse connects that release with what he has done for people.','Greek apolytrosis'];
    }
    if(/^bapti[sz](?:e|ed|eth)$/.test(word)&&/^\s+(?:(?:you|him|them|thee)\s+)?(?:with|in)\s+water\b/i.test(after)&&['matthew','mark','luke','john','acts'].includes(book)){
      return ['G907',verb,'To baptize in water. The verse describes the act or distinguishes it from another kind of baptism.','Greek baptizo','verb'];
    }
    if(/^repent(?:ed|eth)?$/.test(word)&&/\b(?:sins?|wickedness|kingdom|forgive\w*)\b/i.test(text)){
      return ['G3340',verb,'To turn from wrongdoing or change one’s mind about it. The verse calls for or describes that change.','Greek metanoeo','verb'];
    }
    if(/^prophets?$/.test(word)&&/\b(?:spake|spoken|prophes\w*|sent|fulfilled)\b/i.test(text)){
      return ['G4396',noun,'A person who speaks a message from God. The verse refers to someone sent to speak or to a message already spoken.','Greek prophetes'];
    }
    if(/^sacrifices?$/.test(word)&&/\b(?:altar|offering|burnt|peace)\b/i.test(text)){
      return ['H2077',hebrewNoun,'An offering presented to God in worship. In these passages the word is linked to an offering or altar.','Hebrew zevach'];
    }
    if(/^offerings?$/.test(word)&&/\bburnt\s+offerings?\b/i.test(text.slice(Math.max(0,study.englishStart-8),study.englishEnd))){
      return ['H5930',hebrewNoun,'An offering burned on the altar as an act of worship.','Hebrew olah'];
    }
    if(word==='temple'&&['matthew','mark','luke','john','acts'].includes(book)&&
      /\b(?:entered|sat|went|courts?|daily|teaching)\b/i.test(text)){
      return ['G2411',noun,'The temple grounds in Jerusalem, where people gathered and teachers spoke.','Greek hieron'];
    }
    if(word==='jesus'&&study.displayWord==='Jesus'&&((book==='acts'&&study.chapter===7&&study.verse===45)||
      (book==='hebrews'&&study.chapter===4&&study.verse===8))){
      return ['G2424',noun,'Joshua, the Israelite leader who followed Moses. The KJV uses the Greek form of his name here.','Greek Iesous','proper noun'];
    }
    return null;
  }

  function kjvArchaicMeaning(study){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord) return null;
    var word=study.displayWord.toLowerCase(), book=study.bookId;
    var before=study.verseText.slice(0,study.englishStart), after=study.verseText.slice(study.englishEnd);
    var noun=/^N-/, adjective=/^A-/, verb=/^V-/;
    var hebrewNoun=/^H(?:[^/]+\/)*N/, hebrewAdjective=/^H(?:[^/]+\/)*A/;
    var hebrewVerb=/^H(?:[^/]+\/)*V/;
    if(['genesis','exodus','leviticus','numbers','deuteronomy','joshua','judges','ruth','1-samuel','2-samuel','1-kings','2-kings','1-chronicles','2-chronicles','ezra','nehemiah','esther'].includes(book)){
      if(word==='said'&&/^\s+unto\s+[^,;:.!?]{1,80},/i.test(after)) return ['H559',hebrewVerb,'Addressed the person or people named next. The words after the comma give the message spoken to them.','Hebrew amar','verb'];
      if(word==='said'&&/^,\s+(?:I|We|Thou|Ye|Behold|Let|Go|Come|What|Why|How|Who|Where|When|Surely|Fear|Give|Take|Hear)\b/.test(after)) return ['H559',hebrewVerb,'Spoke the words that follow. Here the verb introduces someone’s own words in the account.','Hebrew amar','verb'];
    }
    if(book==='1-thessalonians'){
      if(word==='brethren') return ['G80',noun,'Fellow believers addressed as members of the same spiritual family.','Greek adelphos'];
      if(word==='prevent'&&study.chapter===4&&study.verse===15) return ['G5348',verb,'To arrive before or precede. Those still alive will not go ahead of those who have died.','Greek phthano','verb'];
      if(/^sleep$/.test(word)&&study.chapter===4) return ['G2837',verb,'To have died. Paul uses sleep as an image for the death of believers while speaking about their resurrection.','Greek koimao','verb'];
      if(word==='comfort'&&((study.chapter===4&&study.verse===18)||(study.chapter===5&&study.verse===11))) return ['G3870',verb,'To encourage and strengthen one another with the hope described in this passage.','Greek parakaleo','verb'];
    }
    if(word==='conversation'&&book==='philippians'&&study.chapter===1&&study.verse===27) return ['G4176',verb,'To conduct your life as a member of a community. Paul calls for behavior worthy of the gospel.','Greek politeuomai','verb'];
    if(['exodus','leviticus','numbers'].includes(book)){
      if(word==='tabernacle'&&/\b(?:tent|congregation|altar|holy|testimony|court|curtains|boards)\b/i.test(study.verseText)) return ['H4908',hebrewNoun,'The sacred dwelling used by Israel in the wilderness. This verse concerns its structure or worship there.','Hebrew mishkan'];
      if(word==='congregation'&&/\b(?:Israel|Moses|Aaron|assembly|children|tabernacle)\b/i.test(study.verseText)) return ['H5712',hebrewNoun,'The gathered community of Israel. Here it names the people as a community in the wilderness.','Hebrew edah'];
    }
    if(book==='leviticus'){
      if(word==='unclean'&&/\b(?:touch|toucheth|wash|flesh|carcase|leprosy|issue|even|priest)\b/i.test(study.verseText)) return ['H2931',hebrewAdjective,'Ritually unclean under the rules described here. The term concerns eligibility for contact with holy things or the worshiping community.','Hebrew tame','adjective'];
      if(word==='clean'&&/\b(?:wash|water|priest|leprosy|flesh|purif\w*|pronounce)\b/i.test(study.verseText)) return ['H2889',hebrewAdjective,'Ritually clean under the purification rules in this passage.','Hebrew tahor','adjective'];
    }
    if(word==='corn'&&/\b(?:wine|oil|harvest|threshing|increase|gather\w*|fields?)\b/i.test(study.verseText)) return ['H1715',hebrewNoun,'Grain harvested for food. The passage places it among agricultural produce; the KJV word does not specify maize.','Hebrew dagan'];
    if(word==='meat'&&/^\s+offering\b/i.test(after)&&['exodus','leviticus','numbers'].includes(book)) return ['H4503',hebrewNoun,'A grain offering presented to God. In this expression, meat means food rather than animal flesh.','Hebrew minchah'];
    if(word==='charity'&&book==='1-corinthians'&&study.chapter===13){
      return ['G26',noun,'Love expressed in patience, kindness and care for others.','Greek agape'];
    }
    if(word==='conversation'&&['galatians','ephesians','1-timothy','hebrews','james','1-peter','2-peter'].includes(book)){
      return ['G391',noun,'The way a person lives or behaves.','Greek anastrophe'];
    }
    if(word==='quick'&&/^\s+and the dead\b/i.test(after)){
      return ['G2198',verb,'People who are alive. The verse places them alongside those who have died.','Greek zao','noun'];
    }
    if(word==='peculiar'&&/^\s+people\b/i.test(after)&&
      (book==='titus'&&study.chapter===2||book==='1-peter'&&study.chapter===2)){
      return book==='titus'?['G4041',adjective,'Set apart as God’s own people.','Greek periousios','adjective']:
        ['G4047',noun,'A people who belong to God as his own possession.','Greek peripoiesis','adjective'];
    }
    if(/^suffer(?:eth|ed)?$/.test(word)&&/^\s+(?:(?:it|them)\s+)?(?:to come|to be)\b/i.test(after)&&
      ['matthew','mark','luke'].includes(book)){
      return ['G863',verb,'To allow something to happen or let someone do something.','Greek aphiemi','verb'];
    }
    if(word==='remission'&&/^\s+of sins\b/i.test(after)){
      return ['G859',noun,'Forgiveness of sins.','Greek aphesis'];
    }
    if(word==='meet'&&/\bfruits?\s*$/i.test(before)&&/^\s+for repentance\b/i.test(after)){
      return ['G514',adjective,'Fitting or appropriate. The fruits are actions that show repentance.','Greek axios','adjective'];
    }
    if(word==='propitiation'&&book==='1-john'&&/^\s+for our sins\b/i.test(after)){
      return ['G2434',noun,'A sacrifice that deals with sin. In this passage it refers to Jesus and what he did for others.','Greek hilasmos'];
    }
    return null;
  }

  function kjvExpandedDefinition(study,records,alignment){
    if(study.translationId!=='kjv'||alignment?.status!=='available'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord) return null;
    var word=study.displayWord.toLowerCase(),book=study.bookId,text=study.verseText;
    var before=text.slice(0,study.englishStart),after=text.slice(study.englishEnd);
    var owners=new Set(matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd}).flatMap(function(g){return g.original;}));
    var native=records.filter(function(r){return r.status==='authoritative'&&owners.has(r.panelTokenIndex??r.tokenIndex);});
    var noun=/^N-/,verb=/^V-/,hn=/^H(?:[^/]+\/)*N/,hv=/^H(?:[^/]+\/)*V/;
    var narrative=['matthew','mark','luke','john','acts'].includes(book);
    var letters=['romans','1-corinthians','2-corinthians','galatians','ephesians','philippians','colossians','1-thessalonians','2-thessalonians','1-timothy','2-timothy','titus','philemon','hebrews','james','1-peter','2-peter','1-john','2-john','3-john','jude'].includes(book);
    var history=['genesis','exodus','leviticus','numbers','deuteronomy','joshua','judges','ruth','1-samuel','2-samuel','1-kings','2-kings','1-chronicles','2-chronicles','ezra','nehemiah','esther'].includes(book);
    function sense(ids,morph,definition,label,pos){
      var r=native.find(function(r){return ids.includes(r.strongsNumber)&&morph.test(r.morphology);});
      return r?{partOfSpeech:pos||'noun',definition:definition,source:'Scripture context · '+label+' ('+r.strongsNumber+')'}:null;
    }
    if(word==='jesus'&&study.displayWord==='Jesus'){
      if((book==='acts'&&study.chapter===7&&study.verse===45)||(book==='hebrews'&&study.chapter===4&&study.verse===8)) return null;
      if(/^\s+Christ\b/.test(after)||/\bChrist\s*$/.test(before)) return sense(['G2424'],noun,'Jesus, identified here as the Messiah by the adjoining title Christ.','Greek Iesous','proper noun');
      if(narrative&&/^\s+(?:said|answered|spake|cried|went|came|entered|called|took|sent|healed|rebuked|turned|departed)\b/i.test(after)) return sense(['G2424'],noun,'Jesus of Nazareth, whose speech or action the account describes next.','Greek Iesous','proper noun');
      if(letters&&/\bLord\s*$/.test(before)) return sense(['G2424'],noun,'Jesus, named here as the Lord whom the believing community serves.','Greek Iesous','proper noun');
    }
    if(word==='lord'&&/^\s+Jesus(?:\s+Christ)?\b/.test(after)) return sense(['G2962'],noun,'The title identifying Jesus as master and the one to whom the community owes allegiance.','Greek kyrios');
    if(word==='god'&&study.displayWord==='God'){
      if(/\bLORD\s*$/.test(before)) return sense(['H430'],hn,'God, identified by the adjoining personal name LORD, the name YHWH used for Israel’s God.','Hebrew elohim','proper noun');
      if(/\bSon of\s*$/.test(before)) return sense(['G2316'],noun,'God, named here in the title Son of God that describes Jesus’ relationship to him.','Greek theos','proper noun');
      if(/^\s+(?:our\s+|the\s+|and\s+(?:our\s+)?)?Father\b/i.test(after)) return sense(['G2316'],noun,'God, addressed or described here as Father.','Greek theos','proper noun');
    }
    if(word==='lord'&&study.displayWord==='LORD'){
      if(/\b(?:Thus saith the|saith the)\s*$/.test(before)) return sense(['H3068'],hn,'YHWH, Israel’s God, identified as the source of the prophetic message being spoken.','Hebrew YHWH','proper noun');
      if(/\b(?:praise|bless|worship|thank|sing unto|give thanks unto)(?: ye)? (?:the )?$/i.test(before)) return sense(['H3068'],hn,'YHWH, Israel’s God, whom this passage calls people to praise or worship.','Hebrew YHWH','proper noun');
    }
    if(word==='israel'&&/\b(?:children|sons|tribes) of(?: the children of)?\s*$/i.test(before)) return sense(['H3478'],hn,'The Israelite people, described here as descendants or tribes of Israel.','Hebrew Yisrael','proper noun');
    if(word==='moses'&&history&&/\b(?:LORD|God)\b/.test(text)&&/\b(?:commanded|spake|said|law)\b/i.test(text)) return sense(['H4872'],hn,'Moses, Israel’s leader, who receives or communicates God’s directions in this passage.','Hebrew Mosheh','proper noun');
    if(word==='aaron'&&['exodus','leviticus','numbers'].includes(book)&&/\b(?:priest|anoint|incense|garments|altar)\b/i.test(text)) return sense(['H175'],hn,'Aaron, identified here in connection with the priesthood and Israel’s worship.','Hebrew Aharon','proper noun');
    if(word==='judah'&&/\b(?:tribe|house) of\s*$/i.test(before)) return sense(['H3063'],hn,'The tribe or people of Judah, rather than the individual ancestor who bore the name.','Hebrew Yehudah','proper noun');
    if(word==='jerusalem'&&(history||narrative)&&/\b(?:to|unto|in|at|from)\s*$/i.test(before)) return sense(['H3389','G2414','G2419'],/^(?:H(?:[^/]+\/)*N|N-)/,'Jerusalem, the city named as a destination or location in this account.','Hebrew Yerushalayim / Greek Hierosolyma','proper noun');
    if(/^brethren$/.test(word)&&letters&&/^\s*[,;:]/.test(after)&&/(?:^|[,;:])\s*(?:(?:my|dearly beloved|beloved|holy)\s+)?$/i.test(before)) return sense(['G80'],noun,'Fellow believers addressed as members of the same spiritual family.','Greek adelphos');
    if(/^church(?:es)?$/.test(word)&&letters) return sense(['G1577'],noun,'A community of believers in Jesus. This letter addresses or refers to such a gathered community.','Greek ekklesia');
    if(word==='saints'&&letters&&!(book==='jude'&&study.verse===14)&&!(book==='1-thessalonians'&&study.chapter===3&&study.verse===13)) return sense(['G40'],/^A-[NGDAV]P/,'People set apart for God, named here as members of the believing community.','Greek hagios');
    if((word==='spirit'||word==='ghost')&&/\bHoly\s*$/.test(before)) return sense(['G4151'],noun,'God’s Holy Spirit, distinguished here by the word Holy from other uses of spirit.','Greek pneuma');
    if(word==='spirit'&&/\b(?:unclean|evil|foul)\s*$/i.test(before)) return sense(['G4151'],noun,'An evil or unclean spirit, distinguished here from God’s Spirit.','Greek pneuma');
    if(word==='spirit'&&/\b(?:my|his|her|thy|your|our)\s*$/i.test(before)&&/\b(?:rejoic|griev|troubl|refresh|rest|sigh|fervent)\w*\b/i.test(text)) return sense(['G4151'],noun,'The person’s inner life or disposition, described here through an emotion or response.','Greek pneuma');
    if(/^hearts?$/.test(word)&&/\b(?:my|his|her|thy|your|our|their|thine|mine)\s*$/i.test(before)&&/\b(?:believ|think|thought|purpose|understand|love|harden|sorrow|rejoic|imagin|wisdom)\w*\b/i.test(text)) return sense(['G2588','H3820','H3824'],/^(?:N-|H(?:[^/]+\/)*N)/,'The person’s inner life of thought, intention and feeling. The passage describes a belief, decision or response there.','Greek kardia / Hebrew lev');
    if(word==='hand'&&/\b(?:deliver|delivered|delivereth|saved|rescue|rescued)\b/i.test(before)&&/\b(?:into|from|out of) (?:the |thine? |his |their |my |your )?$/i.test(before)) return sense(['H3027','G5495'],/^(?:N-|H(?:[^/]+\/)*N)/,'Power or control. Being delivered into or out of a hand means coming under or escaping someone’s control.','Hebrew yad / Greek cheir');
    if(word==='walk'&&letters&&/^\s+(?:in\s+(?:love|the Spirit|truth|wisdom)|by faith|worthy)\b/i.test(after)) return sense(['G4043'],verb,'To conduct your life in the way named next. Walking is an image for everyday behavior here.','Greek peripateo','verb');
    if(word==='flesh'&&book==='galatians'&&study.chapter===5&&[16,17,19,24].includes(study.verse)) return sense(['G4561'],noun,'Human desires that resist God’s Spirit. Paul contrasts their influence with life guided by the Spirit.','Greek sarx');
    if(/^lusts?$/.test(word)&&/\b(?:flesh|evil|worldly|war against|deceitful|ungodly)\b/i.test(text)) return sense(['G1939'],noun,'Harmful desires or cravings, identified here with conduct opposed to God’s way.','Greek epithymia');
    if(word==='fear'&&book==='proverbs'&&/^\s+of the LORD\b/.test(after)) return sense(['H3374'],hn,'Reverent respect for the LORD, presented here as the foundation of wisdom and right conduct.','Hebrew yirah');
    if(/^sins?$/.test(word)&&!/^\s+offerings?\b/i.test(after)&&/\b(?:forgiv|forgav|remission|confess|repent)\w*\b/i.test(text)) return sense(['G266','H2403'],/^(?:N-|H(?:[^/]+\/)*N)/,'Wrongdoing against God, considered here in connection with confession, repentance or forgiveness.','Greek hamartia / Hebrew chattath');
    if(word==='grace'&&letters&&/\bpeace\b/i.test(text)&&study.chapter===1&&study.verse<=7) return sense(['G5485'],noun,'God’s freely given favor and kindness, wished for the readers in this letter’s greeting.','Greek charis');
    if(word==='peace'&&letters&&/\bgrace\b/i.test(text)&&study.chapter===1&&study.verse<=7) return sense(['G1515'],noun,'Well-being and wholeness from God, wished for the readers alongside grace in the greeting.','Greek eirene');
    if(word==='faith'&&narrative&&/\b(?:made thee whole|saved thee|healed|healing)\b/i.test(text)) return sense(['G4102'],noun,'Trust in Jesus, described here in connection with a person’s healing or rescue.','Greek pistis');
    if(word==='blood'&&/^\s+of (?:Jesus|Christ|the Lamb)\b/.test(after)) return sense(['G129'],noun,'Jesus’ life given in death, expressed through the image of his blood in this passage.','Greek haima');
    if(word==='lamb'&&study.displayWord==='Lamb'&&book==='revelation') return sense(['G721'],noun,'The title used for Jesus in this vision, portraying him as the sacrificial Lamb.','Greek arnion');
    if(word==='sealed'&&book==='revelation'&&study.chapter===7&&study.verse<=8) return sense(['G4972'],verb,'Marked with a seal identifying them as God’s servants.','Greek sphragizo','verb');
    if(word==='suburbs'&&/^(?:numbers|joshua|1-chronicles)$/.test(book)&&/\b(?:cities|city|cattle|fields)\b/i.test(text)) return sense(['H4054'],hn,'Open land around the town, set aside for pasture and livestock.','Hebrew migrash');
    if(word==='cloke'&&book==='2-timothy'&&study.chapter===4&&study.verse===13) return sense(['G5341'],noun,'An outer garment. Paul asks Timothy to bring the one he left at Troas.','Greek phailones');
    if(word==='listen'&&book==='isaiah'&&study.chapter===49&&study.verse===1) return sense(['H8085'],hv,'Pay attention to what the speaker is about to say. The command addresses people in the distant coastlands.','Hebrew shama','verb');
    if(word==='loving'&&book==='isaiah'&&study.chapter===56&&study.verse===10) return sense(['H157'],hv,'Fond of sleeping. The passage uses this to describe Israel’s inattentive watchmen.','Hebrew ahav','verb');
    if(word==='loving'&&book==='proverbs'&&study.chapter===5&&study.verse===19) return sense(['H158'],hn,'Lovely or dear. The doe is an image for the wife whose love the reader is urged to cherish.','Hebrew ahavim','adjective');
    if(word==='loving'&&book==='proverbs'&&study.chapter===22&&study.verse===1) return sense(['H2896'],/^HA/,'Good or kind. The proverb says that enjoying others’ goodwill is worth more than riches.','Hebrew tov','adjective');
    if(word==='news'&&book==='proverbs'&&study.chapter===25&&study.verse===25) return sense(['H8052'],hn,'A report from far away. The proverb compares the welcome report to refreshing water.','Hebrew shemuah');
    if(word==='brothers'&&book==='numbers'&&study.chapter===36&&study.verse===11) return sense(['H1730'],hn,'The women’s paternal uncles, whose sons they married.','Hebrew dod');
    if(word==='its'&&book==='leviticus'&&study.chapter===25&&study.verse===5&&/^\s+own accord\b/i.test(after))
      return sense(['H5599'],hn,'Of its own accord means without being sown. The whole phrase describes crops growing from seed left after an earlier harvest.','Hebrew safiach','phrase');
    if(/^words?$/.test(word)&&/^\s+of (?:God|the Lord)\b/.test(after)) return sense(['G3056','G4487','H1697'],/^(?:N-|H(?:[^/]+\/)*N)/,'A message or utterance attributed to God. The phrase identifies the source of what is spoken.','Greek logos / rhema; Hebrew dabar');
    if(word==='seed'&&book==='genesis'&&[12,13,15,17,22,24,26,28].includes(study.chapter)&&/\b(?:covenant|multiply|stars|nations|number)\b/i.test(text)) return sense(['H2233'],hn,'Descendants. God’s promise concerns the family and people who will come from the person addressed.','Hebrew zera');
    if(study.displayWord==='LORD'){
      if(/\b(?:name|voice) of the\s*$/i.test(before)) return sense(['H3068'],hn,'YHWH, the personal name of Israel’s God. The surrounding phrase refers to his name or his voice.','Hebrew YHWH','proper noun');
      if(/^\s+(?:said|spake|commanded|called)\b/i.test(after)) return sense(['H3068'],hn,'YHWH, Israel’s God, identified as the speaker who gives the words or instructions.','Hebrew YHWH','proper noun');
      if(/\bbefore the\s*$/i.test(before)&&/\b(?:offer\w*|altar|tabernacle|sanctuary|priest|incense)\b/i.test(text))
        return sense(['H3068'],hn,'YHWH, the God before whom this act of worship takes place.','Hebrew YHWH','proper noun');
    }
    if(word==='land'&&/^\s+of (?:Egypt|Canaan|Israel|Moab|Judah|Edom|Goshen|Gilead|Benjamin|Midian|Assyria|Shinar|the Philistines)\b/.test(after))
      return sense(['H776'],hn,'The territory of the country or people named next.','Hebrew erets');
    if(word==='egypt'&&/\bland of\s*$/i.test(before))
      return sense(['H4714'],hn,'The country of Egypt, where the passage places the events or people it describes.','Hebrew mitsrayim','proper noun');
    if(word==='egypt'&&/\b(?:out of|up from|down into|go into|return to|back to)\s*$/i.test(before)&&!/^\s+and\b/i.test(after))
      return sense(['H4714'],hn,'Egypt as the place people leave or travel to in this account.','Hebrew mitsrayim','proper noun');
    if(word==='children'&&/^\s+of Israel\b/.test(after))
      return sense(['H1121'],/^H(?:[^/]+\/)*N[^/]*p/,'The Israelite people, described as the descendants of Israel.','Hebrew ben');
    if(word==='house'&&/^\s+of (?:Israel|Jacob)\b/.test(after))
      return sense(['H1004'],hn,'The family or people descended from Israel, also called Jacob.','Hebrew bayith');
    if(word==='house'&&/^\s+of David\b/.test(after)&&/\b(?:throne|reign|kingdom|kings|family|seed|key)\b/i.test(text))
      return sense(['H1004'],hn,'David’s royal household or family line.','Hebrew bayith');
    if(word==='king'&&/^\s+of (?:Israel|Judah|Egypt|Moab|Edom|Syria|Assyria|Babylon|Persia)\b/.test(after))
      return sense(['H4428'],hn,'The ruler of the kingdom named next.','Hebrew melek');
    if(word==='altar'&&/^\s+of (?:the )?burnt offerings?\b/i.test(after))
      return sense(['H4196'],hn,'The altar on which offerings were burned in worship.','Hebrew mizbeach');
    if(word==='altar'&&/^\s+of (?:sweet )?incense\b/i.test(after))
      return sense(['H4196'],hn,'The altar on which incense was burned as part of worship.','Hebrew mizbeach');
    if(word==='altar'&&/\b(?:sacrifice|offer(?:ing|ed)|blood|priest|incense)\b/i.test(text)&&
      /\b(?:(?:upon|on|before|from|at|unto|about) (?:the |this )?|the horns of the )$/i.test(before))
      return sense(['H4196'],hn,'A structure used in worship. The passage describes a ritual on or near it.','Hebrew mizbeach');
    if(word==='holy'&&/^\s+(?:place|things?|garments?|vessels?|offerings?)\b/i.test(after)&&
      /\b(?:altar|priest|tabernacle|sanctuary|offer\w*|temple|incense|Aaron)\b/i.test(text))
      return sense(['H6944','H6918'],/^H(?:[^/]+\/)*[NA]/,'Set apart for worship or for use in God’s sanctuary.','Hebrew qodesh / qadash');
    if(word==='covenant'&&/\b(?:the LORD|God)\b/.test(text)&&
      /\b(?:make|made|establish\w*|keep\w*|remember\w*) (?:\w+ ){0,4}(?:a |the |his |my )$/i.test(before))
      return sense(['H1285'],hn,'A solemn commitment between God and the people named in the passage.','Hebrew berith');
    if(/^statutes?$/.test(word)&&['exodus','leviticus','numbers','deuteronomy','joshua','1-kings','2-kings','psalms','ezekiel'].includes(book)&&
      /\b(?:keep|kept|walk|command\w*|judgments|ordinances|law)\b/i.test(text))
      return sense(['H2706','H2708'],hn,'Prescribed laws or requirements that the passage calls people to follow.','Hebrew choq / chuqqah');
    if(word==='charge'&&/\b(?:keep|kept|keeping) (?:the |my |his |their )?$/i.test(before)&&
      /\b(?:priest|tabernacle|sanctuary|Levites|Aaron|sons)\b/i.test(text))
      return sense(['H4931'],hn,'The duty entrusted to the people responsible for worship or the sanctuary.','Hebrew mishmereth');
    if(word==='neighbour'&&['exodus','leviticus','deuteronomy'].includes(book)&&/\b(?:thy|his)\s*$/i.test(before))
      return sense(['H7453'],hn,'Another person in the community, whose interests or conduct the command addresses.','Hebrew rea');
    if(/^commandments?$/.test(word)&&/\b(?:LORD|God)\b/.test(text)&&
      /\b(?:keep\w*|command\w*|commanded|obey\w*|statutes|law)\b/i.test(text))
      return sense(['H4687'],hn,'Instructions given by God that the people are expected to follow.','Hebrew mitswah');
    if(word==='justified'&&letters&&/\b(?:faith|believ\w*|grace)\b/i.test(text))
      return sense(['G1344'],verb,'Declared righteous before God. The passage relates that standing to faith or grace.','Greek dikaioo','verb');
    if(word==='gentiles'&&narrative&&/\b(?:Jews?|Israel|circumcis\w*|gospel|preach\w*)\b/i.test(text))
      return sense(['G1484'],noun,'People from nations outside Israel. The word identifies them by their relation to Israel and the Jewish people in this account.','Greek ethnos');
    if(word==='israel'&&/\b(?:king|kingdom) of\s*$/i.test(before))
      return sense(['H3478'],hn,'Israel as the kingdom ruled by the king named or described in this passage.','Hebrew yisrael','proper noun');
    if(word==='judah'&&/\b(?:king|kingdom) of\s*$/i.test(before))
      return sense(['H3063'],hn,'Judah as the kingdom ruled by the king named or described in this passage.','Hebrew yehudah','proper noun');
    if(word==='judah'&&/\b(?:cities|land|territory|borders?) of\s*$/i.test(before))
      return sense(['H3063'],hn,'The territory of Judah, referred to here by its towns, land or boundaries.','Hebrew yehudah','proper noun');
    if(word==='david'&&/^(?:1-samuel|2-samuel|1-kings|1-chronicles)$/.test(book)&&
      /^\s+(?:said|answered|spake|sent|went|came|commanded|called|gathered)\b/i.test(after))
      return sense(['H1732'],hn,'David, the Israelite leader whose speech or action the account describes next.','Hebrew david','proper noun');
    if(word==='moses'&&/\b(?:law|hand) of\s*$/i.test(before)&&history)
      return sense(['H4872'],hn,'Moses, the leader through whom these laws or instructions were handed down.','Hebrew mosheh','proper noun');
    if(word==='pharaoh'&&['genesis','exodus'].includes(book)&&
      (/^\s+(?:said|answered|spake|commanded|called|sent|hardened)\b/i.test(after)||/\b(?:the house of|before|unto)\s*$/i.test(before)))
      return sense(['H6547'],hn,'Pharaoh, the title of the Egyptian ruler in this account.','Hebrew paroh','proper noun');
    if(/^priests?$/.test(word)&&/\b(?:Aaron|altar|sacrifice|incense|tabernacle|sanctuary|holy things)\b/i.test(text))
      return sense(['H3548'],hn,'A priest responsible for the worship duties described in the passage.','Hebrew kohen');
    if(word==='priest'&&/\bhigh\s*$/i.test(before)&&narrative)
      return sense(['G749'],noun,'The senior priest in charge of the Jewish priesthood.','Greek archiereus');
    if(word==='priests'&&/\bchief\s*$/i.test(before)&&narrative)
      return sense(['G749'],noun,'The leading Jewish priests who held religious authority in this account.','Greek archiereus');
    if(/^offering(s)?$/.test(word)){
      if(/\bburnt\s*$/i.test(before))return sense(['H5930'],hn,'An offering burned on the altar.','Hebrew olah');
      if(/\bmeat\s*$/i.test(before)&&/^(?:exodus|leviticus|numbers|ezekiel)$/.test(book))
        return sense(['H4503'],hn,'An offering of grain or flour brought for worship. In this expression meat refers to food.','Hebrew minchah');
      if(/\bsin\s*$/i.test(before))return sense(['H2403'],hn,'A ritual offering brought in response to sin or to restore ritual purity.','Hebrew chattath');
      if(/\btrespass\s*$/i.test(before))return sense(['H817'],hn,'An offering made in response to guilt or a wrong that called for amends.','Hebrew asham');
    }
    if(word==='hosts'&&/\bLORD of\s*$/.test(before))
      return sense(['H6635'],hn,'Armies or organized forces. The title presents YHWH as their ruler.','Hebrew tsaba');
    if(word==='levites'&&/\b(?:priest|tabernacle|sanctuary|temple|offering|service|Aaron)\w*\b/i.test(text))
      return sense(['H3881'],hn,'People of the tribe of Levi, described here in connection with worship and its duties.','Hebrew leviim','proper noun');
    if(/^servants?$/.test(word)&&/^\s+of the LORD\b/.test(after))
      return sense(['H5650'],hn,'A person who serves YHWH and acts under his authority.','Hebrew ebed');
    if(word==='way'&&/^\s+of the LORD\b/.test(after)&&/\b(?:keep\w*|walk\w*|judgment|righteous\w*|justice)\b/i.test(text))
      return sense(['H1870'],hn,'The way of living that YHWH calls people to follow.','Hebrew derek');
    if(word==='silver'&&/\b(?:shekels? of|talents? of|pieces of)\s*$/i.test(before))
      return sense(['H3701'],hn,'Silver treated as a measured payment or amount of wealth here.','Hebrew keseph');
    if(word==='gold'&&/\b(?:shekels? of|talents? of|wedge of)\s*$/i.test(before))
      return sense(['H2091'],hn,'Gold measured or counted as wealth in the passage.','Hebrew zahab');
    if(word==='name'&&/\bin the\s*$/i.test(before)&&/^\s+of (?:Jesus|Christ Jesus)\b/.test(after)&&
      /\b(?:baptiz\w*|command\w*|healed|healing|rise|walk)\b/i.test(text))
      return sense(['G3686'],noun,'The authority of Jesus, invoked for the action described in the passage.','Greek onoma');
    if(word==='life'&&/\b(?:eternal|everlasting)\s*$/i.test(before))
      return sense(['G2222'],noun,'The enduring life God gives or promises, described here as eternal.','Greek zoe');
    if(word==='parable'&&/\b(?:spake|speak\w*|hear|heard|said|expound\w*|understand\w*)\b/i.test(text)&&narrative)
      return sense(['G3850'],noun,'A story or comparison used to teach a point. The account refers to that teaching here.','Greek parabole');
    if(word==='sabbath'&&narrative&&!(book==='john'&&study.chapter===19)&&
      /\b(?:synagogue|work|heal\w*|rest|lawful)\b/i.test(text))
      return sense(['G4521'],noun,'The Jewish Sabbath, the day set aside for rest and worship.','Greek sabbaton');
    if(/^believ(?:e|ed|eth)$/.test(word)&&/^\s+(?:on|in) (?:the Lord Jesus|Jesus|Christ)\b/i.test(after))
      return sense(['G4100'],verb,'To put trust in Jesus, who is named as the object of belief.','Greek pisteuo','verb');
    return null;
  }

  function kjvPassageDefinition(study,records,alignment){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var text=study.verseText,before=text.slice(0,study.englishStart),after=text.slice(study.englishEnd);
    var word=study.displayWord.toLowerCase(),book=study.bookId;
    var phrase=before+'|'+after,hn=/^H(?:[^/]+\/)*N/,hv=/^H(?:[^/]+\/)*V/,gn=/^N-/,gv=/^V-/;
    var owners=new Set(matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd}).flatMap(g=>g.original));
    function sense(id,morph,definition,label,pos){
      return records.some(r=>r.status==='authoritative'&&owners.has(r.panelTokenIndex??r.tokenIndex)&&
        r.strongsNumber===id&&morph.test(r.morphology))
        ?{partOfSpeech:pos||'noun',definition:definition,source:'Scripture context · '+label+' ('+id+')'}:null;
    }
    switch(word){
      case 'came':
      case 'pass':
        if(/\b(?:it \| to pass|it came to \|)/i.test(phrase))
          return sense('H1961',hv,'It happened. This expression introduces an event or the circumstances surrounding it.','Hebrew hayah','verb');
        break;
      case 'behold':
        if(/\b(?:said|saith|answered|spake|saying)\b/i.test(before)&&/^[,:]?\s+\p{L}/u.test(after))
          return sense('H2009',/^H(?:[^/]+\/)*Tm/,'Look or pay attention. The speaker calls attention to what follows.','Hebrew hinneh','interjection');
        if(/^[,:]?\s+(?:I|we)\s+(?:will|am|are|have)\b/i.test(after))
          return sense('H2009',/^H(?:[^/]+\/)*Tm/,'Take notice. The speaker emphasizes the announcement about to follow.','Hebrew hinneh','interjection');
        if(/(?:^|[,:;])\s*(?:and,?\s+)?\|,?\s+(?:there|a|an|the)\b/i.test(phrase))
          return sense('H2009',/^H(?:[^/]+\/)*Tm/,'Look. The narrator draws attention to the person, object or development introduced next.','Hebrew hinneh','interjection');
        break;
      case 'hand':
      case 'hands':
        if(/\b(?:deliver\w*|rescu\w*|sav\w*|redeem\w*)\b[^;:.!?]*\b(?:out of|from) (?:the |his |their |thine )\|/i.test(phrase))
          return sense('H3027',hn,'The power or control of the person or people from whom someone is rescued.','Hebrew yad');
        if(/\b(?:deliver\w*|giv\w*|gave|given)\b[^;:.!?]*\binto (?:the |his |their |thine |thy |mine )\|/i.test(phrase))
          return sense('H3027',hn,'The custody or control of the person who receives someone or something.','Hebrew yad');
        if(/\b(?:stretch\w*|lift\w*|put|lay|laid) (?:forth |out |up )?(?:his |her |their |thy |thine |my |mine |your |both )\|/i.test(phrase))
          return sense('H3027',hn,'The physical hand or hands used in the action described here.','Hebrew yad');
        if(/\bby the \| of (?:Moses|Aaron|Joshua|Samuel|Elijah|Elisha|Jeremiah|the prophets?)\b/i.test(phrase))
          return sense('H3027',hn,'Through the person named next, who carried out or delivered what is described.','Hebrew yad');
        break;
      case 'face':
        if(/\bfrom the \| of (?:the earth|the ground|the land|the deep|the waters)\b/i.test(phrase)||
          /\b(?:upon|over|on) the \| of (?:the earth|the ground|the land|the deep|the waters)\b/i.test(phrase))
          return sense('H6440',hn,'The surface of the land or water named next.','Hebrew panim');
        if(/\b(?:hide\w*|hid|hiding) (?:his |thy |thine |my |their )\|\s+from\b/i.test(phrase)&&/\b(?:God|LORD)\b/.test(text))
          return sense('H6440',hn,'God’s presence or attention. Hiding the face pictures withdrawing favor or help.','Hebrew panim');
        if(/\b(?:fell|bowed) (?:down )?(?:on|upon) (?:his |her |their )\|/i.test(phrase))
          return sense('H6440',hn,'The physical face. The person bows or falls down toward the ground.','Hebrew panim');
        break;
      case 'faceward':
        if(/\|\s+(?:toward|against)\b/i.test(phrase))
          return sense('H6440',hn,'Facing in the direction named next.','Hebrew panim','adverb');
        break;
      case 'heart':
        if(/\b(?:harden\w*|hardness of)\b[^;:.!?]*\b(?:his|their|your|Pharaoh’s|Pharaoh's) \|/i.test(phrase))
          return sense('H3820',hn,'The person’s inner will. A hardened heart is a stubborn refusal to listen or change.','Hebrew leb')||
            sense('H3824',hn,'The person’s inner will. A hardened heart is a stubborn refusal to listen or change.','Hebrew lebab')||
            sense('G2588',gn,'The person’s inner will. Hardness of heart is a stubborn refusal to listen or change.','Greek kardia');
        if(/\b(?:said|say|sayest|think\w*|thought|consider\w*|ponder\w*) (?:\w+ ){0,3}in (?:his|her|their|thy|my|mine|thine|your) \|/i.test(phrase))
          return sense('H3820',hn,'The inner mind, where the person thinks or speaks privately.','Hebrew leb')||
            sense('H3824',hn,'The inner mind, where the person thinks or speaks privately.','Hebrew lebab')||
            sense('G2588',gn,'The inner mind, where the person thinks or speaks privately.','Greek kardia');
        if(/\b(?:with|from) (?:all |the whole of )?(?:thy |thine |my |mine |his |her |your |their )whole \|/i.test(phrase)||
          /\bwith all (?:thy|thine|my|mine|his|her|your|their) \|/i.test(phrase))
          return sense('H3820',hn,'The whole inner self. The phrase describes acting with complete devotion or resolve.','Hebrew leb')||
            sense('H3824',hn,'The whole inner self. The phrase describes acting with complete devotion or resolve.','Hebrew lebab')||
            sense('G2588',gn,'The whole inner self. The phrase describes acting with complete devotion or resolve.','Greek kardia');
        break;
      case 'soul':
        if(/\b(?:save\w*|saved|deliver\w*|redeem\w*|keep\w*|preserv\w*) (?:\w+ ){0,2}(?:my|mine|his|her|thy|thine|their) \| (?:from death|from the grave|from the pit)\b/i.test(phrase))
          return sense('H5315',hn,'The person’s life, spoken of as being saved from death or the grave.','Hebrew nephesh');
        break;
      case 'souls':
        if(/\b(?:all the|\w+ score|\w+ hundred|about \w+|\w+ and \w+) \|\s*(?:that|were|\.|,|;|$)/i.test(phrase)&&
          /\b(?:came|added|number|persons|house|ship)\b/i.test(text))
          return sense('H5315',hn,'Individual people counted in the group described here.','Hebrew nephesh')||
            sense('G5590',gn,'Individual people counted in the group described here.','Greek psyche');
        break;
      case 'flesh':
        if(/\b(?:all|any|no|every) \|/i.test(phrase)&&/\b(?:breath|creatures?|living|beast|died|earth|destroy)\b/i.test(text))
          return sense('H1320',hn,'Living creatures viewed as mortal beings. The context determines which creatures are included.','Hebrew basar');
        if(/\b(?:bone|bones) (?:of \w+ bones )?and (?:the |my |his |thy |your |our )?\|/i.test(phrase))
          return sense('H1320',hn,'Shared flesh and bone. In this expression, the people claim a close family relationship.','Hebrew basar');
        if(/\b(?:of|according to) the \|/i.test(phrase)&&/\b(?:seed|David|kinsmen|kindred|born)\b/i.test(text))
          return sense('G4561',gn,'Human descent or family relationship, as described in the surrounding words.','Greek sarx');
        break;
      case 'word':
        if(/\| of the LORD\b/.test(phrase)&&/\b(?:came|heard|hear|spoken|spake|sent)\b/i.test(text))
          return sense('H1697',hn,'The message spoken by YHWH. The passage describes its delivery or calls people to hear it.','Hebrew dabar');
        if(/\| of (?:this|thy|the) (?:covenant|law)\b/i.test(phrase))
          return sense('H1697',hn,'An instruction or stated requirement of the law or covenant.','Hebrew dabar');
        break;
      case 'words':
        if(/\b(?:all the |these |the )\| of (?:this|thy|the) (?:covenant|law)\b/i.test(phrase))
          return sense('H1697',hn,'The instructions and requirements stated in the law or covenant.','Hebrew dabar');
        break;
      case 'name':
        if(/\b(?:called|call) (?:his|her|the|their) \|\s+\p{Lu}/u.test(phrase))
          return sense('H8034',hn,'The name given to the person or place in this account.','Hebrew shem')||
            sense('G3686',gn,'The name given to the person or place in this account.','Greek onoma');
        if(/\b(?:call\w*|called) (?:\w+ ){0,3}upon the \| of the LORD\b/.test(phrase))
          return sense('H8034',hn,'YHWH’s personal name, invoked by those who call on him.','Hebrew shem');
        break;
      case 'lord':
        if(study.displayWord!=='LORD'&&/\bmy \| the king\b/i.test(phrase))
          return sense('H113',hn,'A respectful title used by someone addressing or speaking about the king.','Hebrew adon');
        break;
      case 'father':
        if(/\b(?:house|houses) of (?:his|their|thy|your) \|/i.test(phrase))
          return sense('H1',hn,'The ancestor whose family household or line is named here.','Hebrew ab');
        if(/\b(?:Abraham|Isaac|Jacob|David)[, ]+ (?:our|thy|your|his) \|/i.test(phrase))
          return sense('H1',hn,'The named ancestor of the family or people in view.','Hebrew ab')||
            sense('G3962',gn,'The named ancestor of the family or people in view.','Greek pater');
        break;
      case 'fathers':
        if(/\b(?:gathered unto|slept with|sleep with|sepulchres? of) (?:his|thy|thine|my|their|our) \|/i.test(phrase))
          return sense('H1',hn,'The person’s ancestors. The passage uses the expression when speaking about death or burial.','Hebrew ab');
        if(/\b(?:the God|the LORD God) of (?:your|our|their|thy) \|/i.test(phrase))
          return sense('H1',hn,'The generations of ancestors who came before the people addressed.','Hebrew ab')||
            sense('G3962',gn,'The generations of ancestors who came before the people addressed.','Greek pater');
        break;
      case 'servant':
      case 'servants':
        if(/\| of (?:the king|Pharaoh|king David)\b/i.test(phrase)||
          /\bthe king['’]s \|/i.test(phrase))
          return sense('H5650',hn,'People in the ruler’s service who act under the ruler’s authority.','Hebrew ebed');
        if(/\b(?:buy|bought|sell|sold|bond|bondmen|bondmaids|bondwoman)\b/i.test(text)&&
          /\b(?:man|maid|men|maidservants?|masters?|servants?)\b/i.test(text)&&/\b(?:my|his|a|the|thy|your) \|/i.test(phrase))
          return sense('H5650',hn,'A person held in servitude in the household or transaction described here.','Hebrew ebed');
        break;
      case 'house':
        if(/\| of the LORD\b/.test(phrase)&&/\b(?:build\w*|built|enter\w*|priest\w*|temple|altar|worship\w*|vessels?)\b/i.test(text))
          return sense('H1004',hn,'The sanctuary or temple used for worship of YHWH.','Hebrew bayith');
        if(/\b(?:went|came|enter\w*|returned) (?:in|into|to|unto) (?:the |his |her |their |thy |my )\|\s*(?:[,.;:]|$)/i.test(phrase))
          return sense('H1004',hn,'A dwelling that someone enters or returns to in the account.','Hebrew bayith')||
            sense('G3624',gn,'A dwelling that someone enters or returns to in the account.','Greek oikos');
        break;
      case 'city':
        if(/\b(?:gates?|walls?) of (?:the|this|their) \|/i.test(phrase))
          return sense('H5892',hn,'A town or city described here by its walls or gates.','Hebrew ir')||
            sense('G4172',gn,'A town or city described here by its walls or gates.','Greek polis');
        break;
      case 'cities':
        if(/\| of refuge\b/i.test(phrase))
          return sense('H5892',hn,'Towns set aside as places of protection for someone accused of causing a death.','Hebrew ir');
        break;
      case 'mount':
      case 'mountain':
        if(/\| (?:Sinai|Horeb|Zion|Sion|Seir|Carmel|Gilboa|Lebanon|of Olives)\b/.test(phrase))
          return sense('H2022',hn,'The mountain or highland named next, which identifies the location in the passage.','Hebrew har')||
            sense('G3735',gn,'The mountain or highland named next, which identifies the location in the passage.','Greek oros');
        break;
      case 'wilderness':
        if(/\| of (?:Sinai|Sin|Zin|Shur|Paran|Edom|Moab|Judah)\b/.test(phrase))
          return sense('H4057',hn,'The sparsely settled region named next. It identifies where the events take place.','Hebrew midbar');
        if(/\b(?:journey\w*|wander\w*|led|camp\w*|pitched|fled|went)\b[^;:.!?]*\b(?:through|into|in) (?:the|this) \|/i.test(phrase))
          return sense('H4057',hn,'An uncultivated region through which people travel or where they camp.','Hebrew midbar')||
            sense('G2048',/^A-/,'A sparsely settled place outside the towns where the action occurs.','Greek eremos');
        break;
      case 'heaven':
      case 'heavens':
        if(/\b(?:stars|host|fowls?|birds?) of (?:the )?\|/i.test(phrase))
          return sense('H8064',hn,'The sky, where the stars or birds named in the passage are seen.','Hebrew shamayim')||
            sense('G3772',gn,'The sky, where the stars or birds named in the passage are seen.','Greek ouranos');
        if(/\b(?:Father|God) (?:which art |which is |who is |is )?in \|/i.test(phrase))
          return sense('G3772',gn,'The heavenly realm from which God rules.','Greek ouranos');
        break;
      case 'peace':
        if(/\| offerings?\b/i.test(phrase))
          return sense('H8002',hn,'The kind of sacrificial offering associated with well-being or fellowship.','Hebrew shelem');
        if(/\b(?:go|went|send|sent|return\w*|depart\w*) (?:\w+ ){0,2}in \|/i.test(phrase))
          return sense('H7965',hn,'Well-being and safety wished for someone departing or returning.','Hebrew shalom')||
            sense('G1515',gn,'Well-being and safety wished for the person being sent on their way.','Greek eirene');
        break;
      case 'blood':
        if(/\b(?:sprinkl\w*|pour\w*|put|took|take\w*)\b[^;:.!?]*\b(?:the|of the) \|/i.test(phrase)&&
          /\b(?:altar|priest|atonement|sacrifice|offering|tabernacle|sanctuary)\b/i.test(text))
          return sense('H1818',hn,'Blood used in the act of worship or purification specified in the surrounding instructions.','Hebrew dam')||
            sense('G129',gn,'Blood used in the ritual described in the passage.','Greek haima');
        if(/\b(?:shed|shedding|sheddeth) (?:\w+ ){0,2}\|/i.test(phrase)&&/\b(?:innocent|guilt|slain|kill\w*|murder)\b/i.test(text))
          return sense('H1818',hn,'A life taken by violence. Shedding blood is a way of speaking about killing.','Hebrew dam');
        break;
      case 'world':
        if(/\| without end\b/i.test(phrase))
          return sense('G165',gn,'An age or duration. In this expression it means forever.','Greek aion');
        if(/\b(?:foundation|beginning|creation) of the \|/i.test(phrase))
          return sense('G2889',gn,'The created world, referred to here from its beginning.','Greek kosmos');
        if(/\b(?:this|present) \|/i.test(phrase)&&/\b(?:age|come|future|end|present|rulers?)\b/i.test(text))
          return sense('G165',gn,'The present age or era in which people live.','Greek aion');
        break;
      case 'spirit':
        if(/\| of (?:the LORD|the Lord|God)\b/.test(phrase)&&/\b(?:fell|came|upon|giv\w*|led|moved|filled|speak\w*)\b/i.test(text))
          return sense('H7307',hn,'God’s Spirit, active in the events or speech described in the passage.','Hebrew ruach')||
            sense('G4151',gn,'God’s Spirit, active in the events or speech described in the passage.','Greek pneuma');
        if(/\b(?:gave|give|giveth|giving) up (?:his |the )\|/i.test(phrase))
          return sense('G4151',gn,'The life or spirit released at death.','Greek pneuma');
        break;
      case 'meat':
        if(/\| offerings?\b/i.test(phrase))
          return sense('H4503',hn,'Grain or flour brought as an offering. In this expression, meat means food.','Hebrew minchah');
        if(/\b(?:eat\w*|drink\w*|gave|give|food)\b/i.test(text))
          return sense('G1035',gn,'Food or something to eat in the situation described here.','Greek brosis')||
            sense('G1033',gn,'Food or something to eat in the situation described here.','Greek broma');
        break;
      case 'shewbread':
        if(/\b(?:table|priest|sanctuary|set|continually)\b/i.test(text))
          return sense('H3899',hn,'The bread set out on a table in the sanctuary as part of Israel’s worship.','Hebrew lechem')||
            sense('G740',gn,'The sacred bread set out before God in the sanctuary.','Greek artos');
        break;
      case 'conversation':
        if(/^(?:ephesians|1-timothy|hebrews|james|1-peter|2-peter)$/.test(book))
          return sense('G391',gn,'The way a person lives or conducts themselves.','Greek anastrophe');
        if(book==='philippians'&&study.chapter===3&&study.verse===20)
          return sense('G4175',gn,'Citizenship or belonging to a commonwealth, which Paul locates in heaven.','Greek politeuma');
        break;
      case 'prevent':
        if(book==='1-thessalonians'&&study.chapter===4&&study.verse===15)
          return sense('G5348',gv,'To precede or go ahead of. Paul says the living will not precede those who have died.','Greek phthano','verb');
        if(/\b(?:cried|cry|morning|dawning|prayer)\b/i.test(text))
          return sense('H6923',hv,'To meet or come before. The verse describes one action as preceding another.','Hebrew qadam','verb');
        break;
      case 'quick':
        if(/\b(?:the |both )\| and (?:the )?dead\b/i.test(phrase))
          return sense('G2198',gv,'People who are alive, in the expression “the quick and the dead”.','Greek zao','adjective');
        if(book==='hebrews'&&study.chapter===4&&study.verse===12)
          return sense('G2198',gv,'Living. Hebrews describes God’s word as alive and active.','Greek zao','adjective');
        break;
      case 'let':
        if(book==='2-thessalonians'&&study.chapter===2&&study.verse===7)
          return sense('G2722',gv,'To restrain or hold back. The passage speaks of someone presently restraining what is to come.','Greek katecho','verb');
        break;
    }
    return null;
  }

  var kjvDefinitionParts={
    hn:/^H(?:[^/]+\/)*N/,ha:/^H(?:[^/]+\/)*A/,hv:/^H(?:[^/]+\/)*V/,
    hp:/^H(?:[^/]+\/)*Np(?:\/|$)/,gn:/^N-/,ga:/^A-/,gv:/^V-/,
    an:/^A(?:[^/]+\/)*N/,av:/^A(?:[^/]+\/)*V/
  };
  // Each row requires a local English construction and a compatible native
  // owner of the selected word. The pipe marks the exact selection in context.
  var kjvDefinitionFrames={
    LORD:[
      [/^\|\s+(?:thy|your|our|their|my|his|the) God\b/, 'H3068','hp','YHWH','YHWH, the personal name of Israel’s God. The next words describe his relationship to the people in view.','proper noun'],
      [/^\|\s+of hosts\b/, 'H3068','hp','YHWH','YHWH, addressed or named as ruler of the heavenly armies.','proper noun'],
      [/^(?:before|unto|to|against|from) the \|\s*[,;:.]?\s*(?:$|and |that |for )/i,'H3068','hp','YHWH','YHWH, Israel’s God, to whom the action or statement is directed.','proper noun'],
      [/^(?:the )?(?:word|law|commandment|anger|glory|hand|house|ark|angel) of the \|/i,'H3068','hp','YHWH','YHWH, Israel’s God. The preceding expression identifies something or someone by its relationship to him.','proper noun']
    ],
    lord:[
      [/^(?:O |the )?\|\s+of heaven and earth\b/i,'G2962','gn','kyrios','The ruler of both heaven and earth. The title describes God’s authority.'],
      [/^(?:thy|his|her|their|my|our) \|\s+(?:the king|said|answered|commanded|hath commanded)\b/i,'H113','hn','adon','The person who has authority over the speaker or someone described here.'],
      [/^(?:the )?\|\s+(?:of the sabbath|also of the sabbath)\b/i,'G2962','gn','kyrios','The one who has authority over the Sabbath. Jesus uses the title of the Son of man.']
    ],
    God:[
      [/^\|\s+of (?:Israel|Jacob|Abraham|Isaac|David)\b/,'H430','hn','elohim','The God worshipped by the person or people named in the title.','proper noun'],
      [/^\|\s+of (?:Israel|Jacob|Abraham|Isaac|David)\b/,'G2316','gn','theos','The God worshipped by the person or people named in the title.','proper noun'],
      [/^(?:the )?\|\s+of heaven\b/i,'H430','hn','elohim','God, addressed or named as the ruler of heaven.','proper noun'],
      [/^(?:the )?\|\s+of heaven\b/i,'H426','an','elah','God, addressed or named as the ruler of heaven.','proper noun'],
      [/^(?:thy|your|our|their|my|his) \|/i,'H430','hn','elohim','God, described by his relationship to the person or community in view.','proper noun'],
      [/^(?:the )?\|\s+and Father of (?:our Lord|Jesus)\b/i,'G2316','gn','theos','God the Father, named in relation to Jesus Christ.','proper noun']
    ],
    god:[
      [/^(?:a|their|thy) \|\s+(?:of gold|of silver|of stone|of wood)\b/i,'H430','hn','elohim','An object made of the named material and treated as a deity.']
    ],
    man:[
      [/^(?:a|the) \|\s+of God\b/i,'H376','hn','ish','A person who serves as God’s messenger or representative.'],
      [/^(?:the )?Son of \|/,'G444','gn','anthropos','A human being. The title “Son of man” identifies Jesus in this passage.','noun',null,/^(?:matthew|mark|luke|john)$/],
      [/^son of \|/i,'H120','hn','adam','Human being. God addresses Ezekiel as “son of man.”','noun',null,/^ezekiel$/],
      [/^(?:every|any|each|no) \|\s+(?:among|upon|from|of|shall|that|who)\b/i,'H376','hn','ish','Each individual to whom the surrounding statement applies.'],
      [/^(?:young|old) \|/i,'H376','hn','ish','An adult male identified here by his stage of life.'],
      [/^(?:a|the) young \|/i,'H5288','hn','naar','A young male. The passage identifies him by his age or stage of life.']
    ],
    men:[
      [/^(?:of the |the |and |among the )?(?:mighty|valiant|armed) \|/i,'H1368','hn','gibbor','Warriors distinguished by strength or courage in the account.'],
      [/^(?:all |the |among )?(?:armed |fighting )?\|\s+of war\b/i,'H376','hn','ish','The men who serve as soldiers or go out to fight.'],
      [/^(?:the )?\|\s+of (?:the city|Israel|Judah|Benjamin|Gilead|Bethlehem)\b/i,'H376','hn','ish','The men belonging to the place or group named next.'],
      [/^(?:the )?\|\s+of (?:Athens|Israel|Galilee|Judaea)\b/i,'G435','gn','aner','The men whom the speaker addresses by their place or people of origin.']
    ],
    son:[
      [/^(?:the |a |his |thy |her )?\|\s+of (?:David|Jesse|Abraham|Isaac|Jacob|Aaron|Ner|Nun)\b/,'H1121','hn','ben','A son or descendant of the named ancestor. The phrase identifies a family line.'],
      [/^(?:the )?\|\s+of man\b/i,'G5207','gn','huios','Son. The expression identifies Jesus in this passage.','noun',null,/^(?:matthew|mark|luke|john)$/],
      [/^(?:the |a )?\|\s+of God\b/i,'G5207','gn','huios','Son. In this title the word expresses Jesus’ relationship to God.'],
      [/^\|\s+of man\b/i,'H1121','hn','ben','Son of a human being. The address emphasizes the prophet’s humanity.','noun',null,/^ezekiel$/]
    ],
    children:[
      [/^\|\s+of (?:men|man)\b/i,'H1121','hn','ben','Human beings, described collectively as the descendants of humanity.'],
      [/^\|\s+of (?:Ammon|Edom|Moab|Judah|Benjamin|Levi|Aaron|Reuben|Gad|Gershon|Kohath|Merari|Ephraim)\b/,'H1121','hn','ben','The people descended from the person or people named next.'],
      [/^\|\s+of (?:God|light|the resurrection)\b/i,'G5043','gn','teknon','People described as members of a family or as sharing the character named next.'],
      [/^(?:your|his|their|thy|my|our) \|.*\b(?:sons|daughters|wives|mothers|fathers)\b/i,'H1121','hn','ben','Children in the household or family described here.']
    ],
    house:[
      [/^\|\s+of (?:Aaron|Levi|Saul|Ahab|Joseph|Judah|Benjamin)\b/,'H1004','hn','bayith','The family or descendants of the person named next.'],
      [/^\|\s+of (?:God|the LORD)\b/,'H1004','hn','bayith','A place identified with God’s presence or worship in this passage.'],
      [/^\|\s+of (?:God|prayer)\b/,'G3624','gn','oikos','A place or community that belongs to God, as the surrounding passage describes.'],
      [/^(?:all |the whole )?(?:his|thy|your|their|my) \|/i,'H1004','hn','bayith','The household associated with the person named or referred to here.','noun',/\b(?:all|household|servants|family|fathers|wife|children)\b/i],
      [/^\|\s+of (?:bondage|prison)\b/i,'H1004','hn','bayith','The place or condition in which people were held as prisoners or forced to serve.']
    ],
    land:[
      [/^\|\s+(?:which|that)\s+(?:the LORD|I|he) (?:gave|give|giveth|sware|swore|promised)\b/,'H776','hn','erets','The territory given or promised to the people in this passage.'],
      [/^\|\s+of (?:your|their|our|thy) (?:fathers|enemies|captivity|nativity)\b/i,'H776','hn','erets','The territory or homeland associated with the people and events named next.'],
      [/^(?:the|his|your|their|thy) \|\s+(?:shall |did )?(?:yield|bring forth|gave|produce)\b/i,'H776','hn','erets','The cultivated ground, described by what it produces.'],
      [/^(?:the )?(?:face|fruit|corn|increase) of the \|/i,'H776','hn','erets','The ground or territory whose surface or produce is in view.']
    ],
    hand:[
      [/^(?:put|laid|lay|laying) (?:forth )?(?:his|her|thy|your|my) \|\s+(?:upon|on|to)\b/i,'H3027','hn','yad','The physical hand used to touch, reach or carry out the action described.'],
      [/^(?:the )?\|\s+of the LORD\b/,'H3027','hn','yad','YHWH’s power made active in the events described here.','noun',/\b(?:upon|against|heavy|strong|stretched|was)\b/i],
      [/^(?:a|the|his) \|\s+(?:against|of) (?:them|him|his enemies)\b/i,'H3027','hn','yad','Power or action directed against the person or people named next.'],
      [/^(?:at|on|upon|by) (?:the |his |thy |your |my )?(?:right|left) \|/i,'H3027','hn','yad','The right or left side, identified by the hand on that side.'],
      [/^(?:the )?\|\s+of (?:the Lord|God)\b/,'G5495','gn','cheir','God’s active power or help, pictured here as his hand.','noun',/\b(?:with|against|deliver|mighty|power)\b/i]
    ],
    hands:[
      [/^(?:washed?|wash) (?:their|his|her|my|your|thy) \|/i,'H3027','hn','yad','Physical hands, washed either for cleanliness or as part of the action described.'],
      [/^(?:lifted|lift|spread|stretched) (?:up |forth |out )?(?:their|his|her|my|your|thy) \|\s+(?:unto|toward|to)\b/i,'H3027','hn','yad','Hands raised or spread as a bodily gesture of prayer or appeal.','noun',/\b(?:LORD|God|heaven|sanctuary|pray)\b/],
      [/^(?:the work|the works) of (?:their|his|her|my|your|thy) \|/i,'H3027','hn','yad','What a person has made or done. The hands represent the maker’s work.'],
      [/^(?:lay|laid|laying|put) (?:their|his|your) \|\s+on\b/i,'G5495','gn','cheir','The actual hands used to touch the person in this action.']
    ],
    face:[
      [/^(?:set|turned|turn) (?:his|her|thy|your|my) \|\s+(?:toward|to|against)\b/i,'H6440','hn','panim','The direction a person turns or looks. Setting the face can express deliberate intent.'],
      [/^(?:the )?\|\s+of the LORD\b/,'H6440','hn','panim','YHWH’s presence or attention, described in personal terms.'],
      [/^(?:fell|fall) (?:upon|on) (?:his|their) \|/i,'G4383','gn','prosopon','The person’s physical face. Falling on it describes bowing down.'],
      [/^\|\s+to face\b/i,'H6440','hn','panim','In person, as when two people meet or speak directly.']
    ],
    heart:[
      [/^(?:with|in) (?:all |their |his |her |my |your |thy )*(?:clean|pure|upright|perfect|single) \|/i,'H3820','hn','leb','The inner will and motives. The description concerns a person’s intentions.'],
      [/^(?:with|in) (?:all |their |his |her |my |your |thy )*(?:clean|pure|upright|perfect|single) \|/i,'H3824','hn','lebab','The inner will and motives. The description concerns a person’s intentions.'],
      [/^(?:in|with|of) (?:a |the |their |his |her |my |your |thy )*(?:pure|clean|good|honest) \|/i,'G2588','gn','kardia','The inner life where a person’s intentions and desires are formed.'],
      [/^(?:after|according to) (?:his|my|thine|thy|your) (?:own )?\|/i,'H3820','hn','leb','The person’s own intentions or desires, which direct the action.']
    ],
    spirit:[
      [/^\|\s+of the LORD\b/,'H7307','hn','ruach','YHWH’s Spirit, through whom divine power or direction is expressed in this passage.','noun',/\b(?:came|upon|moved|carried|took|speak|spake|gave)\b/i],
      [/^(?:the |an )?(?:evil|unclean|dumb|foul) \|/i,'G4151','gn','pneuma','A spirit described as hostile or harmful in the account.'],
      [/^(?:my|his|her|their|your) \|\s+(?:was |is )?(?:troubled|broken|faint|revived|rejoic\w*)\b/i,'H7307','hn','ruach','The inner life of the person, affected by the distress or renewal described here.'],
      [/^(?:the |a )?\|\s+of (?:wisdom|understanding|counsel|knowledge|grace)\b/i,'H7307','hn','ruach','A God-given disposition or ability identified by the quality named next.']
    ],
    soul:[
      [/^(?:my|his|thy|your|their) \|\s+(?:shall |doth |is )?(?:thirst\w*|long\w*|desir\w*)\b/i,'H5315','hn','nephesh','The whole person’s inner longing, described as thirst or desire.'],
      [/^(?:the |a |every )?\|\s+that (?:eat\w*|touch\w*|sin\w*|doeth|work\w*|offer\w*)\b/i,'H5315','hn','nephesh','The individual person to whom the command or consequence applies.'],
      [/^(?:lose|save|destroy) (?:his |their |your |thy |the )\|/i,'G5590','gn','psyche','The person’s life or self, spoken of as lost, saved or destroyed.']
    ],
    life:[
      [/^(?:his|her|my|thy|their|your) \|\s+(?:from death|for a prey|into (?:his|their) hand)\b/i,'H5315','hn','nephesh','The person’s physical life, threatened or preserved in the events described.'],
      [/^(?:the )?\|\s+of (?:the )?flesh\b/i,'H5315','hn','nephesh','The life of a living creature, which this passage associates with its blood.'],
      [/^(?:the )?(?:book|tree|water|crown|bread) of (?:the )?\|/i,'G2222','gn','zoe','Life from God, pictured through the image named immediately before it.'],
      [/^(?:the )?\|\s+of (?:faith|the world to come)\b/i,'G2222','gn','zoe','The life described in relation to faith or the age to come.']
    ],
    death:[
      [/^(?:put|condemn\w*|sentenc\w*|worthy) (?:him |them |her |to be )?(?:to |of )\|/i,'H4194','hn','maveth','Death as the penalty in a legal or judicial sentence.'],
      [/^(?:put|condemn\w*|sentenc\w*|worthy) (?:him |them |her |to be )?(?:to |of )\|/i,'G2288','gn','thanatos','Death as the penalty in a legal or judicial sentence.'],
      [/^(?:the )?second \|/i,'G2288','gn','thanatos','The final judgment called the “second death” in this vision.'],
      [/^(?:the )?\|\s+of (?:his|her|their|my|thy) (?:father|mother|son|daughter|husband|wife)\b/i,'H4194','hn','maveth','The end of the earthly life of the family member named next.']
    ],
    word:[
      [/^(?:the |this )?\|\s+of (?:the gospel|truth|reconciliation|salvation)\b/i,'G3056','gn','logos','The message identified by the term that follows.'],
      [/^(?:the |this )?\|\s+of (?:the Lord|God)\b/,'G3056','gn','logos','The message that comes from God.','noun',/\b(?:preach\w*|speak\w*|spake|hear\w*|receiv\w*|publish\w*|spread)\b/i],
      [/^\|\s+of (?:a |the )?king\b/i,'H1697','hn','dabar','The command or stated decision of the king.']
    ],
    faith:[
      [/^(?:by|through|of) \|/i,'G4102','gn','pistis','Trust in God or Christ, described here as the basis for the action or standing in view.','noun',/\b(?:justif\w*|grace|righteousness|saved|salvation)\b/i],
      [/^\|\s+(?:toward|in|on) (?:our Lord|the Lord|Christ|Jesus|God)\b/i,'G4102','gn','pistis','Trust directed toward God or Christ, as specified in this passage.'],
      [/^(?:the )?\|\s+(?:which was once delivered|of the gospel)\b/i,'G4102','gn','pistis','The shared teaching believed and handed on by the community.'],
      [/^(?:thy|your|his|her) \|\s+(?:hath |has )made (?:thee|you|him|her) whole\b/i,'G4102','gn','pistis','Trust shown by the person who sought healing or help.']
    ],
    grace:[
      [/^\|\s+(?:from God|of (?:God|our Lord|the Lord Jesus))\b/,'G5485','gn','charis','Favor or kindness given by God or Christ, as named in the phrase.'],
      [/^(?:by|through) \|/i,'G5485','gn','charis','God’s freely given favor, expressed in the saving action described here.','noun',/\b(?:saved|salvation|justified|redeem\w*|forgiv\w*)\b/i],
      [/^(?:find|found) \|\s+in (?:his|thy|the|your|my) (?:sight|eyes)\b/i,'H2580','hn','chen','Favor or a favorable response from the person whose approval is sought.']
    ],
    law:[
      [/^\|\s+of (?:Moses|the LORD|God)\b/,'H8451','hn','torah','The body of instruction attributed to God or given through Moses.'],
      [/^\|\s+of Moses\b/,'G3551','gn','nomos','The body of instruction given through Moses.'],
      [/^(?:book|words|works|doers|tables) of (?:this |the )?\|/i,'H8451','hn','torah','Written instruction supplying the commands or requirements named in the passage.'],
      [/^(?:the law and the prophets|the \| and the prophets)/i,'G3551','gn','nomos','The books of Moses, named alongside the prophetic writings.'],
      [/^\|\s+of (?:sin and death|the Spirit of life)\b/i,'G3551','gn','nomos','An operative power or principle. Paul describes its effect by the words that follow.']
    ],
    judgment:[
      [/^(?:according to|after) (?:the |his |thy |their )?\|\s+(?:of (?:the law|the priest|the elders)|given)\b/i,'H4941','hn','mishpat','A ruling or prescribed decision that governs what is done.'],
      [/^(?:execute|executed|executeth|do|doeth) \|\s+and (?:justice|righteousness)\b/i,'H4941','hn','mishpat','The practice of rendering just decisions and treating people fairly.'],
      [/^(?:the )?day of \|/i,'G2920','gn','krisis','The time when God judges the people or actions described.'],
      [/^(?:condemnation|tribunal|seat) of \|/i,'G2917','gn','krima','A judicial decision with consequences for the person judged.']
    ],
    righteousness:[
      [/^\|\s+of God\b/,'G1343','gn','dikaiosyne','Righteousness associated with God. The passage speaks of what is right in his judgment or the standing he grants.'],
      [/^(?:for|by|unto) \|/i,'G1343','gn','dikaiosyne','A right standing before God, discussed here in relation to trust or justification.','noun',/\b(?:faith|believ\w*|count\w*|imput\w*|justif\w*)\b/i],
      [/^(?:in|with) \|\s+(?:and (?:equity|justice)|shall he judge)\b/i,'H6664','hn','tsedeq','Justice or right dealing in decisions affecting others.'],
      [/^(?:do|doeth|did|worketh) \|/i,'H6666','hn','tsedaqah','Doing what is right in one’s conduct toward God and others.']
    ],
    works:[
      [/^\|\s+of (?:the law|righteousness)\b/i,'G2041','gn','ergon','Deeds done in obedience to the requirements named in the phrase.'],
      [/^\|\s+of (?:darkness|the flesh|the devil)\b/i,'G2041','gn','ergon','Actions that express the conduct or power named next.'],
      [/^(?:thy|his|the) (?:great |mighty |wondrous )?\|/i,'H4639','hn','maaseh','Deeds performed by God, remembered or described in this passage.','noun',/\b(?:LORD|God)\b.*\b(?:great|wondrous|made|remember|declare|shewed|show)\w*/i]
    ],
    worship:[
      [/^\|\s+(?:the LORD|him|God)\b/i,'H7812','hv','shachah','To bow down or show reverence before God.','verb',/\b(?:LORD|God|altar|holy|sanctuary)\b/],
      [/^\|\s+(?:the Lord|him|God)\b/i,'G4352','gv','proskyneo','To bow before God in reverence or devotion.','verb',/\b(?:Lord|God|Father)\b/],
      [/^\|\s+(?:the beast|the image|other gods)\b/i,'G4352','gv','proskyneo','To give homage or religious devotion to what is named next.','verb']
    ],
    sacrifice:[
      [/^\|\s+of (?:thanksgiving|praise|peace offerings?)\b/i,'H2077','hn','zebach','An offering presented in worship for the purpose named next.'],
      [/^\|\s+of (?:thanksgiving|praise)\b/i,'G2378','gn','thysia','A gift offered to God. In this expression praise or thanks is the offering.'],
      [/^(?:offer\w*|brought|bring\w*) (?:a |the |his |their )?\|/i,'H2077','hn','zebach','A ritual offering brought for worship in the ceremony described.'],
      [/^\|\s+(?:unto|to) (?:the LORD|God)\b/i,'H2076','hv','zabach','To offer a sacrifice to God in worship.','verb']
    ],
    holy:[
      [/^\|\s+(?:convocation|assembly|gathering)\b/i,'H6944','hn','qodesh','Set apart for worship. The people are called to gather for this observance.','adjective'],
      [/^\|\s+(?:nation|people|ones)\b/i,'H6918','ha','qadosh','Set apart as a people who belong to God.','adjective'],
      [/^\|\s+(?:name|day|sabbath|mountain|hill|city)\b/i,'H6944','hn','qodesh','Sacred or set apart by its relationship to God.','adjective'],
      [/^\|\s+(?:Ghost|Spirit)\b/,'G40','ga','hagios','Holy or sacred. The adjective is part of the title for God’s Spirit.','adjective'],
      [/^\|\s+(?:city|temple|priesthood|nation)\b/i,'G40','ga','hagios','Sacred or set apart for God. The word describes the place or people named next.','adjective']
    ],
    world:[
      [/^\|\s+to come\b/i,'G165','gn','aion','The coming age, the period expected beyond the present one.'],
      [/^(?:all |the whole )\|/i,'G3625','gn','oikoumene','The inhabited world or the people living in the regions in view.'],
      [/^(?:the )?(?:Saviour|light) of the \|/,'G2889','gn','kosmos','Humanity collectively, the people to whom the saving or illuminating action extends.'],
      [/^(?:the )?(?:end|ends) of the \|/i,'G165','gn','aion','The closing point of an age or period.']
    ],
    walk:[
      [/^\|\s+(?:in|after) (?:my|his|thy|their|the) (?:ways|statutes|commandments|law|judgments)\b/i,'H1980','hv','halak','To live or act according to the ways or instructions named next.','verb'],
      [/^\|\s+(?:in|after|by) (?:the Spirit|faith|light|truth|love|darkness)\b/i,'G4043','gv','peripateo','To live or conduct oneself in the way described by the following words.','verb'],
      [/^\|\s+(?:through|about|from|to|upon|into) (?:the |a )?(?:city|land|sea|street|water|wilderness)\b/i,'G4043','gv','peripateo','To go on foot through or over the place specified in the account.','verb']
    ],
    flesh:[
      [/^(?:eat\w*|roast\w*|boil\w*) (?:of |the |their |his )*\|/i,'H1320','hn','basar','Meat from the animal or body specified by the passage.'],
      [/^\|\s+and blood\b/i,'G4561','gn','sarx','Flesh as part of bodily human existence. The two words together describe human beings in their physical condition.'],
      [/^(?:works|lusts?|desires) of the \|/i,'G4561','gn','sarx','Human desires viewed as a source of conduct opposed to God’s Spirit.']
    ],
    blood:[
      [/^(?:the )?\|\s+of (?:bulls|goats|calves|the bullock|the lamb)\b/i,'H1818','hn','dam','The animal’s blood, used in the ritual described by the passage.','noun',/\b(?:altar|priest|sprinkl\w*|atonement|offer\w*)\b/i],
      [/^\|\s+of (?:the covenant|the testament)\b/i,'G129','gn','haima','Blood associated with establishing or ratifying the covenant.'],
      [/^\|\s+of (?:Christ|Jesus|the Lamb)\b/,'G129','gn','haima','The life Jesus gave in death, expressed through his shed blood.','noun',/\b(?:redeem\w*|cleanse\w*|washe\w*|purchas\w*|atonement|sins?|forgiv\w*|peace)\b/i]
    ],
    name:[
      [/^(?:the |his )?\|\s+(?:shall be|was) called\b/i,'H8034','hn','shem','The personal name or title by which someone is identified.'],
      [/^(?:for|unto) (?:my|thy|his) \|\s*(?:[.!?,;:]|sake|among|in|at)/i,'H8034','hn','shem','God’s name as it represents his identity or reputation.','noun',/\b(?:LORD|God)\b/],
      [/^(?:the |this )?\|\s+of (?:Jesus|Christ Jesus)\b/,'G3686','gn','onoma','Jesus’ name as it represents his identity and authority.','noun',/\b(?:believ\w*|speak\w*|preach\w*|call\w*|confess\w*)\b/i]
    ],
    know:[
      [/^\|\s+that (?:I am the LORD|the LORD he is God|he is God)\b/,'H3045','hv','yada','To recognize who God is from what the passage describes.','verb'],
      [/^\|\s+(?:the LORD|God)\b/,'H3045','hv','yada','To recognize and acknowledge God personally.','verb'],
      [/^\|\s+(?:that|whether|where)\b/i,'H3045','hv','yada','To find out or be aware of what the following clause states.','verb'],
      [/^\|\s+(?:that|whether|where)\b/i,'G1492','gv','oida','To be aware of the truth or circumstance stated next.','verb'],
      [/^\|\s+(?:that|whether|where)\b/i,'G1097','gv','ginosko','To recognize or come to understand what the following clause states.','verb']
    ],
    fear:[
      [/^\|\s+(?:of the LORD|of God)\b/,'H3374','hn','yirah','Reverence for God that shapes how one lives or worships.'],
      [/^\|\s+(?:the LORD|God)\b/,'H3372','hv','yare','To regard God with reverence and take his authority seriously.','verb'],
      [/^\|\s+of (?:death|them|his enemies)\b/i,'G5401','gn','phobos','Dread or apprehension about the threat named next.'],
      [/^\|\s+(?:them|him|not)\b/i,'G5399','gv','phobeo','To be afraid of the person or danger in view.','verb',/\b(?:kill|destroy|terror|troubl\w*|afraid|danger)\b/i]
    ]
  };

  var kjvHistoricalNames={
    abraham:['H85','Abraham, the ancestor whose family and covenant are important to this account.'],
    aaron:['H175','Aaron, Moses’ brother and a leader of Israel’s priesthood.'],
    abimelech:['H40','The ruler named Abimelech in the surrounding narrative.',/^(?:genesis|judges)$/],
    daniel:['H1840','Daniel, the Judean serving in the court described here.',/^daniel$/],
    elijah:['H452','Elijah, the prophet whose actions or words the narrative records.'],
    elisha:['H477','Elisha, the prophet whose actions or words the narrative records.'],
    hezekiah:['H2396','Hezekiah, the king of Judah named in this account.'],
    isaac:['H3327','Isaac, Abraham’s son and the ancestor of the family described here.'],
    jacob:['H3290','Jacob, the ancestor also called Israel. The passage refers to him as an individual.'],
    jeremiah:['H3414','Jeremiah, the prophet whose experience or message the passage describes.',/^(?:jeremiah|2-chronicles|ezra|daniel)$/],
    joshua:['H3091','Joshua, the leader of Israel identified in this account.',/^(?:exodus|numbers|deuteronomy|joshua|judges)$/],
    josiah:['H2977','Josiah, the king of Judah named in this account.'],
    moses:['H4872','Moses, the leader through whom Israel receives instructions or whose actions the account describes.'],
    nebuchadnezzar:['H5019','Nebuchadnezzar, the Babylonian king named in this narrative.'],
    pharaoh:['H6547','The title of the Egyptian ruler in this account.',''],
    samuel:['H8050','Samuel, the prophet and judge named in this account.',/^1-samuel$/],
    saul:['H7586','Saul, the king of Israel in this account.',/^(?:1-samuel|2-samuel|1-chronicles)$/],
    solomon:['H8010','Solomon, David’s son and the king named in this account.']
  };
  var kjvPlaceNames={
    bethlehem:['H1035','Bethlehem, the town named in the surrounding events.'],
    bethel:['H1008','Bethel, the place named in the narrative.'],
    damascus:['H1834','Damascus, the city named in the account.'],
    hebron:['H2275','Hebron, the city named in the surrounding events.'],
    jericho:['H3405','Jericho, the city named in the account.'],
    jerusalem:['H3389','Jerusalem, the city named as the location or destination.'],
    samaria:['H8111','Samaria, the city named as the location or destination.',/^(?:1-kings|2-kings|2-chronicles)$/],
    shiloh:['H7887','Shiloh, the place named in the surrounding events.',/^(?:joshua|judges|1-samuel|jeremiah)$/],
    zion:['H6726','Zion, the place associated with Jerusalem in this passage.']
  };
  var kjvDefinitionAliases={
    feared:'fear',feareth:'fear',judgments:'judgment',knew:'know',knoweth:'know',knowest:'know',
    sacrificed:'sacrifice',sacrifices:'sacrifice',souls:'soul',walked:'walk',walketh:'walk',walking:'walk',
    worshipped:'worship',worshippeth:'worship',saith:'said',sayeth:'said',saying:'said',spake:'speak',
    say:'said',speaketh:'speak',speaking:'speak',gave:'give',given:'give',giveth:'give',
    went:'go',going:'go',goeth:'go',goest:'go',cometh:'come',came:'come',
    offered:'offer',vexed:'vex',beseecheth:'beseech'
  };
  kjvDefinitionFrames.said=[
    [/^(?:answered|answereth) and \|/i,'H559','hv','amar','Replied to the speaker. The words that follow are the person’s answer.','verb'],
    [/^(?:answered|answereth) and \|/i,'G2036','gv','epo','Replied to the speaker. The words that follow are the person’s answer.','verb'],
    [/^(?:answered|answereth) and \|/i,'G3004','gv','lego','Replied to the speaker. The words that follow are the person’s answer.','verb'],
    [/^\|\s+in (?:his|her|their|thy|my) heart\b/i,'H559','hv','amar','Thought to oneself. The following words report an inner thought.','verb'],
    [/^\|\s+unto (?:Moses|Aaron|Joshua|Samuel|David|Elijah|Jeremiah|the prophet)\b/,'H559','hv','amar','Addressed the person named next. The passage introduces the words spoken to that person.','verb'],
    [/^thus \|\s+(?:the LORD|the Lord GOD)\b/i,'H559','hv','amar','Introduces a message from YHWH in the words that follow.','verb'],
    [/^\|\s+(?:unto|to) (?:the disciples|the multitude|the Pharisees|Peter|John|the Jews)\b/i,'G2036','gv','epo','Spoke directly to the listeners named next.','verb'],
    [/^\|\s+(?:unto|to) (?:the disciples|the multitude|the Pharisees|Peter|John|the Jews)\b/i,'G3004','gv','lego','Spoke directly to the listeners named next.','verb']
  ];
  kjvDefinitionFrames.speak=[
    [/^\|\s+(?:unto|to) (?:Moses|Aaron|Joshua|Samuel|the people|the children of Israel)\b/i,'H1696','hv','dabar','Addressed the person or people named next, often with a message or instructions.','verb'],
    [/^\|\s+(?:by|through) (?:the prophet|the mouth of)\b/i,'G2980','gv','laleo','Spoke through the messenger named in the expression.','verb'],
    [/^\|\s+with (?:other |new |unknown )?(?:tongues|a tongue)\b/i,'G2980','gv','laleo','To speak in the language or form of speech described here as a tongue.','verb']
  ];
  kjvDefinitionFrames.give=[
    [/^\|\s+(?:unto|to) (?:thee|you|them|him|Israel|thy seed) (?:the |this )?land\b/i,'H5414','hv','nathan','Grant the named territory to the person or people in view.','verb'],
    [/^\|\s+(?:them|him|thee|you)?\s*(?:over|up) into (?:the |his |their )?hand\b/i,'H5414','hv','nathan','Hand over to another person’s power or custody.','verb'],
    [/^\|\s+(?:thanks|glory)\s+(?:unto|to)\b/i,'G1325','gv','didomi','Express the praise or acknowledgment named next.','verb'],
    [/^\|\s+(?:unto|to) (?:you|him|them|thee) (?:the |this )?(?:power|authority)\b/i,'G1325','gv','didomi','Grant authority or the ability to do what follows.','verb']
  ];
  kjvDefinitionFrames.go=[
    [/^\|\s+out\s+(?:of|from) (?:the |his |their )?(?:city|camp|house|land|Egypt)\b/i,'H3318','hv','yatsa','To leave the place named next.','verb'],
    [/^\|\s+up\s+(?:unto|to|into) (?:the |a )?(?:mount|mountain|hill)\b/i,'H5927','hv','alah','To ascend or travel up to the higher place named next.','verb'],
    [/^\|\s+down\s+(?:unto|to|into) (?:Egypt|the valley|the pit)\b/i,'H3381','hv','yarad','To travel down toward the place named next.','verb'],
    [/^\|\s+after (?:other gods|Baal)\b/i,'H1980','hv','halak','To follow or devote oneself to the gods named next.','verb']
  ];
  kjvDefinitionFrames.come=[
    [/^\|\s+into (?:the |a |his |their )?(?:house|city|camp|land|temple)\b/i,'H935','hv','bo','To enter or arrive at the place named next.','verb'],
    [/^\|\s+(?:forth|out)\s+(?:of|from)\b/i,'H3318','hv','yatsa','To come out from the place or source named next.','verb'],
    [/^\|\s+unto (?:me|the Father)\b/i,'G2064','gv','erchomai','To approach in trust, as described in Jesus’ invitation or teaching.','verb',/\b(?:believeth|bread of life|thirst|the way, the truth)\b/i,/^john$/]
  ];
  kjvDefinitionFrames.people=[
    [/^(?:my|thy|his) \|\s+(?:Israel|which I|out of Egypt)\b/i,'H5971','hn','am','Israel as the community related to God in this statement.'],
    [/^\|\s+of (?:the land|the country|the city)\b/i,'H5971','hn','am','The inhabitants of the place named next.'],
    [/^\|\s+of (?:Israel|Judah|God)\b/i,'H5971','hn','am','The people identified as a community by the name or relationship that follows.'],
    [/^(?:all |the )?\|\s+(?:were|was) gathered\b/i,'H5971','hn','am','The assembled community present at the events described.']
  ];
  kjvDefinitionFrames.king=[
    [/^\|\s+of (?:Babylon|Persia|Assyria|Syria|Edom|Moab|Egypt)\b/,'H4428','hn','melek','The ruler of the kingdom named next.'],
    [/^\|\s+of (?:Babylon|Persia|Assyria|Syria)\b/,'H4430','an','melek','The king of the nation named next.'],
    [/^\|\s+of the Jews\b/,'G935','gn','basileus','The ruler of the Jewish people. The phrase is used as a title for Jesus in this account.','noun',null,/^(?:matthew|mark|luke|john)$/],
    [/^\|\s+of kings\b/i,'G935','gn','basileus','The title describes one who rules over other kings.']
  ];
  kjvDefinitionFrames.city=[
    [/^\|\s+of David\b/,'H5892','hn','ir','The city associated with David in the history or location described.'],
    [/^\|\s+of David\b/,'G4172','gn','polis','The town named in connection with David’s family. In Luke 2 this is Bethlehem.','noun',null,/^luke$/],
    [/^\|\s+of refuge\b/i,'H5892','hn','ir','A town set aside to protect someone accused of causing a death.'],
    [/^(?:took|besieged|compassed) (?:the |a |this )?\|/i,'H5892','hn','ir','An inhabited town targeted in the military action described.']
  ];
  kjvDefinitionFrames.days=[
    [/^\|\s+of (?:the reign of|king |Herod|Caesar|Claudius)\b/i,'G2250','gn','hemera','The period when the named ruler was in power.'],
    [/^\|\s+of (?:his|her|their|my|thy) (?:life|mourning|purification)\b/i,'H3117','hn','yom','The period of time marked by the event or condition named next.'],
    [/^\|\s+and (?:as many |three |seven )?nights\b/i,'H3117','hn','yom','Days counted together with their nights as a measure of elapsed time.']
  ];
  kjvDefinitionFrames.day=[
    [/^(?:the|on the|upon the|in the) (?:first|second|third|fourth|fifth|sixth|seventh|eighth|tenth|fourteenth|fifteenth|twentieth) \|\s+(?:of the|of this|after|following|from)\b/i,'H3117','hn','yom','A numbered day in the calendar or sequence of events described here.'],
    [/^\|\s+of (?:the feast|atonement|the sabbath)\b/i,'H3117','hn','yom','The day assigned to the religious observance named next.'],
    [/^\|\s+of (?:the Lord|judgment|redemption)\b/,'G2250','gn','hemera','The time of the Lord’s action described by the expression that follows.'],
    [/^(?:this|that|the same|the next) \|\s*(?:[,;:.]|$)/i,'G2250','gn','hemera','The day identified by its place in the surrounding sequence of events.','noun',null,/^(?:matthew|mark|luke|john|acts)$/]
  ];
  kjvDefinitionFrames.voice=[
    [/^\|\s+of the LORD\b/,'H6963','hn','qol','What God says or commands, understood as his voice.','noun',/\b(?:hear\w*|hearken\w*|obedien\w*|obey\w*)\b/i],
    [/^\|\s+of (?:a trumpet|the trumpet)\b/i,'H6963','hn','qol','The sound made by the trumpet.'],
    [/^\|\s+of (?:a trumpet|the trumpet)\b/i,'G5456','gn','phone','The sound made by the trumpet.'],
    [/^(?:lifted|lift) (?:up )?(?:his|her|their|thine|thy) \|/i,'H6963','hn','qol','An audible cry or speech made loudly, as described in the passage.']
  ];
  kjvDefinitionFrames.offering=[
    [/^(?:the |a |his |their )?peace \|/i,'H8002','hn','shelem','An offering of fellowship or well-being brought to God.'],
    [/^(?:the |a |his |their )?drink \|/i,'H5262','hn','nesek','Liquid poured out as part of an act of worship.'],
    [/^(?:the |a |his |their )?(?:wave|heave) \|/i,'H8641','hn','terumah','A portion set apart for God from what was brought for worship.'],
    [/^(?:the |a |his |their )?freewill \|/i,'H5071','hn','nedabah','A contribution brought willingly for worship.'],
    [/^(?:the |a |his |their )?thank \|/i,'H8426','hn','todah','An offering that expresses thanks to God.']
  ];
  kjvDefinitionFrames.offer=[
    [/^\|\s+(?:up |for )?(?:a |the |their |your |his )?(?:burnt offerings?|sacrifices?|incense)\b/i,'H5927','hv','alah','To present or send up an offering in worship.','verb'],
    [/^\|\s+(?:up )?(?:a |the |their |his )?(?:sacrifice|gifts?|offerings?)\b/i,'G4374','gv','prosphero','To bring or present the gift or sacrifice for worship.','verb']
  ];
  kjvDefinitionFrames.burnt=[
    [/^\|\s+offerings?\b/i,'H5930','hn','olah','An offering consumed by fire on the altar. The word identifies the kind of offering.','adjective']
  ];
  kjvDefinitionFrames.sore=[
    [/^\|\s+(?:afraid|astonied|troubled|vexed|grieved)\b/i,'H3966','ha','meod','Very or greatly. The word describes the intensity of the reaction.','adverb'],
    [/^\|\s+(?:afraid|astonied|troubled|vexed|grieved)\b/i,'H3966',/^HD$/,'meod','Very or greatly. The word describes the intensity of the reaction.','adverb'],
    [/^\|\s+(?:afraid|troubled)\b/i,'G4970',/^ADV$/,'sphodra','Very or exceedingly, indicating the intensity of the fear or distress.','adverb'],
    [/^\|\s+(?:plague|disease|grievous disease)\b/i,'H7451',/^H(?:[^/]+\/)*[AN]/,'ra','Severe or harmful. The word describes the illness or affliction.','adjective']
  ];
  kjvDefinitionFrames.meet=[
    [/^\|\s+for repentance\b/i,'G514','ga','axios','Consistent with repentance and showing that it is real.','adjective'],
    [/^\|\s+(?:for|to) (?:the master|every good work|the inheritance)\b/i,'G2173','ga','euchrestos','Fit or useful for the purpose named next.','adjective']
  ];
  kjvDefinitionFrames.raiment=[
    [/^(?:put|took|rent|changed|wash\w*|clothed) (?:on |off |with |their |his |her |thy |your |the )*\|/i,'H8071','hn','simlah','Clothing used or worn in the action described.'],
    [/^(?:put|wore|clothed|arrayed) (?:on |with |their |his |her |thy |your |the |in )*\|/i,'G2440','gn','himation','Clothing or a garment worn by the person described.']
  ];
  kjvDefinitionFrames.vex=[
    [/^\|\s+(?:him|her|them|thee|you)\b/i,'H6887','hv','tsarar','To distress, harass, or put the person under pressure.','verb'],
    [/^\|\s+with (?:an |the |unclean )?(?:spirit|spirits|devil)\b/i,'G3791','gv','ochleo','Afflicted or troubled by a spirit in this account.','verb']
  ];
  kjvDefinitionFrames.beseech=[
    [/^\|\s+(?:you|thee|him|them|us)\b/i,'G3870','gv','parakaleo','To appeal earnestly to the person addressed.','verb',/\b(?:brethren|therefore|pray|mercy|that)\b/i]
  ];
  kjvDefinitionFrames.israel=[
    [/^(?:all|O) \|\s*(?:,|[.;]|$|heard\b|gather\w*|went\b|came\b|saw\b|cried\b)/,'H3478','hp','yisrael','The people of Israel considered as a whole.','proper noun'],
    [/^\|\s+and (?:all )?(?:Judah|Benjamin)\b/,'H3478','hp','yisrael','Israel as a people or political community, named alongside the group that follows.','proper noun',null,/^(?:1-kings|2-kings|1-chronicles|2-chronicles|isaiah|jeremiah|ezekiel|hosea)$/],
    [/^\|\s+(?:said|called|answered)\b/,'H3478','hp','yisrael','Jacob, the individual also known by the name Israel.','proper noun',null,/^genesis$/]
  ];
  for(var name of Object.keys(kjvHistoricalNames)){
    var nameInfo=kjvHistoricalNames[name];
    kjvDefinitionFrames[name]=[[/^(?:\|\s+(?:said|answered|commanded|spake|went|came|sent|died|begat)\b|(?:unto|of) king \|)/i,
      nameInfo[0],'hp',name,nameInfo[1],'proper noun',null,nameInfo[2]||null]];
  }
  for(var name of Object.keys(kjvPlaceNames)){
    var placeInfo=kjvPlaceNames[name];
    kjvDefinitionFrames[name]=[[/^(?:at|in|from|to|unto|toward|out of|into|before|near|city of) \|/i,
      placeInfo[0],'hp',name,placeInfo[1],'proper noun',null,placeInfo[2]||null]];
  }
  kjvDefinitionFrames.jerusalem.push([/^(?:at|in|from|to|unto|toward|out of|into|before|near|city of) \|/i,
    'G2419','gn','Hierousalem','Jerusalem, the city named as the location or destination.','proper noun',null,/^(?:matthew|mark|luke|john|acts)$/]);

  // Run later frames after the accepted rules so narrower additions cannot
  // replace an established definition or change its source label.
  var kjvAdditionalDefinitionFrames={
    david:[
      [/^\|\s+(?:said|answered|commanded|went|came|sent|fled)\b/,'H1732','hp','david','David, the individual whose actions or words are reported in this account.','proper noun',null,/^(?:[12]-samuel|1-kings|1-chronicles)$/],
      [/^(?:the )?(?:son|seed|house) of \|/,'G1138','gn','Dauid','David, Israel’s king and the ancestor named in this expression.','proper noun']
    ],
    moses:[
      [/^(?:the LORD|God) (?:said|spake|commanded) (?:unto|to) \|/,'H4872','hp','moshe','Moses, the leader receiving God’s words or instructions in this passage.','proper noun'],
      [/^(?:the )?(?:law|book|commandment) of \|/,'H4872','hp','moshe','Moses, the leader associated with the written instruction named here.','proper noun'],
      [/^(?:the )?(?:law|book|commandment) of \|/,'G3475','gn','Mouses','Moses, the leader associated with the written instruction named here.','proper noun']
    ],
    jesus:[
      [/^\|\s+(?:answered|saith|said|spake|replied)\b/,'G2424','gn','Iesous','Jesus, whose response or words are given in the surrounding account.','proper noun',null,/^(?:matthew|mark|luke|john)$/],
      [/^(?:our |the )?Lord \|\s+Christ\b/,'G2424','gn','Iesous','Jesus, named together with the titles Lord and Christ. The phrase identifies the person to whom they refer.','proper noun'],
      [/^\|\s+of Nazareth\b/,'G2424','gn','Iesous','Jesus, identified here by his association with Nazareth.','proper noun',null,/^(?:matthew|mark|luke|john|acts)$/]
    ],
    paul:[
      [/^\|\s*(?:,|\s)\s*(?:an apostle|a servant|a prisoner)\b/,'G3972','gn','Paulos','Paul, the writer who identifies himself by the role named immediately after his name.','proper noun',null,/^(?:romans|[12]-corinthians|galatians|ephesians|philippians|colossians|[12]-thessalonians|[12]-timothy|titus|philemon)$/],
      [/^\|\s+(?:answered|said|spake|stood up)\b/,'G3972','gn','Paulos','Paul, the speaker whose words or response Luke reports here.','proper noun',null,/^acts$/]
    ],
    man:[
      [/^(?:any|every|no|each) \|\s+(?:that|which|who|shall|can|may|is|among)\b/i,'G444','gn','anthropos','A person to whom the statement applies. The preceding word sets the scope.'],
      [/^(?:an?|the) (?:blind|lame|deaf|sick|rich|poor) \|/i,'G444','gn','anthropos','The person identified in the account by the condition or circumstance just named.']
    ],
    lord:[
      [/^(?:our |the )?\|\s+Jesus(?: Christ)?\b/,'G2962','gn','kyrios','Lord, a title of authority given here to Jesus.'],
      [/^\|\s+GOD\b/,'H136','hn','adonay','Lord, the title that expresses God’s authority in this address.']
    ],
    LORD:[
      [/^(?:the )?\|\s+(?:said|spake|answered|commanded)\b/,'H3068','hp','YHWH','YHWH, the personal name of Israel’s God. He is the speaker or gives the instruction here.','proper noun'],
      [/^(?:saith|saying|declareth) the \|/,'H3068','hp','YHWH','YHWH, the personal name of Israel’s God. This expression attributes the message to him.','proper noun'],
      [/^(?:pray\w*|cried|cry|call\w*) (?:out )?(?:unto|upon|to) the \|/,'H3068','hp','YHWH','YHWH, the God to whom the person appeals or calls in prayer.','proper noun']
    ],
    God:[
      [/^(?:and |then )?\|\s+(?:said|spake|answered|commanded)\b/,'H430','hn','elohim','God, named here as the one who speaks or gives the instruction.','proper noun'],
      [/^(?:blessed be|thanks be (?:unto|to)) \|/,'G2316','gn','theos','God, the one praised or thanked in this expression.','proper noun'],
      [/^(?:the )?(?:will|commandment|promise) of \|/,'G2316','gn','theos','God, named as the source of what is willed, commanded or promised.','proper noun']
    ],
    children:[
      [/^\|\s+of Israel\b/,'H1121',/^H(?:[^/]+\/)*Ncmpc(?:\/|$)/,'ben','The Israelites, identified as the people descended from Jacob.'],
      [/^\|\s+of (?:Israel|Abraham|promise|obedience)\b/,'G5043','gn','teknon','The people understood as descendants or as belonging to the family named in the following words.','noun',null,/^(?:john|acts|romans|galatians|hebrews|1-peter)$/]
    ],
    son:[
      [/^\|\s+of [A-Z][a-z]+\b/,'H1121',/^H(?:[^/]+\/)*Ncmsc(?:\/|$)/,'ben','The male child or descendant of the person named next. The phrase identifies his family line.','noun',null,/^(?:genesis|numbers|joshua|judges|ruth|[12]-samuel|[12]-kings|[12]-chronicles|ezra|nehemiah)$/],
      [/^\|\s+of [A-Z][a-z]+\b/,'G5207','gn','huios','The male child or descendant of the person named next. The phrase identifies his family line.','noun',null,/^(?:matthew|mark|luke|john|acts)$/]
    ],
    sons:[
      [/^\|\s+of (?:Aaron|Asaph|Benjamin|David|Ephraim|Gad|Israel|Judah|Levi|Manasseh|Reuben|Zadok)\b/,'H1121',/^H(?:[^/]+\/)*Ncmpc(?:\/|$)/,'ben','Male descendants or members of the family line named next.'],
      [/^(?:his|their|your|thy|my) \|\s+(?:and (?:his|their|your|thy|my) daughters|were|had|shall)\b/i,'H1121','hn','ben','The male children or descendants of the person or family in view.']
    ],
    israel:[
      [/^(?:the )?(?:children|sons|tribes|congregation|assembly|elders) of \|/,'H3478','hp','yisrael','Israel as a people. The preceding words identify a group within the descendants of Jacob.','proper noun'],
      [/^(?:the )?(?:king|kings|kingdom) of \|/,'H3478','hp','yisrael','Israel as a kingdom governed by the ruler or rulers named in the passage.','proper noun',null,/^(?:[12]-samuel|[12]-kings|[12]-chronicles)$/],
      [/^\|\s+(?:came|went|dwelt|died)\b/,'H3478','hp','yisrael','Jacob, the ancestor also called Israel. The narrative here follows him as an individual.','proper noun',null,/^genesis$/]
    ],
    judah:[
      [/^(?:the )?(?:children|sons|tribe|house) of \|/,'H3063','hp','yehudah','The family line or tribe descended from Judah, identified by the preceding expression.','proper noun'],
      [/^(?:the )?(?:king|kings|kingdom|cities) of \|/,'H3063','hp','yehudah','Judah, the southern kingdom or its territory, as indicated by the surrounding expression.','proper noun',null,/^(?:[12]-kings|[12]-chronicles|isaiah|jeremiah)$/]
    ],
    father:[
      [/^(?:his|her|thy|my|your) \|\s+(?:begat|died|was dead)\b/i,'H1','hn','ab','The parent or ancestor whose family and life are being described here.'],
      [/^\|\s+of (?:our Lord Jesus Christ|mercies|glory)\b/,'G3962','gn','pater','God the Father, described by his relationship to Jesus or by the source of what follows.','proper noun'],
      [/^(?:his|her|thy|my|your) \|\s+and (?:his |her |thy |my |your )?mother\b/i,'H1','hn','ab','The male parent, mentioned together with the mother.'],
      [/^(?:his|her|thy|my|your) \|\s+and (?:his |her |thy |my |your )?mother\b/i,'G3962','gn','pater','The male parent, mentioned together with the mother.']
    ],
    brother:[
      [/^(?:his|her|thy|my|your) \|\s+(?:Abel|Cain|Esau|Jacob|Joseph|Benjamin|Aaron|Moses|Absalom|Joab)\b/i,'H251','hn','ach','The brother identified by name in this family account.'],
      [/^\|\s+of (?:Moses|Aaron|Goliath|Joab|Absalom|Jehoahaz)\b/,'H251','hn','ach','The brother of the person named next. The phrase identifies a family relationship.'],
      [/^(?:a|thy|your) \|\s+(?:in the Lord|in Christ)\b/i,'G80','gn','adelphos','A fellow believer, spoken of as a member of the same spiritual family.']
    ],
    earth:[
      [/^(?:heaven|heavens) and (?:the )?\|/i,'H776','hn','erets','The earth in contrast with the heavens. Together they express the scope of the created world.'],
      [/^(?:heaven|heavens) and (?:the )?\|/i,'G1093','gn','ge','The earth in contrast with heaven. Together they describe the full realm in view.'],
      [/^\|\s+(?:brought|bringeth|shall bring) forth\b/i,'H776','hn','erets','The ground, described by the growth or produce that comes from it.']
    ],
    heaven:[
      [/^\|\s+and (?:the )?earth\b/i,'H8064','hn','shamayim','The heavens contrasted with the earth. Together they express the scope of the created world.'],
      [/^\|\s+and (?:the )?earth\b/i,'G3772','gn','ouranos','Heaven in contrast with earth. Together they describe the full realm in view.'],
      [/^(?:the )?[Kk]ingdom of \|/,'G3772','gn','ouranos','Heaven in the expression “kingdom of heaven,” a way of speaking about God’s reign.','noun',null,/^matthew$/]
    ],
    kingdom:[
      [/^\|\s+of (?:heaven|God)\b/,'G932','gn','basileia','God’s rule or reign, as described in the surrounding teaching.'],
      [/^\|\s+of (?:Judah|Israel)\b/,'H4467','hn','mamlakah','The political realm governed by the king or dynasty in the passage.','noun',null,/^(?:[12]-samuel|[12]-kings|[12]-chronicles)$/]
    ],
    king:[
      [/^\|\s+of (?:Judah|Israel|Babylon|Assyria|Egypt|Syria|Persia|Moab|Edom|Ammon)\b/,'H4428','hn','melek','The ruler of the people or territory named immediately after the title.'],
      [/^\|\s+of (?:the Jews|Israel)\b/,'G935','gn','basileus','The royal title whose following words identify the people over whom the person is said to reign.','noun',null,/^(?:matthew|mark|luke|john)$/]
    ],
    people:[
      [/^(?:the )?\|\s+of (?:Israel|Judah|the land|the city)\b/,'H5971','hn','am','The members of the community named in the following expression.'],
      [/^(?:among|before|unto|to) all the \|/i,'G2992','gn','laos','The people collectively. The surrounding action is public or concerns the whole group.'],
      [/^(?:thou |you |they )?(?:shalt be|shall be|are) (?:unto |to )?(?:me |him )?a \|/i,'H5971','hn','am','A community belonging together. The promise or charge in the passage describes what binds the people.','noun',/\b(?:my God|thy God|their God|my people|unto me|covenant)\b/i]
    ],
    said:[
      [/^\|\s+(?:unto|to)\s+(?:him|her|them|me|us|Moses|Aaron|Joshua|Saul|David)\b/,'H559','hv','amar','Spoke the words that follow to the person or people named.','verb'],
      [/^\|\s+(?:unto|to)\s+(?:him|her|them|me|us|Peter|John|Jesus)\b/,'G2036','gv','epo','Spoke the words that follow to the person or people named.','verb'],
      [/^\|\s+(?:unto|to)\s+(?:him|her|them|me|us|Peter|John|Jesus)\b/,'G3004','gv','lego','Spoke the words that follow to the person or people named.','verb']
    ],
    speak:[
      [/^\|\s+(?:unto|to)\s+(?:him|her|them|me|us|Moses|Aaron|Joshua|the people)\b/,'H1696','hv','dabar','Addressed the person or group named. The passage records or describes what was spoken.','verb'],
      [/^\|\s+(?:unto|to)\s+(?:him|her|them|me|us|the people)\b/,'G2980','gv','laleo','Addressed the person or group named. The passage records or describes what was spoken.','verb']
    ],
    day:[
      [/^(?:the )?\|\s+of (?:atonement|the passover)\b/i,'H3117','hn','yom','The date or observance set aside for the ritual named next.'],
      [/^\|\s+and (?:the )?night\b/i,'H3117','hn','yom','The daytime, paired with night to describe the span of a full day or a continued activity.'],
      [/^\|\s+of (?:the |this )?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) month\b/i,'H3117','hn','yom','A calendar day identified by its position within the month.']
    ],
    month:[
      [/^(?:the |this )?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) \|/i,'H2320','hn','chodesh','The numbered month of the calendar in which the event or observance takes place.']
    ],
    days:[
      [/^all the \|\s+of (?:his|her|thy|their|my|your) life\b/i,'H3117','hn','yom','The successive days that make up the lifetime described here.'],
      [/^in the \|\s+of (?:Herod|Caesar|David|Saul|the judges)\b/,'G2250','gn','hemera','The period when the ruler or people named next lived or held authority.']
    ],
    priests:[
      [/^(?:the )?\|\s+and (?:the )?Levites\b/,'H3548','hn','kohen','Those responsible for priestly service, mentioned alongside the wider group of Levites.'],
      [/^(?:the )?chief \|/i,'G749','gn','archiereus','Leading priests who exercise authority in the religious institutions of the account.']
    ],
    house:[
      [/^\|\s+of (?:David|Israel|Jacob)\b/,'H1004','hn','bayith','The family line or people descended from the ancestor named next.'],
      [/^(?:door|doorway|wall|roof|threshold) of (?:his |her |the )\|/i,'H1004','hn','bayith','The building, identified here by a physical part such as its doorway, wall or roof.'],
      [/^(?:built|builded?|building|shall build) (?:him |thee |them )?(?:an? |the |this )?\|\s+(?:to|unto|for) (?:the LORD|God|my name|his name)\b/i,'H1004','hn','bayith','A building dedicated to God as a place of worship.']
    ],
    land:[
      [/^\|\s+of (?:Egypt|Canaan|Goshen|Judah|Moab|Edom|Israel|Shinar|Assyria|Babylon|Gilead)\b/,'H776',/^H(?:[^/]+\/)*Nc[mfb]sc(?:\/|$)/,'erets','The country or territory named in the following words.'],
      [/^(?:wilderness|borders?|coasts?|boundaries) of (?:the |his |their )\|/i,'H776','hn','erets','The territory identified by its edge or by a region within it.']
    ],
    hand:[
      [/^(?:into|out of|from) the \|\s+of (?:his|their|thine?|your|my|our) enemi(?:es|y)\b/i,'H3027','hn','yad','Control exercised by the enemy. Being put into or taken out of that control is pictured as entering or leaving a hand.'],
      [/^(?:the )?right \|\s+of (?:God|the throne)\b/,'G5495','gn','cheir','The right side, used here as a place of honor beside God or the throne.']
    ],
    face:[
      [/^(?:the )?\|\s+of (?:the earth|the ground|the waters?|the deep)\b/i,'H6440','hn','panim','The exposed surface or extent of what is named next.'],
      [/^(?:hid|hide|hiding) (?:away )?(?:his|thy|my) \|\s+from\b/i,'H6440','hn','panim','A person’s presence or attention, pictured as a face turned away.']
    ],
    heart:[
      [/^(?:harden\w*|hardened) (?:his|their|your|thy) \|/i,'H3820','hn','leb','The person’s will or disposition. Hardening describes becoming resistant or unwilling to respond.'],
      [/^(?:harden\w*|hardened) (?:his|their|your|thy) \|/i,'H3824','hn','lebab','The person’s will or disposition. Hardening describes becoming resistant or unwilling to respond.'],
      [/^(?:said|saith|say|thought) in (?:his|her|their|thy|my) \|/i,'H3820','hn','leb','The place of private thought. The words describe what the person says inwardly.'],
      [/^(?:said|saith|say|thought) in (?:his|her|their|thy|my) \|/i,'H3824','hn','lebab','The place of private thought. The words describe what the person says inwardly.'],
      [/^(?:thoughts?|imaginations?|intents?) of (?:the |his |their )\|/i,'G2588','gn','kardia','The inner life from which thoughts and intentions arise.']
    ],
    spirit:[
      [/^\|\s+of (?:God|Christ|Jesus Christ)\b/,'G4151','gn','pneuma','The divine Spirit described in relation to God or Christ.','noun',/\b(?:dwelleth|led|revealed|searcheth|sent|given|speaketh|ministereth)\b/i],
      [/^(?:one|a|the) \|\s+(?:with|in|among)\b/i,'G4151','gn','pneuma','An inward unity shared by the people in view.','noun',/\b(?:one mind|unity of the Spirit|striving together)\b/i]
    ],
    soul:[
      [/^(?:with|and) all (?:thy|your|his|their) \|/i,'H5315','hn','nephesh','The whole self. The expression calls for wholehearted devotion or obedience.','noun',/\b(?:love|serve|seek|cleave|turn|obey)\b/i],
      [/^(?:with|and) all (?:thy|your|his|their) \|/i,'G5590','gn','psyche','The whole self. The expression speaks of love or devotion with one’s entire being.','noun',/\b(?:love|lovest|love[dts]h)\b/i]
    ],
    life:[
      [/^(?:eternal|everlasting) \|/i,'G2222','gn','zoe','Enduring life given by God, described here as lasting without end.'],
      [/^(?:sought|seek\w*) (?:for |after )?(?:his|my|thy|their) \|/i,'H5315','hn','nephesh','The person’s physical life. Seeking it in this expression means intending to kill the person.']
    ],
    word:[
      [/^\|\s+of the LORD\s+(?:came|was spoken)\b/,'H1697','hn','dabar','A message from YHWH communicated to the person named in the passage.'],
      [/^(?:hear|heard|hearing) (?:ye |thou )?the \|\s+of the LORD\b/,'H1697','hn','dabar','The message from YHWH that the hearer is called to pay attention to.']
    ],
    faith:[
      [/^(?:without|little|weak in|strong in) \|/i,'G4102','gn','pistis','Trust or confidence in God, described here by its presence or strength.','noun',/\b(?:God|Lord|Jesus)\b/],
      [/^(?:continue|stand|stedfast) in the \|/i,'G4102','gn','pistis','The Christian faith to which the people addressed are called to remain committed.']
    ],
    law:[
      [/^(?:works?|deeds?) of (?:the )\|/i,'G3551','gn','nomos','The body of commands whose requirements the deeds in this expression aim to fulfill.','noun',null,/^(?:romans|galatians)$/],
      [/^book of the \|/i,'H8451','hn','torah','The instruction preserved in the written book named in this phrase.']
    ],
    name:[
      [/^(?:bless|praise|magnify|glorif\w*) (?:ye )?(?:the |thy |his |my )\|\s*(?:of (?:the LORD|God)|[.!?,;:]|$)/i,'H8034','hn','shem','The identity and reputation of the one honored or praised in the passage.','noun',/\b(?:LORD|God)\b/],
      [/^(?:baptiz\w*) (?:them |you )?in the \|\s+of (?:the Father|Jesus Christ|the Lord Jesus)\b/i,'G3686','gn','onoma','The authority or identity invoked in the act of baptism.']
    ],
    know:[
      [/^\|\s+that I am the LORD\b/,'H3045','hv','yada','To recognize, from what takes place, that the one speaking is YHWH.','verb'],
      [/^(?:did|do|dost) (?:not )?\|\s+(?:thee|him|her)\b/i,'G1097','gv','ginosko','To recognize or be personally acquainted with the person named by the pronoun.','verb']
    ],
    fear:[
      [/^the \|\s+of (?:the LORD|God)\b/,'H3374','hn','yirah','Reverent awe toward God, expressed in how a person responds to him.','noun',/\b(?:wisdom|knowledge|beginning|upright|depart|instruction|walk|walked)\b/i],
      [/^\|\s+(?:not|thou not|ye not)\b/i,'H3372','hv','yare','To be afraid. In this expression the speaker urges the person or people addressed to take courage.','verb',/\b(?:said|saith|answered|spake|am with|neither|behold|angel)\b/i],
      [/^\|\s+not\b/i,'G5399','gv','phobeo','To be afraid. In this expression the speaker tells the hearer to take courage.','verb',/\b(?:said|saith|answered|spake|behold|angel|Jesus)\b/i]
    ],
    peace:[
      [/^(?:in|with) \|\s*(?:[.!?,;:]|$)/i,'H7965','hn','shalom','Safety or well-being. The expression describes the condition in which someone comes, goes or remains.','noun',/\b(?:go|leave|depart\w*|return\w*|went|sent|come|came)\b/i],
      [/^(?:go|depart) in \|/i,'G1515','gn','eirene','Peace or well-being invoked as the person is sent on their way.']
    ],
    proper:[
      [/^\|\s+gift of God\b/,'G2398','ga','idios','One’s own, belonging particularly to the person who has received the gift.','adjective',null,/^1-corinthians$/]
    ],
    sorry:[
      [/^(?:made|maketh) (?:you|him|her|them) \|\s*(?:with\b|[,.;:]|$)/,'G3076','gv','lypeo','To cause someone grief or distress. The expression describes the effect on the people involved.','verb',null,/^2-corinthians$/]
    ],
    seed:[
      [/^(?:thy|his|their|her|your) \|\s+(?:shall|after thee)\b/i,'H2233','hn','zera','The person’s descendants, whose future the passage describes.','noun',/\b(?:covenant|children|inherit\w*|generations|multiply|father|nations)\b/i],
      [/^(?:sow\w*|sown) (?:thy |his |the )?\|/i,'H2233','hn','zera','Seed planted in the ground for a crop.']
    ],
    hearken:[
      [/^\|\s+(?:unto|to) (?:the |thy |your |his |my )?(?:voice|words?|commandments?|statutes?)\b/i,'H8085','hv','shama','To listen attentively or heed the words or instructions that follow.','verb'],
      [/^\|\s+(?:unto|to) (?:the |thy |your |his |my )?(?:prayer|supplication)\b/i,'H8085','hv','shama','To hear and give attention to the prayer or appeal being made.','verb']
    ],
    quick:[
      [/^(?:the )?\|\s+and the dead\b/i,'G2198','gv','zao','People who are alive, contrasted in this expression with those who have died.','adjective']
    ],
    conversation:[
      [/^(?:holy|honest|good|vain|former) \|/i,'G391','gn','anastrophe','A manner of life or daily conduct, described by the preceding adjective.'],
      [/^\|\s+is in heaven\b/i,'G4175','gn','politeuma','Citizenship or belonging to a commonwealth. Paul speaks here of belonging to heaven.']
    ]
  };

  var kjvContextualConstructions={
    came:[
      [/^\|\s+to pass\b/i,'H1961','hv','hayah','Happened or took place. The expression introduces the event or circumstance described next.','verb'],
      [/^\|\s+to pass\b/i,'G1096','gv','ginomai','Happened or took place. The expression introduces the next event in the account.','verb']
    ],
    pass:[
      [/^(?:came|come|cometh) to \|/i,'H1961','hv','hayah','To happen. The older expression puts the following event into the story or describes it happening.','verb'],
      [/^(?:came|come|cometh) to \|/i,'G1096','gv','ginomai','To happen. The expression introduces the event the passage goes on to describe.','verb']
    ],
    voice:[
      [/^(?:obey(?:ed|eth)?|hearken(?:ed|eth)?) (?:unto |to )?(?:the |their |his |her |my |thy |your )?\|/i,'H6963','hn','qol','The spoken direction or command to which the people are called to listen or respond.'],
      [/^\|\s+of (?:the trump(?:et)?|the thunder|thunderings?)\b/i,'H6963','hn','qol','The sound made by what is named next. The expression describes what could be heard.'],
      [/^(?:with|in) (?:a |the )?loud \|/i,'G5456','gn','phone','The sound of speaking or crying out. The passage calls attention to how loudly it was heard.']
    ],
    sight:[
      [/^(?:evil|right|good|upright|abomination) in the \|\s+of\b/i,'H5869','hn','ayin','The judgment of the one named next. The expression says how that person regards the action.'],
      [/^(?:grace|favour|favor) in (?:the |his |her |thy |your |my )\|/i,'H5869','hn','ayin','The way a person regards someone. Finding favor in that person’s sight means receiving their goodwill.']
    ],
    eyes:[
      [/^(?:evil|right|good|upright) in (?:the |his |her |thy |your |my )\|/i,'H5869','hn','ayin','What the one described considers right or wrong. The eyes are a figure for personal judgment here.'],
      [/^(?:lifted|lift) up (?:his|her|their|mine|my|thine|your) \|\s*[,;]?\s*(?:and (?:saw|looked|beheld)|unto)\b/i,'H5869','hn','ayin','The eyes used for looking. Lifting them describes turning to look at what is mentioned next.'],
      [/^(?:lifted|lift) up (?:his|her|their|mine|my|thine|your) \|\s*[,;]?\s*(?:and (?:saw|looked|beheld)|unto)\b/i,'G3788','gn','ophthalmos','The eyes used for looking. The expression describes someone raising their gaze.']
    ],
    said:[
      [/^(?:answered|answereth) and \|/i,'H559','hv','amar','Spoke in reply. The two verbs introduce a response to the preceding words or events.','verb'],
      [/^(?:answered|answereth) and \|/i,'G2036','gv','epo','Spoke in reply. The words that follow give the response.','verb'],
      [/^(?:answered|answereth) and \|/i,'G3004','gv','lego','Spoke in reply. The words that follow give the response.','verb'],
      [/^\|\s+(?:in (?:his|her|their|my|thy|your) heart|within (?:himself|herself|themselves|myself))\b/i,'H559','hv','amar','Thought or said to oneself. The expression introduces the person’s private words.','verb']
    ],
    hand:[
      [/^(?:deliver(?:ed|eth)?|gave|given|giveth) (?:him |them |thee |us |me |you )?into (?:the |his |her |their |thy |mine |my |your )\|/i,'H3027','hn','yad','The power or control of the person or group described. The expression pictures someone being placed within that control.','noun',/\b(?:enemy|enemies|delivered|delivereth|captiv\w*|slay|slew|destroy\w*)\b/i],
      [/^(?:by|through) the \|\s+of (?:Moses|Aaron|Samuel|David|Jeremiah|Elijah|Elisha|Ezra|the prophets?|his servants?)\b/i,'H3027','hn','yad','Through the person or people named next. The hand represents the human agent carrying out or conveying what is described.']
    ],
    cut:[
      [/^\|\s+off from (?:his|her|their|thy|my|your) people\b/i,'H3772','hv','karath','Removed from the community of the people. The expression states the consequence of the offense described.','verb']
    ],
    court:[
      [/^\|\s+of the (?:tabernacle|house of the LORD|temple)\b/i,'H2691','hn','chatser','The enclosed open area around the place of worship identified in this passage.'],
      [/^(?:the |an? )?(?:inner|outer|outward) \|/i,'H2691','hn','chatser','An enclosed area of the sanctuary, identified by its position relative to the other courts.','noun',/\b(?:temple|sanctuary|altar|priests?|house of the LORD)\b/]
    ],
    peace:[
      [/^(?:hold|held|holding) (?:his|her|their|my|thy|your|our) \|/i,'H2790','hv','charash','Kept silent. The older expression describes refraining from speaking.','verb'],
      [/^(?:hold|held|holding) (?:his|her|their|my|thy|your|our) \|/i,'G4623','gv','siopao','Kept silent. The people described refrained from speaking.','verb'],
      [/^(?:hold|held|holding) (?:his|her|their|my|thy|your|our) \|/i,'G2270','gv','hesychazo','Kept quiet. The passage describes the person or people becoming silent.','verb']
    ],
    high:[
      [/^\|\s+places?\b/i,'H1116','hn','bamah','A local place of worship, often an elevated site. This verse names it in connection with offerings or their removal.','noun',/\b(?:sacrific\w*|incense|offer\w*|brake|destroy\w*|removed|took away)\b/i]
    ],
    places:[
      [/^high \|/i,'H1116','hn','bamah','Local sites used for worship. The passage describes sacrifices or incense there, or the removal of the sites.','noun',/\b(?:sacrific\w*|incense|offer\w*|brake|destroy\w*|removed|took away)\b/i]
    ],
    stranger:[
      [/^\|\s+that (?:sojourneth|dwelleth|dwells)\s+(?:among|with)\b/i,'H1616','hn','ger','A resident outsider. The passage includes a person from elsewhere who lives among the people.'],
      [/^\|\s+in (?:the land of Egypt|a strange land)\b/i,'H1616','hn','ger','A resident living away from their people’s homeland. The passage names the place of residence.']
    ],
    day:[
      [/^(?:unto|until|to) this \|/i,'H3117','hn','yom','The time of the person speaking or recounting the event. The expression says that something lasted up to that point.'],
      [/^\|\s+of the LORD\b/,'H3117','hn','yom','The time when the LORD intervenes in judgment. The surrounding words describe what that judgment brings.','noun',/\b(?:darkness|wrath|vengeance|destruction|howl|terrible|cruel|judgment|desolation)\b/i],
      [/^\|\s+of the Lord\b/,'G2250','gn','hemera','The time when the Lord comes and brings the events described in this passage to their outcome.','noun',/\b(?:cometh|come|reveal\w*|judg\w*|thief|destruction)\b/i]
    ],
    fathers:[
      [/^(?:slept|sleep|sleepeth) with (?:his|thy|their) \|/i,'H1','hn','av','The person’s ancestors. Sleeping with them is the customary expression here for dying and joining those who died before.'],
      [/^God of (?:our|your|their|thy) \|/i,'H1','hn','av','The earlier generations of the people. This expression identifies God through his relationship with those ancestors.'],
      [/^God of (?:our|your|their|thy) \|/i,'G3962','gn','pater','The people’s ancestors. The phrase refers to the God known and worshipped by earlier generations.']
    ],
    slept:[
      [/^\|\s+with (?:his|thy|their) fathers\b/i,'H7901','hv','shakab','Died and joined his ancestors in death. The passage expresses dying with the familiar image of sleep.','verb']
    ],
    sin:[
      [/^\|\s+offerings?\b/i,'H2403','hn','chattath','In “sin offering,” this word identifies a sacrifice presented in response to sin or to restore ritual purity.','noun']
    ],
    drink:[
      [/^\|\s+offerings?\b/i,'H5262','hn','nesek','In “drink offering,” this word identifies a liquid offering that is poured out in worship.','noun']
    ],
    altar:[
      [/^\|\s+of (?:the )?incense\b/i,'H4196','hn','mizbeach','The altar on which incense is burned as part of worship.']
    ],
    blood:[
      [/^\|\s+of (?:the |thy )?(?:new )?(?:testament|covenant)\b/i,'G129','gn','haima','Blood associated with putting a covenant into effect. The passage identifies the covenant by reference to the shedding of blood.'],
      [/^\|\s+of (?:the |thy )?(?:new )?covenant\b/i,'H1818','hn','dam','The sacrificial blood used in connection with establishing the covenant.'],
      [/^(?:shed|sheddeth|shedding|shedder of) (?:the )?innocent \|/i,'H1818','hn','dam','An innocent person’s life, represented by the blood shed in taking that life.'],
      [/^(?:innocent|guiltless) \|/i,'H1818','hn','dam','The life of an innocent person, represented by the blood shed in taking that life.','noun',/\b(?:shed|slay|slew|avenge\w*|kill\w*|guilt)\b/i],
      [/^\|\s+shall be upon (?:him|them|his|their)\b/i,'H1818','hn','dam','Responsibility for a death. The expression assigns that responsibility to the person or people named.']
    ],
    flesh:[
      [/^one \|/i,'H1320','hn','basar','The shared bodily and family life of the two people joined in marriage.'],
      [/^one \|/i,'G4561','gn','sarx','The bodily union of two people, expressed in the Scriptural wording about becoming one flesh.'],
      [/^all \|/i,'H1320','hn','basar','People of every group described here. The expression speaks of those on whom God says he will pour out his Spirit.','noun',/\bpour out (?:my|of my) spirit upon all flesh\b/i],
      [/^all \|/i,'G4561','gn','sarx','People of every group described here. The expression speaks of those on whom God says he will pour out his Spirit.','noun',/\bpour out (?:my|of my) spirit upon all flesh\b/i]
    ],
    ear:[
      [/^(?:give|gavest|giveth|incline|inclined) (?:thine |thy |his |her |their |an )?\|/i,'H241','hn','ozen','Attention given to the words being spoken. Turning the ear is a way of expressing willingness to listen.'],
      [/^(?:the |his |her |their |our |your )?\|(?:s)?\s+(?:are|were) open (?:unto|to)\b/i,'H241','hn','ozen','Readiness to hear what is said, especially the prayer or cry indicated in the passage.']
    ],
    mouth:[
      [/^(?:by|according to) the \|\s+of the LORD\b/,'H6310','hn','peh','The command or spoken instruction of the LORD. The expression identifies whose direction is being followed.'],
      [/^(?:by|from|out of|at) the \|\s+of (?:two|three) witnesses\b/i,'H6310','hn','peh','The spoken testimony of the witnesses named in the passage.'],
      [/^(?:by|from|out of|at) the \|\s+of (?:two|three) witnesses\b/i,'G4750','gn','stoma','The testimony given by the stated number of witnesses.']
    ],
    way:[
      [/^(?:keep|walk in|departed from|forsaken) (?:the )?\|\s+of the LORD\b/,'H1870','hn','derek','The course of conduct the LORD teaches. Keeping or walking in it means living according to his direction.'],
      [/^a \|\s+in the wilderness\b/i,'H1870','hn','derek','A route through the wilderness, pictured as a path that can be prepared or opened.','noun',/\b(?:prepare|make|maketh|made|new)\b/i]
    ],
    sword:[
      [/^(?:with|by) the edge of the \|/i,'H2719','hn','chereb','A sword used as a weapon. The expression refers to attacking with its cutting edge.','noun',/\b(?:smote|slay|slew|kill\w*|destroy\w*|perish\w*|fall|fallen)\b/i],
      [/^(?:with|by) the edge of the \|/i,'G3162','gn','machaira','A sword used in battle or killing. The expression refers to its cutting edge.','noun',/\b(?:smote|slay|slew|kill\w*|destroy\w*|perish\w*|fall|fallen)\b/i]
    ],
    dry:[
      [/^on \|\s+(?:land|ground)\b/i,'H3004','hn','yabbashah','Land without water underfoot. The passage identifies the ground on which the people could cross or stand.','noun',/\b(?:sea|Jordan|waters|river)\b/i]
    ],
    bread:[
      [/^\|\s+of the presence\b/i,'H3899','hn','lechem','Bread set out in the sanctuary in the LORD’s presence.'],
      [/^(?:eat|ate|eaten) unleavened \|/i,'H4682','hn','matstsah','Flat bread made without leaven. The passage identifies it as the bread being eaten.']
    ],
    even:[
      [/^(?:at|unto|until|till|in the) \|(?=[\s,:;.!?]|$)/i,'H6153','hn','erev','Evening, the latter part of the day. The expression locates the action at that time.'],
      [/^(?:at|unto|until|till|in the) \|(?=[\s,:;.!?]|$)/i,'G3798','ga','opsios','Evening, when the day was drawing to a close. The phrase gives the time of the action.','adjective']
    ],
    written:[
      [/^(?:as |for )?it is \|/i,'G1125','gv','grapho','Recorded in Scripture. The wording introduces or appeals to the authority of what the passage quotes.','verb'],
      [/^(?:as |for )?it is \|\s+in the book\b/i,'H3789','hv','katab','Set down in the book named in this passage. The wording points the reader to a written record.','verb'],
      [/^\|\s+in (?:the |this )book\b/i,'H3789','hv','katab','Recorded in the book identified in the passage. This is a reference to a written record.','verb']
    ],
    sent:[
      [/^\|\s+(?:forth |out )?(?:their |his |her |the |some )?messengers?\b/i,'H7971','hv','shalach','Dispatched messengers to carry out the task or deliver the communication described.','verb'],
      [/^\|\s+(?:forth |out )?(?:their |his |her |the |some )?(?:servants?|disciples?)\b/i,'G649','gv','apostello','Dispatched the people named to carry out the task or take the message given to them.','verb']
    ],
    give:[
      [/^\|\s+(?:him |her |them |me |thee |us |you )?charge\b/i,'H6680','hv','tsavah','Commanded or entrusted someone with the obligation described in the passage.','verb'],
      [/^\|\s+them (?:into|up unto) the hand\b/i,'H5414','hv','nathan','Handed people over to the power of the one named next. The passage describes a transfer of control.','verb'],
      [/^\|\s+(?:him |her |them |me |thee |us |you )?thanks\b/i,'G2168','gv','eucharisteo','Expressed thanks. In this passage the action acknowledges what was received or provided.','verb'],
      [/^\|\s+up (?:the )?ghost\b/i,'G1634','gv','ekpsycho','Breathed the last breath and died. The older English expression describes the person’s death.','verb']
    ],
    made:[
      [/^\|\s+(?:him |her |them |me |thee |us |you )?(?:a |an )?covenant\b/i,'H3772','hv','karath','Entered into or established the covenant. The Hebrew expression literally uses the verb for cutting.','verb'],
      [/^\|\s+(?:him |her |them |me |thee |us |you )?to sit\b/i,'H3427','hv','yashab','Caused someone to sit or placed them in a seated position. The construction describes what another person brings about.','verb'],
      [/^\|\s+(?:him |her |them |me |thee |us |you )?whole\b/i,'G4982','gv','sozo','Restored to health. The passage uses the verb in the setting of healing or recovery.','verb',/\b(?:heal\w*|sick\w*|disease\w*|blind|lame|leper|infirmity|faith)\b/i]
    ],
    whole:[
      [/^(?:made|maketh|make) (?:him |her |them |me |thee |us |you )?\|/i,'G4982','gv','sozo','Restored to health or soundness. This is the result of the healing described in the passage.','adjective',/\b(?:heal\w*|sick\w*|disease\w*|blind|lame|leper|infirmity|faith)\b/i]
    ],
    shot:[
      [/^\|\s+(?:an? |the )?arrows?\b/i,'H3384','hv','yarah','Released an arrow with a bow. The passage describes the actual act of shooting.','verb']
    ],
    commandment:[
      [/^(?:keep|kept|keepeth|keeping) (?:the |his |my |thy |their |your )\|/i,'H4687','hn','mitsvah','An instruction that the person or people are expected to obey. Keeping it means carrying it out.'],
      [/^(?:keep|kept|keepeth|keeping) (?:the |his |my |thy |their |your )\|/i,'G1785','gn','entole','An instruction to be obeyed. The passage speaks of observing the command rather than merely knowing it.']
    ],
    statute:[
      [/^(?:keep|kept|keepeth|keeping|walk in) (?:the |his |my |thy |their |your )\|/i,'H2706','hn','choq','A prescribed requirement or standing rule. The passage speaks of observing it in practice.'],
      [/^(?:keep|kept|keepeth|keeping|walk in) (?:the |his |my |thy |their |your )\|/i,'H2708','hn','chuqqah','An established ordinance to be observed. The wording identifies it as a continuing obligation.']
    ],
    holy:[
      [/^\|\s+place\b/i,'H6944','hn','qodesh','Set apart for worship. The phrase identifies a sacred area rather than describing the appearance of the place.','adjective',/\b(?:tabernacle|sanctuary|altar|temple|priest\w*|vail|veil)\b/i],
      [/^\|\s+place\b/i,'G40','ga','hagios','Set apart for sacred use. The term identifies the place by its relation to worship.','adjective',/\b(?:tabernacle|sanctuary|altar|temple|priest\w*|vail|veil)\b/i]
    ],
    offerings:[
      [/^burnt \|/i,'H5930','hn','olah','Sacrifices placed on the altar and burned. The phrase names this particular kind of offering.'],
      [/^peace \|/i,'H8002','hn','shelamim','Sacrificial offerings of well-being or fellowship. The phrase names a particular kind of offering in Israel’s worship.']
    ],
    water:[
      [/^(?:draw|drew|draweth) \|\s+(?:out of|from|at)\b/i,'H4325','hn','mayim','Water collected from the source named in this passage. The expression describes drawing it out.'],
      [/^\|\s+of life\b/i,'G5204','gn','hydor','Water pictured as giving life. The expression speaks of the life offered in the passage.','noun',null,/^revelation$/]
    ],
    light:[
      [/^\|\s+of the world\b/i,'G5457','gn','phos','Light as a picture of truth made visible and guidance given to others.','noun',null,/^(?:matthew|john)$/],
      [/^\|\s+of (?:the |thy |your )?countenance\b/i,'H216','hn','or','Favor or welcome pictured as the brightness of the face. The expression describes how someone is received.','noun',null,/^(?:psalms|proverbs)$/]
    ],
    right:[
      [/^\|\s+hand of (?:God|the Lord|power|the Majesty)\b/i,'G1188','ga','dexios','The right side in the expression “right hand.” In this passage it identifies a place of honor and authority.','adjective'],
      [/^\|\s+hand (?:hath|shall|will)\s+(?:save|uphold|get|bring)\b/i,'H3225','hn','yamin','The right hand as a picture of strength put into action. The passage connects it with help or deliverance.','adjective']
    ],
    hope:[
      [/^\|\s+of (?:the )?(?:resurrection|eternal life|glory)\b/i,'G1680','gn','elpis','Confident expectation of what the passage says is ahead, such as resurrection or life with God.']
    ],
    dead:[
      [/^(?:raised?|risen|rose|rise) (?:him |her |them |me |thee |us |you )?from the \|/i,'G3498','ga','nekros','People who have died. Rising or being raised from the dead describes a return to life.']
    ],
    eat:[
      [/^\|\s+(?:of )?the (?:passover|pasch)\b/i,'G5315','gv','esthio','To share the Passover meal. The wording places the eating within the observance named here.','verb']
    ],
    walk:[
      [/^\|\s+(?:according to|after) (?:the Spirit|the flesh)\b/,'G4043','gv','peripateo','To conduct one’s life. Walking describes the way a person lives under the influence named in the passage.','verb'],
      [/^\|\s+in (?:my|thy|his|the Lord’s) (?:statutes|laws|commandments|ways)\b/i,'H1980','hv','halak','To live by the instructions named here. Walking is a picture of continuing in that course of conduct.','verb']
    ],
    rest:[
      [/^\|\s+from (?:all )?(?:thy|his|their|your) (?:work|works|labour|labours)\b/i,'H7673','hv','shabath','To cease or pause from the work described. The wording identifies what the person stops doing.','verb'],
      [/^\|\s+from (?:their|your) labours\b/i,'G373','gv','anapauo','To cease from toil and find relief. The passage speaks of rest from the labors named.','verb']
    ],
    come:[
      [/^\|\s+to pass\b/i,'H1961','hv','hayah','Happened or took place. The expression brings the event that follows into the account.','verb'],
      [/^\|\s+to pass\b/i,'G1096','gv','ginomai','Happened or took place. The expression introduces the event or circumstance described next.','verb'],
      [/^(?:the )?word of the LORD \|\s+(?:again )?unto\b/,'H1961','hv','hayah','Was received as a message from the LORD. The expression introduces the revelation given to the person named.','verb'],
      [/^\|\s+(?:out|up) (?:out )?of (?:the land of )?Egypt\b/i,'H3318','hv','yatsa','Left Egypt. The expression describes departure from the place where the people had been living.','verb']
    ],
    heard:[
      [/^\|\s+(?:the |a )?(?:word|report|news) (?:of|from)\b/i,'H8085','hv','shama','Received or learned the message identified in the passage. The wording tells how the person learned of it.','verb'],
      [/^\|\s+(?:the |a )?(?:word|report|news) (?:of|from)\b/i,'G191','gv','akouo','Heard or learned the message named in the passage. The action is receiving the report or teaching.','verb'],
      [/^\|\s+(?:their |his |her |my |thy |our )?(?:cry|cries|groaning|prayer)\b/i,'H8085','hv','shama','Heard the appeal described in the passage. The wording identifies the plea to which attention was given.','verb']
    ],
    land:[
      [/^(?:possess|possessed|possesseth|inherit) (?:the |this |that )\|/i,'H776','hn','erets','The territory to be occupied or inherited. The wording concerns possession of the land.'],
      [/^\|\s+(?:that|which) (?:the LORD|the Lord|God) (?:gave|giveth|shall give)\b/,'H776','hn','erets','The territory God gives as a place for the people to settle and live.']
    ],
    earth:[
      [/^(?:upon|on) the face of (?:the |all the )\|/i,'H776','hn','erets','The land surface on which people live or an event takes place. The surrounding words give its extent.'],
      [/^(?:the )?(?:kings|nations|inhabitants) of the \|/i,'G1093','gn','ge','The inhabited earth, identified through its rulers, nations or peoples.']
    ],
    cities:[
      [/^\|\s+(?:of|for) refuge\b/i,'H5892','hn','ir','Towns appointed as places of refuge. The passage describes settlements to which an accused person could flee.','noun',null,/^(?:numbers|deuteronomy|joshua|[12]-chronicles)$/],
      [/^(?:built|fenced|fortified|took) (?:the |all the )?\|/i,'H5892','hn','ir','Inhabited settlements. The surrounding action concerns building them, securing them or taking control of them.']
    ],
    offer:[
      [/^\|\s+(?:an? |the |their |his )?(?:burnt offerings?|sacrifices?)\b/i,'H5927','hv','alah','Presented a sacrifice on the altar. The verb describes bringing up what was to be offered.','verb']
    ],
    firmament:[
      [/^(?:an? |the )?\|\s+(?:in the midst|of the heaven)\b/i,'H7549','hn','raqia','The expanse described in the creation account. The passage locates it among the waters or speaks of it as the heavens.','noun',null,/^genesis$/]
    ],
    man:[
      [/^a \|\s+leave his father and his mother\b/i,'H376','hn','ish','The man forming a new household with his wife. The passage describes him leaving his parents and joining his wife.','noun',null,/^genesis$/]
    ]
  };

  var kjvPassageActions={
    set:[
      [/^\|\s+(?:his|her|their|my|thy|your) face (?:toward|towards|to|against)\b/i,'H7760','hv','sum','Directed attention or intention toward the place or goal named next. Setting the face describes taking that direction.','verb'],
      [/^\|\s+up (?:a|an|the) (?:pillar|altar|image|standard)\b/i,'H6965','hv','qum','Raised or erected the object named. It was placed upright for the purpose given in the passage.','verb',null,/^(?:genesis|exodus|numbers|deuteronomy|joshua|[12]-samuel|[12]-kings|daniel|jeremiah)$/],
      [/^\|\s+on the throne\b/i,'H3427','hv','yashab','Sat in the ruler’s seat. The wording places the person on the throne.','verb']
    ],
    saw:[
      [/^\|\s+(?:him|her|them|me|us|thee) (?:coming|standing|sitting|walking|afar off)\b/i,'H7200','hv','raah','Caught sight of the person or people. The following words describe their position or what they were doing.','verb'],
      [/^\|\s+(?:him|her|them|me|us|thee) (?:coming|standing|sitting|walking|afar off)\b/i,'G1492','gv','eido','Saw the person or people. The passage specifies where they were or what they were doing.','verb'],
      [/^God \|\s+that it was good\b/,'H7200','hv','raah','Observed and judged what had been made to be good. God is evaluating the result in the creation account.','verb',null,/^genesis$/]
    ],
    rise:[
      [/^\|\s+(?:up )?from the dead\b/i,'G450','gv','anistemi','Return to life after death. The wording describes resurrection.','verb'],
      [/^\|\s+(?:up )?from the dead\b/i,'G1453','gv','egeiro','Be restored to life after death. The wording describes resurrection.','verb'],
      [/^\|\s+(?:up )?early in the morning\b/i,'H7925','hv','shakam','Get up early to begin the action that follows. The expression fixes the time at the start of the day.','verb']
    ],
    rose:[
      [/^\|\s+(?:up )?early in the morning\b/i,'H7925','hv','shakam','Got up early to begin the action that follows. The expression fixes the time at the start of the day.','verb'],
      [/^\|\s+(?:up )?from the dead\b/i,'G450','gv','anistemi','Returned to life after death. The wording describes resurrection.','verb']
    ],
    bring:[
      [/^\|\s+forth (?:a |an |the )?(?:son|daughter|child|children)\b/i,'H3205','hv','yalad','Give birth to the child named or described. Bringing forth refers to childbirth.','verb'],
      [/^\|\s+forth (?:a |an |the )?(?:son|daughter|child|children)\b/i,'G5088','gv','tikto','Give birth to the child named or described. Bringing forth refers to childbirth.','verb']
    ],
    brought:[
      [/^\|\s+forth (?:a |an |the )?(?:son|daughter|child|children)\b/i,'H3205','hv','yalad','Gave birth to the child named or described. Bringing forth refers to childbirth.','verb'],
      [/^\|\s+forth (?:a |an |the )?(?:son|daughter|child|children)\b/i,'G5088','gv','tikto','Gave birth to the child named or described. Bringing forth refers to childbirth.','verb'],
      [/^\|\s+(?:them|you|thee|us) (?:up )?out of (?:the land of )?Egypt\b/i,'H3318','hv','yatsa','Led the people out of Egypt. The Hebrew verb presents their departure as something the named agent brought about.','verb']
    ],
    bear:[
      [/^\|\s+(?:much |good |more )?fruit\b/i,'G5342','gv','phero','Produce fruit. In the vine and branch teaching this pictures what grows from remaining in Christ.','verb',null,/^john$/],
      [/^\|\s+(?:their|his|your|thy|our) iniquit(?:y|ies)\b/i,'H5375','hv','nasa','Carry the guilt or consequences of the wrongdoing described.','verb'],
      [/^\|\s+record\b/i,'G3140','gv','martyreo','Give testimony to what is stated in the passage. Bearing record means testifying.','verb']
    ],
    hold:[
      [/^\|\s+fast\b/i,'G2722','gv','katecho','Keep hold of what the passage says to retain. The expression describes continuing to hold it firmly.','verb',/\b(?:faith|word|tradition\w*|confession|profession|good|confidence|hope)\b/i],
      [/^\|\s+fast\b/i,'H2388','hv','chazaq','Hold firmly to the instruction or commitment described. The expression pictures keeping a firm grip on it.','verb',/\b(?:instruction|law|covenant)\b/i]
    ],
    visited:[
      [/^\|\s+his people\b/i,'H6485','hv','paqad','Turned attention to his people and acted on their behalf. The surrounding event explains what that care meant.','verb',/\b(?:bread|affliction|deliver\w*|remember\w*)\b/i],
      [/^\|\s+his people\b/i,'G1980','gv','episkeptomai','Came to the aid of his people. The passage speaks of God taking notice and acting for them.','verb',null,/^luke$/]
    ],
    visit:[
      [/^\|\s+(?:the |their |your )?iniquit(?:y|ies)\b/i,'H6485','hv','paqad','Call the wrongdoing to account. The expression concerns bringing consequences for the iniquity named.','verb',/\b(?:upon|punish\w*|fathers|children)\b/i]
    ],
    put:[
      [/^\|\s+(?:him|her|them|me|us|you|thee) to death\b/i,'H4191','hv','muth','Cause the person or people named to die. The expression describes a killing or a sentence of death.','verb'],
      [/^\|\s+(?:him|her|them|me|us|you|thee) to death\b/i,'G2289','gv','thanatoo','Kill or execute the person named. Putting to death describes causing that person’s death.','verb'],
      [/^\|\s+(?:away|off) (?:the |his |her |their |your |thy )?(?:evil|anger|wrath|malice|sin)\b/i,'G659','gv','apotithemi','Discard or leave behind the conduct named. The expression pictures setting it aside.','verb']
    ],
    opened:[
      [/^\|\s+(?:his|her|their|my|thy|your|the) eyes\b/i,'H6491','hv','paqach','Enabled the people named to see or perceive what was before them. Opening the eyes describes gaining that sight or awareness.','verb'],
      [/^\|\s+(?:his|her|their|my|thy|your|the) eyes\b/i,'G455','gv','anoigo','Enabled the person named to see. The wording concerns the gaining or recovery of sight.','verb',/\b(?:blind|blindness|see|sight)\b/i]
    ],
    sworn:[
      [/^(?:had |hath |has )?\|\s+(?:unto|to) (?:Abraham|Isaac|Jacob|David|thy fathers|your fathers)\b/,'H7650','hv','shaba','Bound himself by an oath to the person or ancestors named. The passage recalls the promise made under that oath.','verb']
    ],
    host:[
      [/^\|\s+of heaven\b/i,'H6635','hn','tsaba','The ordered company of the heavens. The surrounding words identify it with the heavenly bodies or the beings of heaven.','noun',/\b(?:sun|moon|stars|heaven|worship\w*)\b/i],
      [/^(?:captain|captains) of (?:the |his |their )\|/i,'H6635','hn','tsaba','An organized army. The captain referred to is a commander of its forces.']
    ],
    camp:[
      [/^(?:without|outside|out of) the \|/i,'H4264','hn','machaneh','The encampment where the people were living. The expression locates the action beyond its boundary.'],
      [/^(?:without|outside|out of) the \|/i,'G3925','gn','parembole','The camp in the account of communal worship. The passage uses its boundary to locate what is carried outside.','noun',null,/^hebrews$/]
    ],
    charge:[
      [/^(?:keep|kept|keeping) (?:the |his |my |thy |your |their )\|/i,'H4931','hn','mishmereth','A duty entrusted to the people named. Keeping the charge means carrying out that responsibility.']
    ],
    field:[
      [/^(?:beast|beasts) of the \|/i,'H7704','hn','sadeh','Open country where the animals live. The expression refers to the animals associated with that land.'],
      [/^(?:bought|buy|purchased) (?:a |the )\|/i,'H7704','hn','sadeh','A piece of land that can be bought and held. The passage treats the field as property.']
    ],
    fire:[
      [/^\|\s+(?:from|out of) heaven\b/i,'H784','hn','esh','Fire described as coming down from heaven. The passage identifies its source as part of the event.'],
      [/^(?:burn|burnt|burned) (?:them |it |him )?(?:with|in) \|/i,'H784','hn','esh','Flame or heat that burns what the passage names. The expression describes how it was consumed.']
    ],
    reign:[
      [/^(?:began|begin) to \|/i,'H4427','hv','malak','Take up rule as king. The phrase marks the start of the ruler’s time on the throne.','verb'],
      [/^\|\s+over (?:them|us|you|Israel|Judah)\b/i,'H4427','hv','malak','Exercise royal rule over those named. The passage identifies the people under the king’s authority.','verb']
    ],
    servant:[
      [/^(?:my|his|the) \|\s+(?:Moses|Joshua|David|Job)\b/,'H5650','hn','ebed','A person identified by service to God. The name that follows identifies which person God entrusted with that work.'],
      [/^\|\s+(?:of|to) (?:Jesus Christ|Christ Jesus)\b/,'G1401','gn','doulos','Someone bound to serve Jesus Christ. The writer uses this title to explain whom he serves.','noun',null,/^(?:romans|galatians|philippians|titus|james|2-peter|jude)$/],
      [/^(?:a|the|his|thy) \|/i,'G1401','gn','doulos','An enslaved member of the household, subject to the master’s orders.','noun',/\b(?:centurion|lord of that servant|fellows?ervants?)\b/i,/^(?:matthew|luke)$/],
      [/^(?:hired|a hired|his hired) \|/i,'H7916','hn','sakir','A laborer hired for wages. The phrase describes the worker’s status for the rule stated here.','noun',null,/^(?:exodus|leviticus|deuteronomy)$/]
    ],
    said:[
      [/^\|\s+unto (?:him|her|thee|me) in a dream\b/i,'H559','hv','amar','Spoke in a dream. The words that follow are what the dreamer heard.','verb'],
      [/^(?:cried|prayed) (?:unto|to) (?:the LORD|God),? and \|/,'H559','hv','amar','Spoke the words of a prayer addressed to God.','verb'],
      [/^\|\s+unto (?:me|him|thee),? thus saith the LORD\b/i,'H559','hv','amar','Introduced a prophetic message that is presented as coming from the LORD.','verb'],
      [/^(?:answered|answereth) (?:him|them|her),? and \|/i,'G2036','gv','epo','Replied to the person or people being addressed. The words that follow give the reply.','verb']
    ],
    day:[
      [/^\|\s+of (?:the battle|battle)\b/i,'H3117','hn','yom','The time on which the battle took place or was expected to take place.'],
      [/^\|\s+of (?:his|thy) wrath\b/i,'H3117','hn','yom','The time when the anger described comes to expression, including the judgment it brings.'],
      [/^\|\s+of (?:his|her|their) birth\b/i,'H3117','hn','yom','The day when the person named was born.'],
      [/^\|\s+and night\b/i,'G2250','gn','hemera','The daylight part of the daily cycle. Paired with night, the phrase spans the whole cycle.','noun',/\b(?:serv\w*|fast\w*|pray\w*|ceas\w*|labour\w*)\b/i]
    ],
    death:[
      [/^\|\s+of (?:his|thy|my|their) (?:father|mother|husband|wife|son)\b/i,'H4194','hn','maveth','The end of the named relative’s life. The passage sets the events in relation to that loss.'],
      [/^(?:the|a) sentence of \|/i,'G2288','gn','thanatos','A judgment or expectation that life would be taken. In this passage it describes the danger the speakers faced.','noun',null,/^2-corinthians$/]
    ],
    heart:[
      [/^\|\s+was (?:heavy|sad|sore|troubled)\b/i,'H3820','hn','leb','The person’s inner feelings. The expression describes the distress they felt.'],
      [/^(?:incline|inclined) (?:his|her|my|thy|your|their|our) \|\s+(?:unto|to)\b/i,'H3820','hn','leb','The center of a person’s willingness. Inclining the heart means becoming disposed to do what the passage names.'],
      [/^\|\s+shall (?:rejoice|be glad)\b/i,'G2588','gn','kardia','The inner life or feelings of the person. The passage describes inward joy in response to what happens.']
    ],
    head:[
      [/^\|\s+of (?:the house|the fathers|the tribe)\b/i,'H7218','hn','rosh','The leader or representative of the family or tribal group named next.'],
      [/^(?:the )?\|\s+of the corner\b/i,'G2776','gn','kephale','The principal stone at the corner, used here as an image of the one who was rejected and then honored.','noun',/\bstone\b/i],
      [/^\|\s+of (?:the body|the church)\b/i,'G2776','gn','kephale','The one who directs and unites the body. The passage applies this image to Christ and the church.','noun',null,/^(?:ephesians|colossians)$/]
    ],
    ways:[
      [/^\|\s+of (?:the LORD|God)\b/,'H1870','hn','derek','The conduct or course associated with God in this passage. Walking in these ways means following his directions.','noun',/\b(?:walk\w*|keep\w*|commandment\w*|taught|teach\w*)\b/i],
      [/^\|\s+of (?:the wicked|the ungodly|evil men)\b/i,'H1870','hn','derek','The course of life or habitual conduct of the people described.']
    ],
    men:[
      [/^\|\s+of war\b/i,'H376','hn','ish','Men serving as fighters. The passage counts or describes them in their military role.'],
      [/^\|\s+of war\b/i,'H582','hn','enosh','Men serving as fighters. The expression identifies them by their military role.'],
      [/^\|\s+of valour\b/i,'H376','hn','ish','Men known for courage or fighting ability. The passage names them in that role.']
    ],
    keep:[
      [/^\|\s+(?:all |these |his |my |thy |the )?(?:statutes|commandments|ordinances)\b/i,'H8104','hv','shamar','Observe the commands named next by carrying them out.','verb'],
      [/^\|\s+(?:his|my|thy|the) (?:commandments|word)\b/i,'G5083','gv','tereo','Observe the teaching or commands identified here. The passage calls for people to hold to them in practice.','verb'],
      [/^\|\s+(?:the |my |his |thy )?sabbath\b/i,'H8104','hv','shamar','Observe the Sabbath in the manner required by the surrounding command.','verb']
    ],
    give:[
      [/^\|\s+thanks unto the LORD\b/,'H3034','hv','yadah','Express thanksgiving to the LORD. The psalm calls on the people to speak of what he has done.','verb',null,/^psalms$/],
      [/^\|\s+(?:him|her|them) (?:a |an |the )?name\b/i,'H7121','hv','qara','Named the person. The passage describes the giving or calling of a name.','verb']
    ]
  };

  var kjvCorpusClassifications={
    LORD:[
      [/^\|\s+(?:appeared|revealed himself) (?:unto|to)\b/,'H3068','hp','YHWH','YHWH, Israel’s God, who makes himself known to the person named next.','proper noun'],
      [/^\|\s+(?:commanded|charged) (?:him|them|thee|Moses|Aaron|Joshua|David|his servants)\b/,'H3068','hp','YHWH','YHWH, Israel’s God, who gives the command being carried out or reported.','proper noun'],
      [/^\|\s+(?:heard|answered) (?:him|her|them|me|thee|their prayer|my prayer)\b/,'H3068','hp','YHWH','YHWH, Israel’s God, who hears or responds to the person calling on him.','proper noun'],
      [/^\|\s+(?:delivered|saved|redeemed) (?:Israel|them|him|thee|you|us)\b/,'H3068','hp','YHWH','YHWH, Israel’s God, identified as the one who rescues the people or person named.','proper noun'],
      [/^(?:prayed|cried|pray|cry|called|call) (?:unto|to|upon) the \|/i,'H3068','hp','YHWH','YHWH, Israel’s God, to whom the prayer or appeal is directed.','proper noun'],
      [/^(?:the eyes|the sight|the presence) of the \|/i,'H3068','hp','YHWH','YHWH, Israel’s God. The expression places the action under his observation or judgment.','proper noun'],
      [/^\|\s+(?:shall|will) (?:judge|punish|smite|destroy|cut off)\b/,'H3068','hp','YHWH','YHWH, Israel’s God, named as the one who will carry out the judgment described.','proper noun']
    ],
    God:[
      [/^\|\s+(?:blessed|remembered|heard|answered|delivered|saved) (?:him|her|them|Israel|Noah|Rachel|thee|us|you)\b/,'H430','hn','elohim','God, named as the one who acts on behalf of the person or people next identified.','proper noun'],
      [/^(?:prayed|cried|pray|cry|called|call) (?:unto|to|upon) \|/,'H430','hn','elohim','God, the one to whom the speaker directs the prayer or appeal.','proper noun'],
      [/^\|\s+(?:raised|hath raised) (?:him|Jesus|Christ)\b/,'G2316','gn','theos','God, identified as the one who raised Jesus from death.','proper noun',/\b(?:dead|rose|resurrection|crucified|slew|killed|grave)\b/i]
    ],
    israel:[
      [/^\|\s+(?:out of|from) (?:the land of )?Egypt\b/,'H3478','hp','Yisrael','The Israelite people being described in connection with their departure from Egypt.','proper noun',/\b(?:brought|bring|came|come|led|lead|went|called)\b/i],
      [/^(?:the elders|the princes|the congregation|the assembly) of \|/i,'H3478','hp','Yisrael','The people of Israel as a community. The words before the name specify the group drawn from that community.','proper noun'],
      [/^(?:the king|the kings) of \|/i,'H3478','hp','Yisrael','The kingdom of Israel identified by its ruler or rulers.','proper noun',null,/^(?:[12]-kings|[12]-chronicles|hos(?:ea)?|amos|micah)$/],
      [/^(?:all )?\|\s+(?:gathered|assembled|came together|went up together)\b/i,'H3478','hp','Yisrael','The Israelites as a group taking part in the gathering described.','proper noun']
    ],
    people:[
      [/^(?:the )?\|\s+(?:were numbered|that were numbered)\b/i,'H5971','hn','am','The population being counted for the purpose described in the passage.'],
      [/^(?:the )?\|\s+(?:answered|said unto|said to)\b/i,'H5971','hn','am','The group speaking collectively in the exchange described.'],
      [/^(?:the )?\|\s+(?:of the land|of the country|of the city)\b/i,'H5971','hn','am','The inhabitants of the place named next.'],
      [/^(?:my|thy|your|his|our) \|\s+(?:from|out of|into)\b/i,'H5971','hn','am','The speaker’s community, described in relation to the place the people leave or enter.','noun',/\b(?:bring\w*|gather\w*|led|lead\w*|carri\w*|deliver\w*)\b/i],
      [/^(?:all the|the) \|\s+(?:that were with|which were with|with)\b/i,'H5971','hn','am','The group accompanying the leader or person identified next.']
    ],
    king:[
      [/^\|\s+(?:commanded|decreed|sent|appointed|called for)\b/i,'H4428','hn','melek','The ruler exercising royal authority by giving an order or commissioning an action.'],
      [/^(?:before|unto|to) the \|/i,'H4428','hn','melek','The ruler approached or addressed in the account. The action takes place in relation to the royal court.','noun',/\b(?:brought|came|come|went|stood|sent|spake|answered|said|told)\b/i,/^(?:[12]-samuel|[12]-kings|[12]-chronicles|esther|nehemiah)$/],
      [/^(?:the )?\|\s+(?:of Assyria|of Syria|of Egypt|of Moab|of Edom|of Babylon|of Persia|of Israel|of Judah)\b/i,'H4428','hn','melek','The ruler of the political kingdom named in the title.','noun',/\b(?:reigned|slew|besieged|army|war|battle|kingdom|servants)\b/i],
      [/^\|\s+(?:sat|sitteth) (?:upon|on) (?:his|the) throne\b/i,'H4428','hn','melek','The ruler sitting in the royal seat. The throne marks the person’s authority in this account.']
    ],
    kings:[
      [/^\|\s+(?:of the earth|of the nations)\b/i,'H4428','hn','melek','The governing rulers of the countries in view. The phrase treats their actions together.'],
      [/^\|\s+(?:of Israel|of Judah|of Edom|of the Amorites)\b/i,'H4428','hn','melek','A series or group of royal rulers identified by the people or territory they govern.']
    ],
    son:[
      [/^\|\s+of (?:his|her|thy|my) (?:father|mother|wife|handmaid)\b/i,'H1121','hn','ben','A male child described through the family relationship stated in the passage.'],
      [/^(?:his|her|thy|my) (?:only|firstborn|youngest|eldest|beloved) \|/i,'H1121','hn','ben','A male child whose place in the family is specified by the preceding description.'],
      [/^(?:his|her|thy|my) (?:only|firstborn|beloved) \|/i,'G5207','gn','huios','A son distinguished by the family relationship or affection named just before the word.'],
      [/^(?:bare|bore|begat|beget) (?:him |her |unto him |unto her )?(?:a )?\|/i,'H1121','hn','ben','The male child brought into the family through the birth or parentage reported here.']
    ],
    daughter:[
      [/^(?:his|her|my|thy|their|your) (?:youngest|eldest|only|little|firstborn) \|/i,'H1323','hn','bat','A daughter whose place or age in the family is specified by the preceding description.'],
      [/^(?:gave|give|take|took) (?:him |her |me |thee |you )?(?:his|her|my|thy|their|your) \|\s+(?:to wife|for a wife)\b/i,'H1323','hn','bat','The woman identified as someone’s daughter in the account of her marriage.']
    ],
    sons:[
      [/^(?:and|all|these are|the names of) (?:the )?\|\s+of [A-Z][a-z]+\b/,'H1121','hn','ben','The male children or descendants of the person named. The passage identifies this family group in a list or record.','noun',null,/^(?:genesis|exodus|numbers|joshua|[12]-samuel|[12]-kings|[12]-chronicles|ezra|nehemiah)$/],
      [/^(?:his|her|thy|my) (?:three|two|four|five|seven|ten) \|/i,'H1121','hn','ben','The male children of the person identified by the possessive. The number specifies the family group in view.']
    ],
    wife:[
      [/^(?:took|take|given|give|gave) (?:him|her|me|thee|you) (?:a |to )?\|/i,'H802','hn','ishshah','A woman entering the marriage described here. The wording identifies the person to whom she is married.'],
      [/^(?:his|her|thy|my|your|their) \|\s+(?:conceived|bare|bore)\b/i,'H802','hn','ishshah','The spouse who becomes pregnant or gives birth in this account.']
    ],
    father:[
      [/^(?:house|household) of (?:his|her|my|thy|your|their) \|/i,'H1','hn','av','The parent or family head whose household is named in the phrase.'],
      [/^(?:buried (?:him|her|me|thee) with|went down unto) (?:his|her|my|thy|your|their) \|/i,'H1','hn','av','The parent referred to in describing the family burial or visit.'],
      [/^(?:honour|honor|obey) (?:thy|your) \|\s+and (?:thy |your )?mother\b/i,'G3962','gn','pater','One’s male parent. The command pairs honoring him with honoring one’s mother.']
    ],
    house:[
      [/^\|\s+of (?:my|thy|his|her|their|your) father\b/i,'H1004','hn','bayith','The parent’s household, including family and the people belonging to it.','noun',/\b(?:family|kindred|tribe|inheritance|kinsman|household)\b/i],
      [/^(?:went|go|come|came|entered) (?:up |down |in )?(?:into|unto|to) (?:the|his|her|my|thy|their|your) \|/i,'H1004','hn','bayith','The building entered or approached. The surrounding account locates the next action there.','noun',/\b(?:door|shut|sit|sat|sleep|eat|drink|lodg\w*|servant|window)\b/i],
      [/^(?:went|go|came|come|entered) (?:in )?(?:into|to|unto) (?:the|his|her|my|thy|their|your) \|/i,'G3624','gn','oikos','The dwelling entered or approached. The account takes place in or at this building.','noun',null,/^(?:matthew|mark|luke|john|acts)$/],
      [/^(?:in|into|within|out of|from) (?:the|his|her|my|thy|their|your) \|/i,'H1004','hn','bayith','An inhabited building. The account locates the action in or near the dwelling.','noun',/\b(?:door|chamber|bed|window|roof|wall|threshold)\b/i],
      [/^(?:the )?\|\s+of David\b/,'H1004','hn','bayith','The royal family descended from David, whose line or rule is in view.','noun',/\b(?:kingdom|throne|judah|king|reign\w*|covenant)\b/i]
    ],
    day:[
      [/^(?:the|this|that|same|next|first|second|third|seventh) \|\s+(?:of|after|before)\b/i,'H3117','hn','yom','A day dated by reference to the event or period that follows.','noun',/\b(?:month|year|sabbath|feast|passover|festival|began|finished)\b/i],
      [/^(?:the|this|that) \|\s+(?:wherein|when|in which)\b/i,'H3117','hn','yom','The particular day on which the following event happened.','noun',/\b(?:came|died|slew|rose|built|entered|departed|delivered|finished)\b/i],
      [/^\|\s+of (?:the month|this month|the first month|the seventh month)\b/i,'G2250','gn','hemera','A date within the month identified here.'],
      [/^(?:from|until|unto) (?:this|that) \|/i,'H3117','hn','yom','The day used as the starting point or endpoint for the time period being described.']
    ],
    days:[
      [/^\|\s+of (?:the life|his life|her life|thy life|their life|our life)\b/i,'H3117','hn','yom','The span of someone’s life. The passage locates the event or condition within that lifetime.'],
      [/^(?:two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|thirty|forty|fifty|seventy) \|/i,'H3117','hn','yom','Days counted as a duration. The number states how long the action, condition or interval lasts.','noun',/\b(?:tarried|abode|remained|waited|fasted|journey|past|after|within|until|kept|finished|fulfilled|unclean)\b/i],
      [/^(?:two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|thirty|forty|fifty|seventy) \|/i,'G2250','gn','hemera','A span measured in days. The number gives the length of the interval described.','noun',/\b(?:tarried|abode|remained|waited|fasted|journey|after|until|fulfilled)\b/i]
    ],
    year:[
      [/^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth) \|\s+of\b/i,'H8141','hn','shanah','A year counted from the beginning of the rule or other period named next.'],
      [/^(?:the )?\|\s+of (?:jubile|release)\b/i,'H8141','hn','shanah','The year appointed for the release or return named in the law.','noun',null,/^(?:leviticus|deuteronomy|ezekiel)$/],
      [/^\|\s+(?:by year|after year)\b/i,'H8141','hn','shanah','A yearly interval. The repetition means the action happens again in successive years.']
    ],
    years:[
      [/^\|\s+old\b/i,'H8141','hn','shanah','Years of age. The number gives how long the person had lived at the event being described.'],
      [/^\|\s+old\b/i,'G2094','gn','etos','Years of age as measured at the point in the account specified here.'],
      [/^(?:reigned|served|lived|dwelt|continued|abode) (?:\w+\s+){1,5}\|/i,'H8141','hn','shanah','Years counted as the duration of the reign, residence, life or service stated before the number.','noun',/\b(?:reigned|served|lived|dwelt|continued|abode) (?:\w+\s+){1,5}years\b/i],
      [/^(?:after|within|for|until) (?:\w+\s+){1,4}\|/i,'G2094','gn','etos','Years of elapsed time or duration. The phrase places the event in relation to that interval.','noun',/\b(?:after|within|for|until) (?:\w+\s+){1,4}years\b/i]
    ],
    city:[
      [/^\|\s+of [A-Z][a-z]+(?:['’]s)?\b/,'H5892','hn','ir','The inhabited town identified by the name or association following the word.','noun',/\b(?:gate|walls?|round about|besieg\w*|dwelt|inhabitant\w*|returned|came|went)\b/i],
      [/^(?:out of|into|unto|to) (?:the|this|his|their) \|/i,'H5892','hn','ir','The town that the people or person are leaving or entering in this account.','noun',/\b(?:came|went|fled|go|come|return\w*|brought|led|entered)\b/i],
      [/^(?:out of|into|unto|to) (?:the|this|his|their) \|/i,'G4172','gn','polis','The town that the people named are entering, leaving or approaching.','noun',/\b(?:came|went|fled|go|come|return\w*|brought|led|entered)\b/i]
    ],
    cities:[
      [/^\|\s+(?:of the land|of the plain|of the valley|of Judah|of Israel)\b/i,'H5892','hn','ir','The towns located in the territory named next.'],
      [/^\|\s+(?:with their villages|and their villages|and the villages)\b/i,'H5892','hn','ir','The main towns in the list, distinguished from the smaller settlements associated with them.']
    ],
    hand:[
      [/^(?:stretched out|put forth|put out|lifted up|raised|laid) (?:his|her|my|thy|their|your) \|/i,'H3027','hn','yad','The physical hand used in the gesture or action described.'],
      [/^(?:stretched out|put forth|put out|lifted up|raised|laid) (?:his|her|my|thy|their|your) \|/i,'G5495','gn','cheir','The physical hand used to reach, touch or make the gesture in the account.'],
      [/^\|\s+of (?:the enemy|their enemies|the Philistines|the Midianites|Pharaoh)\b/i,'H3027','hn','yad','Power or control. The phrase describes coming under or escaping the authority of the group or ruler named.','noun',/\b(?:deliver\w*|sav\w*|resc\w*|escape\w*)\b/i]
    ],
    priest:[
      [/^\|\s+(?:shall|will) (?:look|see|pronounce|declare|examine)\b/i,'H3548','hn','kohen','The priest responsible for examining the case and deciding ritual status.','noun',null,/^leviticus$/],
      [/^\|\s+(?:shall|will) (?:offer|burn|sprinkle|make an atonement|put)\b/i,'H3548','hn','kohen','The priest responsible for carrying out the ritual action that follows.','noun',null,/^(?:exodus|leviticus|numbers|ezekiel)$/],
      [/^(?:chief|high|great) \|/i,'H3548','hn','kohen','The chief priest who holds oversight of the worship or priestly work described.']
    ],
    altar:[
      [/^\|\s+(?:of incense|of burnt offering)\b/i,'H4196','hn','mizbeach','The place set apart for the particular act of worship specified in the phrase.'],
      [/^(?:upon|on) (?:the|his|this) \|/i,'H4196','hn','mizbeach','The structure on which the offering is placed or burned.','noun',/\b(?:offer\w*|burn\w*|sacrifice\w*|incense)\b/i]
    ],
    commanded:[
      [/^(?:the LORD|God) \|\s+(?:Moses|Aaron|Joshua|him|them|Israel)\b/,'H6680','hv','tsavah','Gave an instruction requiring obedience. The passage identifies the recipient as accountable for carrying it out.','verb'],
      [/^(?:the king|David|Solomon|Moses) \|\s+(?:him|her|them|the people|the priests|his servants)\b/i,'H6680','hv','tsavah','Issued an instruction to the named people. Their response or the task itself belongs to the surrounding account.','verb']
    ],
    saw:[
      [/^\|\s+(?:a vision|in a vision|a dream|in a dream)\b/i,'H7200','hv','raah','Perceived the scene that appeared in a vision or dream. The following account describes what was shown.','verb'],
      [/^\|\s+(?:him|her|them|Jesus|a man) (?:coming|standing|sitting|walking|afar off)\b/i,'G3708','gv','horao','Caught sight of the person in the place or posture described.','verb']
    ],
    heard:[
      [/^\|\s+(?:the |his |her |their )?voice\b/i,'H8085','hv','shama','Perceived the sound of the voice. The account reports what the listener heard or did next.','verb'],
      [/^\|\s+(?:the |his |her |their )?voice\b/i,'G191','gv','akouo','Heard the voice described in the account. The surrounding words identify the speaker or the message.','verb'],
      [/^\|\s+of (?:all|what|the things|these things)\b/i,'G191','gv','akouo','Learned of the events through a report. The following words identify what was reported.','verb']
    ],
    said:[
      [/^(?:he|she|they|Moses|David|Samuel|Elijah),? \|\s+(?:unto|to) (?:the king|the people|their brethren|his servants|his disciples)\b/i,'H559','hv','amar','Addressed the group or leader named next. The following speech supplies the words spoken.','verb'],
      [/^(?:he|she|they|Jesus|Peter|Paul),? \|\s+(?:unto|to) (?:the people|the multitude|the disciples|his disciples|the Pharisees|him|her|them),/i,'G3004','gv','lego','Spoke to the listener or group identified in the line. The words after the address give what was said.','verb']
    ],
    saying:[
      [/^(?:answered|answering) (?:him |her |them )?[, ]*\|/i,'G3004','gv','lego','Gave the spoken reply. The surrounding exchange identifies the question or statement being answered.','verb'],
      [/^(?:asked|asking|inquired|enquired) (?:him |her |them )?[, ]*\|/i,'H559','hv','amar','Spoke to ask a question. The words that follow give the question itself.','verb'],
      [/^(?:cried|prayed) (?:unto the LORD|unto God|unto him|to him),? \|/i,'H559','hv','amar','Spoke the prayer or appeal directed to the person named.','verb']
    ],
    sword:[
      [/^(?:with|by) (?:the )?edge of the \|/i,'H2719','hn','cherev','The blade used in the deadly act. The expression “edge of the sword” names the means of killing.'],
      [/^(?:draw|drew|drawn|whet) (?:his|her|my|thy|their|your|the) \|/i,'H2719','hn','cherev','The weapon readied for use by drawing it or sharpening its blade.'],
      [/^(?:by|with) the \|/i,'H2719','hn','cherev','Death by armed attack. The passage identifies the sword as the means of killing.','noun',/\b(?:slain|slew|smote|die|died|kill\w*|fall\w*|fell|perish\w*)\b/i]
    ],
    land:[
      [/^\|\s+of (?:Egypt|Canaan|Goshen|Moab|Edom|Judah|Israel|Syria|the Philistines)\b/i,'H776','hn','erets','The territory identified by the following place or people name.','noun',/\b(?:journey\w*|came|went|come|go|brought|bring\w*|fled|dwell\w*|dwelt|depart\w*|inherit\w*)\b/i],
      [/^\|\s+(?:to possess|for a possession|for an inheritance)\b/i,'H776','hn','erets','Territory to be held as property. The accompanying expression describes how the people are to receive or possess it.']
    ]
  };
  kjvCorpusClassifications.all=[
    [/^\|\s+(?:the )?(?:people|congregation|assembly|multitude|household)\b/i,'H3605','hn','kol','The whole group in view is included in the statement. The next word identifies that group.','quantifier'],
    [/^\|\s+(?:the )?(?:men|women|children|servants|priests|elders|inhabitants|nations)\b/i,'H3605','hn','kol','Every member of the group named after this word is included.','quantifier'],
    [/^\|\s+(?:the )?(?:land|earth|country|coast|borders|cities|villages)\b/i,'H3605','hn','kol','The full extent of the territory or set of places identified next.','quantifier'],
    [/^\|\s+(?:the )?(?:days|nights|years)\b/i,'H3605','hn','kol','The entire period named after this word, with every part of the time included.','quantifier'],
    [/^(?:with|in) \|\s+(?:thy|his|their|your|my|our) heart\b/i,'H3605','hn','kol','With the whole heart. The expression describes wholehearted commitment or intention.','quantifier'],
    [/^\|\s+(?:the )?(?:people|congregation|assembly|multitude|household)\b/i,'G3956','ga','pas','The whole group named in the phrase is included in what the passage describes.','quantifier'],
    [/^\|\s+(?:the )?(?:men|women|children|servants|priests|elders|inhabitants|nations)\b/i,'G3956','ga','pas','Every member of the named group is included. The words that follow identify the group.','quantifier'],
    [/^\|\s+(?:the )?(?:earth|world|country|cities|villages)\b/i,'G3956','ga','pas','The full geographical extent named in the passage.','quantifier']
  ];

  // These classifiers resolve explicit roles in the selected passage. The
  // capitalized capture is literal Reader wording, with a single lexical
  // relationship or direction required before it can appear in a definition.
  var kjvSpeechAddress=/^\|\s+(?:unto|to) ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?=,|:|\s+and\s+said\b)/;
  var kjvNamedParent=/^\|\s+of ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?=,|:|;|\.|\s+(?:who|which|the son of|his father)\b)/;
  var kjvNamedPlace=/^\|\s+of ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?=,|:|;|\.|\s+(?:which|wherein|that|and)\b)/;
  var kjvNamedClassifications={
    said:[
      [kjvSpeechAddress,'H559','hv','amar',(_match,person)=>'Spoke to '+person+'. The account identifies this person as the listener.','verb'],
      [kjvSpeechAddress,'G3004','gv','lego',(_match,person)=>'Spoke to '+person+'. The account names this person as the listener.','verb'],
      [kjvSpeechAddress,'G2036','gv','epo',(_match,person)=>'Spoke to '+person+'. The words after the address give the message spoken to this listener.','verb'],
      [/^\|\s*[,;:]\s*(?:Why|How|What|Who|When|Where|Whether)\b/,'H559','hv','amar','Asked the question that follows. The account gives the speaker’s words.','verb',/\?/],
      [/^\|\s*[,;:]\s*(?:Why|How|What|Who|When|Where|Whether)\b/,'G3004','gv','lego','Asked the question whose words follow.','verb',/\?/]
    ],
    saying:[
      [/^\|\s*[,;:]\s*(?:Why|How|What|Who|When|Where|Whether)\b/,'H559','hv','amar','Put the matter as a question. The words after the marker are the question being asked.','verb',/\?/],
      [/^\|\s*[,;:]\s*(?:Why|How|What|Who|When|Where|Whether)\b/,'G3004','gv','lego','Spoke the question that follows. The account quotes the speaker’s actual words.','verb',/\?/],
      [/^\|\s*[,;:]\s*(?:Go|Take|Give|Bring|Let|Come|Send|Speak|Hear|Tell|Say|Beware|Make|Put|Gather|Depart|Remember|Write)\b/,'H559','hv','amar','Spoke the instruction or request introduced by the command form that follows.','verb'],
      [/^\|\s*[,;:]\s*(?:Go|Take|Give|Bring|Let|Come|Send|Speak|Hear|Tell|Say|Beware|Make|Put|Gather|Depart|Remember|Write)\b/,'G3004','gv','lego','Spoke an instruction or request. The words quoted after this phrase give the instruction.','verb'],
      [/^\|\s*[,;:]\s*(?:Thus saith|The LORD hath spoken)\b/,'H559','hv','amar','Spoke a message explicitly attributed in the quotation to the LORD.','verb']
    ],
    son:[
      [kjvNamedParent,'H1121','hn','ben',(_match,person)=>'A son or male descendant identified by his relationship to '+person+'.'],
      [kjvNamedParent,'G5207','gn','huios',(_match,person)=>'A son or male descendant identified by his relationship to '+person+'.','noun',null,/^(?:matthew|mark|luke|john|acts)$/]
    ],
    sons:[
      [kjvNamedParent,'H1121','hn','ben',(_match,person)=>'The sons or male descendants of '+person+', identified here as a family group.']
    ],
    daughter:[
      [kjvNamedParent,'H1323','hn','bat',(_match,person)=>'A daughter identified by her relationship to '+person+'.','noun',/\b(?:wife|wed|marri\w*|mother|father|born|bare|bore|women|woman)\b/i,/^(?:genesis|exodus|leviticus|numbers|deuteronomy|joshua|judges|ruth|[12]-samuel|[12]-kings|[12]-chronicles|ezra|nehemiah|esther)$/]
    ],
    land:[
      [kjvNamedPlace,'H776','hn','erets',(_match,place)=>'The territory called '+place+' or identified with that name in this passage.']
    ],
    city:[
      [kjvNamedPlace,'H5892','hn','ir',(_match,place)=>'The town identified in relation to '+place+' in this passage.']
    ],
    name:[
      [/^(?:called|call|shall call) (?:his|her|thy|their|my|your) \|\s+([A-Z][a-z]+(?:-[a-z]+)?)(?=[,.;:]|\s+and\b)/,'H8034','hn','shem',
        (_match,person)=>'The identifying name given here, '+person+'. The phrase reports what the person or place is called.'],
      [/^(?:called|call|shall call) (?:his|her|thy|their|my|your) \|\s+([A-Z][a-z]+(?:-[a-z]+)?)(?=[,.;:]|\s+and\b)/,'G3686','gn','onoma',
        (_match,person)=>'The name assigned in this account, '+person+'.'],
      [/^(?:in|for|by) (?:the|my|thy|his) \|\s+(?:of the LORD|of God|of the Lord)\b/,'H8034','hn','shem','The authority or standing of the LORD invoked in the act described.','noun',/\b(?:speak\w*|prophes\w*|bless\w*|swear\w*|sent|come)\b/i]
    ],
    came:[
      [/^\|\s+(?:into|to|unto) ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?=,|:|;|\.)/,
        'H935','hv','bo',(_match,place)=>'Arrived at '+place+', the destination named in the account.','verb',
        /\b(?:land|city|country|went|journey\w*|depart\w*|encamp\w*|returned|village)\b/i],
      [/^\|\s+(?:to|unto) (?:him|her|them|Jesus|Peter|Paul)\s+(?:and|to)\s+(?:ask|say|said|saying|beseech|besought|pray|prayed)\b/i,
        'G2064','gv','erchomai','Approached the person in order to speak or make the request that follows.','verb'],
      [/^\|\s+(?:out of|forth from) (?:the |his |their )?(?:house|city|camp|land|country|tent)\b/i,
        'H3318','hv','yatsa','Came out of the place specified in the phrase. The movement is departure from that place.','verb']
    ],
    egypt:[
      [/^(?:out of|from) (?:the land of )?\|/i,'H4714','hp','Mitsrayim','Egypt, named as the country the person or people leave in this passage.','proper noun',/\b(?:came|went|bring\w*|brought|depart\w*|deliver\w*|led|come|fled)\b/i],
      [/^(?:down to|down into|down unto) (?:the land of )?\|/i,'H4714','hp','Mitsrayim','Egypt, the country named as the destination of the journey.','proper noun'],
      [/^(?:out of|from) (?:the land of )?\|/i,'G125','gn','Aigyptos','Egypt, the country identified as the place the people or person left.','proper noun',/\b(?:came|went|bring\w*|brought|depart\w*|deliver\w*|led|come|fled)\b/i]
    ],
    david:[
      [/^(?:king|the king) \|/i,'H1732','hp','Dawid','David, identified by his title as king in the events described.','proper noun'],
      [/^(?:the seed|the house|the throne) of \|/i,'G1138','gn','Dauid','David, the king whose descendants or throne are named in the surrounding expression.','proper noun'],
      [/^(?:the seed|the house|the throne) of \|/i,'H1732','hp','Dawid','David, the king whose royal line or throne is identified by the expression.','proper noun']
    ],
    gold:[
      [/^(?:of|with) \|/i,'H2091','hn','zahav','Gold used as material or covering for the object named in the passage.','noun',/\b(?:overlay\w*|overlaid|plate\w*|crown|ring\w*|ark|vessel\w*|lamp\w*|candlestick\w*|chain\w*)\b/i],
      [/^(?:shekels|talents) of \|/i,'H2091','hn','zahav','Gold weighed by the stated measure. The phrase gives the amount of the metal.']
    ],
    silver:[
      [/^(?:shekels|talents|pieces|price) of \|/i,'H3701','hn','keseph','Silver counted or weighed in the stated amount. The passage uses it as material value or payment.'],
      [/^(?:paid|pay|bought|sold) (?:it |him |her |them )?(?:for|with) \|/i,'H3701','hn','keseph','Silver used as the means of payment in the transaction described.']
    ],
    covenant:[
      [/^(?:made|make|maketh|establish|established) (?:an? |the |his |my |thy |their )?\|\s+(?:with|between)\b/i,'H1285','hn','berith','A binding agreement entered into by the parties identified in the passage.'],
      [/^(?:keep|kept|remember|remembered|break|brake|broken) (?:a |the |his |my |thy |their )?\|/i,'H1285','hn','berith','The binding commitment being kept in view or acted on. The surrounding verb says how the people treat it.']
    ]
  };

  // Direct quotations and recurring noun phrases can classify the meaning
  // without relying on the size of a nearby verse-wide keyword match.
  var kjvQuotedMessage=/^\|\s*[:,]\s*((?:I|Thou|Ye|We|He|She|They|If|Behold|Verily|Go|Take|Bring|Why|What|Who|How|When|Where|This|The|Thus|Let)\s+[\p{L}’'-]+(?:\s+[\p{L}’'-]+){0,2})(?=[\s.,;:!?]|$)/u;
  var kjvSpokenMessage=(_whole,words)=>'Spoke the message that begins “'+words+'…” The passage gives the message as direct speech.';
  var kjvConstructionClassifications={
    said:[
      [kjvQuotedMessage,'H559','hv','amar',kjvSpokenMessage,'verb'],
      [kjvQuotedMessage,'G3004','gv','lego',kjvSpokenMessage,'verb'],
      [kjvQuotedMessage,'G2036','gv','epo',kjvSpokenMessage,'verb'],
      [/^\|\s+(?:the LORD|the Lord GOD)\b/,'H5002','hn','neum','Delivered a declaration attributed to the LORD. The KJV uses a speech verb to render the Hebrew prophetic formula.','verb']
    ],
    saying:[
      [kjvQuotedMessage,'H559','hv','amar',kjvSpokenMessage,'verb'],
      [kjvQuotedMessage,'G3004','gv','lego',kjvSpokenMessage,'verb']
    ],
    speak:[
      [kjvSpeechAddress,'H1696','hv','dabar',(_match,person)=>'Addressed '+person+'. The quotation gives the words spoken to that listener.','verb'],
      [kjvQuotedMessage,'H1696','hv','dabar',kjvSpokenMessage,'verb'],
      [kjvQuotedMessage,'G2980','gv','laleo',kjvSpokenMessage,'verb']
    ],
    children:[
      [/^\|\s+of (?:Ammon|Edom|Moab|Judah|Benjamin|Levi|Gad|Reuben|Manasseh|Ephraim|Asher|Naphtali|Dan|Issachar|Simeon)\b/,'H1121','hn','ben','The descendants of the person named. The phrase identifies a tribe or related people by that ancestor.'],
      [/^(?:your|their|our|his|her|my|thy) (?:little|young) \|/i,'H1121','hn','ben','The younger members of the family or group in view. The modifier identifies them by their age.'],
      [/^\|\s+and (?:wives|daughters|sons|women)\b/i,'H1121','hn','ben','The offspring named alongside other members of the household. The list treats them as a family group.','noun',/\b(?:took|take|left|leave|brought|bring|fled|went|with|came|spoil)\b/i]
    ],
    fathers:[
      [/^\|\s+(?:which|who|that) (?:came|went|dwelt|lived|served|sinned|walked)\b/i,'H1','hn','av','Earlier generations of the people in view. The clause identifies the ancestors by what they did.'],
      [/^(?:the God|the covenant|the land|the house) of (?:our|your|their|thy) \|/i,'H1','hn','av','Ancestors. The preceding phrase identifies worship, a commitment, land or a household by its connection to earlier generations.'],
      [/^(?:our|your|their) \|\s+(?:which|who|that) (?:came|went|dwelt|lived|served|sinned|walked)\b/i,'G3962','gn','pater','Ancestors whose actions are recalled in the clause that follows.']
    ],
    hand:[
      [/^(?:from|out of|into) (?:the|his|her|my|thy|their|your) \|/i,'H3027','hn','yad','The power or custody of the named person or group. The transfer determines who has control.','noun',/\b(?:deliver\w*|delivered|cast|give\w*|given|gav\w*|deliverance|took|taken|rescu\w*)\b/i],
      [/^(?:the|his|her|my|thy|their|your) (?:right|left) \|/i,'G5495','gn','cheir','The person’s hand on the side named. The passage describes a physical action or location.','noun',/\b(?:took|touched|put|thrust|cut|fell|reached|stretched)\b/i]
    ],
    way:[
      [/^(?:on|in|by|from|out of) (?:the |his |their |my )?\|\s+(?:to|of|toward)\b/i,'H1870','hn','derek','The route taken or indicated. The following place or point of reference helps identify the route.','noun',/\b(?:journey\w*|road|went|fled|trav\w*|returned|came|depart\w*)\b/i],
      [/^\|\s+of (?:the wicked|wickedness|the righteous|righteousness|truth)\b/i,'H1870','hn','derek','The course of conduct identified in the phrase. The path is an image for a way of living.'],
      [/^\|\s+of (?:the wicked|wickedness|the righteous|righteousness|truth|peace)\b/i,'G3598','gn','hodos','A way of living or acting. The expression describes the conduct named in the phrase.']
    ],
    heart:[
      [/^(?:in|within) (?:his|her|my|thy|their|your|our) \|/i,'H3820','hn','leb','The inner place of thought or intention. The surrounding words concern thinking, choosing or understanding.','noun',/\b(?:said|say|think\w*|thought|understand\w*|purpos\w*|imagina\w*)\b/i],
      [/^(?:in|within) (?:his|her|my|thy|their|your|our) \|/i,'G2588','gn','kardia','The inner life of thought or intention. The passage describes a thought, belief or purpose there.','noun',/\b(?:thought|think\w*|believ\w*|purpos\w*|reason\w*|imagina\w*)\b/i],
      [/^(?:all|whole) (?:his|her|my|thy|their|your|our) \|/i,'H3824','hn','lebab','The person’s whole inward commitment, called for by the action described.','noun',/\b(?:turn\w*|serv\w*|seek\w*|lov\w*|trust\w*|follow\w*)\b/i]
    ],
    water:[
      [/^(?:drank|drink|drunk|drew|draw|fetched) (?:the |some |of the )?\|/i,'H4325','hn','mayim','Water taken from a source for drinking or carrying. The account specifies the action involving it.'],
      [/^(?:drank|drink|drunk|drew|draw) (?:the |some |of the )?\|/i,'G5204','gn','hydor','Water drawn or taken as a drink. The account identifies who draws or receives it.','noun',null,/^(?:matthew|mark|luke|john|acts)$/],
      [/^\|\s+of (?:the well|the spring|the river|the brook)\b/i,'H4325','hn','mayim','Water from the particular source identified next.']
    ],
    sea:[
      [/^\|\s+of (?:Galilee|Tiberias)\b/,'G2281','gn','thalassa','The freshwater lake identified in this account by the name that follows.'],
      [/^\|\s+of (?:Chinnereth|Chinneroth|the plain)\b/,'H3220','hn','yam','The body of water identified by the local name that follows.'],
      [/^(?:cast|casteth|threw|let) (?:it |them |him |her )?(?:into|in) the \|/i,'H3220','hn','yam','The body of water into which the object or person is thrown or sent.']
    ],
    fire:[
      [/^(?:burn|burnt|burned|burning) (?:with|in) \|/i,'H784','hn','esh','Flame that consumes the object or offering. The passage gives the item being burned.'],
      [/^(?:cast|throw|thrown) (?:it |them |him )?(?:into|in) (?:the )?\|/i,'G4442','gn','pyr','Fire into which the person or object is cast. The following context gives the purpose or consequence.'],
      [/^\|\s+upon (?:the altar|the sacrifice)\b/i,'H784','hn','esh','The flame at the altar or offering. This passage locates the burning at the place of worship.']
    ],
    offering:[
      [/^(?:burnt|meat|meal|drink|peace|trespass|sin|wave|heave) \|/i,'H4503','hn','minchah','A gift presented in worship. The preceding expression identifies the kind of offering.'],
      [/^(?:burnt|meat|meal|drink|peace|trespass|sin|wave|heave) \|/i,'H5930','hn','olah','A sacrifice presented as a burnt offering. The ritual action concerns what is taken up and burned.','noun',/\bburnt offering\b/i],
      [/^(?:sin|trespass) \|/i,'H2403','hn','chattath','A sacrifice addressing wrongdoing or purification. The ritual instructions give what must be presented.'],
      [/^(?:meat|meal|drink|peace|sin|wave|heave) \|/i,'H8641','hn','terumah','A contribution set apart from what the people bring. The surrounding instructions state what is reserved for worship.']
    ],
    behold:[
      [/^\|\s+(?:a man|a woman|a voice|an angel|there came|I saw)\b/i,'G3708','gv','horao','Look. The speaker directs attention to the person or event described next.','verb'],
      [/^\|\s+(?:the man|the city|the people|the land)\b/i,'H7200','hv','raah','Look at the person, group or place specified next. The verb directs attention to that sight.','verb']
    ],
    servant:[
      [/^(?:bought|sold|buy|sell) (?:his|her|thy|my|their|a) \|/i,'H5650','hn','ebed','A person in bondage, described in the context of purchase or sale.'],
      [/^(?:chief|eldest) \|/i,'H5650','hn','ebed','The senior member of a household’s servants. The title distinguishes the person by rank.']
    ],
    word:[
      [/^\|\s+of (?:the king|the prophet)\b/i,'H1697','hn','dabar','What the named ruler or prophet said. The speaker’s role identifies the message in the account.'],
      [/^\|\s+of (?:promise|exhortation|reconciliation)\b/i,'G3056','gn','logos','The message identified by the kind of promise, encouragement or reconciliation it concerns.']
    ]
  };

  for(var category of [kjvAdditionalDefinitionFrames,kjvContextualConstructions,kjvPassageActions,kjvCorpusClassifications,kjvNamedClassifications,kjvConstructionClassifications]){
    for(var [term,additionalRules] of Object.entries(category)){
      if(Object.hasOwn(kjvDefinitionFrames,term))kjvDefinitionFrames[term].push(...additionalRules);
      else kjvDefinitionFrames[term]=additionalRules;
    }
  }

  // Contexts for frequent words with a literal, idiomatic, or institutional use.
  // Preserve the narrower passage rules by registering these after them.
  var kjvSenseFamilies=[
    ['before','H6440','hn','panim','preposition',[
      [/^(?:came|come|brought|bring|stood|stand|standeth|set) \|\s+(?:the LORD|God|Pharaoh|the king|the priest|Moses|Aaron|the elders|the congregation)\b/i,
        'Into or in the presence of the person or assembly named in the phrase.'],
      [/^(?:fell down|bowed down|kneel\w*) \|\s+(?:the LORD|God|the king|Pharaoh)\b/i,
        'In the presence of the one honored by the act of bowing or kneeling.'],
      [/^(?:walk|walked|walking) \|\s+(?:the LORD|God|me)\b/,
        'In the presence of the one addressed or named. The expression describes how the person lives.']
    ]],
    ['hand hands','H3027','hn','yad','noun',[
      [/^(?:deliver\w*|delivered|gave|give\w*|sold|sell|put) [^|,;:.]{0,39}into (?:the|his|their|thy|your) \|/i,
        'The power or control of the one to whom someone or something is handed over.'],
      [/^by (?:the|his) \|\s+of (Moses|Aaron|Joshua|David|Samuel|Jeremiah|Isaiah|Haggai|Malachi|the prophets?)\b/i,
        (_, person)=>'Through “'+person+'” as the person or people who carried out or delivered what is described.'],
      [/^(?:stretch(?:ed)? out|stretched forth|put forth|lifted up|lift up|laid|lay|wash\w*) (?:his|her|thy|their|my|your|both|the) \|/i,
        'The physical hand or hands involved in the gesture named just before the word.'],
      [/^(?:right|left) \|\s+(?:and|with|upon|over|on|took|held)\b/i,
        'One of the hands, identified as right or left in the passage.']
    ]],
    ['mouth','H6310','hn','peh','noun',[
      [/^(?:at|according to|from) the \|\s+of the LORD\b/i,
        'What the LORD spoke. “Mouth” points to the source of the spoken instruction.'],
      [/^(?:at|by|out of|from) the \|\s+of (?:two|three|[A-Z][a-z]+|his|her|their|the prophet)\b/,
        'The source of the words or testimony described. The expression pictures the words coming from the speaker’s mouth.',/\b(?:spake|spoken|word[s]?|witness(?:es)?|testimony|saith|say|said)\b/i],
      [/^(?:open\w*|shut\w*|closed) (?:his|her|their|my|thy|your) \|/i,
        'The mouth that is opened or closed in the action described.']
    ]],
    ['heart hearts','H3820','hn','lev','noun',[
      [/^(?:said|say|saith|thought|think|reason\w*) (?:within|in) (?:his|her|their|my|thy|your) \|/i,
        'The place of private thought. The passage describes what someone says or considers inwardly.'],
      [/^(?:turned|turn|incline\w*|set) (?:his|her|their|my|thy|your|the) \|\s+(?:toward|unto|against|upon|to|after)\b/i,
        'A person’s inward attention or commitment, directed toward what the passage names.'],
      [/^(?:with )?(?:all|whole) (?:his|her|their|my|thy|your|the) \|/i,
        'The person’s inward will and commitment, expressed here as entire or undivided.'],
      [/^(?:hardened|harden|stiffen\w*) (?:his|her|their|my|thy|your|the) \|/i,
        'The inward will that becomes resistant or unyielding in this passage.']
    ]],
    ['earth land','H776','hn','erets','noun',[
      [/^(?:all )?the \|\s+of (Egypt|Canaan|Israel|Judah|Moab|Edom|Gilead|Benjamin|Midian|Assyria|Babylon|Shinar|Goshen|Havilah|the Philistines)\b/i,
        (_, place)=>'The territory called “'+place+'” in this passage.'],
      [/^(?:bow(?:ed)? down|fell|fall|cast [^|,;:.]{1,26}|put [^|,;:.]{1,24}) (?:to|on|upon|unto) the \|/i,
        'The ground beneath those taking part in the action.'],
      [/^(?:the )?heaven(?:s)? and (?:the )?\|/i,
        'Earth as the world below the heavens. The paired expression points to the created world.'],
      [/^(?:the )?\|\s+and (?:the )?heaven(?:s)?\b/i,
        'Earth as the world below the heavens, paired here with the heavens themselves.'],
      [/^(?:inhabitants|people|dwellers) of the \|/i,
        'The land or world considered as the place where the people named in the phrase live.']
    ]],
    ['day days','H3117','hn','yom','noun',[
      [/^(?:all )?(?:the )?\|\s+of (?:his|her|their|my|thy|your) life\b/i,
        'The span of a life, counted or spoken of here in days.'],
      [/^\|\s+break\b|^(?:break|dawn) of (?:the )?\|/i,
        'The coming of daylight, used as the time reference in the passage.'],
      [/^(?:in|on|at) the (?:same|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) \|/i,
        'The particular day identified in the count or sequence.'],
      [/^(?:in those|in these|in former|in latter|in the last) \|/i,
        'The period of time being spoken of, which the preceding expression locates in relation to the speaker.']
    ]],
    ['house houses','H1004','hn','bayit','noun',[
      [/^(?:went|came|brought|bring|entered|enter) [^|,;:.]{0,25}(?:into|unto|to) (?:his|her|their|the|my) \|/i,
        'A building or home to which someone goes or is taken.'],
      [/^(?:gate|door|roof|wall|walls|court|porch) of (?:the|his|her|my|thy) \|/i,
        'The building identified by the part of it named immediately before this word.'],
      [/^(?:all )?the \|\s+of (David|Saul|Ahab|Jeroboam|Jehu|Baasha|Omri|Jacob|Israel|Judah)\b/i,
        (_, person)=>'The family, dynasty, or wider community identified by the name “'+person+'.”',/\b(?:sons|descendants|family|families|seed|dynasty|kingdom|throne|cut off|king)\b/i],
      [/^(?:build|built|builded|building) (?:an? |the |his |my |them an? )?\|\s+(?:of|for|unto|where|and)\b/i,
        'The house or building being constructed, further described by the words that follow.',/\b(?:stone|stones|wood|cedar|timber|doors|roof|walls|floor|ceiled|pillars)\b/i]
    ]],
    ['son sons children','H1121','hn','ben','noun',[
      [/^(?:all )?(?:the )?\|\s+of (Aaron|Levi|Kohath|Gershon|Merari|Israel|Judah|Benjamin|Asher|Dan|Ephraim|Manasseh|Naphtali|Reuben|Simeon|Zebulun|Issachar|Gad)\b/i,
        (_, name)=>'The children or descendants identified with “'+name+'” in this passage.'],
      [/^\|\s+of (David|Saul|Ahab|Jeroboam|Solomon|Nebat|Ner|Jesse|Nun|Beor|Amittai|Pethuel|Buzi|Hilkiah|Beeri|Imlah|Zerubbabel|Jehozadak|Shealtiel)\b/i,
        (_, name)=>'The relationship of son or descendant to “'+name+',” stated here to identify the person or group.'],
      [/^(?:his|her|my|thy|their) (?:firstborn|youngest|eldest|only) \|/i,
        'A child in the family, identified by the description of birth order or number that precedes the word.']
    ]],
    ['father fathers','H1','hn','av','noun',[
      [/^(?:went|go|goest|slept|sleep|gathered|gather|buried|lie) [^|,;:.]{0,28}(?:unto|to|with) (?:his|thy|their|my) \|/i,
        'The person’s ancestors. Joining or sleeping with them is an expression for dying or being buried.'],
      [/^(?:God|gods) of (?:our|your|their|his|thy|my) \|/i,
        'The earlier generations of one’s people, whose God or gods are named in the expression.'],
      [/^\|\s+of (?:the fatherless|such as)\b/i,
        'A father in the extended sense of an originator or someone who takes on a father’s protective role.']
    ]],
    ['people','H5971','hn','am','noun',[
      [/^(?:the )?\|\s+of (Israel|Judah|Moab|Edom|Ammon|the land|the city|the country)\b/i,
        (_, name)=>'The community identified by the expression “of '+name+'.”'],
      [/^(?:all )?the \|\s+(?:gathered|assembled|came together|were gathered|stood|sat)\b/i,
        'The people acting as a group in the gathering or scene being described.'],
      [/^(?:all )?the \|\s+(?:answered|heard|hearkened|cried|shouted|said|spake)\b/i,
        'The people collectively taking part in the exchange or public response.'],
      [/^(?:my|his|thy|their|your|our) \|\s+(?:Israel|Judah)\b/i,
        'The people who belong to the community named immediately after this word.']
    ]],
    ['king kings','H4428','hn','melekh','noun',[
      [/^\|\s+of (Israel|Judah|Moab|Edom|Ammon|Persia|Babylon|Assyria|Syria|Egypt|Jerusalem|Salem|Tyre|Zidon|Sidon|Shinar|Elam|Ai|Hazor|Gath|Nineveh|Ethiopia|Hamath)\b/i,
        (_, name)=>'The ruler or rulers of “'+name+',” the place or people named in the title.'],
      [/^(?:the )?\|\s+(?:reigned|began to reign|sat upon (?:his|the) throne|was anointed|was made king)\b/i,
        'The ruler whose reign or appointment is being described.'],
      [/^(?:the )?\|\s+(?:commanded|appointed|decreed|gave charge|made a decree)\b/i,
        'The ruler who exercises authority by giving the instruction or appointment described.']
    ]],
    ['city cities','H5892','hn','ir','noun',[
      [/^\|\s+of (David|Jerusalem|Samaria|Hebron|Jericho|Zion|Shushan|Rabbah|Damascus|Nineveh|Babylon|Ai|Nob|Bethel)\b/i,
        (_, name)=>'The settlement identified in the passage by the name “'+name+'.”'],
      [/^\|\s+of refuge\b/i,
        'A designated settlement to which someone could flee for protection after causing a death.'],
      [/^(?:took|take|took all|besieged|burnt|burned|smote|destroyed) (?:the|a|that|their) \|/i,
        'The settlement or settlements affected by the attack or destruction described here.']
    ]],
    ['priest priests','H3548','hn','kohen','noun',[
      [/^\|\s+of (?:the LORD|God|the most high God)\b/i,
        'A person or group set apart to carry out religious service for the God named in the passage.'],
      [/^(?:the )?\|\s+(?:shall |will |did )?(?:offer|burn|sprinkle|make an atonement|put [^|,;:.]{1,24} upon the altar)\b/i,
        'The person or people responsible for carrying out the ritual action described here.'],
      [/^(?:sons of Aaron the|Aaron the) \|/i,
        'The priestly office held by Aaron, who is named just before the word.']
    ]],
    ['altar altars','H4196','hn','mizbeach','noun',[
      [/^\|\s+of (?:burnt offering|incense|the LORD)\b/i,
        'The raised place used for the offering or worship specified in the phrase.'],
      [/^(?:upon|on) (?:the|an) \|\s+(?:and|before|which|where|that|$)/i,
        'The place on which the action is done, used for an offering or ritual in this passage.',/\b(?:burnt offering|offer\w*|sacrifice|incense|sprinkl\w*|blood)\b/i],
      [/^(?:built|builded|build|erected|repaired) (?:the|an|his|their) \|/i,
        'The raised place for worship or sacrifice that is built or repaired here.']
    ]],
    ['great','H1419','ha','gadol','adjective',[
      [/^\|\s+(multitude|company|army|number|host|people)\b/i,
        (_, noun)=>'Large in number. It describes the size of the “'+noun+'” in this phrase.'],
      [/^\|\s+(river|sea|waters|mountain|rock|stones?|house|city|vessels?)\b/i,
        (_, noun)=>'Large in physical size or extent, as applied here to “'+noun+'.”'],
      [/^\|\s+(voice|cry|crying|shout|noise)\b/i,
        (_, noun)=>'Strong or loud. It describes the force of the “'+noun+'” in this expression.'],
      [/^\|\s+(fear|dread|anger|joy|sorrow|mourning|distress|wrath)\b/i,
        (_, noun)=>'Intense. It describes the degree of “'+noun+'” experienced or expressed here.']
    ]],
    ['good','H2896','ha','tov','adjective',[
      [/^\|\s+(land|ground|pasture|fruit|figs|seed)\b/i,
        (_, noun)=>'Favorable in quality, as applied to the “'+noun+'” in this phrase.'],
      [/^\|\s+(report|tidings|news|word|words)\b/i,
        (_, noun)=>'Welcome or favorable. It describes the “'+noun+'” heard or given.'],
      [/^\|\s+(way|path|paths|works?)\b/i,
        (_, noun)=>'Right or beneficial, as applied to the “'+noun+'” in this passage.',/\b(?:righteous|evil|walk|keep|command|works|judgment|justice|sin|law|wicked)\b/i]
    ]],
    ['sword swords','H2719','hn','cherev','noun',[
      [/^(?:fell|fall|die|perish|slain|slew|smote|destroyed|put [^|,;:.]{1,25}) [^|,;:.]{0,30}(?:by|with|to) the \|/i,
        'The bladed weapon used in the killing or attack described here.'],
      [/^(?:drew|draw|drawn|girded|gird|took|take|whet|sharpen\w*) (?:his|thy|their|my|the) \|/i,
        'The blade drawn, worn, taken, or made ready in the action described.']
    ]],
    ['blood','H1818','hn','dam','noun',[
      [/^(?:sprinkle\w*|pour\w*) [^|,;:.]{0,15}(?:the|his|its) \|/i,
        'Blood handled as part of the stated ritual.',/\b(?:altar|offering|priest|sacrifice|atonement|tabernacle|mercy seat)\b/i],
      [/^(?:shed|shedding of|sheddeth) (?:innocent )?\|/i,
        'Bloodshed, referring to the taking of life in the action described.'],
      [/^\|\s+(?:be|shall be) upon (?:his|thy|your|their|my) (?:own )?head\b/i,
        'Responsibility for the death in question. The expression says who will bear that responsibility.']
    ]],
    ['wood','H6086','hn','ets','noun',[
      [/^(?:the )?\|\s+(?:for|of) the (?:burnt offering|offering|altar)\b/i,
        'Wood used as fuel for the offering or altar named in the passage.'],
      [/^\|\s+(?:of )?(?:cedar|fir|olive|shittim|almug|algum)\b/i,
        'Timber identified here by the tree or type named in the phrase.']
    ]],
    ['silver','H3701','hn','keseph','noun',[
      [/^(?:pieces|shekels|talents) of \|/i,
        'Silver specified by a count or weight. The phrase gives the amount paid, supplied, or received.'],
      [/^(?:buy|bought|sold|sell|paid|pay) [^|,;:.]{0,36}(?:with|for) \|/i,
        'Silver used as payment in the transaction described.']
    ]],
    ['gold','H2091','hn','zahav','noun',[
      [/^(?:pure|fine|beaten) \|/i,
        'The precious metal gold, identified by its purity or the way it was worked.'],
      [/^(?:overlay\w*|covered|cover) [^|,;:.]{0,32}with \|/i,
        'Gold applied as a covering over the object named in the passage.'],
      [/^(?:talents|shekels) of \|/i,
        'Gold measured by the weight named in the expression.']
    ]],
    ['name','H8034','hn','shem','noun',[
      [/^\|\s+of the LORD\b/i,
        'The name by which the LORD is called. The phrase ties the action or words to him.',/\b(?:call\w*|praise\w*|bless\w*|declare\w*|sanctif\w*|trust\w*|swear\w*|fear\w*|profan\w*)\b/i],
      [/^(?:for|for the sake of) (?:my|his|thy|your) \|\s*(?:['’]s sake\b|[,:;.])/i,
        'The standing or reputation of the one whose name is mentioned. The phrase gives a reason for the action.']
    ]],
    ['tribe tribes','H7626','hn','shevet','noun',[
      [/^\|\s+of (Judah|Levi|Benjamin|Israel|Asher|Dan|Ephraim|Manasseh|Naphtali|Reuben|Simeon|Zebulun|Issachar|Gad)\b/i,
        (_, name)=>'The kinship division or divisions identified by the name “'+name+'.”']
    ]],
    ['inheritance','H5159','hn','nachalah','noun',[
      [/^(?:lot|portion|part|borders?|land|cities|place|division) of (?:the|his|their|your|our) \|/i,
        'An allotted possession, especially land or a share of it, as described in the surrounding words.'],
      [/^(?:given|gave|give|assigned|divide|divided) [^|,;:.]{0,35}(?:for an?|as an?) \|/i,
        'A portion given to the recipient to hold as an established possession.']
    ]],
    ['in','G1722',/^PREP$/,'en','preposition',[
      [/^\|\s+(?:the )?(temple|synagogue|city|house|street|streets|wilderness|mountain|garden|province|prison)\b/i,
        (_, place)=>'Within the place referred to as “'+place+'.”'],
      [/^\|\s+(?:Jesus Christ|Christ Jesus|Christ)\b/,
        '“In Christ” expresses a relationship to Christ. The surrounding statement describes people or what is true in that relationship.'],
      [/^\|\s+(?:the )?(?:night|morning|evening|day time|daytime)\b/i,
        'During the time of day named immediately after the word.'],
      [/^\|\s+(?:my|his|thy|your|the) name\b/i,
        'Acting or speaking with reference to the person whose name is given.']
    ]],
    ['into','G1519',/^PREP$/,'eis','preposition',[
      [/^\|\s+(?:the |a |an |his |their )?(house|temple|synagogue|city|street|wilderness|mountain|garden|prison|ship|sepulchre|tomb)\b/i,
        (_, place)=>'Toward the inside of the place or vessel called “'+place+'.”'],
      [/^\|\s+(?:the )?(Jerusalem|Samaria|Galilee|Judæa|Judea|Egypt|Bethlehem|Capernaum|Rome|Damascus)\b/i,
        (_, place)=>'With “'+place+'” as the destination of the movement described.']
    ]],
    ['by','G1223',/^PREP$/,'dia','preposition',[
      [/^\|\s+(?:faith|prayer|fasting|the blood|the cross|the word|his blood|one offering)\b/i,
        'By means of what the phrase names. The passage presents it as the way the action comes about.'],
      [/^\|\s+(?:the mouth of |the hand of |the prophets\b|the prophet\b|Jesus Christ\b|Moses\b|the apostles\b)/i,
        'Through the person or people named, who serve as agents or messengers in the action described.']
    ]],
    ['all every','G3956','ga','pas','quantifier',[
      [/^\|\s+(?:the )?(generations|tribes|nations|churches|saints|believers|inhabitants|disciples|servants|apostles)\b/i,
        (_, group)=>'Every member or part of the group described as “'+group+'” is included in the expression.'],
      [/^\|\s+(?:the )?(commandments|scripture|prophecies|words|things whatsoever)\b/i,
        (_, group)=>'The whole of what the expression calls “'+group+',” taken without an exception stated in the phrase.']
    ]],
    ['faith','G4102','gn','pistis','noun',[
      [/^(?:by|through) \|\s*(?:in|we|he|they|ye|you|[,.]|$)/i,
        'Trust or reliance. The expression describes how the person acts or receives what is stated.'],
      [/^\|\s+in (?:God|Jesus Christ|Christ Jesus|Christ|the Lord Jesus)\b/i,
        'Trust placed in the one named immediately after the word.'],
      [/^(?:keep|kept|continue in|depart from|preach) the \|/i,
        'The faith as something people follow, teach, or abandon. The phrase concerns the beliefs being held or proclaimed.']
    ]],
    ['lord','G2962','gn','kyrios','noun',[
      [/^\|\s+Jesus(?: Christ)?\b/,
        'A title that calls Jesus the one who has authority.'],
      [/^\|\s+of (?:the )?(?:sabbath|harvest|heaven and earth)\b/i,
        'The one who has authority over what the phrase names.'],
      [/^(?:his|her|their|my|our) \|\s+(?:said|saith|answered|commanded|cometh|will come)\b/i,
        'The person to whom the servant or speaker answers in the scene described.',/\b(?:servant|servants|master|masters|steward)\b/i]
    ]],
    ['heard hear heareth hearing','G191','gv','akouo','verb',[
      [/^\|\s+(?:the word(?: of God)?|these words|the gospel|the things which|what [^|,;:.]{0,30} said)\b/i,
        'Received the message or words identified in the phrase by listening to them.'],
      [/^\|\s+(?:that (?:Jesus|he|she|they|there)|of (?:that|these things|it|him|Jesus))\b/i,
        'Learned about the matter or person named in the expression through what was reported.']
    ]],
    ['sent send','G649','gv','apostello','verb',[
      [/^\|\s+(?:his|their|my) (?:servants?|disciples?|messengers?|Son|apostles?)\b/i,
        'Dispatched the person or people named, giving them a task or destination in the passage.']
    ]],
    ['sent send','H7971','hv','shalach','verb',[
      [/^\|\s+(?:messengers?|servants?|a messenger|his servants?|their servants?)\b/i,
        'Dispatched a messenger or servant to carry out the errand described.'],
      [/^\|\s+(?:forth|away) (?:the|his|her|him|them|it|a|an)\b/i,
        'Caused the person or thing named in the phrase to go away from where it was.']
    ]],
    ['covenant','H1285','hn','berit','noun',[
      [/^(?:made|make|establish\w*) (?:a|the|my|his) \|\s+with\b/i,
        'A binding agreement or commitment established with the party named next.'],
      [/^(?:keep|kept|remember\w*|break|brake|broke) (?:the|my|his|thy|their|our) \|/i,
        'An established commitment or agreement. The verb tells whether it is honored, recalled, or broken.']
    ]],
    ['covenant testament','G1242','gn','diatheke','noun',[
      [/^\|\s+(?:in my blood|of promise|of circumcision|with (?:our|your) fathers)\b/i,
        'A binding arrangement or commitment identified by the words that follow.'],
      [/^(?:new|better|first|old) \|\s*(?:[,.]|which|whereof|that|of|$)/i,
        'The covenant or arrangement between God and people, distinguished here by the preceding description.',/\b(?:Jesus|Christ|God|Sinai|Moses|blood|mediator|Israel|Hebrews)\b/i]
    ]],
    ['law','G3551','gn','nomos','noun',[
      [/^\|\s+of (?:Moses|the Lord|God)\b/i,
        'The body of instruction identified here by its relationship to Moses, the Lord, or God.'],
      [/^(?:written|read) in (?:the|your|their) \|/i,
        'Written instruction cited as an authority by the speaker or writer.']
    ]],
    ['world','G2889','gn','kosmos','noun',[
      [/^(?:foundation|beginning|creation) of the \|/i,
        'The world as the created order whose beginning is referred to.'],
      [/^(?:into|in) (?:all )?the \|\s*(?:[.;,]|and|to|that|$)/i,
        'The world as the sphere where the people live or where the activity described takes place.']
    ]]
  ];

  var kjvHistoricalRoles=[
    ['david','H1732','hp','David','David, the king from the tribe of Judah'],
    ['saul','H7586','hp','Shaul','Saul, the Israelite king who preceded David',/^(?:1-samuel|2-samuel|1-chronicles)$/],
    ['solomon','H8010','hp','Shelomoh','Solomon, David’s son and successor'],
    ['moses','H4872','hp','Mosheh','Moses, who led the Israelites out of Egypt'],
    ['aaron','H175','hp','Aharon','Aaron, Moses’s brother and Israel’s first high priest'],
    ['joshua','H3091','hp','Yehoshua','Joshua son of Nun, who succeeded Moses',/^(?:exodus|numbers|deuteronomy|joshua|judges)$/],
    ['noah','H5146','hp','Noach','Noah, the principal human figure in the flood story',/^genesis$/],
    ['abraham','H85','hp','Avraham','Abraham, the ancestor through whom this family history is traced'],
    ['abram','H87','hp','Avram','Abram, the earlier name of Abraham'],
    ['jacob','H3290','hp','Yaaqov','Jacob, Isaac’s son who was also called Israel',/^genesis$/],
    ['joseph','H3130','hp','Yoseph','Joseph, the son of Jacob who came to power in Egypt',/^genesis$/],
    ['isaac','H3327','hp','Yitschaq','Isaac, Abraham’s son and Jacob’s father',/^genesis$/],
    ['samuel','H8050','hp','Shemuel','Samuel, the prophet who served as a leader of Israel',/^1-samuel$/],
    ['jeremiah','H3414','hp','Yirmeyahu','Jeremiah, the prophet whose words and experiences this book records',/^jeremiah$/],
    ['ezekiel','H3168','hp','Yechezqel','Ezekiel, the prophet among the exiles in Babylonia',/^ezekiel$/],
    ['daniel','H1840',/^[HA](?:[^/]+\/)*Np(?:\/|$)/,'Daniel','Daniel, the Judean exile who served in the royal court',/^daniel$/],
    ['jesus','G2424','gn','Iesous','Jesus, the teacher and central figure of the Gospel account',/^(?:matthew|mark|luke|john)$/],
    ['peter','G4074','gn','Petros','Peter, the apostle also known as Simon Peter'],
    ['paul','G3972','gn','Paulos','Paul, the apostle who carried the message about Jesus to many nations']
  ];

  var kjvRoleFrames=[
    [/^\|\s+(?:said|answered|spake|says|asked|replied|commanded|charged)\b/i,'is the speaker or gives the instruction in this sentence'],
    [/^(?:said|spake|answered|wrote|commanded) (?:unto|to)\s*\|/i,'receives the words or instruction being reported'],
    [/^\|\s+(?:went|went up|went down|came|came unto|departed|entered|returned|arose|stood|rose)\b/i,'is the person whose movement or arrival is described'],
    [/^(?:came|went|went up|brought|sent) (?:unto|to|before)\s*\|/i,'is the person approached or sent to in the passage'],
    [/^\|\s+(?:took|brought|sent|gave|made|called|appointed|wrote|built|led|gathered)\b/i,'is named as the person carrying out the action'],
    [/^(?:in the )?days? of \|/i,'marks the period of time referred to here'],
    [/^(?:with|before|unto|against) \|\s+and (?:Aaron|Moses|Samuel|Jonathan|Barnabas|Silas|John|Peter|James)\b/i,
      'is named together with the other participant in this scene'],
    [/^\|\s+(?:my|the|his) servant\b/i,'is identified as a servant in the expression that follows']
  ];

  for(var [roleWord,roleId,roleMorph,roleLabel,description,roleBooks,roleVerse] of kjvHistoricalRoles){
    kjvSenseFamilies.push([roleWord,roleId,roleMorph,roleLabel,'proper noun',
      kjvRoleFrames.map(([pattern,action])=>[pattern,description+'. This person '+action+'.',roleVerse,roleBooks])]);
  }

  var kjvContextualActions=[
    ['said saying say saith','H559','hv','amar',[
      [/^\|\s+(?:in (?:his|her|their|my|thy|your) heart|within himself)\b/i,'Thought to oneself. The language describes words formed inwardly.'],
      [/^\|\s*[:,]?\s*(?:Let (?:the|us|there)|See(?:,| that)|Behold(?:,| |$)|Take (?:heed|thou)|Go (?:now|ye|thou|and)|Hear(?:,| ye| thou| now))\b/,
        'Spoke the instruction or announcement introduced immediately after this verb.'],
      [/^(?:then |and )?(?:he|she|they|I|we|thou|ye|you) \|\s+(?:unto|to) (?:them|him|her|me|us|thee|you)\b/i,
        'Spoke directly to the person or people identified by the following pronoun.'],
      [/^\|\s+(?:unto|to) (?:the priests?|the king|the elders|the princes|the congregation|the men|the people|his servants?)\b/i,
        'Addressed the person or group identified by the title or description that follows.']
    ]],
    ['said saying say saith','G3004','gv','lego',[
      [/^\|\s+(?:in (?:his|her|their) heart|within (?:himself|herself|themselves))\b/i,'Thought inwardly. The following words give what the person or people were thinking.'],
      [/^\|\s+(?:unto|to) (?:them|him|her|me|us|thee|you|his disciples|the Jews|the people)\b/i,
        'Spoke directly to the listener or listeners identified in the words that follow.'],
      [/^\|\s*[:,]?\s*(?:Verily|Behold|Take (?:heed|thou)|Go (?:now|ye|thou|and)|Hear(?: ye| thou| now))\b/,
        'Introduces the announcement or direct instruction that follows.']
    ]],
    ['came come cometh','H935','hv','bo',[
      [/^\|\s+(?:unto|to|into) (?:the )?(house|city|land|camp|court|gate|tent|tabernacle|palace|field|room)\b/i,
        (_, noun)=>'Arrived or moved toward the place described as “'+noun+'.”'],
      [/^\|\s+(?:unto|to) (?:the LORD|God|the king|the priest|Pharaoh|Moses|Aaron|David|Joshua|him|her|them)\b/i,
        'Approached the person identified immediately after the verb.'],
      [/^\|\s+(?:out of|from) (?:the )?(?:land|house|temple|tabernacle|Egypt|Jerusalem|Babylon|camp)\b/i,
        'Came from the place named as the point of departure.']
    ]],
    ['came come cometh','G2064','gv','erchomai',[
      [/^\|\s+(?:unto|to|into) (?:the )?(house|city|land|temple|synagogue|court|gate|village|palace|field|room)\b/i,
        (_, noun)=>'Arrived or moved toward the place described as “'+noun+'.”'],
      [/^\|\s+(?:unto|to) (?:Jesus|Christ|him|her|them|me|thee|us|you|his disciples)\b/i,
        'Approached the one or ones whom the expression names as the destination.']
    ]],
    ['took take taken','H3947','hv','laqach',[
      [/^\|\s+(?:unto (?:himself|themselves|him)|to (?:himself|themselves)) (?:a|an|the|his|wives|wife|women)\b/i,
        'Took the person named in the phrase as a wife or partner.',/\b(?:wife|wives|marry|married)\b/i],
      [/^\|\s+(?:the|his|their|a|an) (sword|knife|spear|bow|arrows?|rod|staff|vessel|bread|garment|money)\b/i,
        (_, object)=>'Took hold of or took possession of what the passage calls “'+object+'.”'],
      [/^\|\s+(?:the|his|their) (?:city|cities|camp|fortress|strong hold)\b/i,
        'Captured or gained control of the place named immediately after the verb.',/\b(?:war|battle|army|fought|host|smote|sword|siege|enemy)\b/i]
    ]],
    ['brought bring','H935',/^H(?:[^/]+\/)*Vh/,'bo',[
      [/^\|\s+(?:him|her|them|me|us|thee|you) (?:out of|unto|into|from|before|to)\b/i,
        'Caused the person or people named to come from or to the place or person indicated.'],
      [/^\|\s+(?:the|his|their|a|an) (?:offering|sacrifice|gift|present|tithe|firstfruits|meat offering)\b/i,
        'Carried or presented the gift or offering identified in the passage.']
    ]],
    ['eat ate eaten','H398','hv','akhal',[
      [/^\|\s+(?:the|his|her|their|some|of the|of his|of their) (?:bread|flesh|meat|fruit|corn|grain|honey|fishes?|lamb|sacrifice)\b/i,
        'Consumed the food named immediately after the verb.'],
      [/^\|\s+and drink\b/i,
        'Took food. It is paired with drinking in the action or invitation described.']
    ]],
    ['made make','H6213','hv','asah',[
      [/^\|\s+(?:the|a|an|him|them|them a|thee a) (?:altar|image|idol|garment|vessel|ark|table|candlestick|house|tabernacle|wall|chambers?)\b/i,
        'Fashioned or constructed the object identified immediately after the verb.'],
      [/^\|\s+(?:an?|the|his|their) (?:offering|burnt offering|meat offering|peace offering|sacrifice)\b/i,
        'Prepared or performed the particular offering described here.'],
      [/^\|\s+(?:the|his|this|these) (?:work|works|deed|deeds)\b/i,
        'Carried out the work or deed that the phrase describes.']
    ]],
    ['heard hear heareth','H8085','hv','shama',[
      [/^\|\s+(?:the|his|her|their|my|thy|your) (?:voice|cry|prayer|words|sound|word)\b/i,
        'Heard or listened to what is identified as a voice, sound, or spoken words in the passage.'],
      [/^\|\s+(?:that|of) (?:the LORD|God|Israel|Pharaoh|the king|they|he|she|it|them)\b/i,
        'Learned about the matter reported in the phrase or clause that follows.'],
      [/^\|\s+(?:and obey|the commandment|the law|the instructions)\b/i,
        'Listened to the command or teaching. The phrase concerns paying attention to what is required.']
    ]],
    ['know knew known','H3045','hv','yada',[
      [/^\|\s+(?:that|whether) (?:the LORD|God|I|he|she|ye|they|there|thou|we)\b/i,
        'Recognized or understood the fact set out in the clause that follows.'],
      [/^\|\s+(?:him|her|them|me|us|thee|you) by (?:name|sight)\b/i,
        'Recognized the person or people by the way specified in the phrase.']
    ]],
    ['called call','H7121','hv','qara',[
      [/^\|\s+(?:his|her|their|its|the) name\b/i,
        'Gave or used the name stated in this expression.'],
      [/^\|\s+(?:unto|upon|to) (?:the LORD|God|his God|his name|him|me|her|them)\b/i,
        'Called out to the one named as the recipient of the appeal or summons.'],
      [/^\|\s+(?:for|unto) (?:the|his|their) (?:elders|servants|priests|prophets|sons|messengers)\b/i,
        'Summoned the people identified in the phrase.']
    ]],
    ['given give gave','H5414','hv','natan',[
      [/^\|\s+(?:the|this|that|these|them this) (?:land|city|cities|inheritance|possession)\b/i,
        'Granted or assigned the land or possession named in the phrase.'],
      [/^\|\s+(?:them|him|her|us|me|thee|you) (?:bread|water|food|meat|a drink|a gift|money)\b/i,
        'Provided the recipient with what the following word identifies.']
    ]],
    ['took take taken','G2983','gv','lambano',[
      [/^\|\s+(?:the|his|their|a|an) (bread|cup|vessel|coin|penny|sword|garment|book|roll)\b/i,
        (_, item)=>'Took hold of or received the item described as “'+item+'.”'],
      [/^\|\s+(?:the|a|his|their) (?:reward|inheritance|portion)\b/i,
        'Received what the phrase names as a reward, inheritance, or assigned share.']
    ]]
  ];

  for(var [actionForms,actionId,actionMorphology,actionLabel,actionContexts] of kjvContextualActions){
    kjvSenseFamilies.push([actionForms,actionId,actionMorphology,actionLabel,'verb',actionContexts]);
  }

  var kjvPlaceAndTitleSenses=[
    ['egypt','H4714','hp','Mitsrayim','proper noun',[
      [/^(?:unto|into|from|out of|down to|up from) \|/i,'Egypt as the country named as the departure point or destination.'],
      [/^(?:the )?(?:land|cities|border|coast|territory) of \|/i,'The region called Egypt. The surrounding expression identifies the country or part of its territory.'],
      [/^(?:the )?(?:king|princes|elders|people) of \|/i,'Egypt as the country or population with which the preceding person or group is identified.']
    ]],
    ['jerusalem','H3389','hp','Yerushalayim','proper noun',[
      [/^(?:unto|into|from|out of|up to|down from|toward) \|/i,'Jerusalem, the city named as the destination, direction, or point of departure.'],
      [/^(?:the )?(?:walls?|gates?|streets?|inhabitants|people|government) of \|/i,'Jerusalem, the city whose people or features the preceding words describe.'],
      [/^(?:in|at|near) \|\s*(?:[;,.]|and |for |where |that |$)/i,'Jerusalem, the location given for the event or statement in this passage.']
    ]],
    ['judah','H3063','hp','Yehudah','proper noun',[
      [/^(?:the )?(?:tribe|children|sons|families|descendants) of \|/i,'Judah as the ancestor from whom the group of people named here traces its descent.'],
      [/^(?:the )?(?:king|kingdom|land|cities|borders?|princes) of \|/i,'Judah as a territory or kingdom. The preceding words say what belongs to it or is associated with it.',null,/^(?:1-kings|2-kings|1-chronicles|2-chronicles|ezra|nehemiah|isaiah|jeremiah|ezekiel|hosea|amos|micah|zephaniah|haggai|zechariah)$/],
      [/^\|\s+(?:said|answered|spake|went|took|saw)\b/i,'Judah, the son of Jacob, who takes part in the action described.',null,/^genesis$/]
    ]],
    ['israel','H3478','hp','Yisrael','proper noun',[
      [/^(?:the )?(?:land|cities|borders?|coast|country|mountains) of \|/i,'Israel as the territory referred to in the preceding expression.'],
      [/^(?:hear|hearken|O) \|\s*(?:[;,.]|$)/i,'Israel, addressed here collectively as a people.'],
      [/^\|\s+(?:sinned|hath sinned|served|rebelled|was smitten|went to battle|went out to battle)\b/i,
        'The Israelite people acting together or described collectively in the passage.',null,/^(?:joshua|judges|1-samuel|2-samuel|1-kings|2-kings|1-chronicles|2-chronicles|isaiah|jeremiah|ezekiel|hosea|amos)$/],
      [/^\|\s*(?:[:,]|$)/,'Jacob bears the name Israel in the statement where he is named or addressed.',/\b(?:called no more Jacob|name shall be Israel|God called his name Israel)\b/,/^genesis$/]
    ]],
    ['babylon','H894',/^[HA](?:[^/]+\/)*Np(?:\/|$)/,'Bavel','proper noun',[
      [/^(?:into|from|out of|unto|to) \|/i,'Babylon, the destination or point of departure named in the passage.'],
      [/^(?:the )?(?:river|rivers|gates?|walls?|streets?|cities|province|land) of \|/i,'Babylon, the city or territory identified by the feature named before it.'],
      [/^(?:the )?(?:king|kingdom|princes) of \|/i,'Babylon as the political realm to which the ruler or officers named in this expression belong.']
    ]],
    ['LORD','H3068','hp','YHWH','proper noun',[
      [/^(?:the law|the covenant|commandments?|testimonies|precepts|statutes|ordinances) of the \|/i,
        'YHWH, the personal name of Israel’s God. The surrounding expression identifies him as the authority behind the instruction or covenant.'],
      [/^(?:servants?|priests?|prophets?) of the \|/i,
        'YHWH, the personal name of Israel’s God. The phrase identifies the people by the one they serve or speak for.'],
      [/^(?:in|upon|of) the name of the \|/i,
        'YHWH, the personal name of Israel’s God. The expression names the one to whom the action or words are attributed.'],
      [/^\|\s+(?:led|brought|gave|made|established|sent|raised up|smote|struck)\b/i,
        'YHWH, the personal name of Israel’s God, identified as the one carrying out the action in the passage.'],
      [/^(?:blessing|mercy|goodness|righteousness|faithfulness|lovingkindness|salvation) of the \|/i,
        'YHWH, the personal name of Israel’s God. The words before it describe his character or what he provides.'],
      [/^(?:sacrifice\w*|offered|offering|burnt offering|incense|altar) (?:unto|to|before) the \|/i,
        'YHWH, the personal name of Israel’s God, for whom the offering or act of worship is performed.']
    ]],
    ['God','H430','hn','elohim','noun',[
      [/^(?:the )?\|\s+of (Abraham|Isaac|Jacob|Israel|Judah|heaven|heaven and earth|our fathers|your fathers)\b/i,
        (_, name)=>'God, identified in the expression by his relationship to “'+name+'.”'],
      [/^\|\s+(?:created|made|formed|breathed|blessed|divided|called|planted|rested|set)\b/i,
        'God, named here as the one acting in the events of creation or the early human story.',null,/^genesis$/],
      [/^(?:thy|your|our|their|my|his) \|\s*(?:[;,.]|and |who |which |that |$)/i,
        'God spoken of in relationship to the person or community indicated by the preceding possessive.'],
      [/^(?:pray\w*|cried|cry|worship\w*|sacrifice\w*) (?:unto|to|before) \|/i,
        'God as the one to whom this prayer, appeal, or act of worship is directed.']
    ]],
    ['God','G2316','gn','theos','noun',[
      [/^\|\s+of (Abraham|Isaac|Jacob|Israel|our fathers|your fathers|peace|hope|comfort)\b/i,
        (_, name)=>'God, identified in this expression through “'+name+'.”'],
      [/^(?:the )?(?:mercy|grace|love|glory|wrath|righteousness|power|promise) of \|/i,
        'God, whom the preceding words name as the source or possessor of the quality described.'],
      [/^(?:pray\w*|thank\w*|gave thanks|give thanks|glorif\w*) (?:unto|to)?\s*\|/i,
        'God, the one to whom this prayer, thanks, or praise is directed.']
    ]],
    ['heaven heavens','H8064','hn','shamayim','noun',[
      [/^(?:rain|fire|waters?|manna|bread) from \|/i,
        'The sky or the realm above, named as the source from which something comes down.'],
      [/^(?:sun|moon|stars?|clouds?|host) of (?:the )?\|/i,
        'The sky, identified here as the place of the bodies or features named immediately before the word.'],
      [/^(?:under|beneath) (?:the )?\|\s*(?:[;,.]|and |for |that |$)/i,
        'The sky or heavens above the earthly world described in the phrase.']
    ]],
    ['heaven heavens','G3772','gn','ouranos','noun',[
      [/^(?:Father|God) which (?:art|is) in \|/i,
        'Heaven as the realm associated here with God, who is named as Father.'],
      [/^(?:the )?kingdom of \|/i,
        'Heaven as the source of the kingdom’s authority. The expression is used here for God’s reign.'],
      [/^(?:from|out of) \|\s+(?:saying|and|when|where|with|unto)\b/i,
        'The sky or heavenly realm as the source or point of departure described.']
    ]],
    ['spirit','G4151','gn','pneuma','noun',[
      [/^(?:an? |the )?(?:unclean|evil|foul) \|/i,
        'A spiritual being described in the passage as unclean or hostile.'],
      [/^(?:the )?(?:Holy|holy) \|/,
        'God’s Spirit, identified by the title immediately before this word.'],
      [/^\|\s+of (?:God|the Lord|Christ|Jesus Christ)\b/i,
        'God’s Spirit, identified in the phrase by his relationship to the one named after the word.'],
      [/^(?:in )?(?:my|his|her|our|their|your|thy) \|\s*(?:[;,.]|and |that |when |$)/i,
        'The inward life or disposition of the person named by the possessive.',/\b(?:rejoic\w*|groan\w*|troubl\w*|griev\w*|distress|refresh\w*|provok\w*)\b/i]
    ]],
    ['flesh','G4561','gn','sarx','noun',[
      [/^\|\s+and (?:blood|bones?)\b/i,
        'The body or ordinary physical human life. The phrase pairs flesh with its physical parts.'],
      [/^(?:according to|after) the \|/i,
        'From the standpoint of physical descent or ordinary human life. The surrounding expression supplies the specific contrast or relationship.'],
      [/^(?:the lusts?|works?|desires?) of the \|/i,
        'Human inclination as the source of the desires or behavior being described.']
    ]],
    ['works work','G2041','gn','ergon','noun',[
      [/^\|\s+of (?:the law|darkness|the flesh|God|righteousness|your hands|their hands)\b/i,
        'Deeds or actions characterized by the expression that follows.'],
      [/^(?:good|evil|wicked|mighty) \|/i,
        'Deeds or acts described by the preceding word as to their character or effect.']
    ]],
    ['word words','H1697','hn','davar','noun',[
      [/^\|\s+of (?:the LORD|God|Moses|the king|the prophet)\b/i,
        'The spoken statement or message associated with the one named in the phrase.'],
      [/^(?:these|the following|all the) \|\s+(?:that|which) (?:he|she|they|Moses|the LORD|God) (?:spake|said|commanded)\b/i,
        'The things said by the person or people identified in the clause that follows.']
    ]],
    ['law','H8451','hn','torah','noun',[
      [/^\|\s+of (?:Moses|the LORD|God)\b/i,
        'The body of teaching or instruction identified by the authority named in this expression.'],
      [/^(?:written|read|found) in (?:the|this) \|/i,
        'Teaching contained in the written law mentioned as the source here.'],
      [/^(?:the )?\|\s+(?:for|of) (?:the leper|the burnt offering|the meat offering|the sin offering|the trespass offering|the sacrifice)\b/i,
        'The prescribed procedure for the condition or offering named in the phrase.']
    ]],
    ['servant servants','H5650','hn','eved','noun',[
      [/^\|\s+of (?:the LORD|God)\b/i,
        'Someone identified by service to God. The phrase identifies whom the person serves.'],
      [/^\|\s+of (?:Pharaoh|the king|Saul|David|Solomon|his father)\b/i,
        'A person or people in the service of the ruler or household named in the phrase.']
    ]]
  ];

  kjvSenseFamilies.push(...kjvPlaceAndTitleSenses);

  var kjvRitualAndHouseholdSenses=[
    ['meat offering offerings','H4503','hn','minchah','noun',[
      [/^\|\s+offerings?\b|^meat \|/i,
        'A grain offering presented as a gift. “Meat” has the older sense of food in this expression.',null,
        /^(?:exodus|leviticus|numbers|joshua|1-samuel|1-kings|2-kings|1-chronicles|2-chronicles|ezra|nehemiah|isaiah|jeremiah|ezekiel|daniel|joel|amos|malachi)$/]
    ]],
    ['peace offering offerings','H8002','hn','shelamim','noun',[
      [/^\|\s+offerings?\b|^peace \|/i,
        'A sacrifice called a peace offering, presented in recognition of well-being or fellowship before God.']
    ]],
    ['burnt offering offerings','H5930','hn','olah','noun',[
      [/^\|\s+offerings?\b|^burnt \|/i,
        'An offering consumed by fire on the altar. The expression identifies the kind of sacrifice in this passage.']
    ]],
    ['sin offering offerings','H2403','hn','chattat','noun',[
      [/^\|\s+offerings?\b|^sin \|/i,
        'The offering prescribed for sin or ritual purification in this passage.',/\b(?:sacrifice|altar|priest|atonement|blood|congregation|bullock|glory|tabernacle)\b/i]
    ]],
    ['trespass offering offerings','H817','hn','asham','noun',[
      [/^\|\s+offerings?\b|^trespass \|/i,
        'The offering prescribed in response to guilt or an offense. The surrounding law identifies the particular case.']
    ]],
    ['fathers father','G3962','gn','pater','noun',[
      [/^(?:our|your|their) \|\s+(?:ate|did|did eat|have|had|killed|persecuted|said|worshipped)\b/i,
        'The earlier generations or ancestors who acted in the way the passage describes.'],
      [/^(?:God of|promised to|unto|to) (?:our|your|their) \|/i,
        'The people’s ancestors. The expression identifies the earlier generations in this relationship or promise.'],
      [/^(?:the )?\|\s+of (Abraham|Isaac|Jacob|Joseph|John|James|Peter|Judas)\b/i,
        (_, name)=>'The parent or ancestor identified by his relationship to “'+name+'.”']
    ]],
    ['mother mothers','H517','hn','em','noun',[
      [/^\|\s+of (?:the|his|her|their|[A-Z][a-z]+)\b/,
        'The mother identified by her relationship to the person or people described next.'],
      [/^(?:his|her|their|my|thy|your) \|\s+(?:bare|bore|conceived|brought forth|nursed)\b/i,
        'The mother involved in the birth or care of the child in this passage.']
    ]],
    ['wife wives','H802','hn','ishshah','noun',[
      [/^\|\s+of (Abraham|Abram|Isaac|Jacob|Joseph|David|Saul|Uriah|Nabal|Lot|Phinehas|Heber|Simeon)\b/i,
        (_, name)=>'A married woman identified in the passage as the wife of “'+name+'.”'],
      [/^(?:his|thy|your|their|my) \|\s+(?:conceived|bare|bore|brought forth)\b/i,
        'The wife in the family described, identified by her role in the birth related here.'],
      [/^(?:took|take|taken) (?:him |himself |thee |them |her |unto him |unto himself )?(?:an? |his |their )?\|/i,
        'A wife taken in marriage. The surrounding account names the person or family involved.']
    ]],
    ['women woman','H802','hn','ishshah','noun',[
      [/^(?:the |a |an )?\|\s+(?:conceived|bare|bore|brought forth|took her child)\b/i,
        'The woman involved in the birth or care of the child described here.'],
      [/^\|\s+(?:with child|great with child)\b/i,
        'A woman who is pregnant, as the words after the selection specify.']
    ]],
    ['water waters','H4325','hn','mayim','noun',[
      [/^(?:well|wells|fountain|fountains|spring|springs|streams?) of \|/i,
        'Water identified by the well, spring, or stream that supplies it.'],
      [/^(?:wash\w*|bathe\w*|dip\w*|rinse\w*) [^|,;:.]{0,35}(?:in|with) \|/i,
        'Water used for washing, bathing, or dipping as described in the passage.'],
      [/^(?:drank|drink|drinking|drawn|draw|drew|give [^|,;:.]{0,13}to drink) (?:the|of the|some|of this)?\s*\|/i,
        'Water drawn or used for drinking in the scene described.'],
      [/^(?:many|mighty|deep|great) \|/i,
        'A body or mass of water whose depth, extent, or force is described by the preceding word.']
    ]],
    ['fire','H784','hn','esh','noun',[
      [/^(?:burnt|burn|burned|consum\w*) [^|,;:.]{0,26}(?:in|with|by) \|/i,
        'Flames or burning used for what the passage describes.'],
      [/^(?:the )?\|\s+(?:upon|on) the altar\b/i,
        'The fire maintained or used on the altar for worship and offerings.'],
      [/^(?:a )?pillar of \|/i,
        'Fire seen in the form of a column, as the passage’s expression describes it.']
    ]],
    ['gate gates','H8179','hn','shaar','noun',[
      [/^\|\s+of (?:the city|the house|the court|the temple|Jerusalem|Samaria)\b/i,
        'The entrance to the place or building named after the word.'],
      [/^(?:sat|sit|sitteth|stood|stand) (?:at|in|by) the \|/i,
        'The entrance or its immediate public area, where someone is positioned in the scene described.']
    ]],
    ['cubit cubits','H520','hn','ammah','noun',[
      [/^\|\s+(?:long|wide|high|broad|in length|in height|in breadth|in width)\b/i,
        'A unit of length historically based on the forearm. It gives the dimension named immediately after the measurement.'],
      [/^\|\s+(?:and (?:a |an )?half|by the cubit)\b/i,
        'A unit of length based on the forearm. The phrase gives the measurement along with the stated fraction or standard.']
    ]],
    ['bread','G740','gn','artos','noun',[
      [/^(?:brake|break|breaking|broken) (?:the|this|a|his) \|/i,
        'A loaf or portion of bread shared by breaking it in the action described.'],
      [/^\|\s+of life\b/i,
        'Bread as a picture of the life that Jesus gives. The phrase uses food to describe what sustains life.']
    ]],
    ['sabbath','H7676','hn','shabbat','noun',[
      [/^\|\s+(?:day|of rest|unto the LORD|of the LORD)\b/i,
        'The Sabbath, the day set apart for rest or worship as described in the passage.'],
      [/^(?:keep|observe|sanctify|profane|break) (?:the|my|his|your) \|/i,
        'The Sabbath as a sacred period of rest. The verb describes how it is to be treated.']
    ]],
    ['sabbath','G4521','gn','sabbaton','noun',[
      [/^(?:on|upon|against) the \|/i,
        'The Sabbath, the day of rest identified as the time of the event.'],
      [/^\|\s+day\b/i,
        'The weekly day of rest named in this passage.']
    ]]
  ];

  kjvSenseFamilies.push(...kjvRitualAndHouseholdSenses);

  var kjvClauseSenseFamilies=[
    ['said saith say saying','H559','hv','amar','verb',[
      [/^\|\s*[:,]\s*(I|We|Ye|Thou|He|She|They|It|The|This|These|That|If|When|Where|What|Why|How|Thus|Now)\b((?: [\p{L}’'-]+){0,4})/u,
        (_, first,rest)=>'Introduces the speaker’s words beginning “'+first+rest+'.”'],
      [/^\|\s+(?:of|concerning) (him|her|them|me|Moses|Israel|the king)\b/i,
        (_, person)=>'Spoke about the person or group identified as “'+person+'.”']
    ]],
    ['said saith say saying','G3004','gv','lego','verb',[
      [/^\|\s*[:,]\s*(I|We|Ye|Thou|He|She|They|It|The|This|These|That|If|When|Where|What|Why|How|Thus|Now)\b((?: [\p{L}’'-]+){0,4})/u,
        (_, first,rest)=>'Introduces the speaker’s words beginning “'+first+rest+'.”'],
      [/^\|\s+(?:of|concerning) (him|her|them|me|Jesus|Christ|Peter|John)\b/i,
        (_, person)=>'Spoke about the person or people identified as “'+person+'.”']
    ]],
    ['spake speak speaking','H1696','hv','davar','verb',[
      [/^\|\s+(?:unto|to|with) (Moses|Aaron|David|Samuel|Solomon|Israel|the LORD|the king|the people|them|him|her|me|us|thee|you)\b/i,
        (_, person)=>'Addressed or spoke with the listener identified as “'+person+'.”'],
      [/^\|\s+(?:of|concerning) [\p{L}]/iu,'Spoke about the subject named immediately after this word.'],
      [/^\|\s+(?:these|the) (?:words|things)\b/i,'Spoke the words or statements referred to in this expression.']
    ]],
    ['spake speak speaking','G2980','gv','laleo','verb',[
      [/^\|\s+(?:unto|to|with) (Jesus|Peter|John|Paul|him|her|them|thee|you|us|the disciples|the people)\b/i,
        (_, person)=>'Spoke to or with the listener identified as “'+person+'.”'],
      [/^\|\s+(?:these|the) (?:words|things)\b/i,'Uttered the words or statements referred to in this expression.']
    ]],
    ['went go going','H3212','hv','yalakh','verb',[
      [/^\|\s+(?:unto|into|to|from|out of) ([\p{L}’'-]+(?: [\p{L}’'-]+){0,3})/iu,
        (_, phrase)=>'Moved on or traveled. The direction is given in the words that follow, beginning “'+phrase+'.”'],
      [/^\|\s+after (them|him|her|me|Israel|the gods|other gods)\b/i,'Followed the person, group, or gods specified by the words that follow.']
    ]],
    ['went go going','H1980','hv','halakh','verb',[
      [/^\|\s+(?:unto|into|to|from|out of) ([\p{L}’'-]+(?: [\p{L}’'-]+){0,3})/iu,
        (_, phrase)=>'Went or traveled. The direction is described in the words that follow, beginning “'+phrase+'.”'],
      [/^\|\s+after (them|him|her|me|Israel|the gods|other gods)\b/i,'Followed the person, group, or gods specified by the words that follow.']
    ]],
    ['went go going','G4198','gv','poreuomai','verb',[
      [/^\|\s+(?:unto|into|to|from|out of) ([\p{L}’'-]+(?: [\p{L}’'-]+){0,3})/iu,
        (_, phrase)=>'Went or traveled. The direction is described in the words that follow, beginning “'+phrase+'.”']
    ]],
    ['stood stand','H5975','hv','amad','verb',[
      [/^\|\s+(?:before|by|beside|near|in) (him|her|them|the LORD|the king|the gate|the door|the court|the congregation)\b/i,
        (_, setting)=>'Took or kept a standing position in relation to “'+setting+'” in this scene.'],
      [/^\|\s+(?:still|fast|firm)\b/i,'Remained in place or held a position, as the following word describes.']
    ]],
    ['came come','H935','hv','bo','verb',[
      [/^\|\s+(?:to pass|about)\b/i,'Happened or took place. The expression introduces or connects the event being narrated.'],
      [/^\|\s+(?:up|down|forth|away|near|nigh)\s+(?:unto|to|into|out of|from)\b/i,
        'Came in the direction indicated by the following words. The passage then gives a destination or point of departure.']
    ]],
    ['brought bring','H935',/^H(?:[^/]+\/)*Vh/,'bo','verb',[
      [/^\|\s+(?:into|out of|unto|to|from) (the land|the city|the house|the temple|Egypt|Canaan|Jerusalem|Babylon)\b/i,
        (_, place)=>'Caused someone or something to come in relation to “'+place+',” as the direction word specifies.']
    ]],
    ['took take taken','H3947','hv','laqach','verb',[
      [/^\|\s+(?:him|her|them|me|us|thee) (?:unto|to|into|out of|from|with)\s+[^,;.]/i,'Took the named person or group along, or removed them from the place identified next.'],
      [/^\|\s+(?:of|from) (?:the|his|her|their|some)\s+(?:fruit|bread|corn|water|wine|oil|silver|gold|cattle|flock|herd)\b/i,
        'Took a portion from the source or supply named in the expression.']
    ]],
    ['put set placed','H7760','hv','sum','verb',[
      [/^\|\s+(?:him|her|them|it|his hand|the vessel|the ark|the table|the altar) (?:in|on|upon|before|into|by)\b/i,
        'Put what is named into the place or position described next.'],
      [/^\|\s+(?:his|her|their|my|thy|your) heart (?:upon|on|unto|to|toward|against)\b/i,
        'Directed the person’s attention or intention toward what the expression names.']
    ]],
    ['fear feared','H3372','hv','yare','verb',[
      [/^\|\s+(?:the )?(?:LORD|God)\b/,'Treated God with reverence and took his authority seriously.',/\b(?:command\w*|worship\w*|serve\w*|obey|keep|righteous\w*|love)\b/i],
      [/^\|\s+(?:not |ye not |thou not )?(?:him|them|the people|the king|the men|mine enemies)\b/i,
        'Was afraid of the person or group named, or was told to resist that fear.',/\b(?:enemies|war|afraid|battle|sword|destroy|deliver)\b/i]
    ]],
    ['keep kept keeping keepeth','H8104','hv','shamar','verb',[
      [/^\|\s+(?:the|his|their|my|thy|your) (?:law|commandment|commandments|statutes|covenant|testimony|ordinances)\b/i,
        'Observed or remained faithful to the instruction or agreement named in the phrase.'],
      [/^\|\s+(?:the|his|her|their|my|thy) (?:flock|sheep|gate|door|watch|prison|field)\b/i,
        'Guarded or watched over what the following words identify.']
    ]],
    ['gave give given','H5414','hv','natan','verb',[
      [/^\|\s+unto (?:him|her|them|me|us|thee|you|Israel|Moses|David|Solomon)\b/i,
        'Gave or granted something to the recipient named in the expression.'],
      [/^\|\s+(?:him|her|them|me|us|thee|you) (?:a name|a son|a daughter|rest|peace|strength|victory|mercy)\b/i,
        'Granted the recipient what the following words specify, such as a child, rest, or help.']
    ]],
    ['fathers father','H1','hn','av','noun',[
      [/^\|\s+(?:of|unto) (?:the fatherless|such as dwell|such as handle|the inhabitants)\b/i,
        'The expression describes a founder, ancestor, or fatherly protector through the group named next.'],
      [/^(?:land|sepulchre|house|names|traditions) of (?:his|her|their|my|thy|our|your) \|/i,
        'The parent or ancestors whose home, land, burial place, or tradition the expression describes.']
    ]],
    ['son sons','H1121','hn','ben','noun',[
      [/^(?:my|his|her|thy|your|their) \|\s*(?:,|;|who |which |whom |was |were |shall |is )/i,
        'The child or descendant related to the person indicated immediately before the word.'],
      [/^\|\s+of (?:the )?king\b/i,'The ruler’s son, identified through the title that follows.']
    ]],
    ['children','H1121','hn','ben','noun',[
      [/^\|\s+(?:which |that )?(?:were born|were brought forth|shall be born)\b/i,
        'The children whose birth or descent is being described.'],
      [/^\|\s+of (Moab|Ammon|Edom|Ephraim|Benjamin|Israel|Judah|Levi|the land|the captivity)\b/i,
        (_, name)=>'The descendants or community identified in the expression “of '+name+'.”']
    ]],
    ['man men','H376','hn','ish','noun',[
      [/^\|\s+of God\b/i,'A man identified by service to God. The title is often used of a prophet or messenger.'],
      [/^\|\s+of (war|the city|the land|the country|the congregation)\b/i,
        (_, what)=>'A man or group of men identified by the expression “of '+what+'.”'],
      [/^(?:every|each) \|\s+(?:shall|should|was|went|worshipped|gave|took|did|hath)\b/i,
        'Each individual to whom the action or instruction applies.']
    ]],
    ['man men','H120','hn','adam','noun',[
      [/^(?:children|sons|daughters) of \|/i,'Human beings, identified through the expression that marks their human descent.'],
      [/^(?:every|any|no) \|\s+(?:shall|should|can|could|was|is|may|hath)\b/i,
        'A human person considered as the individual to whom this statement applies.'],
      [/^\|\s+and (?:woman|beast)\b/i,'The human being or human group named alongside the following part of the expression.']
    ]],
    ['man men','G444','gn','anthropos','noun',[
      [/^(?:every|any|no) \|\s+(?:shall|can|could|will|may|is|was|hath|have|that)\b/i,
        'An individual person considered within the scope of the statement.'],
      [/^(?:son|sons|children) of \|/i,'Humanity or a human person, as expressed by the relationship named before the word.']
    ]],
    ['people','H5971','hn','am','noun',[
      [/^(?:all )?(?:this|that|thy|your|our|my|his|their) \|\s*(?:,|;|[.!?]|that |which |were |was )/i,
        'The community or group identified by the describing word before it.'],
      [/^(?:from among|among|before|in the sight of|in the hearing of) (?:all )?(?:the|my|thy|your|their) \|/i,
        'The community within which, before which, or from which the action described takes place.'],
      [/^\|\s+(?:that|which) (?:came|went|dwelt|remained|were left|stood|heard)\b/i,
        'The group identified by what its members did or by where they were.']
    ]],
    ['day days','H3117','hn','yom','noun',[
      [/^(?:even )?(?:unto|to) this \|/i,'The time of the account. The phrase says how long the stated condition lasted.'],
      [/^(?:on|in) (?:that|the same|this) \|\s+(?:when|that|as|shall|was|were)\b/i,
        'The particular day or occasion of the event or action described.'],
      [/^\|\s+and night\b/i,'Daylight or the daytime period in the expression that pairs it with night.'],
      [/^(?:in|during) the \|\s+of (battle|trouble|judgment|visitation|wrath|calamity|distress|thy youth)\b/i,
        (_, event)=>'The time of “'+event+',” the situation that gives the day its significance.']
    ]],
    ['days day','G2250','gn','hemera','noun',[
      [/^(?:in|during) the \|\s+of ([\p{L}’'-]+(?: [\p{L}’'-]+){0,2})/iu,
        (_, event)=>'The period marked by the people or events named after the phrase, beginning “'+event+'.”'],
      [/^\|\s+and night\b/i,'Daytime, paired with night to describe when or how continuously something happened.']
    ]],
    ['land','H776','hn','erets','noun',[
      [/^(?:back|again|return|returned|went|came|brought|led) [^|,;:.]{0,25}(?:into|unto|to|from) (?:the|his|their|your|our|thy) \|/i,
        'The country or territory named as an origin or destination in the movement described.'],
      [/^\|\s+(?:which|that) (?:I|the LORD|God|he) (?:gave|had given|will give|sware|promised|shall give)\b/i,
        'The territory described as granted, promised, or pledged.']
    ]],
    ['city cities','H5892','hn','ir','noun',[
      [/^(?:through|into|out of|within|about|against|near|unto|from) (?:the|a|this|that|his|their) \|/i,
        'The inhabited settlement named in relation to the action or movement described.'],
      [/^\|\s+(?:that|which) (?:was|were) (?:built|destroyed|burned|taken|given|situated|set)\b/i,
        'The settlement or settlements identified by what happened to them or by their location.']
    ]],
    ['hand hands','H3027','hn','yad','noun',[
      [/^(?:from|out of) (?:the|his|her|their|my|thy|your) \|\s+of (?:the|his|their|my|thy)\s+(?:enemy|enemies|king|oppressor|servants|Philistines)\b/i,
        'The power of the person or group from whose control someone is taken or rescued.'],
      [/^\|\s+(?:of )?(?:was|were) (?:upon|against|with)\b/i,
        'The power or action said to rest on, assist, or oppose someone in the passage.',/\b(?:the LORD|God|prophet|king|enemies)\b/i],
      [/^(?:in|with) (?:his|her|their|my|thy|your) \|/i,
        'The person’s physical hand or hands, used here to hold, carry, or perform something.',
        /\b(?:armed|bear\w*|carried|drew|grasp\w*|held|knife|rod|sword|staff|stone|took|wrote)\b/i]
    ]],
    ['way ways','H1870','hn','derekh','noun',[
      [/^(?:by|in|on|along) the \|\s+(?:unto|to|toward|from|of the wilderness)\b/i,
        'A route or road identified by the direction or destination given in the phrase.'],
      [/^(?:walk|walked|walking) in (?:the|his|her|their|my|thy|your) \|/i,
        'The course of conduct or path followed by the person described.',/\b(?:law|evil|commandment|wicked|LORD|righteous|faithful|truth|good|right)\b/i],
      [/^\|\s+of (?:evil|the wicked|the righteous|truth|wisdom)\b/i,
        'A pattern of conduct described by the quality or people named after this word.']
    ]],
    ['name names','H8034','hn','shem','noun',[
      [/^\|\s+(?:which|that) (?:he|she|they|the LORD|God|Moses|Jacob) (?:called|gave|put)\b/i,
        'The identifying name given or used by the person described in the clause.'],
      [/^(?:remember\w*|bless\w*|call\w* upon|praise\w*|swear\w* by) (?:his|her|their|my|thy|your|our) \|/i,
        'The name by which the person is remembered, invoked, or honored in the expression.']
    ]],
    ['servant servants','H5650','hn','eved','noun',[
      [/^(?:I (?:am |be )?|let )thy \|\s*(?:,|[.;]|be |find |hear |speak |come |go |return)/i,
        'A respectful way for the speaker to refer to himself or herself while addressing someone with authority.'],
      [/^(?:his|their|my|thy|your) \|\s+(?:came|went|were sent|brought|answered|stood|served)\b/i,
        'The people or person serving the household or ruler identified just before the word.']
    ]],
    ['flesh','H1320','hn','basar','noun',[
      [/^(?:eat\w*|boil\w*|seethe\w*|roast\w*|burn\w*|cut\w*) (?:his|her|their|the|its)?\s*\|/i,
        'The meat or bodily flesh acted on by the verb in the phrase.'],
      [/^\|\s+and (?:bone|bones|blood)\b/i,'Bodily flesh, paired with another part of the body in the description.'],
      [/^(?:brother|bone) and (?:my|his|thy|our|their) \|/i,'Kinship expressed as belonging to the same flesh or family.']
    ]],
    ['earth','H776','hn','erets','noun',[
      [/^(?:face|surface|dust|ground|ends|corners) of (?:all )?the \|/i,
        'The land or inhabited world, considered by the part or extent named immediately before the word.'],
      [/^\|\s+(?:was|is|became) (?:dry|full|filled|corrupt|desolate)\b/i,
        'The earth or land whose condition is being described.']
    ]],
    ['sword','H2719','hn','cherev','noun',[
      [/^(?:edge|point|blade) of (?:the|his|thy|their) \|/i,'The weapon whose cutting edge, blade, or point is named in the phrase.'],
      [/^\|\s+(?:of the LORD|and famine|and pestilence)\b/i,
        'The sword as the instrument or image of violence in the judgment or calamity described.']
    ]],
    ['peace','H7965','hn','shalom','noun',[
      [/^(?:go|went|return|returned|depart|departed|send|sent) (?:him|her|them)?\s*in \|/i,
        'Well-being and safety wished or described in connection with someone’s departure or return.'],
      [/^(?:made|make|seek|offered) \|\s+(?:with|unto)\b/i,
        'A peaceful relationship or settlement sought or made with the party named next.']
    ]],
    ['law','G3551','gn','nomos','noun',[
      [/^(?:works?|deeds?|righteousness|curse|letter|precept|commandment) of the \|/i,
        'The law as the body of instruction that defines the works, obligation, or consequence named in the phrase.'],
      [/^(?:under|by|through) the \|/i,'The law as the authority, standard, or means named in this statement.',/\b(?:Moses|Christ|faith|sin|works|righteousness)\b/i]
    ]],
    ['christ','G5547','gn','Christos','proper noun',[
      [/^(?:in|through|by|of|unto) \|\s+Jesus\b/,'The title “Messiah” applied here to Jesus within the expression that names him.']
    ]],
    ['holy','G40','ga','hagios','adjective',[
      [/^\|\s+(Spirit|Ghost)\b/,'Set apart as divine in the title given here to God’s Spirit.'],
      [/^\|\s+(?:place|places|city|mount|temple|vessels|things|scriptures)\b/i,
        'Set apart for God or worship, as the object or place named after the word shows.']
    ]],
    ['charity','G26','gn','agape','noun',[
      [/^\|\s+(?:suffereth|envieth|vaunteth|rejoiceth|never|after|out of)\b/i,
        'Love shown through care for others. The following words describe how that love acts.'],
      [/^(?:faith(?:, hope)?|hope|above all things have|follow after)\s*,?(?: and)? \|/i,
        'Love or active concern for others, urged or listed with the other qualities in the passage.']
    ]],
    ['quick','G2198','gv','zao','adjective',[
      [/^(?:the )?\|\s+and (?:the )?dead\b/i,'The living. The phrase pairs them with those who have died.']
    ]],
    ['suffer','G863','gv','aphiemi','verb',[
      [/^\|\s+(?:the little children|him to|her to|them to|us to|me to|it to)\b/i,
        'Allow or permit the person or action described in the following phrase.']
    ]],
    ['conversation','G391','gn','anastrophe','noun',[
      [/^(?:holy|former|vain|good|honest) \|/i,'The person’s way of life or conduct, characterized by the word immediately before it.'],
      [/^(?:his|their|your|our) \|\s*(?:[.,;]|in |among |be |which )/i,'The manner in which the person or group lives and acts.']
    ]]
  ];


  var kjvHistoricalAndTheologicalSenses=[
    ['year years','H8141','hn','shanah','noun',[
      [/^(?:in|from|until) the (?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth) \|\s+of (?:the reign of|king|his reign|the king|[A-Z][a-z]+)/,
        'A year counted from the period or reign specified immediately after it.'],
      [/^\|\s+old\b/i,'Years of life. The phrase gives the age of the person or animal described.'],
      [/^\|\s+of (?:his|her|their|my|thy|your) life\b/i,'A year or years in the lifespan of the person being described.'],
      [/^(?:every|each) \|/i,'The recurring annual interval at which the passage says something occurs.']
    ]],
    ['month months','H2320','hn','chodesh','noun',[
      [/^(?:in|of|upon) (?:the )?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) \|/i,
        'The month specified by its number in the year as part of the passage’s date.'],
      [/^\|\s+of (Abib|Zif|Ethanim|Bul|Nisan|Sivan|Elul|Chisleu|Tebeth|Sebat|Adar)\b/,
        (_, month)=>'The named month “'+month+'” in the calendar used for the event described.']
    ]],
    ['night','H3915','hn','laylah','noun',[
      [/^(?:in|during) the (?:same|first|following) \|/i,'The specific night identified as the time when something happened.'],
      [/^(?:by|at|in the) \|\s*(?:[,.!?;]|and |when |while |$)/i,'The dark part of the day, used here to indicate when the event or action took place.']
    ]],
    ['morning','H1242','hn','boqer','noun',[
      [/^(?:early|rose early|rising early) in the \|/i,'The opening hours of the day, when the passage says the action began.'],
      [/^(?:until|unto|till|toward) the \|/i,'Daybreak or the early part of the day, named as the end or limit of the time described.']
    ]],
    ['house houses','H1004','hn','bayit','noun',[
      [/^(?:his|her|their|my|thy|your|our) (?:father|mother|brother|son)['’]s \|/i,
        'The home or household of the family member identified by the preceding words.'],
      [/^\|\s+of (?:the LORD|God)\b/i,'God’s sanctuary, the building referred to in this passage as his house.',/\b(?:altar|priest|temple|worship|sacrifice|offering|dedicat\w*|tabernacle)\b/i],
      [/^(?:out of|unto|toward|within|before) (?:the|his|her|their|my|thy|your) \|/i,
        'The house or household named as the place from, toward, or near which the action occurs.']
    ]],
    ['tabernacle','H4908','hn','mishkan','noun',[
      [/^\|\s+of (?:the congregation|testimony|the LORD)\b/i,
        'The portable sanctuary named in the expression, used for worship and the meeting described.'],
      [/^(?:the )?\|\s+(?:shall|was|were|and|with|of|upon|before)\b/i,
        'The dwelling used as Israel’s portable sanctuary in the ritual or construction described.',/\b(?:altar|Aaron|Moses|lamp|ark|priest|offering|curtain|boards?|congregation|worship)\b/i]
    ]],
    ['tent tents','H168','hn','ohel','noun',[
      [/^\|\s+(?:of Abraham|of Jacob|of Isaac|of the congregation|of the LORD)\b/i,
        'A portable dwelling identified by the person or community named immediately after it.'],
      [/^(?:pitched|spread|stretched|entered|went into) (?:his|her|their|my|thy|your|the) \|/i,
        'The portable shelter erected, spread out, or entered in the scene described.']
    ]],
    ['wilderness','H4057','hn','midbar','noun',[
      [/^\|\s+of (Sinai|Zin|Paran|Shur|Sin|Etham|Kedemoth|Judaea|Judah|Edom|Ziph|Maon)\b/i,
        (_, name)=>'The sparsely settled country identified in this expression as the wilderness of “'+name+'.”'],
      [/^(?:in|through|into|from) (?:this|the|that) \|/i,
        'The open or sparsely settled country named in relation to the passage’s movement or location.',
        /\b(?:journey\w*|pitch\w*|went|come|came|water|manna|wander\w*|travel\w*|lead|led)\b/i]
    ]],
    ['mount mountain mountains','H2022','hn','har','noun',[
      [/^\|\s+(Sinai|Horeb|Ebal|Gerizim|Carmel|Seir|Hor|Zion|Moriah|Lebanon|Pisgah)\b/i,
        (_, name)=>'The mountain or mountainous place identified as “'+name+'.”'],
      [/^(?:went up|came down|go up|at the top|foot) (?:into |of |to |from |upon )?(?:the )?\|/i,
        'The elevated land or mountain related to the movement or position described.']
    ]],
    ['fields field','H7704','hn','sadeh','noun',[
      [/^\|\s+of (?:Boaz|Machpelah|Ephron|Zoan|Moab|Edom)\b/i,
        'The tract of land identified by the owner or locality named immediately after it.'],
      [/^(?:sow\w*|reap\w*|buy|bought|plow\w*|till\w*) (?:his|their|my|thy|your|the|a) \|/i,
        'The piece of land cultivated or involved in the transaction described.']
    ]],
    ['flock flocks','H6629','hn','tson','noun',[
      [/^(?:feed\w*|fed|kept|keep|gather\w*|drive|drove) (?:the|his|her|their|my|thy|your) \|/i,
        'The sheep or goats cared for or moved in the action described.'],
      [/^\|\s+and (?:the )?(?:herd|herds)\b/i,
        'The group of sheep or goats named alongside the cattle or herd.']
    ]],
    ['lamb lambs','H3532','hn','keves','noun',[
      [/^(?:offer\w*|offered|bring|brought|take|took|kill|killed) (?:a|an|the|one|two|three|four|five|six|seven) \|/i,
        'A lamb used for the particular offering described.',/\b(?:altar|offering|sacrifice|atonement|priest)\b/i],
      [/^\|\s+(?:of the first year|without blemish)\b/i,'A lamb qualified for the offering by the age or condition specified in the phrase.']
    ]],
    ['stone stones','H68','hn','even','noun',[
      [/^(?:hewed|cut|built|laid|set up|took up) (?:the|a|an|their|his) \|/i,
        'Stone used as a building block, marker, or object in the action described.'],
      [/^\|\s+(?:of witness|of stumbling|of help)\b/i,'A stone used as a marker or image, with its purpose given in the expression.']
    ]],
    ['oil','H8081','hn','shemen','noun',[
      [/^(?:anointed|anoint|pour\w*|poured) [^|,;:.]{0,24}(?:with|of) \|/i,
        'Oil used to anoint or pour in the action described.'],
      [/^\|\s+for (?:the light|the lamps?)\b/i,'Oil used as fuel for the lamps mentioned in this instruction.'],
      [/^(?:mingled|mixed) with \|/i,'Oil mixed into the substance or offering described.']
    ]],
    ['bread','H3899','hn','lechem','noun',[
      [/^(?:eat\w*|ate|give|gave|bring|brought|provide\w*) (?:him|her|them|me|us)?\s*\|/i,
        'Bread or food as what the person eats, provides, or brings in the passage.'],
      [/^\|\s+of (?:affliction|sorrows?|adversity)\b/i,
        'Bread or food used in an expression that associates what people eat with the hardship named.']
    ]],
    ['water waters','H4325','hn','mayim','noun',[
      [/^(?:into|out of|from|over|upon|under|through) (?:these|those|the) \|\s*(?:[.;,:]|and |which |that |of |$)/i,
        'Water as the body or flow in relation to which the action takes place.']
    ]],
    ['GOD','H3069','hp','YHWH','proper noun',[
      [/^Lord \|/,'YHWH, the personal name of Israel’s God. The KJV prints “GOD” in capitals after “Lord” in this title.']
    ]],
    ['god','H430','hn','elohim','noun',[
      [/^(?:the )?(?:spirit|word|voice|glory|wisdom|power|strength|promise|covenant|blessing) of \|/i,
        'God as the one whose action, quality, or relationship the surrounding phrase identifies.'],
      [/^\|\s+which (?:brought|made|led|saved|delivered)\b/i,'God, identified here by the action described after his title.']
    ]],
    ['people','G2992','gn','laos','noun',[
      [/^(?:all )?(?:the|this|that|thy|his|their) \|\s+(?:heard|saw|came|followed|stood|rejoiced|were|which |that )/i,
        'The group of people whose action or situation the next words describe.'],
      [/^\|\s+of (?:Israel|God|the land)\b/i,'The community identified through the relationship or location named in the phrase.']
    ]],
    ['gospel','G2098','gn','euangelion','noun',[
      [/^\|\s+of (?:the kingdom|Christ|Jesus Christ|God|peace|the grace of God)\b/i,
        'Good news. The phrase identifies what the message is about or where it comes from.'],
      [/^(?:preached|preach|declare|declared|heard|hear|receive|received) the \|/i,
        'The good news being announced, heard, or received in the passage.']
    ]],
    ['church churches','G1577','gn','ekklesia','noun',[
      [/^\|\s+(?:at|in|which is in|which are in) (Rome|Corinth|Ephesus|Galatia|Judaea|Asia|Antioch|Thessalonica|Smyrna|Philadelphia|Laodicea)\b/i,
        (_, name)=>'The congregation or congregations identified by their location in “'+name+'.”'],
      [/^\|\s+of (?:God|Christ)\b/i,'A congregation identified by its relationship to God or Christ.'],
      [/^(?:the whole|all the) \|\s+(?:came|gathered|sent|agreed|assembled|heard)\b/i,
        'The gathered body of believers taking part together in the action described.']
    ]],
    ['kingdom','G932','gn','basileia','noun',[
      [/^\|\s+of (?:God|heaven|Christ|our Lord)\b/i,
        'The reign or realm of the one named in the expression, with the surrounding statement describing that reign.'],
      [/^(?:enter|entered|inherit|inherited|receive|received) (?:the|his|my|thy) \|/i,
        'The reign or realm into which people are described as entering or which they receive.']
    ]],
    ['life','G2222','gn','zoe','noun',[
      [/^(?:everlasting|eternal) \|/i,'Life that endures, as the word before the selection specifies.'],
      [/^\|\s+which (?:is|was) in (?:Christ|him|God)\b/i,'Life identified by its relationship to Christ or God in the clause that follows.'],
      [/^(?:book|water|bread|tree) of \|/i,'Life as the gift or reality pictured by the book, water, bread, or tree named in the phrase.']
    ]],
    ['death','G2288','gn','thanatos','noun',[
      [/^\|\s+(?:of Christ|of the Lord|and resurrection)\b/i,'Death as the event tied to the person or resurrection named in the phrase.'],
      [/^(?:put|condemn\w*) [^|,;:.]{0,25}(?:unto|to) \|/i,'Death as the outcome or penalty described by the action.']
    ]],
    ['love','G26','gn','agape','noun',[
      [/^\|\s+of (?:God|Christ|the Father|Jesus Christ)\b/i,
        'Love identified in the phrase by its relationship to God or Christ.'],
      [/^(?:in|with) \|\s*(?:[;,.]|and |that |which |$)/i,
        'Love as the attitude or manner with which the action described is carried out.']
    ]],
    ['faith','G4102','gn','pistis','noun',[
      [/^(?:through|by) \|\s+(?:which|that|he|she|they|ye|we|you|in)\b/i,
        'Trust as the means through which the action or experience described takes place.'],
      [/^\|\s+(?:and love|and charity|and patience)\b/i,
        'Trust or faithfulness named alongside the other quality described in the passage.']
    ]],
    ['spirit','H7307','hn','ruach','noun',[
      [/^\|\s+of (?:the LORD|God)\b/i,'God’s Spirit, identified directly in the phrase.'],
      [/^(?:his|her|their|my|thy|your) \|\s+(?:was|is) (?:troubled|grieved|broken|sorrowful|faint)\b/i,
        'The inward life or disposition of the person whose distress is described.'],
      [/^\|\s+of (?:wisdom|understanding|counsel|might)\b/i,
        'A spirit or inward capacity described by the quality named after the word.']
    ]],
    ['whence','G4159',/^ADV$/,'pothen','adverb',[
      [/^\|\s+(?:came|come|cometh|art|are|hath|have|is|was)\b/i,
        'From where or from what source. The question asks about the origin of what follows.']
    ]],
    ['whither','G3699',/^ADV$/,'hopou','adverb',[
      [/^\|\s+(?:I|he|they|ye|you|thou|we)\s+(?:go|went|goest|shall go)\b/i,
        'To the place toward which the person or people are going.']
    ]]
  ];

  // Common words whose sense is fixed by a named participant, complement, or setting.
  var kjvParticipantAndSettingSenses=[
    ['people','H5971','hn','am','noun',[
      [/^(?:the|these) \|\s+of (?:the land|the country)\b/i,'The inhabitants of the land being described.'],
      [/^all the \|\s+(?:that were|which were) (?:with|by|in|at)\b/i,'Everyone in the group identified by the words that follow.'],
      [/^(?:my|his) \|\s+Israel\b/i,'The Israelites as a people, named here in relation to their God or ruler.'],
      [/^thy \|\s+Israel\b/i,'The Israelites referred to as belonging to the one being addressed.'],
      [/^(?:the |all the )?\|\s+that (?:came up|went out) (?:out of |from )?Egypt\b/i,'The people who left Egypt in the departure described.'],
      [/^from among (?:his|their|my|thy|your) \|\s*(?:[;,.:]|$)/i,'The community from which the individual is removed or separated.'],
      [/^the \|\s+that (?:were left|remained)\b/i,'The people who survived or stayed after others were taken or went away.']
    ]],
    ['all','G3956','ga','pas','adjective',[
      [/^\|\s+the (?:people|multitude|congregation)\b/i,'The entire group being described. The statement takes in every member.'],
      [/^\|\s+(?:men|things)\s+(?:that|which|who)\b/i,'Every person or thing covered by the condition that follows.'],
      [/^\|\s+the (?:ends|nations|kingdoms) of the earth\b/i,'The full geographic or national extent indicated by this expression.'],
      [/^\|\s+(?:his|her|their|your) (?:goods|possessions|substance)\b/i,'Everything the named owner possesses.'],
      [/^\|\s+(?:manner|kinds?) of\b/i,'Every kind within the category that follows.'],
      [/^(?:above|over) \|\s+things\b/i,'Everything within the range of the stated authority or comparison.']
    ]],
    ['all','H3605','hn','kol','noun',[
      [/^\|\s+the (?:host|men|children|inhabitants|congregation|assembly|people)\b/i,'The whole group identified by the following words.'],
      [/^\|\s+(?:his|her|their|your|my|thy) (?:days|life)\b/i,'The entire span of the life or time named.'],
      [/^\|\s+the (?:cities|villages|borders|isles|coasts) of\b/i,'Every place within the area specified next.'],
      [/^\|\s+the (?:words|ordinances|statutes|commandments|judgments)\b/i,'Every word, instruction, or ruling in the stated set.']
    ]],
    ['day days','H3117','hn','yom','noun',[
      [/^(?:in|from) the \|\s+(?:of my youth|of thy youth|of his youth|of her youth)\b/i,'The earlier period of life identified as youth.'],
      [/^in the \|\s+(?:of the judges|of the kings|that the judges ruled)\b/i,'The period in which the named leaders governed.'],
      [/^all the \|\s+of (?:his|her|my|thy|your|their) life\b/i,'The entire lifetime of the person or people specified.'],
      [/^from that \|\s+(?:forth|forward|unto|until)\b/i,'The particular day or turning point from which the following period is measured.'],
      [/^(?:at the end of|after|within) (?:[a-z-]+ ){1,5}\|\s*(?:[,;.]|$)/i,'Days used as units for measuring the stated interval.']
    ]],
    ['day days','G2250','gn','hemera','noun',[
      [/^in the \|\s+of (?:Herod|Caesar|Elias|Eliseus|Noe|Lot|David)\b/,'The period associated with the person named next.'],
      [/^(?:after|within) (?:two|three|four|five|six|ten|twelve|forty) \|(?=\W|$)/i,'Days as a count of the time between the events mentioned.'],
      [/^(?:on|until) the (?:first|second|third|last) \|(?=\W|$)/i,'The particular day identified by its place in a sequence.'],
      [/^\|\s+and night\b/i,'The daylight portion of the combined period that also includes the night.']
    ]],
    ['name names','H8034','hn','shem','noun',[
      [/^(?:known|called) by (?:his|her|my|thy|your|their|the) \|(?=\W|$)/i,'The identifying name by which the person is known or addressed.'],
      [/^(?:make|get|made|gat)(?: [a-z]+){0,4} a \|\s*(?:[,;:.]|$|like\b)/i,'A reputation or renown gained by the person or group.'],
      [/^blot out (?:the|his|their) \|(?=\W|$)/i,'The remembered identity of the person or people whose name is to be erased.'],
      [/^(?:in|for) (?:my|thy|his) \|\s*[,;:.]?\s*(?:saith the LORD|that the LORD|for I am the LORD)\b/i,'The name of the LORD as a public expression of his identity and authority.']
    ]],
    ['name','G3686','gn','onoma','noun',[
      [/^\|\s+was called\s+\p{Lu}/u,'The personal name given to the person introduced here.'],
      [/^by what \|\s+have ye done\b/i,'The authority invoked in carrying out the action under inquiry.'],
      [/^in the \|\s+of (?:Jesus Christ|the Lord Jesus)\b/i,'The name of Jesus invoked as the authority behind the action described.'],
      [/^for (?:my|thy|his) \|['’]s sake\b/i,'The person’s public identity. The action is undertaken because of association with that person.']
    ]],
    ['before','H6440','hn','panim','adverb',[
      [/^\|\s+(?:his|her|their|my|thy|your) face\b/i,'In front of the person named by the expression.'],
      [/^\|\s+(?:the king|Pharaoh|Pilate|the elders|the congregation)\b/i,'In the presence of the ruler or assembled group identified next.'],
      [/^\|\s+the (?:altar|ark|mercy seat|vail)\b/i,'In front of the worship furnishing identified next.']
    ]],
    ['hand hands','H3027','hn','yad','noun',[
      [/^(?:bow|sword|rod|staff|knife) in (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The hand physically holding the named implement or weapon.'],
      [/^(?:stretched|stretch) (?:forth|out) (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The hand extended in the action described.'],
      [/^(?:give|gave|deliver|delivered) .{1,60} into the \|\s+of\b/i,'The power or control of the party into whose hands someone or something is delivered.'],
      [/^(?:by|at) the \|\s+of (?:Moses|Aaron|Joshua|Samuel|the prophet)\b/,'The person named next serves as the one through whom the action is carried out.']
    ]],
    ['heart hearts','H3820','hn','leb','noun',[
      [/^(?:said|say|thought) in (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The inner mind in which the person forms the unspoken thought.'],
      [/^(?:turn|turned|incline|inclined) (?:his|her|their|my|thy|your) \|\s+(?:unto|to|after|away)\b/i,'The inner inclination or allegiance that changes direction.'],
      [/^(?:set|apply|applied) (?:his|her|their|my|thy|your) \|\s+(?:unto|to)\b/i,'The mind or attention deliberately directed to the matter named.'],
      [/^with all (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The whole inner self, expressing undivided intention or devotion.']
    ]],
    ['heart hearts','G2588','gn','kardia','noun',[
      [/^(?:said|say|thought) in (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The inner mind where the person forms the thought.'],
      [/^with all (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The inward self considered as a whole, with undivided devotion or intention.'],
      [/^\|\s+of (?:the earth|the sea)\b/i,'The interior or depths of the place named.'],
      [/^(?:harden|hardened) (?:his|her|their|my|thy|your) \|(?=\W|$)/i,'The inward disposition that becomes resistant.']
    ]],
    ['fear feared','H3372','hv','yare','verb',[
      [/^\|\s+(?:the LORD|the Lord GOD|God),?\s+(?:and serve|and keep|and obey|and walk)\b/i,'Revere God with the loyalty expressed in the service or obedience that follows.'],
      [/^\|\s+(?:not|ye not),?\s+(?:for|neither)\b/i,'Be afraid. The negative command tells the hearers to set aside their fear.'],
      [/^\|\s+(?:before|because of) the (?:army|enemy|host)\b/i,'Feel alarm at the threat posed by the group named.']
    ]],
    ['fear feared','G5399','gv','phobeomai','verb',[
      [/^\|\s+(?:not|ye not),?\s+(?:for|neither)\b/i,'Be afraid. The words following explain the reassurance or contrast.'],
      [/^\|\s+(?:the people|the multitude|the Jews)\b/i,'Be afraid of how the named group might react.'],
      [/^\|\s+(?:him|the one) which is able\b/i,'Stand in awe or dread of the one whose power is described next.']
    ]],
    ['fall fell fallen','H5307','hv','naphal','verb',[
      [/^\|\s+(?:down )?(?:upon|on) (?:his|her|their|my|thy|your) face\b/i,'Prostrate oneself with the face toward the ground.'],
      [/^\|\s+by the (?:edge of the )?sword\b/i,'Be killed in the violence described.'],
      [/^\|\s+into the (?:hand|hands) of\b/i,'Come under the control of the person or group named next.'],
      [/^\|\s+(?:upon|on) (?:his|her|their|my|thy|your) neck\b/i,'Throw oneself around the person’s neck in an embrace.']
    ]],
    ['fall fell fallen','G4098','gv','pipto','verb',[
      [/^\|\s+(?:down )?(?:at|before) (?:his|her|their|thy) feet\b/i,'Go down to the ground at the named person’s feet.'],
      [/^\|\s+(?:down )?(?:upon|on) (?:his|her|their|my|thy|your) face\b/i,'Prostrate oneself with the face toward the ground.'],
      [/^\|\s+(?:upon|on) (?:his|her|their|my|thy|your) neck\b/i,'Throw oneself around the person’s neck in an embrace.'],
      [/^\|\s+by the (?:edge of the )?sword\b/i,'Be killed by the violence being described.']
    ]],
    ['find found','H4672','hv','matsa','verb',[
      [/^\|\s+(?:grace|favour) in (?:his|her|their|my|thy|your) (?:sight|eyes)\b/i,'Receive favorable regard from the person whose sight or eyes are mentioned.'],
      [/^\|\s+no (?:rest|peace)\b/i,'Obtain the relief named, which the clause says was unavailable.'],
      [/^\|\s+(?:it|him|her|them) (?:not|nowhere)\b/i,'Locate the object or person sought. The negative marks the search as unsuccessful.']
    ]],
    ['find found','G2147','gv','heurisko','verb',[
      [/^\|\s+(?:grace|favour) (?:with|before) God\b/i,'Receive the favorable regard of God.'],
      [/^\|\s+(?:no |not )[a-z ]{0,40}\b(?:fault|guilt|cause of death)\b/i,'Discover grounds for a charge. The negative says that no such grounds were discovered.'],
      [/^\|\s+(?:him|her|them) (?:not|nowhere)\b/i,'Locate the person or people sought, which the passage says did not happen.']
    ]]
  ];
  var kjvShell103Frames=Object.create(null);
  function addKjvDefinitionFrames(families,frames){
    for(var [forms,id,morphology,label,part,contexts] of families){
      var senseKeys=new Set(forms.split(' ').map(form=>Object.hasOwn(kjvDefinitionAliases,form)?kjvDefinitionAliases[form]:form));
      for(var senseKey of senseKeys){
        if(!Object.hasOwn(frames,senseKey)) frames[senseKey]=[];
        for(var [windowPattern,meaning,passagePattern,contextBooks] of contexts){
          frames[senseKey].push([windowPattern,id,morphology,label,meaning,part,passagePattern,contextBooks]);
        }
      }
    }
  }
  addKjvDefinitionFrames(kjvSenseFamilies,kjvDefinitionFrames);
  addKjvDefinitionFrames([...kjvClauseSenseFamilies,...kjvHistoricalAndTheologicalSenses,...kjvParticipantAndSettingSenses],kjvShell103Frames);

  function kjvFrameDefinition(study,records,alignment,frames=kjvDefinitionFrames){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var word=/^(?:LORD|God)$/.test(study.displayWord)?study.displayWord:study.displayWord.toLowerCase();
    var key=Object.hasOwn(kjvDefinitionAliases,word)?kjvDefinitionAliases[word]:word;
    var rules=Object.hasOwn(frames,key)&&frames[key];
    if(!rules)return null;
    var text=study.verseText;
    var around=text.slice(Math.max(0,study.englishStart-96),study.englishStart)+'|'+text.slice(study.englishEnd,study.englishEnd+96);
    var left=around.lastIndexOf('|');
    var starts=[left];
    for(var match of around.slice(0,left).matchAll(/\b[\p{L}]+/gu)) starts.push(match.index);
    var locations=starts.map(start=>around.slice(start));
    var groups=matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd}).filter(group=>
      group.english.some(span=>span.start<=study.englishStart&&study.englishEnd<=span.end));
    var owners=new Set(groups.flatMap(group=>group.original));
    var native=records.filter(record=>record.status==='authoritative'&&owners.has(record.panelTokenIndex??record.tokenIndex));
    for(var [frame,id,grammar,label,definition,partOfSpeech,passage,books] of rules){
      if((books&&!books.test(study.bookId))||(passage&&!passage.test(text)))continue;
      var matched=locations.find(location=>frame.test(location));
      if(matched!==undefined&&native.some(record=>record.strongsNumber===id&&(kjvDefinitionParts[grammar]||grammar).test(record.morphology))){
        return {partOfSpeech:partOfSpeech||'noun',definition:typeof definition==='function'?definition(...frame.exec(matched)):definition,
          source:'Scripture context · '+(id[0]==='G'?'Greek ':grammar[0]==='a'?'Aramaic ':'Hebrew ')+label+' ('+id+')'};
      }
    }
    return null;
  }

  // Reviewed KJV renderings without a native owner. These are explanations, never groups.
  var kjvImplicitNotes={
    'john:15:4':[
      'Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me.',
      'μεινατε εν εμοι καγω εν υμιν καθως το κλημα ου δυναται καρπον φερειν αφ εαυτου εαν μη μεινη εν τη αμπελω ουτως ουδε υμεις εαν μη εν εμοι μεινητε',
      [[107,110,'implied verb','“Can” repeats the idea of being able to bear fruit from the branch comparison. The Greek carries that idea over to the disciples without repeating the verb.']]
    ],
    'matthew:18:28':[
      "But the same servant went out, and found one of his fellowservants, which owed him an hundred pence: and he laid hands on him, and took him by the throat, saying, Pay me that thou owest.",
      "εξελθων δε ο δουλος εκεινος ευρεν ενα των συνδουλων αυτου ος ωφειλεν αυτω εκατον δηναρια και κρατησας αυτον επνιγεν λεγων αποδος μοι ει τι οφειλεις",
      [[127,130,"clause connector","“And” joins grabbing the other servant with beginning to choke him. The Greek expresses the grab as a dependent action leading into the choking."]]
    ],
    'matthew:22:6':[
      "And the remnant took his servants, and entreated them spitefully, and slew [them].",
      "οι δε λοιποι κρατησαντες τους δουλους αυτου υβρισαν και απεκτειναν",
      [[35,38,"clause connector","“And” connects taking hold of the servants with mistreating them. The Greek says “having taken hold of” before the main verb for mistreating them."]]
    ],
    'mark:3:23':[
      "And he called them [unto him], and said unto them in parables, How can Satan cast out Satan?",
      "και προσκαλεσαμενος αυτους εν παραβολαις ελεγεν αυτοις πως δυναται σατανας σαταναν εκβαλλειν",
      [[31,34,"clause connector","“And” links Jesus calling the people over with what he said to them. The Greek makes the calling a dependent action leading into his words."]]
    ],
    'mark:6:35':[
      "And when the day was now far spent, his disciples came unto him, and said, This is a desert place, and now the time [is] far passed:",
      "και ηδη ωρας πολλης γενομενης προσελθοντες αυτω οι μαθηται αυτου λεγουσιν οτι ερημος εστιν ο τοπος και ηδη ωρα πολλη",
      [[65,68,"clause connector","“And” connects the disciples approaching Jesus with what they say to him. The Greek makes the approach a dependent action before their speech."]]
    ],
    'luke:5:2':[
      "And saw two ships standing by the lake: but the fishermen were gone out of them, and were washing [their] nets.",
      "και ειδεν δυο πλοια εστωτα παρα την λιμνην οι δε αλιεις αποβαντες απ αυτων απεπλυναν τα δικτυα",
      [[81,84,"clause connector","“And” joins the fishermen leaving the boats with what they were doing afterward. The Greek expresses leaving as a dependent action before the main verb for washing."]]
    ],
    'luke:7:2':[
      "And a certain centurion’s servant, who was dear unto him, was sick, and ready to die.",
      "εκατονταρχου δε τινος δουλος κακως εχων εμελλεν τελευταν ος ην αυτω εντιμος",
      [[68,71,"clause connector","“And” joins the servant’s illness to the news that he was about to die. The Greek expresses the illness as a dependent description leading into the main verb."]]
    ],
    'luke:13:6':[
      "He spake also this parable; A certain [man] had a fig tree planted in his vineyard; and he came and sought fruit thereon, and found none.",
      "ελεγεν δε ταυτην την παραβολην συκην ειχεν τις εν τω αμπελωνι αυτου πεφυτευμενην και ηλθεν ζητων καρπον εν αυτη και ουχ ευρεν",
      [[96,99,"clause connector","“And” links coming to the fig tree with looking for fruit. The Greek describes the man as coming to the tree while looking for fruit."]]
    ],
    'luke:14:9':[
      "And he that bade thee and him come and say to thee, Give this man place; and thou begin with shame to take the lowest room.",
      "και ελθων ο σε και αυτον καλεσας ερει σοι δος τουτω τοπον και τοτε αρξη μετ αισχυνης τον εσχατον τοπον κατεχειν",
      [[35,38,"clause connector","“And” connects the host arriving with what he will say. The Greek expresses coming as a dependent action before the verb for speaking."]]
    ],
    'john:6:17':[
      "And entered into a ship, and went over the sea toward Capernaum. And it was now dark, and Jesus was not come to them.",
      "και εμβαντες εις το πλοιον ηρχοντο περαν της θαλασσης εις καπερναουμ και σκοτια ηδη εγεγονει και ουκ εληλυθει προς αυτους ο ιησους",
      [[25,28,"clause connector","“And” connects getting into the boat with crossing the sea. The Greek uses the equivalent of “having boarded” before the main verb for setting out."]]
    ],
    'john:11:32':[
      "Then when Mary was come where Jesus was, and saw him, she fell down at his feet, saying unto him, Lord, if thou hadst been here, my brother had not died.",
      "η ουν μαρια ως ηλθεν οπου ην ο ιησους ιδουσα αυτον επεσεν εις τους ποδας αυτου λεγουσα αυτω κυριε ει ης ωδε ουκ αν απεθανεν μου ο αδελφος",
      [[41,44,"clause connector","“And” connects Mary’s arrival with her seeing Jesus. The Greek expresses seeing him as a dependent action leading into her falling at his feet."]]
    ],
    'john:12:24':[
      "Verily, verily, I say unto you, Except a corn of wheat fall into the ground and die, it abideth alone: but if it die, it bringeth forth much fruit.",
      "αμην αμην λεγω υμιν εαν μη ο κοκκος του σιτου πεσων εις την γην αποθανη αυτος μονος μενει εαν δε αποθανη πολυν καρπον φερει",
      [[76,79,"clause connector","“And” joins the grain falling to the ground with its dying. The Greek expresses the fall as a dependent action before the verb for dying."]]
    ],
    'john:21:11':[
      "Simon Peter went up, and drew the net to land full of great fishes, an hundred and fifty and three: and for all there were so many, yet was not the net broken.",
      "ανεβη σιμων πετρος και ειλκυσεν το δικτυον επι της γης μεστον ιχθυων μεγαλων εκατον πεντηκοντα τριων και τοσουτων οντων ουκ εσχισθη το δικτυον",
      [[79,82,"number connector","This “and” joins the hundreds to the tens in the KJV way of saying 153. The Greek number words are placed together directly."],[89,92,"number connector","This “and” joins the tens to the units in the KJV way of saying 153. The Greek gives these parts of the number together without a separate conjunction."]]
    ],
    'acts:4:34':[
      "Neither was there any among them that lacked: for as many as were possessors of lands or houses sold them, and brought the prices of the things that were sold,",
      "ουδε γαρ ενδεης τις υπηρχεν εν αυτοις οσοι γαρ κτητορες χωριων η οικιων υπηρχον πωλουντες εφερον τας τιμας των πιπρασκομενων",
      [[107,110,"clause connector","“And” joins selling property with bringing the proceeds. The Greek uses a dependent form for selling before the main verb for bringing."]]
    ],
    'acts:5:16':[
      "There came also a multitude [out] of the cities round about unto Jerusalem, bringing sick folks, and them which were vexed with unclean spirits: and they were healed every one.",
      "συνηρχετο δε και το πληθος των περιξ πολεων εις ιερουσαλημ φεροντες ασθενεις και οχλουμενους υπο πνευματων ακαθαρτων οιτινες εθεραπευοντο απαντες",
      [[145,148,"clause connector","“And” introduces the result that everyone brought for healing was healed. The Greek uses a relative clause referring directly to the people who had been brought."]]
    ],
    'acts:5:30':[
      "The God of our fathers raised up Jesus, whom ye slew and hanged on a tree.",
      "ο θεος των πατερων ημων ηγειρεν ιησουν ον υμεις διεχειρισασθε κρεμασαντες επι ξυλου",
      [[53,56,"clause connector","“And” links the killing of Jesus with the hanging described in the same statement. The Greek expresses the hanging as a dependent phrase connected to the verb for killing."]]
    ],
    'acts:5:34':[
      "Then stood there up one in the council, a Pharisee, named Gamaliel, a doctor of the law, had in reputation among all the people, and commanded to put the apostles forth a little space;",
      "αναστας δε τις εν τω συνεδριω φαρισαιος ονοματι γαμαλιηλ νομοδιδασκαλος τιμιος παντι τω λαω εκελευσεν εξω βραχυ τι τους αποστολους ποιησαι",
      [[129,132,"clause connector","“And” joins Gamaliel getting up with the order he gives. The Greek expresses his getting up as a dependent action before the main verb for giving the order."]]
    ],
    'acts:6:2':[
      "Then the twelve called the multitude of the disciples [unto them], and said, It is not reason that we should leave the word of God, and serve tables.",
      "προσκαλεσαμενοι δε οι δωδεκα το πληθος των μαθητων ειπον ουκ αρεστον εστιν ημας καταλειψαντας τον λογον του θεου διακονειν τραπεζαις",
      [[132,135,"clause connector","“And” joins leaving the word of God with serving tables. The Greek expresses the leaving as a dependent action in the statement about serving."]]
    ],
    'acts:7:4':[
      "Then came he out of the land of the Chaldæans, and dwelt in Charran: and from thence, when his father was dead, he removed him into this land, wherein ye now dwell.",
      "τοτε εξελθων εκ γης χαλδαιων κατωκησεν εν χαρραν κακειθεν μετα το αποθανειν τον πατερα αυτου μετωκισεν αυτον εις την γην ταυτην εις ην υμεις νυν κατοικειτε",
      [[47,50,"clause connector","“And” joins Abraham leaving the land of the Chaldeans with his settling in Haran. The Greek expresses the departure as a dependent action before the main verb for settling."]]
    ],
    'acts:7:19':[
      "The same dealt subtilly with our kindred, and evil entreated our fathers, so that they cast out their young children, to the end they might not live.",
      "ουτος κατασοφισαμενος το γενος ημων εκακωσεν τους πατερας ημων του ποιειν εκθετα τα βρεφη αυτων εις το μη ζωογονεισθαι",
      [[42,45,"clause connector","“And” connects the ruler’s cunning treatment of the people with his mistreatment of their ancestors. The Greek makes the first action dependent on the main verb for mistreating them."]]
    ],
    'acts:7:32':[
      "[Saying], I [am] the God of thy fathers, the God of Abraham, and the God of Isaac, and the God of Jacob. Then Moses trembled, and durst not behold.",
      "εγω ο θεος των πατερων σου ο θεος αβρααμ και ο θεος ισαακ και ο θεος ιακωβ εντρομος δε γενομενος μωσης ουκ ετολμα κατανοησαι",
      [[126,129,"clause connector","“And” joins Moses’s fear with his reluctance to look. The Greek expresses being afraid as a dependent description before the statement that he did not dare look."]]
    ],
    'acts:7:57':[
      "Then they cried out with a loud voice, and stopped their ears, and ran upon him with one accord,",
      "κραξαντες δε φωνη μεγαλη συνεσχον τα ωτα αυτων και ωρμησαν ομοθυμαδον επ αυτον",
      [[39,42,"clause connector","“And” joins the crowd’s loud cry with their covering their ears. The Greek expresses crying out as a dependent action before the main verb for covering their ears."]]
    ],
    'acts:13:10':[
      "And said, O full of all subtilty and all mischief, [thou] child of the devil, [thou] enemy of all righteousness, wilt thou not cease to pervert the right ways of the Lord?",
      "ειπεν ω πληρης παντος δολου και πασης ραδιουργιας υιε διαβολου εχθρε πασης δικαιοσυνης ου παυση διαστρεφων τας οδους κυριου τας ευθειας",
      [[0,3,"clause connector","“And” leads from Saul looking intently at Elymas to what Saul said. The Greek continues directly with the verb for speaking."]]
    ],
    '1-corinthians:6:5':[
      'I speak to your shame. Is it so, that there is not a wise man among you? no, not one that shall be able to judge between his brethren?',
      'προς εντροπην υμιν λεγω ουτως ουκ εστιν εν υμιν σοφος ουδε εις ος δυνησεται διακριναι ανα μεσον του αδελφου αυτου',
      [[33,37,'clause connector','The KJV uses “that” to introduce the question of whether anyone among them is wise enough to judge. The Greek wording connects the thought without a separate word for “that” here.']]
    ],
    '1-corinthians:10:20':[
      'But I [say], that the things which the Gentiles sacrifice, they sacrifice to devils, and not to God: and I would not that ye should have fellowship with devils.',
      'αλλ οτι α θυει τα εθνη δαιμονιοις θυει και ου θεω ου θελω δε υμας κοινωνους των δαιμονιων γινεσθαι',
      [[4,5,'implied speaker','“I” makes Paul the speaker of the supplied “say.” The Greek opens with the equivalent of “but that,” leaving the speaker and the act of speaking understood.']]
    ],
    '2-timothy:1:18':[
      'The Lord grant unto him that he may find mercy of the Lord in that day: and in how many things he ministered unto me at Ephesus, thou knowest very well.',
      'δωη αυτω ο κυριος ευρειν ελεος παρα κυριου εν εκεινη τη ημερα και οσα εν εφεσω διηκονησεν βελτιον συ γινωσκεις',
      [[109,113,'implied recipient','“Unto me” makes Paul the recipient of Onesiphorus’s service. The Greek says how much Onesiphorus served at Ephesus and leaves the recipient understood.'],
       [114,116,'implied recipient','“Me” is Paul, the person the KJV understands Onesiphorus to have served. The Greek clause about the service at Ephesus does not state the recipient separately.']]
    ],
    'philemon:1:9':[
      'Yet for love’s sake I rather beseech [thee], being such an one as Paul the aged, and now also a prisoner of Jesus Christ.',
      'δια την αγαπην μαλλον παρακαλω τοιουτος ων ως παυλος πρεσβυτης νυνι δε και δεσμιος ιησου χριστου',
      [[0,3,'contrast marker','“Yet” makes explicit the contrast with the previous verse. Paul could give a command, but appeals to Philemon out of love. The Greek begins directly with his reason for appealing.']]
    ],
    'hebrews:2:3':[
      'How shall we escape, if we neglect so great salvation; which at the first began to be spoken by the Lord, and was confirmed unto us by them that heard [him];',
      'πως ημεις εκφευξομεθα τηλικαυτης αμελησαντες σωτηριας ητις αρχην λαβουσα λαλεισθαι δια του κυριου υπο των ακουσαντων εις ημας εβεβαιωθη',
      [[106,109,'clause connector','“And” connects the Lord’s first announcement with its confirmation by those who heard him. The Greek expresses the first announcement as a dependent phrase and the confirmation as the main action.']]
    ],
    'hebrews:9:16':[
      'For where a testament [is], there must also of necessity be the death of the testator.',
      'οπου γαρ διαθηκη θανατον αναγκη φερεσθαι του διαθεμενου',
      [[39,43,'inference marker','“Also” makes explicit that the maker’s death goes with the testament in the author’s reasoning. The Greek states the necessity without a separate word for “also.”']]
    ],
    'hebrews:9:19':[
      'For when Moses had spoken every precept to all the people according to the law, he took the blood of calves and of goats, with water, and scarlet wool, and hyssop, and sprinkled both the book, and all the people,',
      'λαληθεισης γαρ πασης εντολης κατα νομον υπο μωυσεως παντι τω λαω λαβων το αιμα των μοσχων και τραγων μετα υδατος και εριου κοκκινου και υσσωπου αυτο τε το βιβλιον και παντα τον λαον ερραντισεν',
      [[164,167,'clause connector','“And” joins what Moses took with what he did next. The Greek expresses the sequence as “having taken” followed by the main action, sprinkling.']]
    ],
    'hebrews:10:37':[
      'For yet a little while, and he that shall come will come, and will not tarry.',
      'ετι γαρ μικρον οσον οσον ο ερχομενος ηξει και ου χρονιει',
      [[24,27,'clause connector','“And” leads from the short wait to the expected arrival. The Greek places the statement about the one who is coming directly after the time expression.']]
    ],
    'hebrews:12:1':[
      'Wherefore seeing we also are compassed about with so great a cloud of witnesses, let us lay aside every weight, and the sin which doth so easily beset [us], and let us run with patience the race that is set before us,',
      'τοιγαρουν και ημεις τοσουτον εχοντες περικειμενον ημιν νεφος μαρτυρων ογκον αποθεμενοι παντα και την ευπεριστατον αμαρτιαν δι υπομονης τρεχωμεν τον προκειμενον ημιν αγωνα',
      [[157,160,'clause connector','“And” connects laying aside every hindrance with running the race. The Greek expresses laying things aside as preparation for the main exhortation to run.']]
    ]
  };

  var kjvAdjudicatedGroups={
    '1-corinthians:6:5':[
      'I speak to your shame. Is it so, that there is not a wise man among you? no, not one that shall be able to judge between his brethren?',
      'προς εντροπην υμιν λεγω ουτως ουκ εστιν εν υμιν σοφος ουδε εις ος δυνησεται διακριναι ανα μεσον του αδελφου αυτου',
      [[38,46,6,'V-PAI-3S','“There is” asks whether a wise person is present among them. The same Greek verb underlies both turns of the KJV question.','existential clause',true,[23,28]]]
    ],
    'john:15:4':[
      'Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me.',
      'μεινατε εν εμοι καγω εν υμιν καθως το κλημα ου δυναται καρπον φερειν αφ εαυτου εαν μη μεινη εν τη αμπελω ουτως ουδε υμεις εαν μη εν εμοι μεινητε',
      [[99,106,[21,22],['ADV','CONJ-N'],'“No more” here means “neither can you.” The Greek comparison applies the branch’s inability to bear fruit on its own to the disciples.','negative comparison',true]]
    ],
    'matthew:11:20':[
      "Then began he to upbraid the cities wherein most of his mighty works were done, because they repented not:",
      "τοτε ηρξατο ονειδιζειν τας πολεις εν αις εγενοντο αι πλεισται δυναμεις αυτου οτι ου μετενοησαν",
      [[44,48,9,"A-NPF-S","The greatest number of Jesus’s miracles compared with the other cities in which he worked.","superlative"]]
    ],
    'matthew:12:41':[
      "The men of Nineveh shall rise in judgment with this generation, and shall condemn it: because they repented at the preaching of Jonas; and, behold, a greater than Jonas [is] here.",
      "ανδρες νινευιται αναστησονται εν τη κρισει μετα της γενεας ταυτης και κατακρινουσιν αυτην οτι μετενοησαν εις το κηρυγμα ιωνα και ιδου πλειον ιωνα ωδε",
      [[150,157,21,"A-NSN-C","Someone greater than Jonah. Jesus makes the comparison after referring to Nineveh’s response to Jonah.","comparative"]]
    ],
    'matthew:12:42':[
      "The queen of the south shall rise up in the judgment with this generation, and shall condemn it: for she came from the uttermost parts of the earth to hear the wisdom of Solomon; and, behold, a greater than Solomon [is] here.",
      "βασιλισσα νοτου εγερθησεται εν τη κρισει μετα της γενεας ταυτης και κατακρινει αυτην οτι ηλθεν εκ των περατων της γης ακουσαι την σοφιαν σολομωνος και ιδου πλειον σολομωνος ωδε",
      [[194,201,26,"A-NSN-C","Someone greater than Solomon. Jesus makes the comparison after recalling the queen who came to hear Solomon’s wisdom.","comparative"]]
    ],
    'luke:7:42':[
      "And when they had nothing to pay, he frankly forgave them both. Tell me therefore, which of them will love him most?",
      "μη εχοντων δε αυτων αποδουναι αμφοτεροις εχαρισατο τις ουν αυτων ειπε πλειον αυτον αγαπησει",
      [[111,115,11,"A-ASN-C","To a greater degree. Jesus asks which debtor will love the creditor more after both debts are cancelled.","comparative"]]
    ],
    'luke:7:43':[
      "Simon answered and said, I suppose that [he], to whom he forgave most. And he said unto him, Thou hast rightly judged.",
      "αποκριθεις δε ο σιμων ειπεν υπολαμβανω οτι ω το πλειον εχαρισατο ο δε ειπεν αυτω ορθως εκρινας",
      [[65,69,9,"A-ASN-C","A greater amount. Simon identifies the debtor whose larger debt was forgiven.","comparative"]]
    ],
    'luke:11:31':[
      "The queen of the south shall rise up in the judgment with the men of this generation, and condemn them: for she came from the utmost parts of the earth to hear the wisdom of Solomon; and, behold, a greater than Solomon [is] here.",
      "βασιλισσα νοτου εγερθησεται εν τη κρισει μετα των ανδρων της γενεας ταυτης και κατακρινει αυτους οτι ηλθεν εκ των περατων της γης ακουσαι την σοφιαν σολομωνος και ιδου πλειον σολομωνος ωδε",
      [[198,205,28,"A-NSN-C","Someone greater than Solomon, whose wisdom moved the queen of the south to undertake her journey.","comparative"]]
    ],
    'luke:11:32':[
      "The men of Nineve shall rise up in the judgment with this generation, and shall condemn it: for they repented at the preaching of Jonas; and, behold, a greater than Jonas [is] here.",
      "ανδρες νινευι αναστησονται εν τη κρισει μετα της γενεας ταυτης και κατακρινουσιν αυτην οτι μετενοησαν εις το κηρυγμα ιωνα και ιδου πλειον ιωνα ωδε",
      [[152,159,21,"A-NSN-C","Someone greater than Jonah, at whose preaching the people of Nineveh repented.","comparative"]]
    ],
    'john:11:54':[
      "Jesus therefore walked no more openly among the Jews; but went thence unto a country near to the wilderness, into a city called Ephraim, and there continued with his disciples.",
      "ιησους ουν ουκετι παρρησια περιεπατει εν τοις ιουδαιοις αλλα απηλθεν εκειθεν εις την χωραν εγγυς της ερημου εις εφραιμ λεγομενην πολιν κακει διετριβεν μετα των μαθητων αυτου",
      [[23,30,2,"ADV-N","No longer. Jesus stopped moving openly among the Judeans and withdrew with his disciples.","negative adverb"]]
    ],
    'john:16:21':[
      "A woman when she is in travail hath sorrow, because her hour is come: but as soon as she is delivered of the child, she remembereth no more the anguish, for joy that a man is born into the world.",
      "η γυνη οταν τικτη λυπην εχει οτι ηλθεν η ωρα αυτης οταν δε γεννηση το παιδιον ουκετι μνημονευει της θλιψεως δια την χαραν οτι εγεννηθη ανθρωπος εις τον κοσμον",
      [[132,139,16,"ADV-N","No longer. The woman’s joy after the birth takes the place of her attention to the pain of labour.","negative adverb"]]
    ],
    'john:16:25':[
      "These things have I spoken unto you in proverbs: but the time cometh, when I shall no more speak unto you in proverbs, but I shall shew you plainly of the Father.",
      "ταυτα εν παροιμιαις λελαληκα υμιν αλλ ερχεται ωρα οτε ουκετι εν παροιμιαις λαλησω υμιν αλλα παρρησια περι του πατρος αναγγελω υμιν",
      [[83,90,9,"ADV-N","No longer. Jesus speaks of a time when he will speak plainly about the Father.","negative adverb"]]
    ],
    'john:17:11':[
      "And now I am no more in the world, but these are in the world, and I come to thee. Holy Father, keep through thine own name those whom thou hast given me, that they may be one, as we [are].",
      "και ουκετι ειμι εν τω κοσμω και ουτοι εν τω κοσμω εισιν και εγω προς σε ερχομαι πατερ αγιε τηρησον αυτους εν τω ονοματι σου ω δεδωκας μοι ινα ωσιν εν καθως ημεις",
      [[13,20,1,"ADV-N","No longer. Jesus speaks of his departure to the Father while the disciples remain in the world.","negative adverb"]]
    ],
    'matthew:6:25':[
      "Therefore I say unto you, Take no thought for your life, what ye shall eat, or what ye shall drink; nor yet for your body, what ye shall put on. Is not the life more than meat, and the body than raiment?",
      "δια τουτο λεγω υμιν μη μεριμνατε τη ψυχη υμων τι φαγητε και τι πιητε μηδε τω σωματι υμων τι ενδυσησθε ουχι η ψυχη πλειον εστιν της τροφης και το σωμα του ενδυματος",
      [[161,165,23,"A-NSN-C","Greater in value or importance. Jesus puts life above food in the comparison."]]
    ],
    'matthew:20:10':[
      "But when the first came, they supposed that they should have received more; and they likewise received every man a penny.",
      "ελθοντες δε οι πρωτοι ενομισαν οτι πλειονα ληψονται και ελαβον και αυτοι ανα δηναριον",
      [[70,74,6,"A-APN-C","A larger amount of pay than the workers hired last had received."]]
    ],
    'matthew:21:36':[
      "Again, he sent other servants more than the first: and they did unto them likewise.",
      "παλιν απεστειλεν αλλους δουλους πλειονας των πρωτων και εποιησαν αυτοις ωσαυτως",
      [[30,34,4,"A-APM-C","A larger number of servants than the owner sent the first time."]]
    ],
    'matthew:26:53':[
      "Thinkest thou that I cannot now pray to my Father, and he shall presently give me more than twelve legions of angels?",
      "η δοκεις οτι ου δυναμαι αρτι παρακαλεσαι τον πατερα μου και παραστησει μοι πλειους η δωδεκα λεγεωνας αγγελων",
      [[82,86,13,"A-APF-C","A number exceeding twelve legions of angels."]]
    ],
    'mark:12:33':[
      "And to love him with all the heart, and with all the understanding, and with all the soul, and with all the strength, and to love [his] neighbour as himself, is more than all whole burnt offerings and sacrifices.",
      "και το αγαπαν αυτον εξ ολης της καρδιας και εξ ολης της συνεσεως και εξ ολης της ψυχης και εξ ολης της ισχυος και το αγαπαν τον πλησιον ως εαυτον πλειον εστιν παντων των ολοκαυτωματων και θυσιων",
      [[161,165,30,"A-NSN-C","Greater in value than the burnt offerings and sacrifices in the comparison."],[201,211,36,"N-GPF","Offerings made to God. Here the speaker compares sacrifices and whole burnt offerings with loving God and one’s neighbour.","plural noun"]]
    ],
    'mark:12:43':[
      "And he called [unto him] his disciples, and saith unto them, Verily I say unto you, That this poor widow hath cast more in, than all they which have cast into the treasury:",
      "και προσκαλεσαμενος τους μαθητας αυτου λεγει αυτοις αμην λεγω υμιν οτι η χηρα αυτη η πτωχη πλειον παντων βεβληκεν των βαλλοντων εις το γαζοφυλακιον",
      [[115,119,16,"A-ASN-C","A greater contribution in Jesus’s comparison. The next verse explains that the widow gave all she had to live on."]]
    ],
    'luke:3:13':[
      "And he said unto them, Exact no more than that which is appointed you.",
      "ο δε ειπεν προς αυτους μηδεν πλεον παρα το διατεταγμενον υμιν πρασσετε",
      [[32,36,6,"A-ASN-C","An amount beyond what the tax collectors were directed to collect."]]
    ],
    'luke:9:13':[
      "But he said unto them, Give ye them to eat. And they said, We have no more but five loaves and two fishes; except we should go and buy meat for all this people.",
      "ειπεν δε προς αυτους δοτε αυτοις υμεις φαγειν οι δε ειπον ουκ εισιν ημιν πλειον η πεντε αρτοι και ιχθυες δυο ει μητι πορευθεντες ημεις αγορασωμεν εις παντα τον λαον τουτον βρωματα",
      [[70,74,14,"A-NSN-C","A greater supply of food than the five loaves and two fish the disciples had."]]
    ],
    'luke:12:23':[
      "The life is more than meat, and the body [is more] than raiment.",
      "η ψυχη πλειον εστιν της τροφης και το σωμα του ενδυματος",
      [[12,16,2,"A-NSN-C","Greater in value or importance. Jesus compares life with the food that sustains it."]]
    ],
    'luke:21:3':[
      "And he said, Of a truth I say unto you, that this poor widow hath cast in more than they all:",
      "και ειπεν αληθως λεγω υμιν οτι η χηρα η πτωχη αυτη πλειον παντων εβαλεν",
      [[74,78,11,"A-ASN-C","A greater contribution in Jesus’s comparison. The following verse explains that the widow gave out of her poverty."]]
    ],
    'john:4:1':[
      "When therefore the Lord knew how the Pharisees had heard that Jesus made and baptized more disciples than John,",
      "ως ουν εγνω ο κυριος οτι ηκουσαν οι φαρισαιοι οτι ιησους πλειονας μαθητας ποιει και βαπτιζει η ιωαννης",
      [[86,90,11,"A-APM-C","A larger number of disciples than John had made and baptized."]]
    ],
    'john:4:41':[
      "And many more believed because of his own word;",
      "και πολλω πλειους επιστευσαν δια τον λογον αυτου",
      [[9,13,2,"A-NPM-C","Additional people who came to believe because they heard Jesus himself."]]
    ],
    'john:7:31':[
      "And many of the people believed on him, and said, When Christ cometh, will he do more miracles than these which this [man] hath done?",
      "πολλοι δε εκ του οχλου επιστευσαν εις αυτον και ελεγον οτι ο χριστος οταν ελθη μητι πλειονα σημεια τουτων ποιησει ων ουτος εποιησεν",
      [[81,85,16,"A-APN-C","A greater number of signs than the signs Jesus had already done."]]
    ],
    'john:15:2':[
      "Every branch in me that beareth not fruit he taketh away: and every [branch] that beareth fruit, he purgeth it, that it may bring forth more fruit.",
      "παν κλημα εν εμοι μη φερον καρπον αιρει αυτο και παν το καρπον φερον καθαιρει αυτο ινα πλειονα καρπον φερη",
      [[136,140,17,"A-ASM-C","A greater yield of fruit from the branch after it is pruned."]]
    ],
    'john:21:15':[
      "So when they had dined, Jesus saith to Simon Peter, Simon, [son] of Jonas, lovest thou me more than these? He saith unto him, Yea, Lord; thou knowest that I love thee. He saith unto him, Feed my lambs.",
      "οτε ουν ηριστησαν λεγει τω σιμωνι πετρω ο ιησους σιμων ιωνα αγαπας με πλειον τουτων λεγει αυτω ναι κυριε συ οιδας οτι φιλω σε λεγει αυτω βοσκε τα αρνια μου",
      [[90,94,13,"A-ASN-C","To a greater degree. Jesus asks Peter about the extent of his love in this comparison."]]
    ],
  };
  var kjvAdjudicationSource={title:'KJV and independently reviewed Greek correspondence',
    reference:'/docs/shell-99-kjv-adjudication.md',revision:'Shell 99 KJV adjudication',reviewedBy:'GOD4.us Greek textual and syntactic review'};
  var kjvHebrewReviewSource={title:'KJV with ASV and STEP positioned Hebrew or Aramaic correspondence',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 99 scoped KJV review',reviewedBy:'GOD4.us exact scopes and witness validation'};
  var kjvHebrewPhraseSource={title:'KJV with independently positioned Hebrew or Aramaic evidence',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 100 KJV scope review',reviewedBy:'GOD4.us exact English and native span review'};

  var kjvHebrewSequenceSource={title:'KJV with verified Hebrew or Aramaic sequence and morphology',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 101 KJV sequence review',reviewedBy:'GOD4.us positioned scope and morphology review'};
  var kjvHebrewClauseSource={title:'KJV with verified Hebrew or Aramaic clause scope and morphology',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 102 KJV clause review',reviewedBy:'GOD4.us positioned clause and morphology review'};
  var kjvNamedEntitySource={title:'KJV with exact STEP Bible proper-name evidence',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvUbsScopeSource={title:'KJV with exact Hebrew or Aramaic scope and a positioned UBS sense',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvOetSource={title:'KJV with independently positioned Hebrew or Aramaic evidence including the Open English Translation',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvOetPhraseSource={title:'KJV with verified correspondence for the whole phrase and Open English Translation evidence',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvBookReviewSource={title:'KJV with passage-specific Hebrew or Aramaic correspondence from whole-book review',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvCpbSource={title:'KJV Cambridge Paragraph Bible spans checked against independent Hebrew or Aramaic evidence',reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md'};
  var kjvHebrewSyntaxSource={title:'KJV with verified Hebrew or Aramaic syntactic position',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 103 KJV syntax review',reviewedBy:'GOD4.us verse and constituent review'};
  var kjvCompletePhraseSource={title:'KJV with verified correspondence for the whole phrase',
    reference:'/data/word-study/alignment/kjv-reviewed/NOTICE.md',revision:'Shell 103 KJV complete phrase review',reviewedBy:'GOD4.us verse and constituent review'};

  function adjudicationEntry(study,records,notes){
    if(study.translationId!=='kjv') return null;
    var entry=notes[study.bookId+':'+study.chapter+':'+study.verse];
    if(!entry||study.verseText!==entry[0]) return null;
    var witness=entry[1].split(' ');
    var local=records.filter(function(record){return !record.sameVerseAlternate&&!record.adjacentReference;});
    if(local.length!==witness.length||!local.every(function(record,index){
      return record.status==='authoritative'&&record.language==='greek'&&record.bookId===study.bookId&&
        record.chapter===study.chapter&&record.verse===study.verse&&record.tokenIndex===index&&
        records[index]===record&&(record.panelTokenIndex??record.tokenIndex)===index&&record.surface===witness[index];
    })) return null;
    return entry[2];
  }

  function refineKjv(study,records,alignment){
    if(alignment?.status!=='available') return null;
    var rows=adjudicationEntry(study,records,kjvAdjudicatedGroups);
    if(!rows) return null;
    var additions=[];
    for(var [start,end,position,morphology,definition,partOfSpeech='comparative',grammatical=false,priorSpan] of rows){
      var span={start,end};
      var original=Array.isArray(position)?position:[position];
      var morphologies=Array.isArray(morphology)?morphology:[morphology];
      if(matchingGroups(alignment,span).length||!original.every(function(tokenIndex,index){
        if(records[tokenIndex]?.morphology!==morphologies[index]) return false;
        var owners=matchingGroups(alignment,{tokenIndex:tokenIndex});
        if(!priorSpan) return !owners.length;
        var previous=owners[0]?.english[0];
        return owners.length===1&&owners[0].original.length===1&&owners[0].english.length===1&&
          previous.start===priorSpan[0]&&previous.end===priorSpan[1];
      })) continue;
      additions.push({english:[span],original:original,source:kjvAdjudicationSource,grammatical:grammatical,
        adjudicated:{partOfSpeech:partOfSpeech,definition:definition,
          source:grammatical?'Scripture grammar · Greek':'Scripture context · Greek '+partOfSpeech}});
    }
    return additions.length?Object.assign({},alignment,{groups:alignment.groups.concat(additions)}):null;
  }

  function contextualImplicit(study,records,alignment){
    if(study.translationId==='web'&&alignment?.webReviewed)return webReviewedMeaning(study,alignment,'implicit');
    if(study.translationId!=='kjv'||!study.alignmentTextVerified||alignment?.status!=='available') return null;
    var notes=alignment.reviewNotes?.concat(adjudicationEntry(study,records,kjvImplicitNotes)||[])||adjudicationEntry(study,records,kjvImplicitNotes);
    if(!notes) return null;
    var selected={start:study.englishStart,end:study.englishEnd};
    var note=notes.find(function(row){return row[0]===selected.start&&row[1]===selected.end;});
    if(!note||study.verseText.slice(selected.start,selected.end)!==study.displayWord||matchingGroups(alignment,selected).length) return null;
    return {partOfSpeech:note[2],definition:note[3],source:'Scripture context · KJV implicit rendering'};
  }

  function contextualGrammar(study,records,alignment){
    if(study.translationId==='web'&&alignment?.webReviewed)return webReviewedMeaning(study,alignment,'grammar');
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var bookMeaning=reviewedBookMeaning(study,records,alignment);
    if(bookMeaning)return bookMeaning.source.startsWith('Scripture grammar')?bookMeaning:null;
    var selected={start:study.englishStart,end:study.englishEnd};
    if(matchingGroups(alignment,selected).some(group=>group.completePhrase))return null;
    var reviewed=adjudicatedMeaning(alignment,selected,true);
    if(reviewed) return reviewed;
    var word=study.displayWord.toLowerCase();
    if(/^(?:shall|will|hath|hast|has|have)$/.test(word)){
      var entries=matchingGroups(alignment,selected);
      if(entries.length!==1||!entries[0].tenseAuxiliary)return null;
      var native=records[entries[0].original[0]];
      if(!native)return null;
      var auxiliaryLanguage=native.language==='aramaic'?'Aramaic':'Hebrew';
      return {partOfSpeech:'verb auxiliary',definition:'“'+study.displayWord+'” is part of how the KJV expresses the action or state of the highlighted verb.',
        source:'Scripture grammar · '+auxiliaryLanguage};
    }
    if(!/^(?:let|him|ye|thou|thee|the|to|unto|i|we|me|us|o)$/.test(word))return null;
    var matches=matchingGroups(alignment,selected);
    if(matches.length!==1)return null;
    var group=matches[0];
    if(group.original.length!==1||group.english.length!==1)return null;
    var span=group.english[0],owner=records[group.original[0]];
    if(owner?.status!=='authoritative'||(owner.panelTokenIndex??owner.tokenIndex)!==group.original[0])return null;
    var label=owner.language==='greek'?'Greek':owner.language==='aramaic'?'Aramaic':'Hebrew';
    var grammar=owner.morphology,definition,partOfSpeech;
    if(group.grammatical&&study.verseText.slice(span.start,span.end).toLowerCase()==='let him'&&/^V-[A-Z]+M-3S$/.test(grammar)){
      definition='The Greek verb gives a command about someone else. The KJV expresses it with “let him” and the action that follows.';
      partOfSpeech='third-person command';
    }else if(span.start===selected.start&&span.end===selected.end){
      if(word==='the'&&(owner.strongsNumber==='G3588'&&/^T-/.test(grammar)||/^[HA](?:[^/]+\/)*(?:Td|Rd)(?:\/|$)/.test(grammar))){
        definition='The article identifies the noun or noun phrase as definite in this expression.';
        partOfSpeech='article';
      }else if(/^(?:ye|thou|thee)$/.test(word)&&(
        word==='ye'&&/^P-2NP$/.test(grammar)||word==='thou'&&/^P-2NS$/.test(grammar)||
        word==='thee'&&/^P-2[AD]S$/.test(grammar))){
        definition=word==='ye'?'You, addressing more than one person as the subject.':word==='thou'?
          'You, addressing one person as the subject.':'You, addressing one person as the object or recipient.';
        partOfSpeech='personal pronoun';
      }else if(word==='unto'&&/^PREP$/.test(grammar)&&['G1519','G4314'].includes(owner.strongsNumber)&&
        /\b(?:went|go|came|come|sent|send|went up|went down)\b/i.test(study.verseText.slice(Math.max(0,span.start-35),span.start))){
        definition='To or toward. The preposition introduces the destination or person approached.';
        partOfSpeech='preposition';
      }else if(owner.language==='greek'&&(word==='i'&&grammar==='P-1NS'||word==='we'&&grammar==='P-1NP'||
        word==='me'&&/^P-1[AD]S$/.test(grammar)||word==='us'&&/^P-1[AD]P$/.test(grammar))){
        definition=word==='i'?'The speaker refers to themself as the subject.':word==='we'?
          'The speakers, or the speaker and others, are the subject.':word==='me'?
          'The speaker refers to themself as the object or recipient.':'The speaker and others are the object or recipients.';
        partOfSpeech='personal pronoun';
      }else if(word==='to'&&group.grammatical&&study.bookId==='1-corinthians'&&study.chapter===14&&study.verse===30&&
        owner.language==='greek'&&owner.strongsNumber==='G243'&&grammar==='A-DSM'&&
        /^to another that sitteth by\b/.test(study.verseText.slice(span.start))){
        definition='To marks the person who receives what is revealed. The Greek form of “another” expresses that relationship.';
        partOfSpeech='indirect object';
      }else if(study.displayWord==='O'&&group.grammatical&&study.bookId==='2-corinthians'&&study.chapter===6&&study.verse===11&&
        owner.language==='greek'&&owner.strongsNumber==='G2881'&&grammar==='A-VPM'&&
        /^O \[ye\] Corinthians\b/.test(study.verseText.slice(span.start))){
        definition='O marks direct address. Paul is speaking to the Corinthians, whose name uses the Greek form for direct address.';
        partOfSpeech='direct address';
      }
    }
    return definition?{partOfSpeech,definition,source:'Scripture grammar · '+label}:null;
  }

  function adjudicatedMeaning(alignment,selection,grammatical){
    return matchingGroups(alignment,selection).find(function(group){
      return group.adjudicated&&Boolean(group.grammatical)===grammatical&&group.english.some(function(span){
        return span.start<=selection.start&&span.end>=selection.end;
      });
    })?.adjudicated;
  }

  var kjvQuantifiedHead=/^\s+((?:of )?(?:the|these|those|my|thy|his|her|our|your|their) )([A-Za-z]+(?:['’][A-Za-z]+)?)(?![A-Za-z'’-])/i;
  var kjvQuantifierMeanings={
    H3605:[/^H(?:[^/]+\/)*N/,'Hebrew kol'],
    G3956:[/^A-/,'Greek pas']
  };

  function kjvQuantifiedDefinition(study,records,alignment){
    if(study.translationId!=='kjv'||!/^all$/i.test(study.displayWord)||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var clause=kjvQuantifiedHead.exec(study.verseText.slice(study.englishEnd));
    if(!clause||!clause[2])return null;
    var start=study.englishEnd+clause[0].length-clause[2].length;
    var head=matchingGroups(alignment,{start:start,end:start+clause[2].length});
    var selected=matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd});
    if(head.length!==1||head[0].original.length!==1||selected.length!==1||selected[0].original.length!==1||
      selected[0].original[0]===head[0].original[0])return null;
    var nominal=/^(?:N-|[HA](?:[^/]+\/)*N)/;
    var headRecord=records.find(record=>(record.panelTokenIndex??record.tokenIndex)===head[0].original[0]);
    var modifier=records.find(record=>(record.panelTokenIndex??record.tokenIndex)===selected[0].original[0]);
    if(headRecord?.status!=='authoritative'||modifier?.status!=='authoritative'||!nominal.test(headRecord.morphology)||
      !Object.hasOwn(kjvQuantifierMeanings,modifier.strongsNumber))return null;
    var [morphology,label]=kjvQuantifierMeanings[modifier.strongsNumber];
    if(!morphology.test(modifier.morphology))return null;
    var named=clause[1].trim().replace(/^of /i,'')+' '+clause[2];
    return {partOfSpeech:'quantifier',definition:'The whole of what is specified here as “'+named+'” is included.',
      source:'Scripture context · '+label+' ('+modifier.strongsNumber+')'};
  }


  var kjvNumeralFamilies={
    one:[1,'H259','G1520'],two:[2,'H8147','H8648','G1417'],three:[3,'H7969','H8532','G5140'],
    four:[4,'H702','H703','G5064'],five:[5,'H2568','G4002'],six:[6,'H8337','G1803'],seven:[7,'H7651','G2033'],
    eight:[8,'H8083','G3638'],nine:[9,'H8672','G1767'],ten:[10,'H6235','H6236','G1176'],
    eleven:[11,'G1733'],twelve:[12,'G1427'],fourteen:[14,'G1180'],fifteen:[15,'G1178'],
    twenty:[20,'H6242','G1501'],thirty:[30,'H7970','G5144'],forty:[40,'H705','G5062'],
    fifty:[50,'H2572','G4004'],sixty:[60,'H8346','G1835'],threescore:[60,'H8346','G1835'],
    seventy:[70,'H7657','G1440'],eighty:[80,'H8084','G3589'],fourscore:[80,'H8084','G3589'],
    ninety:[90,'H8673','G1768'],hundred:[100,'H3967','H3969','G1540'],thousand:[1000,'H505','H506','G5507'],
    first:[1,'H7223','G4413'],second:[2,'H8145','G1208'],third:[3,'H7992','G5154'],
    fourth:[4,'H7243','G5067'],fifth:[5,'H2549','G3991'],sixth:[6,'H8345','G1623'],
    seventh:[7,'H7637','G1442'],eighth:[8,'H8066','G3590'],ninth:[9,'H8671','G1766'],
    tenth:[10,'H6224','G1182']
  };
  var kjvOrderedNumerals=/^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)$/;
  var kjvMeasuredItems=/^(?:children|cities|loaves|knives|(?:son|daughter|child|man|men|woman|women|boy|maid|servant|soldier|manservant|maidservant|brother|sister|day|night|hour|month|year|ship|boat|city|light|cubit|span|talent|shekel|ephah|hin|omer|homer|measure|portion|loaf|fish|sacrifice|offering|bullock|ox|oxen|sheep|goat|ram|lamb|horse|dove|pigeon|stone|pillar|board|socket|chariot|vessel|basket|pot|cup|knife|spear|arrow|branch|trumpet|gate|wall|tower|room|door|chamber|table|crown|bowl|coin|penny|pence|foot|feet)(?:s|es)?)$/;

  function kjvNumeralDefinition(study,records,alignment){
    if(study.translationId!=='kjv'||study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var selected=study.displayWord.toLowerCase();
    if(!Object.hasOwn(kjvNumeralFamilies,selected))return null;
    var [value,...ids]=kjvNumeralFamilies[selected];
    var selectedOwners=matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd})
      .flatMap(group=>group.original);
    var native=records.find(record=>record.status==='authoritative'&&selectedOwners.includes(record.panelTokenIndex??record.tokenIndex)&&
      ids.includes(record.strongsNumber)&&(/^[HA](?:[^/]+\/)*(?:A[co]|Nc)/.test(record.morphology)||/^A-/.test(record.morphology)));
    if(!native)return null;
    var following=study.verseText.slice(study.englishEnd);
    var words=[...following.matchAll(/(\s+)([A-Za-z]+)|(\S)/g)].slice(0,8);
    var compound=false,modifier=false;
    for(var piece of words){
      if(!piece[2])return null;
      var word=piece[2].toLowerCase();
      if(kjvMeasuredItems.test(word)){
        var headStart=study.englishEnd+piece.index+piece[1].length;
        var owner=matchingGroups(alignment,{start:headStart,end:headStart+piece[2].length}).flatMap(group=>group.original);
        if(!records.some(record=>record.status==='authoritative'&&owner.includes(record.panelTokenIndex??record.tokenIndex)&&
          !selectedOwners.includes(record.panelTokenIndex??record.tokenIndex)&&
          (/^[HA](?:[^/]+\/)*Nc/.test(record.morphology)||/^N-/.test(record.morphology))))return null;
        var beginning=study.englishStart;
        if(selected==='hundred'||selected==='thousand'){
          var quantity=/\b([A-Za-z]+)\s+$/.exec(study.verseText.slice(0,beginning));
          if(quantity&&Object.hasOwn(kjvNumeralFamilies,quantity[1].toLowerCase())){
            beginning=quantity.index;
          }
        }
        var phrase=study.verseText.slice(beginning,headStart+piece[2].length);
        var ordinal=kjvOrderedNumerals.test(selected);
        var definition=ordinal?'Identifies which '+word+' this is in the order. The passage specifies “'+phrase+'.”':
          !compound&&beginning===study.englishStart?'Gives the number '+value+' in the expression “'+phrase+'.”':
          'Contributes '+value+' as a number or counting unit in the expression “'+phrase+'.”';
        return {partOfSpeech:ordinal?'ordinal numeral':'cardinal numeral',definition:definition,
          source:'Scripture context · '+(native.language==='greek'?'Greek':native.language==='aramaic'?'Aramaic':'Hebrew')+
            ' numeral ('+native.strongsNumber+')'};
      }
      if(!modifier&&/^(?:great|small|young|old|other)$/.test(word)){
        modifier=true;
        continue;
      }
      if(modifier)return null;
      if(kjvOrderedNumerals.test(selected)||word==='and'&&value<20||
        word!=='and'&&!Object.hasOwn(kjvNumeralFamilies,word))return null;
      compound=true;
    }
    return null;
  }

  // These senses require the printed construction and the separately verified
  // noun, name, or time expression that supplies its meaning.
  var kjvRelationOwners={
    in:[['G1722'],['H8432','H7130'],['ב']],
    into:[['G1519'],['H413','H8432'],['ב','ל']],
    to:[['G1519','G4314','G1909'],['H413','H5704'],['ל']],
    unto:[['G1519','G4314'],['H413','H5704'],['ל']],
    from:[['G1537','G575'],['H4480','H5921','H854'],['מ']],
    of:[['G1537','G575'],['H4480'],['מ']],
    by:[['G1223','G5259','G1722'],['H3027','H5921'],['ב']],
    through:[['G1223'],['H5674'],['ב']],
    with:[['G3326','G4862','G1722'],['H5973','H854'],['ב']],
    on:[['G1909','G1722'],['H5921'],['ב']],
    upon:[['G1909'],['H5921'],['ב']],
    under:[['G5259'],['H8478'],[]],
    before:[['G1799','G1715','G4253'],['H6440','H6924'],[]],
    after:[['G3326','G3694'],['H310','H3110'],[]]
  };
  var kjvRelationalPlaces=/^(?:altar|ark|barns?|bed|boat|borders?|camp|castles?|chambers?|church|cities|city|coast|countries|country|courts?|desert|doors?|dungeons?|earth|field|fields|forest|fortress|gardens?|gates?|graves?|ground|harbour|heaven|hell|highway|hill|hills|home|house|houses|inn|island|land|lands|marketplace|mountain|mountains|palace|place|places|port|prison|province|region|river|rivers|roads?|rooms?|sepulchre|ship|ships|shore|side|storehouse|streets?|synagogue|tabernacle|temple|tents?|tombs?|tower|valley|villages?|walls?|well|wilderness|world)$/i;
  var kjvRelationalPlaceNames=/^(?:Egypt|Canaan|Israel|Judah|Jerusalem|Galilee|Judaea|Judæa|Samaria|Bethlehem|Nazareth|Capernaum|Bethany|Damascus|Babylon|Assyria|Rome|Antioch|Corinth|Ephesus|Jericho|Hebron|Bethel|Zion|Moab|Edom|Gilead|Sinai|Jordan|Tarsus|Athens|Cyprus|Syria)$/;
  var kjvRelationalTimes=/^(?:afternoon|beginning|childhood|darkness|day|days|even|evening|firstfruits|harvest|hour|hours|midnight|month|months|morning|night|nights|sabbath|season|seasons|summer|winter|year|years|youth)$/i;
  var kjvRelationalAuthority=/^(?:apostles?|elders?|fathers?|judge|king|kings|lord|master|men|mother|people|pharaoh|priest|priests|princes?|prophet|prophets|ruler|servants?)$/i;
  var kjvRelationalMeals=/^(?:banquet|bread|cup|drink|feast|food|fruit|meal|meat|oil|supper|vinegar|water|wine)$/i;
  var kjvRelationalObjects=/^(?:armour|arrow|arrows|ax|axe|blood|bow|chariots?|fire|flame|flesh|hammer|hands?|iron|knife|pitch|rod|rocks?|spears?|staff|stones?|swords?|water)$/i;
  var kjvRelationalConditions=/^(?:affliction|anger|bondage|comfort|danger|darkness|distress|fear|flesh|glory|grief|hope|joy|light|mourning|pain|peace|peril|poverty|power|pride|righteousness|safety|shame|silence|sorrow|strength|terror|trouble|truth|wrath)$/i;
  var kjvPresence=/\b(?:appeared|bowed|brought|came|cast|fell|gathered|heard|judged|kneeled|pleaded|prayed|sacrificed|set|stood|walked|went|worshipped)\b/i;
  var kjvMotion=/\b(?:arise|arose|bore|bring|brought|came|carried|come|departed|entered|fled|followed|go|hastened|led|march\w*|removed|return\w*|rose|run|ran|sent|travel\w*|went|walked)\b/i;
  var kjvCompanions=/\b(?:abode|agreed|came|come|dwelt|eat|followed|go|joined|sat|walked|went|wrought)\b/i;
  var kjvInstruments=/\b(?:beat|bound|brake|cast|cleft|cut|dipped|destroyed|drew|held|killed|obtained|opened|pierced|sealed|signed|slew|smote|struck|touched|wounded|wrote)\b/i;
  var kjvSpeech=/\b(?:asked|answered|called|commanded|cried|declare\w*|heard|offered|prayed|said|saying|spake|speak\w*|told|wrote)\b/i;

  function kjvRelationDefinition(study,records,alignment){
    if(study.translationId!=='kjv'||!Number.isInteger(study.englishStart)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var word=study.displayWord.toLowerCase(), rule=Object.hasOwn(kjvRelationOwners,word)&&kjvRelationOwners[word];
    if(!rule)return null;
    var [greek,hebrew,prefixes]=rule;
    var owners=(start,end)=>[...new Set(matchingGroups(alignment,{start,end}).filter(group=>!group.completePhrase)
      .flatMap(group=>group.original))];
    var selectedOwners=owners(study.englishStart,study.englishEnd);
    if(selectedOwners.length!==1)return null;
    var [nativeIndex]=selectedOwners;
    var selected=records.find(record=>record.status==='authoritative'&&(record.panelTokenIndex??record.tokenIndex)===nativeIndex);
    if(!selected)return null;
    var particles=selected.morphology.slice(1).split('/');
    var parts=selected.surface.normalize('NFD').replace(/\p{Mark}/gu,'').split('/');
    var greekPrep=selected.language==='greek'&&greek.includes(selected.strongsNumber)&&/^PREP$/.test(selected.morphology);
    var namedHebrew=selected.language!=='greek'&&hebrew.includes(selected.strongsNumber)&&
      particles.some(part=>/^Rd?$|^N[cg]/.test(part));
    var attached=selected.language!=='greek'&&particles.length===parts.length&&
      particles.some((part,i)=>/^Rd?$/.test(part)&&prefixes.includes(parts[i]));
    if(!greekPrep&&!namedHebrew&&!attached)return null;
    var right=study.verseText.slice(study.englishEnd,study.englishEnd+94);
    var match=/^\s+(?:(?:the|a|an|his|her|its|thy|your|their|our|my|this|that|these|those|all|any|own|first|second|third|last|next|other) ){0,3}([\p{L}][\p{L}’'-]*)/iu.exec(right);
    if(!match)return null;
    var head=match[1], headStart=study.englishEnd+match[0].length-head.length;
    var headOwners=owners(headStart,headStart+head.length);
    if(headOwners.length!==1)return null;
    var host=records.find(record=>record.status==='authoritative'&&(record.panelTokenIndex??record.tokenIndex)===headOwners[0]);
    if(!host||!(/^N-/.test(host.morphology)||/^[HA](?:[^/]+\/)*N[cpg]/.test(host.morphology))||
      nativeIndex===headOwners[0]&&!attached)return null;
    var before=study.verseText.slice(Math.max(0,study.englishStart-95),study.englishStart).split(/[.;:!?]/).at(-1);
    var phrase=study.verseText.slice(study.englishStart,headStart+head.length);
    var quoted='“'+phrase+'”';
    var place=kjvRelationalPlaces.test(head)||kjvRelationalPlaceNames.test(head)&&
      (/^N-/.test(host.morphology)||/^[HA](?:[^/]+\/)*Np/.test(host.morphology));
    var time=kjvRelationalTimes.test(head);
    var definition;
    if(time){
      if(word==='in'||word==='on'||word==='upon')definition=quoted+' locates the action during the named time or period.';
      else if(word==='before')definition=quoted+' places the action earlier than the time named in the phrase.';
      else if(word==='after')definition=quoted+' places the action later than the time or period named here.';
      else if(word==='from')definition=quoted+' identifies the time from which the action, period, or account begins.';
    }
    if(!definition&&place){
      if(word==='in')definition=quoted+' locates the action or situation within the place named.';
      else if(word==='into')definition=quoted+' gives the place entered or the destination toward which the action moves.';
      else if((word==='to'||word==='unto')&&kjvMotion.test(before))definition=quoted+' gives the destination of the movement described.';
      else if((word==='from'||word==='of')&&kjvMotion.test(before))definition=quoted+' identifies the place that the movement starts from.';
      else if(word==='through'&&kjvMotion.test(before))definition=quoted+' names the place passed through on the way.';
      else if(word==='under')definition=quoted+' locates the action or person below the place or feature named.';
    }
    if(!definition&&(kjvRelationalAuthority.test(head)||/^(?:God|LORD|Jesus|Christ|Moses|Aaron|David|Paul|Peter)$/.test(head))){
      if(word==='before'&&kjvPresence.test(before))definition=quoted+' places the action in the presence of the authority or person named.';
      else if((word==='to'||word==='unto')&&kjvSpeech.test(before))definition=quoted+' identifies the person or group receiving the words or request.';
      else if(word==='with'&&kjvCompanions.test(before))definition=quoted+' names the person or group taking part alongside someone else.';
      else if((word==='from'||word==='of')&&/\b(?:hear|heard|received|taken|learned|given|sent)\b/i.test(before))
        definition=quoted+' identifies the person or group from whom something is received, learned, or sent.';
    }
    if(!definition&&kjvInstruments.test(before)&&kjvRelationalObjects.test(head)&&/^(?:by|with|through)$/.test(word)){
      definition=quoted+' identifies what is used to carry out the action.';
    }
    if(!definition&&word==='in'&&kjvRelationalConditions.test(head)&&!/\b(?:put|cast|leading|shining|hid|walking|walked)\s*$/i.test(before)){
      definition=quoted+' describes the condition or manner under which the action or situation is presented.';
    }
    if(!definition&&word==='with'&&kjvRelationalMeals.test(head)&&/\b(?:filled|mixed|mingled|fed|served|seasoned|anointed)\b/i.test(before)){
      definition=quoted+' identifies the substance used in the action.';
    }
    if(!definition)return null;
    return {partOfSpeech:'preposition',definition,
      source:'Scripture context · '+(selected.language==='greek'?'Greek':selected.language==='aramaic'?'Aramaic':'Hebrew')+
        ' positioned expression ('+selected.strongsNumber+')'};
  }

  function kjvDefinitionFallback(study,records,alignment){
    return kjvExpandedDefinition(study,records,alignment)||kjvPassageDefinition(study,records,alignment)||
      kjvFrameDefinition(study,records,alignment)||kjvQuantifiedDefinition(study,records,alignment)||kjvNumeralDefinition(study,records,alignment)||
      (study.translationId==='kjv'&&!contextualGrammar(study,records,alignment)&&(kjvFrameDefinition(study,records,alignment,kjvShell103Frames)||
        kjvRelationDefinition(study,records,alignment)))||null;
  }

  function contextualOwner(study,records,alignment){
    if(study.translationId!=='kjv'||!study.alignmentTextVerified||alignment?.status!=='available'||
      !Number.isInteger(study.englishStart)||!Number.isInteger(study.englishEnd)||
      !Number.isInteger(study.chapter)||study.chapter<1||!Number.isInteger(study.verse)||study.verse<1||
      !BibleCanon.book(study.bookId)||study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord||
      !/^[a-z][a-z'-]{2,}$/i.test(study.displayWord)||
      /^(?:the|and|but|for|nor|not|all|any|each|none|more|again|with|from|unto|that|this|these|those|what|which|whom|there|then|thou|thee|they|them|their|thy|thine|shall|shalt|will|wilt|have|hath|had|does|doth|were|wast|art|been)$/i.test(study.displayWord))return null;
    var groups=matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd});
    if(groups.length!==1||groups[0].completePhrase||groups[0].grammatical||groups[0].original.length!==1||
      !groups[0].english.some(span=>span.start===study.englishStart&&span.end===study.englishEnd))return null;
    var position=groups[0].original[0];
    var record=records.find(item=>(item.panelTokenIndex??item.tokenIndex)===position);
    if(record?.status!=='authoritative'||record.sameVerseAlternate||record.adjacentReference||
      !(record.language==='greek'?/^[NVAD]-|^ADV/:/^[HA](?:[^/]+\/)*[NVAD]/).test(record.morphology))return null;
    return {position,record};
  }

  var contextualFilter;
  function kjvContextFilterPositions(key,mask){
    var hash=2166136261,stride=5381;
    for(var i=0;i<key.length;i++){
      var unit=key.charCodeAt(i);
      hash=Math.imul(hash^unit,16777619);
      stride=Math.imul(stride,33)^unit;
    }
    stride|=1;
    return [hash&mask,(hash+stride)&mask,(hash+Math.imul(stride,2))&mask];
  }

  function contextMayExist(study){
    if(!kjvContextFilterPayload)return false;
    if(!contextualFilter){
      try{contextualFilter=atob(kjvContextFilterPayload);}catch{return false;}
    }
    var size=contextualFilter.length*8;
    if(size<1024||(size&(size-1)))return false;
    var key=[study.bookId,study.chapter,study.verse,study.englishStart].join(':');
    return kjvContextFilterPositions(key,size-1).every(position=>Boolean(contextualFilter.charCodeAt(position>>3)&(1<<(position&7))));
  }

  function reviewedBookMeaning(study,records,alignment){
    if(study.translationId!=='kjv'||!study.alignmentTextVerified||!alignment?.bookMeanings||
      !Number.isInteger(study.englishStart)||!Number.isInteger(study.englishEnd)||
      study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var selected={start:study.englishStart,end:study.englishEnd};
    var entry=alignment.bookMeanings.find(([start,end])=>selected.start===start&&selected.end===end);
    if(!entry)return null;
    var owners=Array.from(new Set(matchingGroups(alignment,selected).flatMap(group=>group.original))).sort((a,b)=>a-b);
    if(JSON.stringify(entry[2])!==JSON.stringify(owners))return null;
    var language=records[owners[0]??0]?.language==='aramaic'?'Aramaic':'Hebrew';
    return {partOfSpeech:entry[3],definition:entry[4],source:entry[6]||
      (entry[5]?'Scripture grammar':'Scripture context')+' · '+language+' book review'};
  }

  function lookupKjvContext(study,records,alignment){
    var owner=contextualOwner(study,records,alignment);
    if(!owner)return null;
    var {position,record}=owner;
    return kjvCatalogRoute().then(async function(route){
      if(!route||!contextMayExist(study))return null;
      if(await extensionContains(kjvReviewCatalog,study)){
        var combined=await loadChapter(kjvReviewCatalog.base+study.bookId+'/'+study.chapter+'.json');
        if(combined?.senses&&combined?.verses)return combined;
      }
      return loadChapter('/data/word-study/alignment/kjv-context/'+study.bookId+'/'+study.chapter+'.json');
    }).then(function(chapter){
      var occurrence=chapter?.verses?.[study.verse]?.find(([start,length,native])=>start===study.englishStart&&
        start+length===study.englishEnd&&native===position);
      var sense=occurrence&&chapter.senses?.[occurrence[3]];
      if(!sense||sense[3]!==record.strongsNumber||sense[4]!==record.language||sense[5]!==record.morphology||!sense[2])return null;
      var source=sense[0].startsWith('step-')?'STEP Bible':sense[0].startsWith('oet-ubs-')?'UBS semantic dictionary · OET evidence':
        sense[0].startsWith('oet-')?'Open English Translation evidence':'UBS semantic dictionary';
      return {partOfSpeech:sense[1],definition:sense[2],source:'Scripture context · '+source};
    });
  }

  function contextualDefinition(study, records, alignment){
    if(study.translationId==='web'&&alignment?.webReviewed)return webReviewedMeaning(study,alignment,'definition');
    if(alignment?.status !== 'available') return null;
    var bookMeaning=reviewedBookMeaning(study,records,alignment);
    if(bookMeaning)return bookMeaning.source.startsWith('Scripture grammar')?null:bookMeaning;
    if(study.translationId==='kjv'&&matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd}).some(group=>group.completePhrase))return null;
    if(study.translationId==='kjv'&&study.verseText.slice(study.englishStart,study.englishEnd)===study.displayWord){
      var reviewed=adjudicatedMeaning(alignment,{start:study.englishStart,end:study.englishEnd},false);
      if(reviewed) return reviewed;
    }
    var term = study.displayWord;
    var text = study.verseText;
    var sense;
    var noun = /^N-/;
    var partOfSpeech='noun';
    if(term === 'Christ'){
      sense = ['G5547','The Anointed One, the Messiah.','Greek Christos'];
    }else if(alignment.source.corpusPlan){
      if(term === 'Moab' && study.bookId === 'numbers' && study.chapter === 21 && study.verse === 20){
        sense=['H4124','The territory east of the Dead Sea. This verse names it while describing Israel’s route.','Hebrew Moab'];
        noun=/^HNp$/;
      }else if(term === 'Moab' && study.bookId === '2-kings' && study.chapter === 3 && study.verse === 23){
        sense=['H4124','The Moabite people, called to take what they think is abandoned enemy property.','Hebrew Moab'];
        noun=/^HNp$/;
      }else if(term === 'Philistines' && study.bookId === '1-samuel' && study.chapter === 23 && study.verse === 1){
        sense=['H6430','The people attacking Keilah and taking grain from its threshing floors.','Hebrew Pelishtim'];
        noun=/^HNgmpa$/;
      }else if(term === 'spoke' && study.bookId === 'judges' && study.chapter === 14 && study.verse === 7){
        sense=['H1696','Talked with the woman. Samson went down to meet her and speak with her.','Hebrew dabar'];
        noun=/^HC\/Vpw3ms$/;
        partOfSpeech='verb';
      }
    }else if(alignment.source.editionPlan){
      if(term === 'Word' && study.bookId === 'john' && study.chapter === 1 && study.verse === 1){
        sense=['G3056','The title John uses here for the one who was with God and was God.','Greek logos'];
      }else if(term === 'begat' && study.bookId === 'matthew' && study.chapter === 1){
        sense=['G1080','Became the father of the person named next in this genealogy.','Greek gennaō'];
        noun=/^V-AAI-3S$/;
        partOfSpeech='verb';
      }else if(term === 'Seraiah' && study.bookId === 'nehemiah' && study.chapter === 10 && study.verse === 2){
        sense=['H8304','One of the people listed as sealing the covenant in this chapter.','Hebrew Seraiah'];
        noun=/^H(?:[^/]+\/)*Np$/;
      }
    }else if(alignment.source === trSource){
      if(term === 'inhabitants' && study.bookId === 'revelation' && study.chapter === 17 && study.verse === 2){
        sense=['G2730','People who live on the earth. In this vision they share in Babylon’s corruption.','Greek katoikeō'];
        noun=/^V-PAP-NPM$/;
      }else if(term === 'Bethabara' && study.bookId === 'john' && study.chapter === 1 && study.verse === 28){
        sense=['G962','The place beyond the Jordan where John was baptizing in this KJV verse.','Greek Bethabara'];
        noun=/^N-DSF$/;
      }else if(term === 'begat' && study.bookId === 'matthew' && study.chapter === 1 && study.verse === 6){
        sense=['G1080','Became the father of the person named next in this genealogy.','Greek gennaō'];
        noun=/^V-AAI-3S$/;
        partOfSpeech='verb';
      }
    }else if(alignment.source === webClearHebrew && study.translationId === 'web'){
      if(study.bookId === 'job' && study.chapter === 19 && study.verse === 12 && /encamp around my tent/.test(text)){
        noun=/^H(?:R\/)?N/;
        if(term === 'tent'){
          sense=['H168','A portable shelter. Job pictures troops surrounding his dwelling.','Hebrew ohel'];
        }else if(term === 'around'){
          sense=['H5439','Surrounding Job’s dwelling on all sides in his picture of a siege.','Hebrew saviv'];
          partOfSpeech='preposition';
        }
      }else if(term === 'around' && study.bookId === 'proverbs' && study.chapter === 6 && study.verse === 21 && /around your neck/.test(text)){
        sense=['H5921','Encircling the neck. The verse pictures keeping the teaching close, like something tied around the neck.','Hebrew al'];
        noun=/^HR$/;
        partOfSpeech='preposition';
      }
    }else if(alignment.source === webConsensus && study.translationId === 'web'){
      if(term === 'kindness' && study.bookId === 'galatians' && study.chapter === 5 && study.verse === 22 && /fruit of the Spirit/.test(text)){
        sense = ['G5544','Treating others with goodness and consideration, listed here as fruit of the Spirit.','Greek chrestotes'];
      }else if(term === 'prayer' && study.bookId === '1-timothy' && study.chapter === 4 && study.verse === 5 && /through the word of God and prayer/.test(text)){
        sense = ['G1783','An appeal to God, here connected with receiving food with thanksgiving.','Greek enteuxis'];
      }
    }else if(study.translationId === 'web' && [webSource,webExpanded,webBerean].includes(alignment.source)){
      if(term === 'Ephraim' && /\bEphraim will become a desolation\b/.test(text)){
        sense = ['H669','The tribe descended from Ephraim, the name Hosea uses here for the northern kingdom of Israel.','Hebrew Ephraim'];
        noun = /^H(?:[^/]+\/)*Np$/;
      }else if(term === 'Joshua' && /\bNun his son, and Joshua his son\b/.test(text)){
        sense = ['H3091','Joshua son of Nun, listed here among the descendants of Ephraim.','Hebrew Yehoshua'];
        noun = /^H(?:[^/]+\/)*Np$/;
      }else if(term === 'Lord' && /\bSon of Man is Lord of the Sabbath\b/.test(text)){
        sense = ['G2962','The one who has authority over the Sabbath.','Greek kyrios'];
      }else if(term === 'light' && /\bI am the light of the world\b/.test(text)){
        sense = ['G5457','Jesus describes himself as the one who gives people spiritual sight.','Greek phōs'];
      }else if(term === 'love' && /\bin brotherly affection, love\b/.test(text)){
        sense = ['G26','Care for others that goes beyond affection for those close to you.','Greek agapē'];
      }
    }
    if(!sense){
      // These senses require more than the English spelling. The edge and
      // morphology check below also applies when the surrounding phrase is aligned.
      if(/^(?:charity|love)$/i.test(term) && study.bookId==='1-corinthians' && study.chapter===13){
        sense=['G26','Love expressed in patient, generous care for others.','Greek agape'];
      }else if(/^bishop$/i.test(term) && study.bookId==='titus' && study.chapter===1 && study.verse===7){
        sense=['G1985','An overseer responsible for caring for the church. This verse describes the character required of that person.','Greek episkopos'];
      }else if(/^bowels$/i.test(term) && study.bookId==='philemon' && study.chapter===1 &&
        (study.verse===7||study.verse===12||study.verse===20)){
        sense=['G4698',study.verse===12?'My own heart. Paul expresses his deep affection for Onesimus.':
          'The heart as the place of deep feeling and affection.','Greek splanchna'];
      }else if(/^king['\u2019]s$/i.test(term) && study.bookId==='acts' && study.chapter===12 && study.verse===20){
        if(/^\s+chamberlain\b/.test(text.slice(study.englishEnd))){
          sense=['G935','Belonging to King Herod Agrippa I. Blastus served as his chamberlain.','Greek basileus'];
          noun=/^N-GSM$/;
        }else if(/^\s+\[country\]/.test(text.slice(study.englishEnd))){
          sense=['G937','Under King Herod’s rule. Tyre and Sidon depended on his territory for food.','Greek basilikos'];
          noun=/^A-GSF$/;
          partOfSpeech='adjective';
        }
      }else if(/^king['\u2019]s$/i.test(term) && study.bookId==='hebrews' && study.chapter===11 && study.verse===23){
        sense=['G935','Of the Egyptian ruler who gave the order to kill the Hebrew baby boys.','Greek basileus'];
        noun=/^N-GSM$/;
      }else if(/^fellow(?:labourer|laborer)s?$/i.test(term) && study.bookId==='philemon'){
        sense=['G4904','A person who shares in Paul’s work.','Greek synergos'];
      }
    }
    if(!sense){
      if(/^begat$/i.test(term)&&study.bookId==='matthew'&&study.chapter===1){
        sense=['G1080','Became the father of the person named next in this genealogy.','Greek gennao'];
        noun=/^V-AAI-3S$/;
        partOfSpeech='verb';
      }else if(/^faith$/i.test(term)&&study.bookId==='hebrews'&&study.chapter===11){
        sense=['G4102','Trust in God and in what he has promised, expressed in what people do.','Greek pistis'];
      }else if(/^inheritance$/i.test(term)&&study.bookId==='ephesians'&&study.chapter===1&&[14,18].includes(study.verse)){
        sense=['G2817',study.verse===14?'What God has promised his people. Paul says the Spirit is its guarantee.':
          'The inheritance Paul prays believers will understand.','Greek kleronomia'];
      }else if(/^covenant$/i.test(term)&&study.bookId==='genesis'&&study.chapter===17){
        sense=['H1285','The binding agreement God establishes with Abraham and his descendants.','Hebrew berit'];
        noun=/^H(?:[^/]+\/)*Nc/;
      }
    }
    if(!sense){
      var contextual=passageSense(study)||kjvSense(study)||kjvUsage(study)||kjvContext(study)||kjvArchaicMeaning(study);
      if(contextual){
        sense=[contextual[0],contextual[2],contextual[3]];
        noun=contextual[1];
        partOfSpeech=contextual[4]||partOfSpeech;
      }
    }
    if(!sense) return kjvDefinitionFallback(study,records,alignment);
    var linked = new Set(matchingGroups(alignment,{start:study.englishStart,end:study.englishEnd})
      .flatMap(function(group){ return group.original; }));
    if(!records.some(function(record){
      return linked.has(record.panelTokenIndex??record.tokenIndex) && record.strongsNumber === sense[0] && noun.test(record.morphology);
    })) return kjvDefinitionFallback(study,records,alignment);
    return {partOfSpeech:partOfSpeech,definition:sense[1],source:'Scripture context · ' + sense[2] + ' (' + sense[0] + ')'};
  }
  // WEB-specific authoring data is deliberately isolated from KJV English coordinates.
  async function lookupWebReview(study,records){
    if(study.translationId!=='web'||!study.alignmentTextVerified)return null;
    var published,manual=study.bookId==='philemon'&&study.chapter===1||study.bookId==='ruth'&&study.chapter>=1&&study.chapter<=4;
    if(!manual){var index=await loadChapter('/data/word-study/alignment/web-reviewed/index.json');
      if(index?.schema!=='god4.web-adjudications-index'||index.version!==1||index.edition!=='web')return null;
      published=index.chapters?.[study.bookId+':'+study.chapter];
      if(published?.path!=='/data/word-study/alignment/web-reviewed/'+study.bookId+'/'+study.chapter+'.json')return null;}
    var data=await loadChapter('/data/word-study/alignment/web-reviewed/'+study.bookId+'/'+study.chapter+'.json'),row=data?.verses?.[study.verse];
    if(published&&await packageDigest(JSON.stringify(packageCanonical(data)))!==published.semanticSha256)return null;
    if(data?.schema!=='god4.web-reviewed'||data.version!==1||data.edition!=='web'||data.bookId!==study.bookId||data.chapter!==study.chapter||!row||row.text!==study.verseText||
      row.inputFingerprint!==await packageDigest(JSON.stringify(packageCanonical(records))))return null;
    if(row.adjacent?.length){
      var native=await loadChapter('/data/word-study/original-language/philemon/1.json');
      if(await packageDigest(JSON.stringify(packageCanonical(native)))!==data.nativeChapterFingerprint)return null;
    }
    var expanded=records.concat(row.adjacent||[]),groups=row.groups.map(function(g){return {english:g[0].map(function(s){return {start:s[0],end:s[1]};}),original:g[1]};});
    var entry={status:'verified',source:data.source,translationId:study.translationId,bookId:study.bookId,chapter:study.chapter,
      verse:study.verse,englishText:row.text,originalTokens:expanded,groups:groups};
    if(!valid(entry,study,expanded))return null;
    return {status:'available',records:expanded,alignment:{status:'available',groups:groups,source:data.source,webReviewed:true,webMeanings:row.meanings,reviewNotes:row.implicit,webNativeFingerprint:row.adjacent?.length?data.nativeChapterFingerprint:undefined}};
  }
  function webReviewedMeaning(study,alignment,kind){
    if(!study.alignmentTextVerified||study.verseText.slice(study.englishStart,study.englishEnd)!==study.displayWord)return null;
    var selected={start:study.englishStart,end:study.englishEnd},owners=[...new Set(matchingGroups(alignment,selected).flatMap(function(g){return g.original;}))].sort(function(a,b){return a-b;});
    if(kind==='implicit'){
      var note=alignment.reviewNotes?.find(function(n){return n[0]===selected.start&&n[1]===selected.end;});
      return note&&!owners.length?{partOfSpeech:note[2],definition:note[3],source:'Scripture context · WEB explicit implicit/interpretive disposition'}:null;
    }
    var meaning=alignment.webMeanings?.find(function(m){return m[0]===selected.start&&m[1]===selected.end;});
    return meaning&&packageSame(meaning[2],owners)&&Boolean(meaning[5])===(kind==='grammar')?
      {partOfSpeech:meaning[3],definition:meaning[4],source:meaning[6]}:null;
  }
  async function packageDigest(value){
    var digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,'0');}).join('');
  }
  // Bounded, opt-in Shell 123 materialization pilot. No startup requests.
  var packageProviderRevision='efbd127b21cebfbf724ae76ce6573af9bc5e2e5abcad7da987800c9a6b6b42ec';
  var packageIndexRequest,packageRequests=new Map();
  var packageRoot='/data/word-study/chapter-packages/v1/';
  function packagePilotEnabled(){
    return typeof location!=='undefined'&&['123','124','125','126','127','128','129','132','133'].includes(new URLSearchParams(location.search).get('study-packages'));
  }
  function packageCanonical(value){
    if(Array.isArray(value))return value.map(packageCanonical);
    if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().filter(function(k){return value[k]!==undefined;}).map(function(k){return [k,packageCanonical(value[k])];}));
    return value;
  }
  function packageSame(a,b){return JSON.stringify(packageCanonical(a))===JSON.stringify(packageCanonical(b));}
  function packageWitness(records){return records.map(function(r){return [r.bookId,r.chapter,r.verse,r.tokenIndex,r.surface,r.strongsNumber,r.morphology,r.language,r.status,r.source];});}
  function packageRestore(value,sources){
    if(Array.isArray(value))return value.map(function(v){return packageRestore(v,sources);});
    if(value&&typeof value==='object'){
      if(Object.keys(value).length===1&&Number.isInteger(value.$source))return sources[value.$source];
      return Object.fromEntries(Object.entries(value).map(function(row){return [row[0],packageRestore(row[1],sources)];}));
    }
    return value;
  }
  function validateChapterPackage(data,study,records,index){
    if(!data||data.schema!=='god4.chapter-package'||data.version!==1||data.contract!==1||
      data.providerRevision!==packageProviderRevision||data.build!==index?.build||
      data.edition!==study.translationId||data.bookId!==study.bookId||data.chapter!==study.chapter||
      typeof BibleCanon==='undefined'||!packageSame(data.canon,BibleCanon.order(study.translationId)))return null;
    var packed=data.verses?.[study.verse];
    if(!Array.isArray(data.sourceTable)||!packed||packed.text!==study.verseText||!Array.isArray(packed.words)||!Array.isArray(packed.recordPlan)||
      !Array.isArray(packed.inputWitness)||!packageSame(packageRestore(packed.inputWitness,data.sourceTable),packageWitness(records))||!Array.isArray(data.sourceTable))return null;
    var row=Object.assign({},packed,{records:packed.recordPlan.map(function(p){return Number.isInteger(p)?records[p]:p?.record;}),
      alignment:packageRestore(packed.alignment,data.sourceTable),explanations:packageRestore(packed.explanations,data.sourceTable),words:packed.words.map(function(w){return {start:w[0],end:w[1],eligible:w[2],text:packed.text.slice(w[0],w[1])};})});
    if(row.records.some(function(r){return !r;}))return null;
    if(row.records.some(function(r){return r.status!=='authoritative';}))return null;
    var starts=new Set(),ends=new Set(),positions=new Set(row.records.map(function(r){return r.panelTokenIndex??r.tokenIndex;}));
    if(positions.size!==row.records.length)return null;
    for(var w of row.words){
      if(typeof w.eligible!=='boolean'||!Number.isInteger(w.start)||!Number.isInteger(w.end)||w.start<0||w.end<=w.start||
        w.end>row.text.length||w.text!==row.text.slice(w.start,w.end))return null;
      var excluded=study.translationId==='kjv'&&[...row.text.matchAll(/\[[^\]]*\]/g)].some(function(m){return m.index<w.end&&m.index+m[0].length>w.start;});
      if(w.eligible===Boolean(excluded))return null;
      starts.add(w.start);ends.add(w.end);
    }
    if(row.alignment?.status==='available'){
      if(!Array.isArray(row.alignment.groups)||!row.records.length||typeof row.alignment.source?.title!=='string')return null;
      for(var g of row.alignment.groups){
        if(g.source&&typeof g.source.title!=='string')return null;
        if(!g.english?.length||!g.original?.length||g.original.some(function(i){return !positions.has(i);})||
          g.english.some(function(s){return !Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<0||s.end>row.text.length||s.end<=s.start||
            row.words.some(function(w){return s.start>w.start&&s.start<w.end||s.end>w.start&&s.end<w.end;})||
            !row.words.some(function(w){return s.start<=w.start&&s.end>=w.end;});}))return null;
      }
    }
    for(var word of row.words){
      var meaning=row.explanations?.[word.start+':'+word.end];
      if(meaning&&meaning.eligible!==word.eligible)return null;
      var owners=matchingGroups(row.alignment,{start:word.start,end:word.end}).flatMap(function(g){return g.original;});
      if(meaning&&!packageSame([...new Set(owners)].sort(function(a,b){return a-b;}),meaning.original))return null;
      if(!meaning)continue;
      if(!word.eligible&&meaning.classification!=='supplied')return null;
      if(meaning.classification==='literal'&&!owners.length||
        ['implicit','interpretive','implicit-or-interpretive','unresolved'].includes(meaning.classification)&&owners.length)return null;
    }
    return {status:row.status,records:row.records,alignment:row.alignment,packageExplanations:row.explanations,
      packageStatus:'verified',packageBuild:data.build,packageReference:index.notice};
  }
  async function verifyChapterPackage(data,study,records,index){
    try{
    var expected=data?.verses?.[study.verse]?.inputFingerprint;
    if(!/^[a-f0-9]{64}$/.test(expected||''))return null;
    var digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(packageCanonical(records))));
    var actual=Array.from(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,'0');}).join('');
    if(expected!==actual)return null;
    var valid=validateChapterPackage(data,study,records,index);
    if(valid?.alignment?.webNativeFingerprint){
      var native=await loadChapter('/data/word-study/original-language/'+study.bookId+'/'+study.chapter+'.json');
      if(await packageDigest(JSON.stringify(packageCanonical(native)))!==valid.alignment.webNativeFingerprint)return null;
    }
    return valid;
    }catch(error){return null;}
  }
  async function lookupChapterPackage(study,result){
    var unavailable=function(){return Object.assign({},result,{alignment:null,packageExplanations:{},packageStatus:'unavailable'});};
    if(!study.alignmentTextVerified)return unavailable();
    if(!packageIndexRequest)packageIndexRequest=requestJson(packageRoot+'index.json').catch(function(){packageIndexRequest=null;return null;});
    var index=await packageIndexRequest;
    if(!index||index.schema!=='god4.chapter-index'||index.version!==1||index.contract!==1||
      index.providerRevision!==packageProviderRevision)return unavailable();
    var key=[study.translationId,study.bookId,study.chapter].join(':'),entry=index.packages?.[key];
    if(!entry)return undefined;
    if(typeof entry.path!=='string'||!entry.path.startsWith(packageRoot)||entry.path.includes('..')||
      !/^[a-f0-9]{64}$/.test(entry.sha256)||entry.bytes>4*1024*1024)return unavailable();
    var cacheKey=index.build+':'+entry.sha256;
    if(!packageRequests.has(cacheKey)){
      var pending=(async function(){
        var abort=new AbortController(),timer=setTimeout(function(){abort.abort();},5000);
        try{
          var response=await fetch(entry.path,{signal:abort.signal});
          if(!response.ok)throw Error('Package unavailable');
          var body=await response.text(),bytes=new TextEncoder().encode(body);
          if(bytes.length!==entry.bytes)throw Error('Package size mismatch');
          var digest=await crypto.subtle.digest('SHA-256',bytes);
          var actual=Array.from(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,'0');}).join('');
          if(actual!==entry.sha256)throw Error('Package digest mismatch');
          return JSON.parse(body);
        }finally{clearTimeout(timer);}
      })().catch(function(){if(packageRequests.get(cacheKey)===pending)packageRequests.delete(cacheKey);return null;});
      packageRequests.set(cacheKey,pending);
      if(packageRequests.size>4)packageRequests.delete(packageRequests.keys().next().value);
    }
    var loaded=packageRequests.get(cacheKey);packageRequests.delete(cacheKey);packageRequests.set(cacheKey,loaded);
    var data=await loaded,valid=await verifyChapterPackage(data,study,result.records,index);
    return valid||unavailable();
  }

  function decodeCompactPackage(data,records,verse){
    if(data?.schema!=='god4.chapter-package-compact'||data.version!==2||!Array.isArray(data.textTable)||data.textTable.some(function(t){return typeof t!=='string';}))return null;
    function unpack(v,depth){
      if(depth>40)throw Error('Package nesting');
      if(Array.isArray(v))return v.map(function(x){return unpack(x,depth+1);});
      if(v&&typeof v==='object'){
        if(Object.keys(v).length===1&&Number.isInteger(v.$text)){if(typeof data.textTable[v.$text]!=='string')throw Error('Text reference');return data.textTable[v.$text];}
        return Object.fromEntries(Object.entries(v).map(function(row){return [row[0],unpack(row[1],depth+1)];}));
      }
      return v;
    }
    try{var expanded=unpack(data.payload,0);if(!expanded?.verses?.[verse])return null;expanded.verses[verse].inputWitness=packageWitness(records);return expanded;}catch{return null;}
  }
  var compactIndexRequests=new Map(),compactIndexExpectedBuilds=new Map(),compactPackageRequests=new Map();
  var compactRoot='/data/word-study/chapter-packages/v2/',compactCache='god4-word-study-packages-v2';
  async function compactCached(path){
    try{return await (await caches.open(compactCache)).match(path);}catch{return null;}
  }
  function compactIndexValid(index,edition){
    return index?.schema==='god4.chapter-index'&&index.version===2&&index.edition===edition&&index.contract===1&&
      index.providerRevision===packageProviderRevision&&/^[a-f0-9]{64}$/.test(index.build||'')&&index.packages&&typeof index.packages==='object';
  }
  async function compactCommit(indexPath,index,bodyPath,body,expectedBuild){
    // Body first, pointer last. Failed/quota-limited writes preserve the previous readable generation.
    if(typeof navigator==='undefined'||!navigator.locks?.request)return false;
    try{return await navigator.locks.request('god4-word-study-packages-v2',async function(){
      var cache=await caches.open(compactCache),keys=await cache.keys(),bytes=0;
      var previous=await cache.match(indexPath),old=previous&&await previous.clone().json();
      if(old&&old.build!==expectedBuild&&old.build!==index.build)return false;
      var existing=await cache.match(bodyPath);
      if(old?.build===index.build&&existing)return true;
      for(var key of keys)bytes+=(await (await cache.match(key)).arrayBuffer()).byteLength;
      var indexBytes=new TextEncoder().encode(JSON.stringify(index)).length;
      if(keys.length+(existing?0:1)+(previous?0:1)+(old&&old.build!==index.build?1:0)>32||
        bytes+(existing?0:new TextEncoder().encode(body).length)+indexBytes*2>4*1024*1024)return false;
      await cache.put(bodyPath,new Response(body,{headers:{'content-type':'application/json'}}));
      if(previous&&old.build!==index.build)await cache.put(indexPath+'?snapshot=previous',previous);
      await cache.put(indexPath,new Response(JSON.stringify(index),{headers:{'content-type':'application/json'}}));
      return true;
    });}catch{return false;}
  }
  async function lookupCompactPackage(study,result){
    var unavailable=function(){return Object.assign({},result,{alignment:null,packageExplanations:{},packageStatus:'unavailable'});};
    if(!study.alignmentTextVerified)return unavailable();
    if(!['web','kjv','dra'].includes(study.translationId))return undefined;
    var indexPath=compactRoot+study.translationId+'/index.json',key=[study.translationId,study.bookId,study.chapter].join(':'),previous=new URLSearchParams(location.search).get('study-recovery')==='previous';
    var cached=await compactCached(indexPath+(previous?'?snapshot=previous':'')),oldIndex;
    try{oldIndex=cached&&await cached.json();}catch{}
    var index=oldIndex,networkFailure=false;
    if(!previous){
      if(!compactIndexRequests.has(indexPath)){compactIndexExpectedBuilds.set(indexPath,oldIndex?.build);compactIndexRequests.set(indexPath,requestJson(indexPath).catch(function(){compactIndexRequests.delete(indexPath);return null;}));}
      index=await compactIndexRequests.get(indexPath);networkFailure=!index;
      if(!index)index=oldIndex;
    }
    if(!index&&networkFailure){
      var legacy=await lookupChapterPackage(study,result);
      // A chapter outside the pilot may have a retained, independently verified
      // legacy graph but no committed package index. Let the normal resolver
      // validate that graph when both indexes are unavailable. An explicit
      // invalid index/body still fails closed in the checks below.
      return legacy?.packageStatus==='verified'?Object.assign({},legacy,{packageRecovery:'accepted-v1-snapshot'}):undefined;
    }
    if(!compactIndexValid(index,study.translationId))return unavailable();
    if(!index.packages[key])return undefined;
    async function load(candidate,offlineOnly){
      if(!compactIndexValid(candidate,study.translationId))return null;
      var entry=candidate.packages[key];
      if(!entry||!entry.path?.startsWith(compactRoot+study.translationId+'/'+study.bookId+'/')||
        !/\/[1-9]\d*-[a-f0-9]{16}\.json$/.test(entry.path)||entry.path.includes('..')||
        !/^[a-f0-9]{64}$/.test(entry.sha256)||!Number.isInteger(entry.bytes)||entry.bytes<1||entry.bytes>4*1024*1024)return null;
      var requestKey=candidate.build+':'+entry.sha256;
      if(!compactPackageRequests.has(requestKey)){
        var pending=(async function(){
          var body,response;
          if(!offlineOnly){var abort=new AbortController(),timer=setTimeout(function(){abort.abort();},5000);try{response=await fetch(entry.path,{signal:abort.signal});if(response.ok)body=await response.text();}catch{}finally{clearTimeout(timer);}}
          if(body===undefined){response=await compactCached(entry.path);if(response)body=await response.text();}
          if(body===undefined)return {missing:true};
          if(new TextEncoder().encode(body).length!==entry.bytes||await packageDigest(body)!==entry.sha256)return {invalid:true};
          return {body:body,data:JSON.parse(body)};
        })().catch(function(){return {invalid:true};});
        compactPackageRequests.set(requestKey,pending);if(compactPackageRequests.size>4)compactPackageRequests.delete(compactPackageRequests.keys().next().value);
      }
      var request=compactPackageRequests.get(requestKey);compactPackageRequests.delete(requestKey);compactPackageRequests.set(requestKey,request);
      var loaded=await request;
      if(loaded.missing){if(compactPackageRequests.get(requestKey)===request)compactPackageRequests.delete(requestKey);return {missing:true};}
      if(loaded.invalid){if(compactPackageRequests.get(requestKey)===request)compactPackageRequests.delete(requestKey);return null;}
      if(!loaded.expandedBase)loaded.expandedBase=decodeCompactPackage(loaded.data,result.records,study.verse);
      var base=loaded.expandedBase,packed=base?.verses?.[study.verse];
      // Decode the chapter once, but keep each concurrent witness check's tuple header private.
      var expanded=packed&&Object.assign({},base,{verses:Object.assign({},base.verses,{[study.verse]:Object.assign({},packed,{inputWitness:packageWitness(result.records)})})});
      var valid=expanded&&await verifyChapterPackage(expanded,study,result.records,candidate);
      if(!valid)return null;
      if(!offlineOnly)await compactCommit(indexPath,candidate,entry.path,loaded.body,compactIndexExpectedBuilds.get(indexPath));
      return Object.assign({},valid,{packageFormat:2});
    }
    var resolved=await load(index,previous);
    if(resolved?.missing&&oldIndex&&oldIndex.build!==index.build){
      resolved=await load(oldIndex,true);
      if(resolved&&!resolved.missing)return Object.assign({},resolved,{packageRecovery:'previous-committed-v2'});
    }
    return resolved&&!resolved.missing?Object.assign({},resolved,previous?{packageRecovery:'explicit-previous-v2'}:{}):unavailable();
  }

  // Catholic packages extend the accepted resolver. Latin is a translation
  // witness and has no Strong identifier or borrowed Greek/Hebrew ownership.
  var catholicRoot='/data/word-study/chapter-packages/catholic/', catholicEdition='dra';
  var catholicPin='5da5f3c07fa6896d4a2b45f5f309c3ece43e554fd059b31b8ae3688bbd182baf';
  var catholicSource={title:'Clementine Vulgate · Latin translation witness',
    reference:'/data/word-study/chapter-packages/catholic/NOTICE.md',revision:catholicPin,reviewedBy:'GOD4.us passage adjudication'};
  function catholicIndexValid(index){
    return index?.schema==='god4.catholic-index'&&index.version===1&&index.edition===catholicEdition&&
      index.witness===catholicPin&&/^[a-f0-9]{64}$/.test(index.build||'')&&index.chapters&&typeof index.chapters==='object';
  }
  function extendCatholicVerse(data,study,result){
    if(data?.schema!=='god4.catholic-chapter'||data.version!==1||data.witness!==catholicPin||
      data.edition!==catholicEdition||data.bookId!==study.bookId||data.chapter!==study.chapter)return null;
    var row=data.verses?.[study.verse];
    if(row?.text!==study.verseText||!Array.isArray(row.reference)||row.reference.length!==3||
      typeof row.latin!=='string'||!Array.isArray(row.words)||!row.words.length||!Array.isArray(row.decisions))return null;
    var records=result.records||[], old=result.alignment, groups=(old?.groups||[]).slice(), used=new Set(
      records.map(function(record){return record.panelTokenIndex??record.tokenIndex;}));
    var next=0, latin=[], origins=[];
    if(row.witnessParts!==undefined){
      if(!Array.isArray(row.witnessParts)||!row.witnessParts.length)return null;
      for(var part of row.witnessParts){
        if(!Array.isArray(part)||part.length!==3)return null;
        var [reference,first,count]=part;
        if(!Array.isArray(reference)||reference.length!==3||reference[0]!==row.reference[0]||
          !reference.slice(1).every(function(n){return /^[1-9]\d*$/.test(n);})||
          !Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(count)||count<1||origins.length+count>row.words.length)return null;
        for(var local=0;local<count;local++)origins.push({reference:reference.join(' '),position:first+local});
      }
      if(origins.length!==row.words.length)return null;
    }
    for(var i=0;i<row.words.length;i++){
      var span=row.words[i];
      if(!Array.isArray(span)||!Number.isInteger(span[0])||!Number.isInteger(span[1])||span[0]<0||
        span[1]<=span[0]||span[1]>row.latin.length||(i&&span[0]<row.words[i-1][1]))return null;
      var surface=row.latin.slice(span[0],span[1]);
      if(!/^[\p{L}\p{M}]+$/u.test(surface))return null;
      while(used.has(next))next++;
      latin.push({status:'authoritative',language:'latin',surface:surface,tokenIndex:i,panelTokenIndex:next++,
        bookId:study.bookId,chapter:study.chapter,verse:study.verse,witnessReference:origins[i]?.reference??row.reference.join(' '),
        ...(origins[i]?{sourceTokenIndex:origins[i].position}:{}),source:catholicSource.title});
    }
    var seen=new Set(),nativeOwners=new Set(),meanings=Object.create(null);
    var english=new Set(Array.from(row.text.matchAll(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g),
      function(w){return w.index+':'+(w.index+w[0].length);}));
    for(var decision of row.decisions){
      if(!Array.isArray(decision)||decision.length!==4)return null;
      var [spans,positions,kind,definition]=decision;
      if(!Array.isArray(spans)||!spans.length||!Array.isArray(positions)||!['literal','implicit','interpretive'].includes(kind)||
        typeof definition!=='string'||!definition.trim()||Boolean(positions.length)!==(kind==='literal'))return null;
      for(var position of positions){
        if(!Number.isInteger(position)||!latin[position]||nativeOwners.has(position))return null;
        nativeOwners.add(position);
      }
      for(var pair of spans){
        if(!Array.isArray(pair)||pair.length!==2)return null;
        var key=pair[0]+':'+pair[1];
        if(!english.has(key)||seen.has(key))return null;
        seen.add(key);
      }
      var owners=positions.map(function(position){return latin[position].panelTokenIndex;});
      if(owners.length)groups.push({english:spans.map(function(pair){return {start:pair[0],end:pair[1]};}),
        original:owners,source:catholicSource});
      for(var pair of spans)meanings[pair.join(':')]={classification:kind,original:owners,definition:{
        partOfSpeech:kind==='literal'?'Latin correspondence':kind==='implicit'?'Implicit English wording':'Interpretive rendering',
        definition:definition,source:catholicSource.title
      }};
    }
    if(!seen.size||!Object.keys(meanings).length)return null;
    return Object.assign({},result,{status:'available',records:records.concat(latin),
      alignment:{status:groups.length?'available':'unavailable',groups:groups,source:old?.source||catholicSource},
      catholicExplanations:meanings});
  }
  async function extendCatholic(study,result,options){
    if(!result||study.translationId!==catholicEdition||!study.alignmentTextVerified||options.catholic===false||
      !/^[a-z0-9-]+$/.test(study.bookId)||!Number.isInteger(study.chapter)||study.chapter<1)return result;
    var indexPath=catholicRoot+'index.json',key=study.bookId+':'+study.chapter;
    var previous=typeof location!=='undefined'&&new URLSearchParams(location.search).get('study-recovery')==='previous';
    try{
      var oldResponse=await compactCached(indexPath+(previous?'?snapshot=previous':'')),old;
      try{old=oldResponse&&await oldResponse.json();}catch{}
      if(!previous&&!compactIndexRequests.has(indexPath)){
        compactIndexExpectedBuilds.set(indexPath,old?.build);
        compactIndexRequests.set(indexPath,requestJson(indexPath).catch(function(){compactIndexRequests.delete(indexPath);return null;}));
      }
      var index=previous?old:(await compactIndexRequests.get(indexPath))||old;
      if(!catholicIndexValid(index))return result;
      async function load(candidate,offline){
        if(!catholicIndexValid(candidate))return null;
        var entry=candidate.chapters[key],prefix=catholicRoot+study.bookId+'/'+study.chapter+'-';
        if(!entry||!Number.isInteger(entry.bytes)||entry.bytes<1||entry.bytes>4*1024*1024||
          !/^[a-f0-9]{64}$/.test(entry.sha256)||entry.path!==prefix+entry.sha256.slice(0,16)+'.json')return null;
        var id='catholic:'+entry.sha256;
        if(!compactPackageRequests.has(id)){
          var pending=(async function(){
            var response;
            if(!offline){
              var abort=new AbortController(),deadline=setTimeout(function(){abort.abort();},5000);
              try{response=await fetch(entry.path,{signal:abort.signal});}catch{}finally{clearTimeout(deadline);}
            }
            if(!response?.ok)response=await compactCached(entry.path);
            if(!response?.ok)return null;
            var body=await response.text();
            if(new TextEncoder().encode(body).length!==entry.bytes||await packageDigest(body)!==entry.sha256)return null;
            return {body:body,data:JSON.parse(body)};
          })().catch(function(){return null;});
          compactPackageRequests.set(id,pending);
          if(compactPackageRequests.size>4)compactPackageRequests.delete(compactPackageRequests.keys().next().value);
        }
        var request=compactPackageRequests.get(id);compactPackageRequests.delete(id);compactPackageRequests.set(id,request);
        var loaded=await request;
        if(!loaded){if(compactPackageRequests.get(id)===request)compactPackageRequests.delete(id);return null;}
        var valid=extendCatholicVerse(loaded.data,study,result);
        if(valid&&!offline)await compactCommit(indexPath,candidate,entry.path,loaded.body,compactIndexExpectedBuilds.get(indexPath));
        return valid;
      }
      var found=await load(index,previous);
      if(!found&&!previous&&old?.build!==index.build)found=await load(old,true);
      return found||result;
    }catch{return result;}
  }

  // Shared browser/audit/compiler contract. Never infer ownership from lexical identity.
  var resolverStages = Object.freeze(['lookupExtension','lookupContinuation','lookupGrowth','lookupCompletion',
    'lookupKjvExpansion','lookupKjvAdvancement','lookupKjvConvergence','lookupKjvCorpusCompletion',
    'lookupKjvAnchored','lookupKjvMorphology','lookupKjvPhrases','lookupKjvResidual','lookupKjvScopes','lookupKjvScopeExpansion']);
  var resolverContract = Object.freeze({version:1,base:Object.freeze(['inline','primaryChapter','robinson','edition','corpus','scrivener']),
    supplements:resolverStages,final:Object.freeze(['refineKjv','lookupKjvReview','lookupWebReview']),text:'exact edition-specific Reader text',witness:'ordered authoritative tuples'});
  async function resolveBase(study,result,options){
    options=options||{};
    var api=this,current=options.current||function(){return true;};
    if(!current())return null;
    if(!study.alignmentTextVerified)return Object.assign({},result,{alignment:null});
    var verified=api.lookup(study,result.records);
    if(verified?.status!=='available'&&api.lookupChapter){
      var primary=api.lookupChapter(study,result.records);
      var alternate=!result.records[0]?.source?.startsWith('Textus Receptus,')&&api.lookupKjvWitness?.(study);
      if(primary)verified=await primary;
      if(!current())return null;
      if(verified?.status!=='available'&&alternate){
        var witness=await alternate;
        if(witness){result=witness;verified=witness.alignment;}
      }
    }
    if(!current())return null;
    if(verified?.status!=='available'){
      var candidates=await Promise.all([api.lookupEdition?.(study,result.records),
        options.includeCorpus===false?null:api.lookupCorpus?.(study,result.records),
        options.includeCorpus!==false&&!result.records[0]?.source?.startsWith('Textus Receptus,')&&api.lookupScrivenerWitness?.(study)]);
      if(!current())return null;
      verified=candidates[0]||candidates[1];
      if(!verified&&candidates[2]){result=candidates[2];verified=result.alignment;}
    }
    return Object.assign({},result,{alignment:verified});
  }
  async function resolveVerse(study,result,options){
    options=options||{};
    var api=this,current=options.current||function(){return true;};
    if(!options.legacy&&packagePilotEnabled()){
      var packaged=await (new URLSearchParams(location.search).get('study-packages')==='123'?lookupChapterPackage(study,result):lookupCompactPackage(study,result));
      if(!current())return null;
      if(packaged!==undefined)return extendCatholic(study,packaged,options);
    }
    if(study.alignmentTextVerified){api.prepareCompletion?.(study);api.prefetchRoutedChapters?.(study);}
    result=await api.resolveBase(study,result,options);
    if(!result||!study.alignmentTextVerified)return result;
    var verified=result.alignment;
    for(var name of resolverStages){
      if(!current())return null;
      if(options.disabled?.includes(name))continue;
      var extra=await api[name]?.(study,result.records,verified);
      if(extra){result=extra;verified=extra.alignment;}
    }
    if(!current())return null;
    verified=api.refineKjv?.(study,result.records,verified)||verified;
    var review=await api.lookupKjvReview?.(study,result.records,verified);
    if(!current())return null;
    if(review){result=review;verified=review.alignment;}
    var webReview=await lookupWebReview(study,result.records);
    if(!current())return null;
    if(webReview){result=webReview;verified=webReview.alignment;}
    return extendCatholic(study,Object.assign({},result,{alignment:verified}),options);
  }

  return {createProvider:createProvider,extendCatholicVerse:extendCatholicVerse,lookupWebReview:lookupWebReview,decodeCompactPackage:decodeCompactPackage,packagePilotEnabled:packagePilotEnabled,verifyChapterPackage:verifyChapterPackage,packageWitness:packageWitness,validateChapterPackage:validateChapterPackage,packageProviderRevision:packageProviderRevision,resolverContract:resolverContract,resolveBase:resolveBase,resolveVerse:resolveVerse, matchingGroups:matchingGroups, wordSpans:wordSpans, lookupChapter:lookupChapter, lookupKjvWitness:lookupKjvWitness, lookupEdition:lookupEdition, lookupCorpus:lookupCorpus, lookupScrivenerWitness:lookupScrivenerWitness, lookupExtension:lookupExtension, lookupContinuation:lookupContinuation, lookupGrowth:lookupGrowth, lookupCompletion:lookupCompletion, lookupKjvExpansion:lookupKjvExpansion, lookupKjvAdvancement:lookupKjvAdvancement, lookupKjvConvergence:lookupKjvConvergence, lookupKjvCorpusCompletion:lookupKjvCorpusCompletion, lookupKjvAnchored:lookupKjvAnchored, lookupKjvMorphology:lookupKjvMorphology, lookupKjvPhrases:lookupKjvPhrases, lookupKjvResidual:lookupKjvResidual, lookupKjvScopes:lookupKjvScopes, prepareCompletion:prepareCompletion, hasReviewedVerse:hasReviewedVerse,
    lookupKjvScopeExpansion:lookupKjvScopeExpansion, lookupKjvReview:lookupKjvReview, reviewedHebrewWitness:reviewedHebrewWitness, prefetchRoutedChapters:prefetchRoutedChapters, refineKjv:refineKjv, contextualDefinition:contextualDefinition, contextualGrammar:contextualGrammar, contextualImplicit:contextualImplicit, contextualOwner:contextualOwner, lookupKjvContext:lookupKjvContext, lookup:createProvider(reviewedCatalog).lookup};
}));
