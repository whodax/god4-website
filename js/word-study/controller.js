/* ===== SCRIPTURE WORD STUDY CONTROLLER ===== */
var WordStudyController = (function createWordStudyController(){
  var activatingWord = null;
  var requestId = 0;
  var initialized = false;
  var alignmentReady;
  var fallbackAlignmentApi = {lookup:function(){ return {status:'unavailable',groups:[]}; }, matchingGroups:function(){ return []; }, wordSpans:function(){ return []; }};
  var readyAlignmentApi = fallbackAlignmentApi;
  var alignmentApi = fallbackAlignmentApi;
  var activeContext = null;
  var activeAlignment = {status:'unavailable', groups:[]};
  var floatingClose;
  var floatingClosePosition;

  function updateFloatingClose(){
    if(!floatingClose) return;
    var view = elements();
    if(view.panel.hidden || !view.panel.getClientRects().length){
      floatingClose.hidden = true;
      return;
    }
    var bounds = view.close.getBoundingClientRect();
    var panel = view.panel.getBoundingClientRect();
    var top = readerVisibleTop();
    floatingClose.hidden = document.activeElement !== floatingClose &&
      (panel.bottom <= top || panel.top >= window.innerHeight ||
       bounds.top >= top && bounds.bottom <= window.innerHeight);
    if(!floatingClose.hidden && floatingClosePosition){
      var right = document.documentElement.clientWidth - panel.right;
      var width = floatingClose.offsetWidth;
      var floatingTop = Math.min(top + 8, panel.bottom - floatingClose.offsetHeight);
      floatingClosePosition.setProperty('top', Math.max(8, Math.min(floatingTop, window.innerHeight - floatingClose.offsetHeight - 8)) + 'px');
      floatingClosePosition.setProperty('right', Math.max(12, right >= width + 24 ? right - width - 12 :
        document.documentElement.clientWidth - bounds.right) + 'px');
    }
  }

  function elements(){
    return {
      panel: document.getElementById('wordStudyPanel'),
      word: document.getElementById('wordStudyWord'),
      reference: document.getElementById('wordStudyReference'),
      partOfSpeech: document.getElementById('wordStudyPartOfSpeech'),
      verse: document.getElementById('wordStudyVerse'),
      definition: document.getElementById('wordStudyDefinition'),
      related: document.getElementById('wordStudyRelated'),
      source: document.getElementById('wordStudySource'),
      original: document.getElementById('wordStudyOriginalLanguage'),
      originalTokens: document.getElementById('wordStudyOriginalTokens'),
      originalDetails: document.getElementById('wordStudyOriginalDetails'),
      status: document.getElementById('wordStudyStatus'),
      close: document.getElementById('wordStudyClose')
    };
  }

  function setPanelState(state, context, result){
    var view = elements();
    if(!view.panel) return;
    view.panel.hidden = false;
    view.panel.setAttribute('data-word-study-state', state);
    view.word.textContent = context.displayWord;
    view.reference.textContent = context.bookName + ' ' + context.chapter + ':' + context.verse;
    view.partOfSpeech.textContent = state === 'available' && result.partOfSpeech ? result.partOfSpeech : '';
    if(view.verse.textContent !== context.verseText) view.verse.textContent = context.verseText;
    view.definition.textContent = state === 'loading' ? 'Looking up this word...' : state === 'available' ? result.definition : result.message;
    var webster = state === 'available' && typeof result.source === 'string' && result.source.startsWith('Webster');
    view.related.textContent = state === 'available' && Array.isArray(result.relatedWords) && result.relatedWords.length ?
      (webster ? 'Thesaurus suggestions: ' : 'Related words: ') + result.relatedWords.join(', ') : '';
    view.source.textContent = state === 'available' ? (webster ? 'Historical English dictionary · Webster’s Unabridged' : result.source || '') : '';
    if(state === 'available' && view.source.textContent.startsWith('Open English Wordnet')){
      var attribution = document.createElement('a');
      attribution.href = '/data/word-study/modern/NOTICE.txt';
      attribution.textContent = view.source.textContent;
      view.source.replaceChildren(attribution);
    }
    view.status.textContent = state === 'loading' ? 'Looking up ' + context.displayWord + '.' : 'Studying ' + context.displayWord + ', ' + context.bookName + ' ' + context.chapter + ':' + context.verse + '.';
    var heading = document.getElementById('wordStudyHeading');
    if(heading && document.activeElement === activatingWord) heading.focus();
    updateFloatingClose();
  }

  function clearOriginalLanguage(){
    var view = elements();
    if(!view.original) return;
    view.original.hidden = true;
    document.getElementById('wordStudyOriginalIntro').hidden = true;
    document.getElementById('wordStudyAlignmentStatus').textContent = 'Exact word alignment is unavailable. Original-language entries, when available, describe the whole verse.';
    view.originalTokens.textContent = '';
    view.originalDetails.textContent = '';
    view.originalDetails.hidden = true;
  }

  function displayLanguage(language){
    return language === 'hebrew' ? 'Hebrew' : language === 'aramaic' ? 'Aramaic' : language === 'greek' ? 'Greek' : language;
  }

  function highlightAlignment(selection){
    var view = elements();
    var groups = alignmentApi.matchingGroups(activeAlignment, selection);
    var spans = groups.flatMap(function(group){ return group.english; });
    function aligned(start, end){ return spans.some(function(span){ return start < span.end && end > span.start; }); }
    view.verse.querySelectorAll('[data-english-start]').forEach(function(element){
      var linked = aligned(Number(element.dataset.englishStart), Number(element.dataset.englishEnd));
      element.setAttribute('data-aligned', String(linked));
      if(element.getAttribute('role') === 'button') element.setAttribute('aria-pressed', String(linked));
    });
    var readerVerse = activatingWord && activatingWord.closest('.reader-verse');
    if(readerVerse) readerVerse.querySelectorAll('[data-word-study-start]').forEach(function(element){
      element.setAttribute('data-aligned', String(aligned(Number(element.getAttribute('data-word-study-start')), Number(element.getAttribute('data-word-study-end')))));
    });
    view.originalTokens.querySelectorAll('button').forEach(function(button){
      var linked = groups.some(function(group){ return group.original.includes(Number(button.getAttribute('data-original-language-token-index'))); });
      button.setAttribute('data-aligned', String(linked));
      if(linked) button.setAttribute('aria-description', 'Aligned with the highlighted English phrase.');
      else button.removeAttribute('aria-description');
    });
    var sources = [...new Set(groups.map(function(group){return (group.source || activeAlignment.source).title;}))];
    document.getElementById('wordStudyAlignmentStatus').textContent = groups.length ?
      'Verified phrase alignment: ' + sources.join(' / ') + '.' :
      'Exact word alignment is unavailable for this selection. Original-language entries, when available, describe the whole verse.';
  }

  function renderEnglishVerse(){
    var view = elements();
    var text = activeContext.verseText;
    var boundaries = new Set([0, text.length]);
    activeAlignment.groups.forEach(function(group){ group.english.forEach(function(span){ boundaries.add(span.start); boundaries.add(span.end); }); });
    var selection = {start:activeContext.englishStart, end:activeContext.englishEnd};
    if(Number.isInteger(selection.start) && selection.start >= 0 && selection.end > selection.start && selection.end <= text.length){ boundaries.add(selection.start); boundaries.add(selection.end); }
    var offsets = Array.from(boundaries).sort(function(left, right){ return left - right; });
    view.verse.textContent = '';
    offsets.slice(0, -1).forEach(function(start, index){
      var end = offsets[index + 1];
      var span = document.createElement('span');
      span.textContent = text.slice(start, end);
      span.dataset.englishStart = String(start);
      span.dataset.englishEnd = String(end);
      if(start < selection.end && end > selection.start) span.setAttribute('data-selected', 'true');
      if(span.textContent.trim() && alignmentApi.matchingGroups(activeAlignment, {start:start, end:end}).length){
        span.setAttribute('role', 'button');
        span.tabIndex = 0;
        span.setAttribute('aria-label', 'Identify aligned phrase ' + span.textContent.trim());
        span.setAttribute('aria-describedby', 'wordStudyAlignmentStatus');
      }
      view.verse.appendChild(span);
    });
    highlightAlignment(selection);
  }

  function visibleOriginalSurface(record){
    // WLC large-letter markup is source annotation, not part of the word.
    // Keep the original record unchanged for correspondence/fingerprint guards.
    return record.language==='hebrew'&&typeof record.surface==='string'?
      record.surface.replace(/<seg type="x-(?:large|small)">([^<>]*)<\/seg>/g,'$1'):record.surface;
  }

  function showOriginalDetails(record, selectedButton){
    var view = elements();
    var groups = alignmentApi.matchingGroups(activeAlignment, {tokenIndex:record.panelTokenIndex??record.tokenIndex});
    var phrases = groups.flatMap(function(group){
      return group.english.map(function(span){ return activeContext.verseText.slice(span.start, span.end).trim(); });
    });
    var details = Object.assign({}, record, {inThisVerse:[...new Set(phrases)].join(' … '), surface:visibleOriginalSurface(record), language:displayLanguage(record.language)});
    // The main G2316 sense appears in the XML derivation field and was dropped by the import.
    if(details.language === 'Greek' && details.strongsNumber === 'G2316' && details.definition === 'figuratively, a magistrate; by Hebraism, very'){
      details.definition = 'A deity, especially the supreme Divinity when used with the definite article. Figuratively, a magistrate; by Hebraism, very.';
    }
    var fields = [
      ['inThisVerse', 'In this verse'],
      ['adjacentReference', 'Original-language source reference'],
      ['surface', 'Surface'],
      ['language', 'Language'],
      ['lemma', 'Lemma'],
      ['transliteration', 'Transliteration'],
      ['pronunciation', 'Pronunciation'],
      ['strongsNumber', "Strong's number"],
      ['partOfSpeech', 'Part of speech'],
      ['morphology', 'Morphology'],
      ['definition', 'Lexical definition']
    ];
    view.originalDetails.textContent = '';
    fields.forEach(function(field){
      var value = details[field[0]];
      if(value === null || value === undefined || value === '') return;
      var label = document.createElement('dt');
      var detail = document.createElement('dd');
      label.textContent = field[1];
      detail.textContent = value;
      view.originalDetails.appendChild(label);
      view.originalDetails.appendChild(detail);
    });
    view.originalDetails.hidden = false;
    highlightAlignment({tokenIndex:record.panelTokenIndex??record.tokenIndex});
    view.originalTokens.querySelectorAll('button').forEach(function(button){ button.setAttribute('aria-pressed', button === selectedButton ? 'true' : 'false'); });
    keepStudyFocusVisible(selectedButton);
  }

  function keepStudyFocusVisible(selectedButton){
    var view = elements();
    var reader = document.getElementById('view-reader');
    var fullscreen = reader.classList.contains('reader-fullscreen');
    var surface = fullscreen ? reader : window;
    var position = function(){return fullscreen ? reader.scrollTop : window.scrollY;};
    var start = position();
    var revision = requestId;
    // Greek/Hebrew fonts can rewrap the token rows after their initial layout.
    var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function(){
      requestAnimationFrame(function(){
        if(revision !== requestId || view.panel.hidden || !selectedButton.isConnected ||
          document.activeElement !== selectedButton || !reader.classList.contains('active') ||
          reader.classList.contains('reader-fullscreen') !== fullscreen || position() !== start) return;
        if(typeof refreshReaderStickyOffsets === 'function') refreshReaderStickyOffsets();
        var token = selectedButton.getBoundingClientRect();
        var closing = selectedButton === view.close;
        var clearanceInset = closing ? 5 : 8;
        var top = readerVisibleTop() + clearanceInset;
        var bottom = window.innerHeight - clearanceInset;
        if(!closing && floatingClose && !floatingClose.hidden){
          var floating = floatingClose.getBoundingClientRect();
          if(token.left < floating.right && token.right > floating.left) top = Math.max(top, floating.bottom + clearanceInset);
        }
        var clearance = token.top < top ? token.top - top : token.bottom > bottom ? token.bottom - bottom : 0;
        if(clearance) surface.scrollBy({top:clearance<0?Math.floor(clearance):Math.ceil(clearance),behavior:'instant'});
      });
    });
  }

  function renderOriginalLanguage(result, verifiedAlignment){
    var view = elements();
    clearOriginalLanguage();
    if(!view.original || !result || result.status !== 'available' || !Array.isArray(result.records) || !result.records.length) return;
    view.original.hidden = false;
    var rightToLeft = result.records.some(function(record){ return record.language === 'hebrew' || record.language === 'aramaic'; });
    var intro = document.getElementById('wordStudyOriginalIntro');
    intro.querySelector('.word-study-original-note').textContent = rightToLeft ?
      'Original-language words in this verse. Read from right to left.' :
      result.records[0].source?.startsWith('Scrivener 1894') ?
        'Greek words from the Scrivener 1894 Textus Receptus.' :
      result.records[0].source?.startsWith('Textus Receptus,') ?
        'Greek words from the Textus Receptus.' : 'Original-language words in this verse';
    var adjacent = [...new Set(result.records.map(function(record){return record.adjacentReference;}).filter(Boolean))];
    if(adjacent.length) intro.querySelector('.word-study-original-note').textContent +=
      ' Includes corresponding '+[...new Set(result.records.filter(record=>record.adjacentReference).map(record=>displayLanguage(record.language)))].join(' and ')+' words from '+adjacent.join(', ')+'.';
    if(result.records.some(record=>record.sameVerseAlternate))
      intro.querySelector('.word-study-original-note').textContent +=
        ' Includes an alternate clause from the Scrivener 1894 Textus Receptus.';
    var hebrewAlternate = result.records.find(record=>record.hebrewAlternate);
    if(hebrewAlternate)
      intro.querySelector('.word-study-original-note').textContent +=
        ' Includes an alternate '+displayLanguage(hebrewAlternate.language)+' reading from the '+hebrewAlternate.source+'.';
    intro.hidden = false;
    view.originalTokens.setAttribute('dir', rightToLeft ? 'rtl' : 'ltr');
    result.records.forEach(function(record){
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'word-study-original-token';
      button.textContent = visibleOriginalSurface(record);
      button.setAttribute('aria-label', 'Original-language token ' + visibleOriginalSurface(record) + ', ' + displayLanguage(record.language) + ', token ' + ((record.sourceTokenIndex ?? record.tokenIndex) + 1) + (record.adjacentReference ? ' at '+record.adjacentReference : '') + (record.sameVerseAlternate ? ', Scrivener 1894 alternate clause' : '') + (record.hebrewAlternate ? ', alternate reading from the '+record.source : ''));
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-describedby', 'wordStudyAlignmentStatus');
      button.setAttribute('data-original-language-token-index', String(record.panelTokenIndex??record.tokenIndex));
      button.setAttribute('lang', record.language === 'hebrew' ? 'he' : record.language === 'aramaic' ? 'arc' : 'grc');
      button.__originalLanguageRecord = record;
      view.originalTokens.appendChild(button);
    });
    activeAlignment = activeContext.alignmentTextVerified ?
      (verifiedAlignment || alignmentApi.lookup(activeContext, result.records)) : {status:'unavailable',groups:[]};
    renderEnglishVerse();
  }

  function contextWithAlignment(word, context){
    alignmentApi = readyAlignmentApi;
    var englishWords = alignmentApi.wordSpans(word.closest('.reader-verse'));
    var verified = englishWords.includes(word);
    return Object.assign({}, context, {
      alignmentTextVerified:verified,
      englishStart:verified ? Number(word.getAttribute('data-word-study-start')) : null,
      englishEnd:verified ? Number(word.getAttribute('data-word-study-end')) : null
    });
  }

  function inspectingOriginalLanguage(){
    var view = elements();
    return !view.originalDetails.hidden || view.originalTokens.contains(document.activeElement);
  }

  function openFromWord(word, context, isCurrent){
    if(!word || !word.isConnected || !context || (isCurrent && !isCurrent())) return;
    context = contextWithAlignment(word, context);
    activatingWord = word;
    activeContext = context;
    activeAlignment = {status:'unavailable', groups:[]};
    var activeRequest = ++requestId;
    var contextualDefinition = false;
    var originalRenderedProvisionally = false;
    function current(){ return activeRequest === requestId && word.isConnected && (!isCurrent || isCurrent()); }
    if(context.translationId==='kjv') loadAlignment().then(function(){
      if(!current()||readyAlignmentApi===fallbackAlignmentApi) return;
      if(alignmentApi!==readyAlignmentApi) activeContext=contextWithAlignment(word,activeContext);
      if(activeContext.alignmentTextVerified) alignmentApi.prepareCompletion?.(activeContext);
    });
    clearOriginalLanguage();
    setPanelState('loading', context, {});
    renderEnglishVerse();
    WordStudyProvider.lookup(context).then(function(result){
      if(!current() || contextualDefinition) return;
      setPanelState(result.status, context, result);
    }).catch(function(){
      if(!current() || contextualDefinition) return;
      setPanelState('unavailable', context, { message: 'Definition not available yet.' });
    });
    if(typeof OriginalLanguageWordStudyProvider !== 'undefined' && typeof OriginalLanguageWordStudyProvider.lookupVerse === 'function'){
      OriginalLanguageWordStudyProvider.lookupVerse(context).then(async function(result){
        if(!current()) return;
        if(readyAlignmentApi===fallbackAlignmentApi){
          // Native entries remain usable while optional alignment loads.
          renderOriginalLanguage(result);
          originalRenderedProvisionally = true;
          await loadAlignment();
          // Leave a native entry that the reader is inspecting in place.
          if(!current() || readyAlignmentApi===fallbackAlignmentApi || inspectingOriginalLanguage()) return;
        }
        if(alignmentApi !== readyAlignmentApi) activeContext = contextWithAlignment(word, activeContext);
        var study = activeContext;
        if(study.alignmentTextVerified) alignmentApi.prefetchRoutedChapters?.(study);
        var verified = study.alignmentTextVerified && alignmentApi.lookup(study, result.records);
        if(study.alignmentTextVerified && verified?.status !== 'available' && alignmentApi.lookupChapter){
          var primary = alignmentApi.lookupChapter(study, result.records);
          var alternate = !result.records[0]?.source?.startsWith('Textus Receptus,') && alignmentApi.lookupKjvWitness?.(study);
          if(primary) verified = await primary;
          if(verified?.status !== 'available' && alternate){
            var witness = await alternate;
            if(witness){
              result = witness;
              verified = witness.alignment;
            }
          }
        }
        if(!current()) return;
        if(study.alignmentTextVerified && verified?.status !== 'available'){
          var candidates = await Promise.all([
            alignmentApi.lookupEdition?.(study,result.records),
            alignmentApi.lookupCorpus?.(study,result.records),
            !result.records[0]?.source?.startsWith('Textus Receptus,') && alignmentApi.lookupScrivenerWitness?.(study)
          ]);
          verified = candidates[0] || candidates[1];
          if(!verified && candidates[2]){
            result=candidates[2];
            verified=result.alignment;
          }
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupExtension){
          var supplemental = await alignmentApi.lookupExtension(study,result.records,verified);
          if(supplemental){
            result=supplemental;
            verified=supplemental.alignment;
          }
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupContinuation){
          var continuation=await alignmentApi.lookupContinuation(study,result.records,verified);
          if(continuation){result=continuation;verified=continuation.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupGrowth){
          var growth=await alignmentApi.lookupGrowth(study,result.records,verified);
          if(growth){result=growth;verified=growth.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupCompletion){
          var completion=await alignmentApi.lookupCompletion(study,result.records,verified);
          if(completion){result=completion;verified=completion.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvExpansion){
          var kjvExpansion=await alignmentApi.lookupKjvExpansion(study,result.records,verified);
          if(kjvExpansion){result=kjvExpansion;verified=kjvExpansion.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvAdvancement){
          var advancement=await alignmentApi.lookupKjvAdvancement(study,result.records,verified);
          if(advancement){result=advancement;verified=advancement.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvConvergence){
          var convergence=await alignmentApi.lookupKjvConvergence(study,result.records,verified);
          if(convergence){result=convergence;verified=convergence.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvCorpusCompletion){
          var completion=await alignmentApi.lookupKjvCorpusCompletion(study,result.records,verified);
          if(completion){result=completion;verified=completion.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvAnchored){
          var anchored=await alignmentApi.lookupKjvAnchored(study,result.records,verified);
          if(anchored){result=anchored;verified=anchored.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvMorphology){
          var morphological=await alignmentApi.lookupKjvMorphology(study,result.records,verified);
          if(morphological){result=morphological;verified=morphological.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvPhrases){
          var phrase=await alignmentApi.lookupKjvPhrases(study,result.records,verified);
          if(phrase){result=phrase;verified=phrase.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvResidual){
          var residual=await alignmentApi.lookupKjvResidual(study,result.records,verified);
          if(residual){result=residual;verified=residual.alignment;}
        }
        if(!current()) return;
        if(study.alignmentTextVerified && alignmentApi.lookupKjvScopes){
          var scopes=await alignmentApi.lookupKjvScopes(study,result.records,verified);
          if(scopes){result=scopes;verified=scopes.alignment;}
        }
        if(study.alignmentTextVerified && alignmentApi.lookupKjvScopeExpansion){
          var scopeExpansion=await alignmentApi.lookupKjvScopeExpansion(study,result.records,verified);
          if(scopeExpansion){result=scopeExpansion;verified=scopeExpansion.alignment;}
        }
        if(!current() || originalRenderedProvisionally && inspectingOriginalLanguage()) return;
        if(study.alignmentTextVerified) verified=alignmentApi.refineKjv?.(study,result.records,verified)||verified;
        if(study.alignmentTextVerified&&alignmentApi.lookupKjvReview){
          var review=await alignmentApi.lookupKjvReview(study,result.records,verified);
          if(review){result=review;verified=review.alignment;}
        }
        if(!current() || originalRenderedProvisionally && inspectingOriginalLanguage()) return;
        renderOriginalLanguage(result, verified);
        var definition = alignmentApi.contextualDefinition?.(study,result.records,activeAlignment)||
          alignmentApi.contextualGrammar?.(study,result.records,activeAlignment)||
          alignmentApi.contextualImplicit?.(study,result.records,activeAlignment);
        if(definition){
          contextualDefinition = true;
          setPanelState('available',study,definition);
        }else{
          alignmentApi.lookupKjvContext?.(study,result.records,activeAlignment)?.then(function(contextual){
            if(!current()||!contextual)return;
            contextualDefinition = true;
            setPanelState('available',study,contextual);
          }).catch(function(){});
        }
      }).catch(function(){
        if(current() && !originalRenderedProvisionally) clearOriginalLanguage();
      });
    }
  }

  function invalidate(){
    requestId++;
    var readerVerse = activatingWord && activatingWord.closest('.reader-verse');
    if(readerVerse) readerVerse.querySelectorAll('[data-aligned]').forEach(function(element){ element.removeAttribute('data-aligned'); });
    activeContext = null;
    activeAlignment = {status:'unavailable', groups:[]};
    activatingWord = null;
    var panel = elements().panel;
    if(panel) panel.hidden = true;
    clearOriginalLanguage();
  }

  function close(){
    var panel = elements().panel;
    if(!panel || panel.hidden) return;
    var word = activatingWord;
    invalidate();
    if(word && document.contains(word)) word.focus();
  }

  function loadAlignment(){
    if(alignmentReady) return alignmentReady;
    function available(){
      return window.WordStudyAlignment && ['lookup','matchingGroups','wordSpans'].every(function(name){ return typeof window.WordStudyAlignment[name] === 'function'; });
    }
    alignmentReady = new Promise(function(resolve){
      if(available()){
        readyAlignmentApi = window.WordStudyAlignment;
        resolve();
        return;
      }
      var script = document.createElement('script');
      var settled = false;
      var timeout = setTimeout(function(){ finish(false); }, 3000);
      function finish(loaded){
        if(settled) return;
        settled = true;
        clearTimeout(timeout);
        script.onload = script.onerror = null;
        if(loaded && available()) readyAlignmentApi = window.WordStudyAlignment;
        else script.remove();
        resolve();
      }
      script.src = '/js/word-study/alignment.js';
      script.onerror = function(){ finish(false); };
      script.onload = function(){ finish(true); };
      try { document.head.appendChild(script); } catch(error){ finish(false); }
    });
    return alignmentReady;
  }

  function initialize(){
    loadAlignment();
    if(initialized) return;
    initialized = true;
    var verse = document.getElementById('wordStudyVerse');
    function selectEnglish(event){
      var selected = event.target.closest('[data-english-start][role="button"]');
      if(!selected || !verse.contains(selected)) return;
      if(event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      highlightAlignment({start:Number(selected.dataset.englishStart), end:Number(selected.dataset.englishEnd)});
    }
    verse.addEventListener('click', selectEnglish);
    verse.addEventListener('keydown', selectEnglish);
    var originalTokens = document.getElementById('wordStudyOriginalTokens');
    if(originalTokens) originalTokens.addEventListener('focusin', function(event){
      var button = event.target.closest('[data-original-language-token-index]');
      if(button && originalTokens.contains(button)) keepStudyFocusVisible(button);
    });
    var closeButton = elements().close;
    if(closeButton){
      closeButton.addEventListener('focus', function(){ keepStudyFocusVisible(closeButton); });
      floatingClose = document.createElement('button');
      floatingClose.type = 'button';
      floatingClose.className = 'word-study-floating-close';
      floatingClose.textContent = 'Close';
      floatingClose.setAttribute('aria-label', 'Close Word Study panel');
      floatingClose.hidden = true;
      var sheet = Array.from(document.styleSheets).find(function(candidate){
        return candidate.href && /\/css\/companion\.css(?:\?|$)/.test(candidate.href);
      });
      if(sheet){
        var ruleIndex = sheet.insertRule('.word-study-floating-close {}', sheet.cssRules.length);
        floatingClosePosition = sheet.cssRules[ruleIndex].style;
      }
      floatingClose.addEventListener('click', function(){ closeButton.click(); });
      elements().panel.appendChild(floatingClose);
      window.addEventListener('scroll', updateFloatingClose, {capture:true, passive:true});
      window.addEventListener('resize', updateFloatingClose);
    }
    if(originalTokens) originalTokens.addEventListener('click', function(event){
      var button = event.target.closest('[data-original-language-token-index]');
      if(button && originalTokens.contains(button)) showOriginalDetails(button.__originalLanguageRecord, button);
    });
  }

  return { initialize: initialize, openFromWord: openFromWord, close: close, invalidate: invalidate };
}());
