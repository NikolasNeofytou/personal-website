// What the other person on a project reads. The owner's side is in English, in app.js.
export const WORDS = {
  en: {
    hello: n => `Hello ${n}`, needs: n => n === 1 ? 'One post is waiting for your yes' : `${n} posts are waiting for your yes`, clear: 'Nothing is waiting for you',
    yes: 'Yes, post it', change: 'Change something', what: 'What should change?', send: 'Send', cancel: 'Cancel', youyes: 'You said yes', youchange: 'You asked for a change', undo: 'Change my answer',
    plan: 'What goes out, and when', noday: 'No day yet', none: 'Nothing is planned yet.', out: 'Already posted', full: 'Open the full file', caption: 'Caption', nocaption: 'No caption', said: (n, a) => a === 'yes' ? `${n} said yes` : `${n} asked for a change`,
    both: 'It goes out once everyone here has said yes.', one: 'One yes is enough.', state: { making: 'Being made', waiting: 'Waiting for a yes', change: 'Being changed', ready: 'Ready', posted: 'Posted' },
    kind: { post: 'post', carousel: 'post with several pictures', story: 'story', reel: 'reel', video: 'video' }, thanks: 'Thank you. Nikolas can see your answer.', stale: 'This post changed while you had it open. Here is the new one.', fail: 'That did not go through. Check your connection and try again.', cyprus: 'Times are Cyprus and Greece time.', other: 'Ελληνικά', pics: (i, n) => `Picture ${i} of ${n}`,
  },
  el: {
    hello: n => `Γεια σου, ${n}`, needs: n => n === 1 ? 'Μία ανάρτηση περιμένει το ναι σου' : `${n} αναρτήσεις περιμένουν το ναι σου`, clear: 'Δεν σε περιμένει τίποτα',
    yes: 'Ναι, να ανέβει', change: 'Να αλλάξει κάτι', what: 'Τι να αλλάξει;', send: 'Αποστολή', cancel: 'Άκυρο', youyes: 'Είπες ναι', youchange: 'Ζήτησες αλλαγή', undo: 'Αλλαγή απάντησης',
    plan: 'Τι ανεβαίνει και πότε', noday: 'Χωρίς ημέρα ακόμη', none: 'Δεν έχει προγραμματιστεί τίποτα ακόμη.', out: 'Έχουν ανέβει', full: 'Άνοιγμα ολόκληρου του αρχείου', caption: 'Λεζάντα', nocaption: 'Χωρίς λεζάντα', said: (n, a) => a === 'yes' ? `Ναι από: ${n}` : `Ζητήθηκε αλλαγή από: ${n}`,
    both: 'Ανεβαίνει όταν πουν όλοι εδώ ναι.', one: 'Αρκεί ένα ναι.', state: { making: 'Ετοιμάζεται', waiting: 'Περιμένει ένα ναι', change: 'Αλλάζει', ready: 'Έτοιμο', posted: 'Ανέβηκε' },
    kind: { post: 'ανάρτηση', carousel: 'ανάρτηση με πολλές εικόνες', story: 'story', reel: 'reel', video: 'βίντεο' }, thanks: 'Ευχαριστούμε. Ο Νικόλας βλέπει την απάντησή σου.', stale: 'Η ανάρτηση άλλαξε όσο την είχες ανοιχτή. Αυτή είναι η νέα.', fail: 'Δεν στάλθηκε. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.', cyprus: 'Οι ώρες είναι ώρα Κύπρου και Ελλάδας.', other: 'English', pics: (i, n) => `Εικόνα ${i} από ${n}`,
  },
};
export const APP = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube' };
export const reminder = (lang, title, when, url) => lang === 'el'
  ? `Γεια σου! Το «${title}» είναι έτοιμο${when ? ` και λέω να ανέβει ${when}` : ''}. Δες το εδώ και πες μου ναι ή τι να αλλάξω: ${url}`
  : `Hi! “${title}” is ready${when ? ` and I plan to post it ${when}` : ''}. See it here and tell me yes, or what to change: ${url}`;
export const invite = (lang, project, url) => lang === 'el'
  ? `Γεια σου! Εδώ βλέπεις τι ανεβαίνει για ${project} και πότε, και λες ναι ή τι να αλλάξει. Ο σύνδεσμος είναι μόνο για σένα: ${url}`
  : `Hi! Here you can see what goes out for ${project} and when, and say yes or what to change. The link is just for you: ${url}`;
