# PlanifyHer Wedding Command Center

PlanifyHer is a React and Vite wedding planning workspace backed by Supabase. It includes a private admin planner and a separate public appointment request page.

## Project layout

```text
Wedding_Dexter/
├── database/          Supabase migrations, optional seed data, and setup notes
├── frontend/          React/Vite app, source code, assets, and frontend checks
│   ├── src/
│   ├── tests/
│   └── package.json
├── .gitignore
└── README.md
```

The frontend currently talks directly to Supabase. There is no custom backend service in this project.

## Run locally

1. Install Node.js and npm.
2. Open a terminal in `frontend/` and run `npm install`.
3. Copy `frontend/.env.example` to `frontend/.env` and set the Supabase project URL and public anon key.
4. Apply the SQL migrations in order using the instructions in `database/README.md`.
5. Start the admin and customer pages in separate terminals from `frontend/`:

   ```sh
   npm run dev:admin
   npm run dev:customer
   ```

The admin planner runs at `http://localhost:5173`; the customer appointment form runs at `http://localhost:5174`.

Use only the public Supabase anon key in the frontend. Never put a service-role key in a browser environment file.

## More information

- [Frontend setup and modules](frontend/README.md)
- [Database migrations and access rules](database/README.md)
