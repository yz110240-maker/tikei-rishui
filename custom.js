// תוספות למערכת תיקי הרישוי:
// התראות בדשבורד, מצב המחלקות בכל תיק, והודעות וואטסאפ מוכנות ללקוח, למי שמתקן ולמי שמביא מסמך.
(function () {
  const L = window.LazyApp;
  if (!L) return;
  const h = L.helpers;
  const STUCK_DAYS = 14;
  const EXPIRY_DAYS = 60;

  const rows = id => h.rows[id] || [];
  const byId = (id, rid) => rows(id).find(r => r.id === rid);
  const phoneOf = cid => { const c = byId('contacts', cid); return c && c.phone ? c.phone : ''; };
  const nameOf = cid => { const c = byId('contacts', cid); return c ? c.name : ''; };
  const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
  const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric' }); };
  const fmtTime = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); };
  const wa = (phone, text) => `https://wa.me/${h.intl(phone)}?text=${encodeURIComponent(text)}`;
  const deptsOf = pid => rows('departments').filter(d => d.project === pid);
  const missingDocs = deptIds => rows('documents').filter(m => deptIds.includes(m.department) && m.status === 'חסר');
  const sign = () => `\n\n${h.settings.owner || 'יהודה'} · יהודה זיכרמן, הפרויקטור שלך לרישוי ואישורים`;

  // ---------- התראות בדשבורד ----------
  L.home(() => {
    const pt = h.table('projects');
    const sf = h.statusField(pt);
    const open = rows('projects').filter(p => !h.isDone(sf, p.status));
    const alerts = [];
    for (const p of open) {
      if (p.due && h.dayDiff(p.due) < 0) alerts.push({ p, tag: 'באיחור', text: `היעד לסיום עבר (${h.relDay(p.due)})`, tone: 'red' });
      else {
        const last = new Date(p.updated_at || p.created_at);
        const idle = Math.floor((Date.now() - last) / 864e5);
        if (idle >= STUCK_DAYS) alerts.push({ p, tag: 'תקוע', text: `בלי עדכון ${idle} ימים`, tone: 'orange' });
      }
      if (p.permit_expiry) {
        const left = h.dayDiff(p.permit_expiry);
        if (left <= EXPIRY_DAYS) alerts.push({ p, tag: 'היתר', text: left < 0 ? 'תוקף ההיתר פג' : `תוקף ההיתר נגמר בעוד ${left} ימים`, tone: left < 0 ? 'red' : 'yellow' });
      }
    }
    if (!alerts.length) return '';
    return `<section class="section"><div class="section__head"><h2>דורש תשומת לב (${alerts.length})</h2></div>
      <div class="list">${alerts.map(a => `<a class="item" href="#/t/projects/${h.esc(a.p.id)}">
        <span class="item__main"><b>${h.esc(a.p.name)}</b><small>${h.esc(a.text)}</small></span>
        <span class="item__end"><span class="status" style="--c:var(--c-${a.tone})">${h.esc(a.tag)}</span></span></a>`).join('')}</div></section>`;
  });

  // ---------- תיק: מצב המחלקות ומה חסר ----------
  L.detail('projects', p => {
    const dt = h.table('departments');
    const dsf = h.statusField(dt);
    const depts = deptsOf(p.id);
    const done = depts.filter(d => h.isDone(dsf, d.status)).length;
    const missing = missingDocs(depts.map(d => d.id));
    const pct = depts.length ? Math.round((done / depts.length) * 100) : 0;
    return `<section class="card set">
        <h3>אישורי מחלקות: ${done} מתוך ${depts.length}</h3>
        <div style="height:10px;border-radius:99px;background:var(--line, rgb(127 127 127 / .2));overflow:hidden;margin:6px 0 14px" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="התקדמות">
          <div style="height:100%;width:${pct}%;background:var(--accent)"></div></div>
        ${depts.length ? `<div class="list">${depts.map(d => {
          const miss = missingDocs([d.id]).length;
          const extra = [miss ? `${miss} מסמכים חסרים` : '', d.next_visit && h.dayDiff(d.next_visit) >= 0 ? `ביקור ${h.relDay(d.next_visit)}` : '', d.status === 'ביקורת חוזרת' && d.fixer_role ? `מתקן: ${d.fixer_role}` : ''].filter(Boolean).join(' · ');
          return `<a class="item" href="#/t/departments/${h.esc(d.id)}"><span class="item__main"><b>${h.esc(d.dept)}</b>${extra ? `<small>${h.esc(extra)}</small>` : ''}</span><span class="item__end">${h.statusChip(dsf, d.status)}</span></a>`;
        }).join('')}</div>` : `<p class="muted">עוד לא נוספו מחלקות לתיק הזה. בלחיצה אחת נפתחת כל רשימת הדרישות לטופס 4: 6 מחלקות וכל המסמכים שכל אחת צריכה.</p>
          ${mayEdit() ? `<div class="btn-row" style="margin-top:12px"><button class="btn btn--primary" data-cact="checklist" data-arg="${h.esc(p.id)}">${h.icon('list')}פתיחת רשימת הדרישות לטופס 4</button></div>` : ''}`}
        <div class="btn-row" style="margin-top:12px"><a class="btn btn--ghost btn--sm" href="#/t/departments/new?project=${encodeURIComponent(p.id)}">+ הוספת מחלקה</a></div>
      </section>
      ${missing.length ? `<section class="section"><div class="section__head"><h2>מסמכים חסרים בתיק (${missing.length})</h2></div>
        ${depts.filter(d => missing.some(m => m.department === d.id)).map(d => { const ms = missing.filter(m => m.department === d.id); return `<details class="card set miss-group"><summary><b>${h.esc(d.dept)}</b><span class="status" style="--c:var(--c-red)">${ms.length} חסרים</span></summary>
          <div class="list" style="margin-top:10px">${h.sortRows(h.table('documents'), ms).map(m => h.itemHtml(h.table('documents'), m)).join('')}</div></details>`; }).join('')}</section>` : ''}`;
  });

  // ---------- וואטסאפ: עדכון ללקוח ----------
  L.actions('projects', p => {
    const phone = phoneOf(p.client);
    if (!phone) return [];
    const dsf = h.statusField(h.table('departments'));
    const depts = deptsOf(p.id);
    const missing = missingDocs(depts.map(d => d.id));
    const lines = depts.map(d => `• ${d.dept}: ${d.status || 'לא התחיל'}${d.next_visit && h.dayDiff(d.next_visit) >= 0 ? ` (ביקור ${fmtDate(d.next_visit)} ב-${fmtTime(d.next_visit)})` : ''}`);
    const done = depts.filter(d => h.isDone(dsf, d.status)).length;
    let text = `שלום ${firstName(nameOf(p.client))},\nעדכון על ${p.name}${p.kind ? ` (${p.kind})` : ''}:\nהשלב עכשיו: ${p.status}.\nאושרו ${done} מתוך ${depts.length} מחלקות.`;
    if (lines.length) text += `\n\n${lines.join('\n')}`;
    if (missing.length) text += `\n\nמה עוד חסר כדי להתקדם:\n${missing.map(m => `• ${m.name}${m.from_role ? ` (${m.from_role})` : ''}`).join('\n')}`;
    text += sign();
    return [{ label: 'עדכון ללקוח', href: wa(phone, text), wa: true }];
  });

  // ---------- וואטסאפ: רשימת תיקונים למי שמתקן ----------
  L.actions('departments', d => {
    const phone = phoneOf(d.fixer);
    if (!phone || !d.fixes) return [];
    const p = byId('projects', d.project);
    let text = `שלום ${firstName(nameOf(d.fixer))},\nבסיור של ${d.dept} ב${p ? p.name : 'פרויקט'} התבקשו התיקונים הבאים:\n${String(d.fixes).split(/[,\n]+/).map(s => s.trim()).filter(Boolean).map(s => `• ${s}`).join('\n')}`;
    if (d.next_visit) text += `\n\nהביקורת החוזרת נקבעה ל${fmtDate(d.next_visit)} ב-${fmtTime(d.next_visit)}. חשוב שהכל יהיה מוכן לפני כן.`;
    text += `\nתעדכן אותי כשזה בוצע, תודה.` + sign();
    return [{ label: 'רשימת תיקונים', href: wa(phone, text), wa: true }];
  });

  // ---------- וואטסאפ: בקשת מסמך ----------
  L.actions('documents', m => {
    const phone = phoneOf(m.from);
    if (!phone || m.status !== 'חסר') return [];
    const d = byId('departments', m.department);
    const p = d ? byId('projects', d.project) : null;
    let text = `שלום ${firstName(nameOf(m.from))},\nכדי להתקדם מול ${d ? d.dept : 'המחלקה'}${p ? ` ב${p.name}` : ''}, חסר לנו: ${m.name}.`;
    if (m.due) text += `\nנשמח לקבל עד ${fmtDate(m.due)}.`;
    text += sign();
    return [{ label: 'בקשת המסמך', href: wa(phone, text), wa: true }];
  });

  // ---------- קבצים: מסמך שהועלה יוצא מרשימת החסרים ----------
  L.beforeSave('documents', row => {
    if (row.file && (!row.status || row.status === 'חסר')) row.status = 'התקבל אצלנו';
  });

  // ---------- שליחת דוגמה ----------
  async function shareTemplate(tpl, phone, greetName, docName) {
    if (!tpl) return;
    if (!tpl.file) { h.toast('לדוגמה הזו עוד לא הועלה קובץ. מעלים אותו פעם אחת, וזהו.'); location.hash = `#/t/templates/${tpl.id}/edit`; return; }
    let text = `${greetName ? `שלום ${firstName(greetName)},\n` : ''}מצרף דוגמה ל${docName || tpl.name}, כדי שיהיה ברור מה צריך.`;
    if (tpl.tips) text += `\nחשוב שיהיה: ${tpl.tips}`;
    text += sign();
    let file = null;
    try { file = await h.getFile(tpl.file); } catch { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text });
      return;
    }
    // במחשב בלי שיתוף קבצים: מורידים את הקובץ ופותחים וואטסאפ עם ההודעה, ומצרפים ידנית
    const fv = h.parseFile(tpl.file);
    const a = document.createElement('a');
    a.href = file ? URL.createObjectURL(file) : fv.url; a.download = fv.name; a.click();
    if (file) setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    window.open(phone ? wa(phone, text) : `https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    h.toast('הקובץ ירד למחשב. גרור אותו לשיחה בוואטסאפ');
  }
  L.act('share-doc-template', async id => {
    const m = h.rows.documents.find(x => x.id === id);
    if (!m) return;
    const tpl = byId('templates', m.template);
    let cid = m.from;
    if (!phoneOf(cid)) { const d = byId('departments', m.department); const p = d ? byId('projects', d.project) : null; cid = p ? p.client : ''; }
    await shareTemplate(tpl, phoneOf(cid), nameOf(cid), m.name);
  });
  L.act('share-template', async id => shareTemplate(byId('templates', id), '', '', ''));
  L.actions('documents', m => (m.template && byId('templates', m.template) ? [{ label: 'שליחת דוגמה', act: 'share-doc-template', arg: m.id, icon: 'file', wa: true }] : []));
  L.actions('templates', t => (t.file ? [{ label: 'שליחת הדוגמה', act: 'share-template', arg: t.id, icon: 'chat', wa: true }] : []));

  // ---------- רשימת הדרישות לטופס 4: יוצרת את כל המחלקות והמסמכים החסרים בתיק ----------
  const mayEdit = () => { const u = currentMember(); return !u || Boolean(u.can_edit); };
  const groups = () => (window.BLUEPRINT.seed && window.BLUEPRINT.seed.groups) || [];
  const checklistOf = dept => (h.allRows.templates || []).filter(t => t.checklist && t.dept === dept);
  async function addChecklist(projectId, onlyDept) {
    const all = h.allRows;
    let newD = 0, newM = 0;
    for (const g of onlyDept ? [onlyDept] : groups()) {
      const items = checklistOf(g);
      if (!items.length) continue;
      let d = (all.departments || []).find(x => x.project === projectId && x.dept === g);
      if (!d) { d = await h.save('departments', { project: projectId, dept: g, status: 'חסרים מסמכים' }); newD++; }
      for (const t of items) {
        if ((all.documents || []).some(m => m.department === d.id && (m.template === t.id || m.name === t.name))) continue;
        await h.save('documents', { name: t.name, department: d.id, template: t.id, status: 'חסר', from_role: t.from_role || '' });
        newM++;
      }
    }
    h.render();
    h.toast(newM ? `נוספו ${newM} מסמכים לבדיקה${newD ? `, ב-${newD} מחלקות` : ''}` : 'כל המסמכים הנדרשים כבר ברשימה');
  }
  L.act('checklist', id => addChecklist(id));
  L.act('checklist-dept', id => { const d = byId('departments', id); return d ? addChecklist(d.project, d.dept) : null; });
  L.actions('projects', p => (mayEdit() ? [{ label: 'רשימת טופס 4', act: 'checklist', arg: p.id, icon: 'list' }] : []));
  L.actions('departments', d => (mayEdit() && checklistOf(d.dept).length ? [{ label: 'מסמכים נדרשים', act: 'checklist-dept', arg: d.id, icon: 'list' }] : []));

  // ---------- הרשאות לכל עובד ----------
  function currentMember() {
    const me = h.me;
    const team = h.allRows.team || [];
    if (me.live) {
      if (me.role === 'owner') return null;
      return team.find(u => (u.email || '').toLowerCase() === me.email.toLowerCase()) || { id: '', name: me.email };
    }
    const id = h.settings.viewAs;
    return id ? team.find(u => u.id === id) || null : null;
  }
  L.access(() => {
    const u = currentMember();
    if (!u) return null;
    const all = h.allRows;
    const hideTables = ['team'];
    if (!u.see_money) hideTables.push('payments');
    if (!u.see_contacts) hideTables.push('contacts');
    const pol = { hideTables, hideFields: u.see_money ? {} : { projects: ['fee'] }, rowFilter: {}, canEdit: Boolean(u.can_edit), canDelete: Boolean(u.can_delete) };
    if (!u.see_all) {
      const mine = new Set((all.projects || []).filter(p => p.manager === u.id).map(p => p.id));
      const depts = new Set((all.departments || []).filter(d => mine.has(d.project)).map(d => d.id));
      Object.assign(pol.rowFilter, {
        projects: p => mine.has(p.id),
        departments: d => mine.has(d.project),
        documents: m => depts.has(m.department),
        tasks: t => mine.has(t.project) || t.assignee === u.id,
        payments: y => mine.has(y.project)
      });
    }
    return pol;
  });

  // פס עליון כשצופים במערכת בתור עובד
  L.home(() => {
    const u = currentMember();
    if (!u) return '';
    return `<div class="viewas">${h.icon('users')}רואה את המערכת כמו ${h.esc(u.name)}${h.me.live ? '' : '<a href="#/settings">חזרה אליי</a>'}</div>`;
  });

  // בהגדרות: לבדוק מה כל עובד רואה (במצב הדגמה), והסבר על ההרשאות
  L.settings(() => {
    if (h.me.live) return '';
    const team = h.allRows.team || [];
    const cur = h.settings.viewAs || '';
    return `<section class="card set"><h3>צוות והרשאות</h3>
      <p class="muted">לכל עובד קובעים ברשימת הצוות מה הוא רואה ומה מותר לו. כאן אפשר לבדוק איך המערכת נראית אצלו.</p>
      <div class="f"><label for="s-viewas">צפייה בתור</label>
        <select id="s-viewas" data-setting="viewAs" data-rerender>
          <option value="">אני (${h.esc(h.settings.owner || 'יהודה')}), רואה הכל</option>
          ${team.map(u => `<option value="${h.esc(u.id)}" ${cur === u.id ? 'selected' : ''}>${h.esc(u.name)}</option>`).join('')}
        </select></div>
      ${cur ? '' : `<a class="btn btn--ghost" href="#/t/team">${h.icon('users')}ניהול הצוות</a>`}
    </section>`;
  });

  // בכרטיס עובד: סיכום ברור של מה הוא רואה
  L.detail('team', u => {
    const yes = (v, a, b) => `<div><span>${a}</span><b>${v ? 'כן' : 'לא'}</b></div>`;
    return `<section class="card set"><h3>מה ${h.esc(firstName(u.name))} יכול</h3><div class="perm-grid">
      <div><span>תיקים</span><b>${u.see_all ? 'כל התיקים' : 'רק התיקים שלו'}</b></div>
      ${yes(u.see_money, 'תשלומים ושכר טרחה')}${yes(u.see_contacts, 'אנשי קשר')}${yes(u.can_edit, 'הוספה ועריכה')}${yes(u.can_delete, 'מחיקה')}
    </div></section>`;
  });
})();
