/* Skillo: small helpers every page uses (text, dates, links, photos). */
function pick(o, lang) { return o ? (o[lang] ?? o.en ?? "") : ""; }

// Turn a rating number into filled and empty stars.
function starStr(n) { return "★".repeat(n) + "☆".repeat(5 - n); }

// Format a Firestore timestamp as a date in the current language.
function dateStr(d, lang) { return d && d.toDate ? d.toDate().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB") : ""; }

// Accept only plain https links, so a lesson can never inject a javascript: URL.
function isUrl(u) { return /^https:\/\/[^\s"'<>]+$/.test(u); }

// Pull the 11-character video id out of a YouTube link.
function tubeId(u) {
  const m = String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// Turn the username a student types into the internal email Firebase Auth needs.
function toEmail(v) { v = String(v).trim().toLowerCase(); return v.includes("@") ? v : v + "@skillo.edu"; }

// Show a stored email as the username the student typed.
function handleOf(e) { return String(e || "").replace(/@skillo\.edu$/, ""); }

// Check that a stored profile photo is a small jpeg data URL before using it in CSS.
function photoOk(u) { return !!(u && u.photo && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u.photo) && u.photo.length < 60000); }

// Shrink a picked image down to a 128x128 jpeg data URL.
function smallPhoto(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const x = c.getContext("2d");
        const m = Math.min(i.width, i.height);
        x.drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 128, 128);
        res(c.toDataURL("image/jpeg", 0.8));
      };
      i.onerror = rej;
      i.src = r.result;
    };
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

// Usernames: 3 to 20 characters, letters, numbers, dot or underscore.
const UN = /^[a-z0-9_.]{3,20}$/;

export { pick, starStr, dateStr, isUrl, tubeId, toEmail, handleOf, photoOk, smallPhoto, UN };
