// מבנה המערכת. הפורמט המלא: library/blueprint-format.md
window.BLUEPRINT = {
  id: 'zichrman-permits',
  name: 'יהודה זיכרמן · תיקי רישוי',
  purpose: 'כל תיקי ההיתר וטופס 4 במקום אחד: מה כל מחלקה צריכה, מה חסר, מתי הסיור, ומי צריך לתקן מה.',
  owner: 'יהודה',
  style: 'bold-dark',
  styleOptions: ['bold-dark', 'clean-pro', 'soft-air'],
  styleAccents: { 'clean-pro': '#1A1A17', 'soft-air': '#1A1A17' },
  brand: { accent: '#E2E47A', logo: 'logo.png' },
  cover: '',

  roles: [
    { id: 'owner', label: 'יהודה, בעל המשרד', can: 'רואה ועורך הכל, מוסיף עובדים, מוחק ומייצא' },
    { id: 'member', label: 'עובד במשרד', can: 'רואה ועושה רק מה שהגדרת לו ברשימת הצוות: תיקים (כולם או רק שלו), תשלומים ושכר טרחה, אנשי קשר, עריכה ומחיקה' }
  ],

  tables: [
    {
      id: 'projects', label: 'תיקים', item: 'תיק', gender: 'm', icon: 'box',
      title: 'name', subtitle: 'kind', status: 'status', date: 'due', money: 'fee',
      board: true,
      fields: [
        { id: 'name', label: 'שם הפרויקט', type: 'text', required: true },
        { id: 'kind', label: 'סוג התיק', type: 'select', required: true, options: ['טופס 4', 'היתר בנייה', 'תעודת גמר', 'בקשה לשינויים'] },
        { id: 'status', label: 'שלב', type: 'status', options: [
          { v: 'פתיחה ואיסוף מסמכים', color: 'red' },
          { v: 'הוגש למחלקות', color: 'orange' },
          { v: 'בטיפול מחלקות', color: 'yellow' },
          { v: 'ממתין לתיקונים', color: 'purple' },
          { v: 'ממתין לחתימת העירייה', color: 'blue' },
          { v: 'הושלם', color: 'green', done: true },
          { v: 'מוקפא', color: 'gray', done: true }
        ] },
        { id: 'client', label: 'לקוח (יזם / קבלן)', type: 'relation', table: 'contacts' },
        { id: 'architect', label: 'אדריכל', type: 'relation', table: 'contacts' },
        { id: 'engineer', label: 'מהנדס', type: 'relation', table: 'contacts' },
        { id: 'city', label: 'עיר', type: 'text' },
        { id: 'committee', label: 'ועדה', type: 'text' },
        { id: 'address', label: 'כתובת', type: 'text' },
        { id: 'parcel', label: 'גוש וחלקה', type: 'text' },
        { id: 'request_no', label: 'מספר בקשה / תיק בניין', type: 'text' },
        { id: 'manager', label: 'עובד אחראי', type: 'relation', table: 'team' },
        { id: 'opened', label: 'תאריך פתיחה', type: 'date' },
        { id: 'due', label: 'יעד לסיום', type: 'date' },
        { id: 'permit_expiry', label: 'תוקף ההיתר', type: 'date' },
        { id: 'finished', label: 'הסתיים בתאריך', type: 'date' },
        { id: 'certificate', label: 'תעודת גמר / אישור אכלוס', type: 'file' },
        { id: 'fee', label: 'שכר טרחה', type: 'money' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'departments', label: 'מחלקות', item: 'מחלקה', gender: 'f', icon: 'check',
      title: 'dept', titleTpl: '{dept} · {project}', subtitle: 'result', status: 'status', date: 'next_visit',
      board: true,
      fields: [
        { id: 'project', label: 'תיק', type: 'relation', table: 'projects', required: true },
        { id: 'dept', label: 'מחלקה', type: 'select', required: true, options: ['הנדסה - פיקוח', 'הנדסה - מעבדות', 'עירייה - מסמכים ואישורים', 'מי שמש', 'כיבוי אש', 'פיקוד העורף (הג"א)', 'חברת חשמל', 'בזק / תקשורת', 'נגישות', 'אינסטלציה', 'אחר'] },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'לא התחיל', color: 'gray' },
          { v: 'חסרים מסמכים', color: 'red' },
          { v: 'ממתין לסיור', color: 'yellow' },
          { v: 'ביקורת חוזרת', color: 'purple' },
          { v: 'אושר', color: 'green', done: true }
        ] },
        { id: 'inspector', label: 'איש קשר במחלקה', type: 'relation', table: 'contacts' },
        { id: 'tour_done', label: 'בוצע סיור בשטח', type: 'checkbox' },
        { id: 'tour_date', label: 'תאריך הסיור', type: 'datetime' },
        { id: 'result', label: 'תוצאת הסיור', type: 'select', options: ['עבר', 'צריך ביקורת חוזרת', 'ממתין לתשובה'] },
        { id: 'fixes', label: 'מה צריך לתקן', type: 'longtext' },
        { id: 'fixer_role', label: 'מי מתקן', type: 'select', options: ['קבלן', 'אדריכל', 'מהנדס', 'יזם', 'יועץ', 'מודד', 'המשרד שלנו'] },
        { id: 'fixer', label: 'איש הקשר שמתקן', type: 'relation', table: 'contacts' },
        { id: 'fix_done', label: 'התיקונים בוצעו', type: 'checkbox' },
        { id: 'next_visit', label: 'מועד הביקור הבא', type: 'datetime' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'documents', label: 'מסמכים', item: 'מסמך', gender: 'm', icon: 'file',
      title: 'name', subtitle: 'department', status: 'status', date: 'due',
      fields: [
        { id: 'name', label: 'שם המסמך', type: 'text', required: true },
        { id: 'department', label: 'מחלקה בתיק', type: 'relation', table: 'departments', required: true },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'חסר', color: 'red' },
          { v: 'התקבל אצלנו', color: 'yellow' },
          { v: 'הוגש', color: 'blue' },
          { v: 'אושר', color: 'green', done: true },
          { v: 'נדחה', color: 'orange' }
        ] },
        { id: 'from_role', label: 'מי צריך להביא', type: 'select', options: ['יזם', 'קבלן', 'אדריכל', 'מהנדס', 'יועץ', 'מודד', 'המשרד שלנו'] },
        { id: 'from', label: 'איש הקשר', type: 'relation', table: 'contacts' },
        { id: 'waiting', label: 'ממתין ל', type: 'text' },
        { id: 'due', label: 'עד מתי', type: 'date' },
        { id: 'file', label: 'הקובץ שהתקבל', type: 'file' },
        { id: 'template', label: 'דוגמה לשליחה', type: 'relation', table: 'templates' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'contacts', label: 'אנשי קשר', item: 'איש קשר', gender: 'm', icon: 'users',
      title: 'name', subtitle: 'company', status: 'role',
      fields: [
        { id: 'name', label: 'שם', type: 'text', required: true },
        { id: 'role', label: 'תפקיד', type: 'select', options: ['נציג רשות', 'יזם', 'קבלן', 'אדריכל', 'מהנדס', 'יועץ', 'מודד', 'אחר'] },
        { id: 'company', label: 'חברה / מחלקה', type: 'text' },
        { id: 'phone', label: 'טלפון', type: 'phone' },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'tasks', label: 'משימות', item: 'משימה', gender: 'f', icon: 'star',
      title: 'title', subtitle: 'project', status: 'status', date: 'due',
      fields: [
        { id: 'title', label: 'מה צריך לעשות', type: 'text', required: true },
        { id: 'project', label: 'תיק', type: 'relation', table: 'projects' },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'לביצוע', color: 'red' },
          { v: 'בטיפול', color: 'yellow' },
          { v: 'בוצע', color: 'green', done: true }
        ] },
        { id: 'due', label: 'עד מתי', type: 'date' },
        { id: 'assignee', label: 'מי מבצע', type: 'relation', table: 'team' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'payments', label: 'תשלומים', item: 'תשלום', gender: 'm', icon: 'wallet',
      title: 'desc', subtitle: 'project', status: 'status', date: 'due', money: 'amount',
      fields: [
        { id: 'desc', label: 'על מה', type: 'text', required: true },
        { id: 'project', label: 'תיק', type: 'relation', table: 'projects', required: true },
        { id: 'amount', label: 'סכום', type: 'money', required: true },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'עוד לא נדרש', color: 'gray' },
          { v: 'נשלחה דרישה', color: 'red' },
          { v: 'שולם', color: 'green', done: true }
        ] },
        { id: 'due', label: 'תאריך לתשלום', type: 'date' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'templates', label: 'דוגמאות', item: 'דוגמה', gender: 'f', icon: 'star',
      title: 'name', subtitle: 'from_role', status: 'dept',
      fields: [
        { id: 'name', label: 'שם המסמך', type: 'text', required: true },
        { id: 'dept', label: 'מחלקה', type: 'select', options: ['הנדסה - פיקוח', 'הנדסה - מעבדות', 'עירייה - מסמכים ואישורים', 'מי שמש', 'כיבוי אש', 'פיקוד העורף (הג"א)', 'חברת חשמל', 'בזק / תקשורת', 'נגישות', 'כללי'] },
        { id: 'checklist', label: 'חלק מרשימת הדרישות לטופס 4', type: 'checkbox' },
        { id: 'from_role', label: 'מי בדרך כלל מביא', type: 'select', options: ['יזם', 'קבלן', 'אדריכל', 'מהנדס', 'יועץ', 'מודד', 'המשרד שלנו'] },
        { id: 'file', label: 'קובץ הדוגמה', type: 'file' },
        { id: 'tips', label: 'מה חשוב שיהיה במסמך', type: 'longtext' }
      ]
    },
    {
      id: 'team', label: 'צוות', item: 'עובד', gender: 'm', icon: 'users',
      title: 'name', subtitle: 'email',
      fields: [
        { id: 'name', label: 'שם', type: 'text', required: true },
        { id: 'email', label: 'מייל (לכניסה למערכת)', type: 'email' },
        { id: 'phone', label: 'טלפון', type: 'phone' },
        { id: 'see_all', label: 'רואה את כל התיקים (אחרת רק תיקים שהוא אחראי עליהם)', type: 'checkbox' },
        { id: 'see_money', label: 'רואה תשלומים ושכר טרחה', type: 'checkbox' },
        { id: 'see_contacts', label: 'רואה אנשי קשר', type: 'checkbox' },
        { id: 'can_edit', label: 'יכול להוסיף ולערוך', type: 'checkbox' },
        { id: 'can_delete', label: 'יכול למחוק', type: 'checkbox' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    }
  ],

  dashboard: {
    kpis: [
      { label: 'תיקים פעילים', table: 'projects', where: { status: ['פתיחה ואיסוף מסמכים', 'הוגש למחלקות', 'בטיפול מחלקות', 'ממתין לתיקונים', 'ממתין לחתימת העירייה'] } },
      { label: 'מסמכים חסרים', table: 'documents', where: { status: 'חסר' } },
      { label: 'ביקורות חוזרות פתוחות', table: 'departments', where: { status: 'ביקורת חוזרת' } },
      { label: 'ממתין לתשלום', table: 'payments', sum: 'amount', where: { status: 'נשלחה דרישה' } }
    ],
    upcoming: { table: 'departments', fields: ['tour_date', 'next_visit'], days: 7, label: 'סיורים וביקורות השבוע' },
    focus: { table: 'documents', where: { status: 'חסר' }, label: 'מסמכים חסרים' },
    focusMore: [
      { table: 'departments', where: { status: 'ביקורת חוזרת', fix_done: [false, undefined, ''] }, label: 'תיקונים שמחכים לאחרים' },
      { table: 'tasks', where: { status: ['לביצוע', 'בטיפול'] }, label: 'משימות פתוחות' },
      { table: 'payments', where: { status: 'נשלחה דרישה' }, label: 'תשלומים פתוחים' }
    ]
  },

  automations: [
    { label: 'הודעת וואטסאפ מוכנה ללקוח עם מצב התיק ומה חסר, בלחיצה אחת', status: 'פעיל' },
    { label: 'הודעת וואטסאפ מוכנה למי שצריך לתקן, עם רשימת התיקונים ותאריך הביקורת', status: 'פעיל' },
    { label: 'התראה על תיק תקוע: בלי עדכון 14 יום, או שעבר היעד', status: 'פעיל' },
    { label: 'התראה 60 יום לפני שתוקף ההיתר נגמר', status: 'פעיל' },
    { label: 'כשמעלים קובץ למסמך חסר, הוא עובר לבד ל"התקבל אצלנו"', status: 'פעיל' },
    { label: 'שליחת קובץ דוגמה ללקוח או לאיש המקצוע, ישר לוואטסאפ', status: 'פעיל' },
    { label: 'ייצוא כל טבלה לאקסל', status: 'פעיל' }
  ],

  publicForms: [],

  samples: {
    team: [
      { id: 'u1', name: 'שירה (משרד)', email: 'shira@example.com', phone: '050-1112233', see_all: true, see_money: false, see_contacts: true, can_edit: true, can_delete: false },
      { id: 'u2', name: 'אליה (שטח)', email: 'elia@example.com', phone: '052-4445566', see_all: false, see_money: false, see_contacts: false, can_edit: true, can_delete: false }
    ],
    contacts: [
      { id: 'k1', name: 'אבי שטרן', role: 'יזם', company: 'שטרן נכסים', phone: '050-4127788', email: 'avi@example.com' },
      { id: 'k2', name: 'משה דהן', role: 'קבלן', company: 'דהן בנייה', phone: '052-3319045' },
      { id: 'k3', name: 'נעמה ברק', role: 'אדריכל', company: 'ברק אדריכלים', phone: '054-6620193', email: 'naama@example.com' },
      { id: 'k4', name: 'יוסי אלמוג', role: 'מהנדס', company: 'אלמוג הנדסה', phone: '053-7781220' },
      { id: 'k5', name: 'רונן פרידמן', role: 'קבלן', company: 'פרידמן ובניו', phone: '050-9032214' },
      { id: 'k6', name: 'שרית לוי', role: 'נציג רשות', company: 'פיקוד העורף', phone: '08-0000000' },
      { id: 'k7', name: 'דני כהן', role: 'נציג רשות', company: 'כיבוי אש', phone: '02-0000000' },
      { id: 'k8', name: 'אורית מזרחי', role: 'נציג רשות', company: 'מי שמש', phone: '02-0000001' },
      { id: 'k9', name: 'גיל רוזן', role: 'יזם', company: 'רוזן השקעות', phone: '058-4450921' }
    ],
    projects: [
      { id: 'p1', manager: 'u2', name: 'מגדלי הנחל, בניין B', kind: 'טופס 4', status: 'בטיפול מחלקות', client: 'k1', architect: 'k3', engineer: 'k4', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'נחל שורק 12', parcel: 'גוש 5212 חלקה 40', request_no: '2025-0418',  opened: '-60d', due: '+20d', fee: 28000 },
      { id: 'p2', name: 'וילה משפחת רוזן', kind: 'היתר בנייה', status: 'הוגש למחלקות', client: 'k9', architect: 'k3', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'הדקל 7', parcel: 'גוש 5230 חלקה 12', request_no: '2026-0102', manager: '', opened: '-25d', due: '+90d', fee: 14000 },
      { id: 'p3', manager: 'u2', name: 'בית ספר הרי יהודה', kind: 'טופס 4', status: 'ממתין לתיקונים', client: 'k2', architect: 'k3', engineer: 'k4', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'יגאל אלון 30', parcel: 'גוש 5240 חלקה 3', request_no: '2024-0877',  opened: '-120d', due: '-5d', fee: 35000 },
      { id: 'p4', name: 'תוספת קומה, הרצל 22', kind: 'בקשה לשינויים', status: 'פתיחה ואיסוף מסמכים', client: 'k5', architect: 'k3', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'הרצל 22', parcel: 'גוש 5201 חלקה 88', manager: '', opened: '-6d', due: '+120d', permit_expiry: '+45d', fee: 9000 },
      { id: 'p5', name: 'מרכז מסחרי גבעת שרת', kind: 'טופס 4', status: 'ממתין לחתימת העירייה', client: 'k1', architect: 'k3', engineer: 'k4', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'נהר הירדן 2', parcel: 'גוש 5260 חלקה 15', request_no: '2025-0201', manager: '', opened: '-150d', due: '+7d', fee: 42000 },
      { id: 'p6', name: 'בניין מגורים, האלה 9', kind: 'תעודת גמר', status: 'הושלם', client: 'k5', architect: 'k3', city: 'בית שמש', committee: 'ועדה מקומית בית שמש', address: 'האלה 9', parcel: 'גוש 5215 חלקה 21', request_no: '2024-0310', manager: '', opened: '-200d', due: '-30d', fee: 18000 }
    ],
    departments: [
      { id: 'd1', project: 'p1', dept: 'פיקוד העורף (הג"א)', status: 'ביקורת חוזרת', inspector: 'k6', tour_done: true, tour_date: '-6d 10:00', result: 'צריך ביקורת חוזרת', fixes: 'אטימת מעבר צנרת בממ"ד בקומה 3, החלפת מסנן אב"כ בדירה 12', fixer_role: 'קבלן', fixer: 'k2', fix_done: false, next_visit: '+3d 09:30' },
      { id: 'd2', project: 'p1', dept: 'כיבוי אש', status: 'ממתין לסיור', inspector: 'k7', tour_done: false, next_visit: '+1d 11:00' },
      { id: 'd3', project: 'p1', dept: 'מי שמש', status: 'חסרים מסמכים', inspector: 'k8', tour_done: false },
      { id: 'd4', project: 'p1', dept: 'עירייה - מסמכים ואישורים', status: 'לא התחיל' },
      { id: 'd5', project: 'p3', dept: 'כיבוי אש', status: 'ביקורת חוזרת', inspector: 'k7', tour_done: true, tour_date: '-10d 12:00', result: 'צריך ביקורת חוזרת', fixes: 'התקנת שלט יציאה בחדר מדרגות מזרחי, תיקון דלת אש בקומת קרקע', fixer_role: 'קבלן', fixer: 'k2', fix_done: true, next_visit: '+5d 10:00' },
      { id: 'd6', project: 'p3', dept: 'פיקוד העורף (הג"א)', status: 'אושר', inspector: 'k6', tour_done: true, tour_date: '-20d 09:00', result: 'עבר' },
      { id: 'd7', project: 'p3', dept: 'עירייה - מסמכים ואישורים', status: 'ביקורת חוזרת', tour_done: true, tour_date: '-8d 13:00', result: 'צריך ביקורת חוזרת', fixes: 'שילוט ברייל במעלית, מאחז יד בשירותי נכים', fixer_role: 'אדריכל', fixer: 'k3', fix_done: false },
      { id: 'd8', project: 'p5', dept: 'עירייה - מסמכים ואישורים', status: 'ממתין לסיור', tour_done: false, next_visit: 'today 14:00' },
      { id: 'd9', project: 'p5', dept: 'כיבוי אש', status: 'אושר', inspector: 'k7', tour_done: true, tour_date: '-30d 10:00', result: 'עבר' },
      { id: 'd10', project: 'p2', dept: 'עירייה - מסמכים ואישורים', status: 'חסרים מסמכים' }
    ],
    documents: [
      { id: 'm1', template: 'tpl48', name: 'תעודת בדיקת איכות המים', department: 'd3', status: 'חסר', from_role: 'מהנדס', from: 'k4', due: '+2d' },
      { id: 'm2', template: 'tpl49', name: 'אישור שטיפה וחיטוי צנרת מים, כולל מאגרי מים', department: 'd3', status: 'חסר', from_role: 'קבלן', from: 'k2', due: '-1d' },
      { id: 'm3', name: 'אישור יועץ בטיחות', department: 'd2', status: 'התקבל אצלנו', from_role: 'יועץ' },
      { id: 'm4', name: 'תעודת בודק מוסמך למערכת ספרינקלרים', department: 'd2', status: 'הוגש' },
      { id: 'm5', template: 'tpl07', name: 'הצהרת מודד מוסמך לאחר גמר הבנייה', department: 'd10', status: 'חסר', from_role: 'יזם', from: 'k9', due: '+5d' },
      { id: 'm6', name: 'חישובים סטטיים', department: 'd10', status: 'חסר', from_role: 'מהנדס', from: 'k4', due: '+5d' },
      { id: 'm7', name: 'אישור מעבדה לאטימות ממ"ד', department: 'd1', status: 'הוגש' },
      { id: 'm8', template: 'tpl25', name: 'אישור מורשה נגישות - מבנה + פיתוח', department: 'd7', status: 'חסר', from_role: 'אדריכל', from: 'k3', due: '+3d' },
      { id: 'm9', name: 'תוכנית עדות (AS MADE)', department: 'd8', status: 'אושר' }
    ],
    tasks: [
      { id: 't1', title: 'לתאם סיור כיבוי אש עם הקבלן', project: 'p1', status: 'לביצוע', due: 'today', assignee: '' },
      { id: 't2', title: 'לשלוח ליזם רשימת מסמכים חסרים', project: 'p2', status: 'לביצוע', due: '+1d', assignee: '' },
      { id: 't3', title: 'לבדוק עם הקבלן שהתיקונים לפיקוד העורף בוצעו', project: 'p1', status: 'בטיפול', due: '+2d', assignee: '' },
      { id: 't4', title: 'לאסוף חתימות לבקשה לשינויים', project: 'p4', status: 'לביצוע', due: '+4d', assignee: '' },
      { id: 't5', title: 'להגיש תיק לחתימת מהנדס העיר', project: 'p5', status: 'בטיפול', due: '+1d', assignee: '' },
      { id: 't6', title: 'לסגור תיק ולשלוח ללקוח את תעודת הגמר', project: 'p6', status: 'בוצע', due: '-30d', assignee: '' }
    ],
    payments: [
      { id: 'y1', desc: 'מקדמה 30%', project: 'p1', amount: 8400, status: 'שולם', due: '-55d' },
      { id: 'y2', desc: 'תשלום שני, אחרי הגשה למחלקות', project: 'p1', amount: 8400, status: 'נשלחה דרישה', due: '-3d' },
      { id: 'y3', desc: 'מקדמה', project: 'p2', amount: 4200, status: 'שולם', due: '-24d' },
      { id: 'y4', desc: 'תשלום שני', project: 'p3', amount: 10500, status: 'נשלחה דרישה', due: '+5d' },
      { id: 'y5', desc: 'יתרה עם קבלת טופס 4', project: 'p5', amount: 12600, status: 'עוד לא נדרש', due: '+10d' },
      { id: 'y6', desc: 'תשלום סופי', project: 'p6', amount: 5400, status: 'שולם', due: '-30d' }
    ]
  }
};
