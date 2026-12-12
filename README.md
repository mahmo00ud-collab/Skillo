# Skillo

Student services marketplace for the Web Development I project.

## The site: 10 pages, one shared app

Every page is a real `.html` file. Each one has the same header, its screens
inside it as tabs, and ends by calling `mountPage()` from `app.js`.

| File | Screens inside it |
| --- | --- |
| `index.html` | Home, popular services |
| `auth.html` | Log in and sign up |
| `services.html` | All services with search, and the top 10 |
| `service.html` | One service with its reviews, and the request form |
| `requests.html` | My requests, requests to me, and earnings |
| `topup.html` | Top up with points |
| `courses.html` | Course list, my courses, and one course with its lessons |
| `offer.html` | Offer a service or a course |
| `profile.html` | Profile, photo, password |
| `admin.html` | Admin dashboard: approvals, users, withdrawals |

`style.css` is the one stylesheet for all ten pages.
`app.js` is the whole app: the Firebase config, the strings and seed data,
the small helpers, every screen's logic, and `mountPage()`.

## Older builds

- `index-vue.html`: the earlier single-file version, all screens in one file.
- `old-16-pages/`: the earlier 16-page version.

## Running it

Open the site over http (GitHub Pages, or Live Server locally), not `file://`.
Firebase project `skillo-2ac36`; the host's domain must be listed in
Authentication -> Settings -> Authorized domains.
