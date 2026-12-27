# Vintage 7, The Rare Bar: website

All files sit in one flat folder. No build step, no packages.

## Put it live
1. Create a new GitHub repository. Upload every file from this folder to the top level of it.
2. In Vercel: Add New, Project, import that repository, press Deploy. Leave every setting as it is.

The site works at this point. Bookings go to the restaurant's WhatsApp.

## Switch on saved bookings and the staff page
1. In the Vercel project: Storage, create an Upstash Redis database, connect it to the project.
2. Settings, Environment Variables: add `ADMIN_PASSWORD` with a long password of your own.
3. Deployments, open the latest one, Redeploy.

There is no built-in admin password. The password is whatever you type as `ADMIN_PASSWORD`. Never write it inside these files, because a public GitHub repository shows them to everyone. To change it, edit the variable and redeploy.
4. Staff sign in at `/admin`. "Open the demo" there works without any setup, for pitching.

## Which file does what
- `index.html`, `style.css`, `app.js`: the website
- `menu.js`: every dish, drink and price
- `admin.html`, `admin.css`, `admin.js`: the staff page
- `api.js`: bookings, sign-in, sold-out dishes, prices, events
- `vercel.json`: tells Vercel how to serve the folder

## Change a photo
Upload a new JPG with the same file name (for example `wings.jpg`). Dish photos are square, 600 x 600 or larger. `dj.jpg`, `mic.jpg` and `match.jpg` are wide, about 1500 x 850.
Current photos are stock from Unsplash. Replace them with the restaurant's own.

## Change a video
The clips stream from Mixkit (free licence, commercial use allowed). To use the bar's own, upload an MP4 with one of these names and the site picks it up by itself. Keep each under 8 MB and about 10 seconds, no sound needed.
- `party.mp4`: behind the main heading
- `dj.mp4`: Dance floor
- `mug.mp4`, `shaker.mp4`, `tap.mp4`: the three drink tiles

Stock pages, if you want to download and host them yourself: mixkit.co clips 4344, 836, 8692, 4174 and 8709.

## Confirm with the owner before launch
- Prices marked "confirm" in the staff page (Menu, "Only prices to confirm"). The online copy of the menu was blurred there.
- Hours. The site says 5 PM to 2 AM daily. Zomato says 4:45 PM.
- That 88888 80148 receives WhatsApp.
- The Instagram and Facebook links in the footer.
- Go Touch and V7 Punch: the printed mocktail menu lists triple sec, which is usually alcoholic. It is left out here.
- The Zomato score in `index.html` (4.4 from 805 ratings, December 2026). Update it now and then.
