# My College Journey

A static HTML, CSS and JavaScript college portfolio website.

## Run locally
1. Extract this ZIP.
2. Open the extracted `my_college_journey` folder in Visual Studio Code.
3. Open `index.html` with Live Server (or open it in a modern browser).
4. Click **Admin** to manage posts.

## Add photos from your computer
1. Click **Admin** and choose the Posts tab.
2. Select the post section, enter a title and description.
3. Under **Or choose photos from your Mac**, select up to 8 images.
4. Preview the selected images and click **Save post**.
5. The photos appear in the Memories section for memory posts.

You can still use an image URL if you have one. Local photos are stored in this browser's IndexedDB; post text is stored in localStorage. They remain available in the same browser profile on the same device, but they are not automatically uploaded to a server.

## Important before publishing
GitHub Pages can host this static website, but it does not provide a shared upload database. Photos added through the local upload control are visible only in the browser/device where they were added. Other visitors will not see those uploads. For a public website where you can upload photos and everyone can see them, connect a backend such as Supabase or Firebase and add proper admin authentication and storage rules. Do not use this demo Admin panel as secure authentication.

## Files
- `index.html` — page structure and admin form
- `style.css` — visual styling
- `script.js` — posts, photo upload and browser storage
