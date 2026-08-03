# Filipino Cookbook Client — Bangilan

## 1. Application Title

**Filipino Cookbook Client**

## 2. Application Description

This is a driver/client web application built for the DMMMSU BSIT-4A API Development Activity. It consumes the **Filipino Cookbook API** developed by classmate John Vhinson Fontanos and presents the recipe data through a browsable, searchable interface.

**Purpose:** Demonstrate consuming a peer-built REST API from a separate client application, without directly accessing the API's underlying database.

**Major features:**
- Browse all Filipino dishes as recipe cards, pulled live from the API
- Search dishes by name
- Filter dishes by category
- View full recipe details (ingredients and instructions) in a modal
- An **"Add Food"** form that sends a real `POST` request to the API, demonstrating authentication and role-based access control live in the UI
- A **Rate Limit Test** panel that sends rapid repeated requests to demonstrate the API's built-in rate limiter
- No hardcoded tokens — the app requires the tester to supply their own valid API token, in line with the activity's security requirements

**Intended users:** Instructors/graders verifying the API's functionality, and anyone wanting a quick, readable way to browse the recipe collection instead of reading raw JSON.

## 3. Technologies Used

- **HTML5** — page structure
- **CSS3** — custom styling (no framework), including CSS variables for theming
- **Vanilla JavaScript (ES6+)** — `fetch()` for API calls, DOM manipulation, no external JS libraries
- **Google Fonts** — Bitter, PT Serif, JetBrains Mono

No build tools, package managers, or backend server code are required for this client — it is a static site that can be served by any web server (Apache/XAMPP was used during development and testing).

## 4. Installation Instructions

### Prerequisites
- The [Filipino Cookbook API by John Vhinson Fontanos](https://github.com/vhinsonj/filipino-cookbook-api-fontanos) must be installed, configured, and running locally (see that repository's own README for setup instructions).
- A valid API token (Admin or Read-only) obtained from the API developer. **Tokens are intentionally not included in this repository** for security reasons — see Section 7 below.

### Steps

1. **Clone this repository:**
   ```
   git clone https://github.com/YOUR_USERNAME/filipino-cookbook-client-bangilan.git
   ```

2. **Place the folder inside your local web server's document root**, e.g. for XAMPP:
   ```
   C:\xampp\htdocs\filipino-cookbook-client-bangilan
   ```

3. **Configure the API base URL**, if needed. Open `script.js` and check this line near the top:
   ```js
   const API_BASE = 'http://localhost/filipino-cookbook-api-fontanos/public/api';
   ```
   Update this path if your local copy of the API is running under a different folder name or port.

4. **Start Apache and MySQL** in your XAMPP Control Panel (MySQL is required by the API, not by this client directly).

5. **Open the app in your browser:**
   ```
   http://localhost/filipino-cookbook-client-bangilan/
   ```

6. **Enter a valid API token** in the "Access token" field at the top of the page and click **Apply Token**. The app will not load any data until a valid token is supplied.

## 5. API Endpoints Used

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/foods` | `GET` | Retrieve all foods to populate the main recipe grid |
| `/api/categories` | `GET` | Retrieve all categories to populate the filter tabs and the Add Food form |
| `/api/ingredients` | `GET` | Retrieve all ingredients to populate the Add Food form's ingredient checklist |
| `/api/foods` | `POST` | Add a new food (Admin token only) — used by the "Add Food" feature to demonstrate authentication and role-based access |

All requests include an `Authorization: Bearer <token>` header, supplied by the tester through the Access Token field in the UI — never hardcoded in the source code.

## 6. Screenshots

1. **Main recipe grid, fully loaded**
   ![Main recipe grid](screenshots/01-main-grid.png)

2. **Category filter in use**
   ![Category filter](screenshots/02-category-filter.png)

3. **Search in use**
   ![Search in use](screenshots/03-search.png)

4. **Recipe detail modal**
   ![Recipe detail modal](screenshots/04-recipe-modal.png)

5. **Add Food form — successful submission with an Admin token**
   ![Add Food success](screenshots/05-add-food-success.png)

6. **Add Food form — `403 Forbidden` response when using a Read-only token**
   ![Add Food 403 Forbidden](screenshots/06-add-food-403.png)

7. **Rate Limit Test panel showing results after running the test**
   ![Rate limit test result](screenshots/07-rate-limit-test.png)

## 7. API Source and Acknowledgment

This client application uses the **Filipino Cookbook API** developed by:

**Developer:** John Vhinson Fontanos
**GitHub Repository:** https://github.com/vhinsonj/filipino-cookbook-api-fontanos

The API is used for educational purposes with the permission of the developer, as part of the DMMMSU BSIT-4A API Development Activity.

---

### A note on security

In accordance with the activity's requirements, **no authentication tokens, database credentials, or other sensitive configuration values are included anywhere in this repository.** The application requires the tester to manually supply a valid API token through the interface. Please contact the API developer or course instructor to obtain a testing token.

---

**Developed by:** Athena Bangilan
**Course/Section:** BSIT-4A, DMMMSU