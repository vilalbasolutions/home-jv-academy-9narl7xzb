/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// ─── Segurança de conteúdo: sanitização server-side ───────────────────────
///
/// CORREÇÃO 3 (b/c): hook de gravação de `free_contents` (artigo rico) e
/// `content_comments` (comentário de visitante).
///   • free_contents.article  → remove <script>, iframes que não sejam
///     youtube.com/embed ou player.vimeo.com, atributos on* (onload,
///     onerror, ...) e URLs javascript: — grava já sanitizado.
///   • content_comments.*     → texto puro (strip de TODAS as tags HTML)
///     em author_name, message e official_reply.
///
/// Toda a lógica vive DENTRO dos callbacks (limitação do JSVM — as funções
/// de sanitização são redefinidas em cada callback).

// ── free_contents: grava o artigo já sanitizado ─────────────────────────────
onRecordCreateRequest((e) => {
  // Sanitização de HTML rico (substituições encadeadas — o JSVM não tem DOM):
  //   1. remove <script>…</script> inteiros (inclusive com atributos);
  //   2. remove <style> (CSS pode conter expression()/url(javascript:));
  //   3. remove <iframe> cujo src NÃO seja youtube.com/embed ou player.vimeo.com;
  //   4. remove qualquer atributo on* (onload, onerror, onmouseover, …);
  //   5. neutraliza URLs javascript:/vbscript:/data:text/html.
  const sanitizeRichHtml = function (raw) {
    let html = String(raw || '')

    // 1. Bloco <script> completo (com ou sem fechamento)
    html = html.replace(/<script[\s\S]*?<\/script\s*>/gi, '')
    html = html.replace(/<script[^>]*>/gi, '')
    html = html.replace(/<\/script\s*>/gi, '')

    // 2. <style>
    html = html.replace(/<style[\s\S]*?<\/style\s*>/gi, '')

    // 3. iframes só do YouTube (embed) e Vimeo (player) — o resto some inteiro.
    //    Repetido N vezes porque cada pass consome abertura e fechamento.
    for (let pass = 0; pass < 5; pass++) {
      const before = html
      html = html.replace(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, function (match) {
        const src = /src\s*=\s*["']([^"']*)["']/i.exec(match)
        const url = src ? src[1].toLowerCase() : ''
        if (
          url.indexOf('https://www.youtube.com/embed/') === 0 ||
          url.indexOf('https://youtube.com/embed/') === 0 ||
          url.indexOf('https://www.youtube-nocookie.com/embed/') === 0 ||
          url.indexOf('https://player.vimeo.com/video/') === 0
        ) {
          return match
        }
        return ''
      })
      html = html.replace(/<iframe\b[^>]*>/gi, '') // iframe aberto sem fechar
      html = html.replace(/<\/iframe\s*>/gi, '')
      if (html === before) break
    }

    // 4. Atributos on* — onload=, onerror=, onclick=, … (aspas duplas/simples/sem)
    let previous = ''
    while (previous !== html) {
      previous = html
      html = html.replace(/\son[a-z-]+\s*=\s*"[^"]*"/gi, '')
      html = html.replace(/\son[a-z-]+\s*=\s*'[^']*'/gi, '')
      html = html.replace(/\son[a-z-]+\s*=\s*[^\s>]+/gi, '')
    }

    // 5. URLs javascript:/vbscript:/data:text/html em src/href/poster/action
    previous = ''
    while (previous !== html) {
      previous = html
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]*)/gi,
        ' $1="#"',
      )
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*vbscript:[^"]*"|'\s*vbscript:[^']*'|vbscript:[^\s>]*)/gi,
        ' $1="#"',
      )
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*data:text\/html[^"]*"|'\s*data:text\/html[^']*'|data:text\/html[^\s>]*)/gi,
        ' $1="#"',
      )
      // dentro de CSS inline: url(javascript:...) e expression(...)
      html = html.replace(/url\s*\(\s*(['"]?)\s*(javascript|vbscript):[^)]*\)/gi, 'none')
      html = html.replace(/expression\s*\(/gi, 'void(')
    }

    return html
  }

  // Strip total de tags → texto puro
  const stripAllTags = function (raw) {
    let text = String(raw || '')
    let previous = ''
    while (previous !== text) {
      previous = text
      text = text.replace(/<[^>]*>/g, '')
    }
    return text.trim()
  }

  const article = e.record.getString('article')
  if (article) {
    e.record.set('article', sanitizeRichHtml(article))
  }
  const summary = e.record.getString('summary')
  if (summary) {
    e.record.set('summary', stripAllTags(summary))
  }
  e.next()
}, 'free_contents')

onRecordUpdateRequest((e) => {
  // Mesmas funções, redefinidas dentro deste callback (JSVM)
  const sanitizeRichHtml = function (raw) {
    let html = String(raw || '')
    html = html.replace(/<script[\s\S]*?<\/script\s*>/gi, '')
    html = html.replace(/<script[^>]*>/gi, '')
    html = html.replace(/<\/script\s*>/gi, '')
    html = html.replace(/<style[\s\S]*?<\/style\s*>/gi, '')
    for (let pass = 0; pass < 5; pass++) {
      const before = html
      html = html.replace(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, function (match) {
        const src = /src\s*=\s*["']([^"']*)["']/i.exec(match)
        const url = src ? src[1].toLowerCase() : ''
        if (
          url.indexOf('https://www.youtube.com/embed/') === 0 ||
          url.indexOf('https://youtube.com/embed/') === 0 ||
          url.indexOf('https://www.youtube-nocookie.com/embed/') === 0 ||
          url.indexOf('https://player.vimeo.com/video/') === 0
        ) {
          return match
        }
        return ''
      })
      html = html.replace(/<iframe\b[^>]*>/gi, '')
      html = html.replace(/<\/iframe\s*>/gi, '')
      if (html === before) break
    }
    let previous = ''
    while (previous !== html) {
      previous = html
      html = html.replace(/\son[a-z-]+\s*=\s*"[^"]*"/gi, '')
      html = html.replace(/\son[a-z-]+\s*=\s*'[^']*'/gi, '')
      html = html.replace(/\son[a-z-]+\s*=\s*[^\s>]+/gi, '')
    }
    previous = ''
    while (previous !== html) {
      previous = html
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]*)/gi,
        ' $1="#"',
      )
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*vbscript:[^"]*"|'\s*vbscript:[^']*'|vbscript:[^\s>]*)/gi,
        ' $1="#"',
      )
      html = html.replace(
        /\s(src|href|poster|action|background)\s*=\s*("\s*data:text\/html[^"]*"|'\s*data:text\/html[^']*'|data:text\/html[^\s>]*)/gi,
        ' $1="#"',
      )
      html = html.replace(/url\s*\(\s*(['"]?)\s*(javascript|vbscript):[^)]*\)/gi, 'none')
      html = html.replace(/expression\s*\(/gi, 'void(')
    }
    return html
  }

  const stripAllTags = function (raw) {
    let text = String(raw || '')
    let previous = ''
    while (previous !== text) {
      previous = text
      text = text.replace(/<[^>]*>/g, '')
    }
    return text.trim()
  }

  const article = e.record.getString('article')
  if (article) {
    e.record.set('article', sanitizeRichHtml(article))
  }
  const summary = e.record.getString('summary')
  if (summary) {
    e.record.set('summary', stripAllTags(summary))
  }
  e.next()
}, 'free_contents')

// ── content_comments: grava como TEXTO PURO ────────────────────────────────
onRecordCreateRequest((e) => {
  const stripAllTags = function (raw) {
    let text = String(raw || '')
    let previous = ''
    while (previous !== text) {
      previous = text
      text = text.replace(/<[^>]*>/g, '')
    }
    return text.trim()
  }

  e.record.set('author_name', stripAllTags(e.record.getString('author_name')))
  e.record.set('message', stripAllTags(e.record.getString('message')))
  const reply = e.record.getString('official_reply')
  if (reply) {
    e.record.set('official_reply', stripAllTags(reply))
  }
  e.next()
}, 'content_comments')

onRecordUpdateRequest((e) => {
  const stripAllTags = function (raw) {
    let text = String(raw || '')
    let previous = ''
    while (previous !== text) {
      previous = text
      text = text.replace(/<[^>]*>/g, '')
    }
    return text.trim()
  }

  const reply = e.record.getString('official_reply')
  if (reply) {
    e.record.set('official_reply', stripAllTags(reply))
  }
  e.next()
}, 'content_comments')
