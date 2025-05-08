📍 School Fees Management System – Frontend Prototype Roadmap
This roadmap outlines the development phases for building a basic frontend prototype using React. The prototype will simulate a working school fees management interface for an accountant user.

✅ Phase 1: Project Initialization (Completed)
 Scaffold React project (e.g., with Vite or Create React App)

 Setup folder structure: components, pages, layouts, assets, data

 Install UI library (e.g., TailwindCSS, Material UI, or Shadcn/UI)

🚀 Phase 2: Core Layout
Goal: Implement shared layout components
 Create a responsive Sidebar with navigation links

 Add a Top Navbar with app title and placeholder user info

 Wrap content in a layout container (<AppLayout>)

🔹 Prompt for AI agent:

pgsql
Copy
Edit
Create a reusable layout in React with a sidebar on the left (containing 3 nav links: Dashboard, Students, Payments) and a top navbar with the app name and user placeholder. Use dummy styling with TailwindCSS or your preferred UI framework.
🔐 Phase 3: Login Page
Goal: Simulate login and redirect flow
 Build a simple Login Page with username/password fields and a "Login" button

 Simulate successful login on form submit

 Redirect user to the dashboard upon success

🔹 Prompt for AI agent:

pgsql
Copy
Edit
Build a React login page with email and password fields. On submit, simulate login (no real auth) and redirect to the dashboard page using React Router.
📊 Phase 4: Dashboard Page
Goal: Provide an overview of system data (dummy)
 Show total students, total fees collected, pending fees (static numbers)

 Use cards and simple charts/tables

🔹 Prompt for AI agent:

less
Copy
Edit
Create a dashboard page in React showing dummy stats: total students, total fees collected, pending fees. Use cards for summary and a table or chart for visuals.
📄 Phase 5: Additional Pages
Choose pages relevant to the project goal:

1. Students Page
 Display list of students with ID, name, and fees status

 Allow basic filtering or search (optional)

🔹 Prompt for AI agent:

pgsql
Copy
Edit
Create a Students page in React with a table of dummy student data (Name, ID, Fees Paid, Status). Add simple styling.
2. Payments Page
 Show dummy records of recent payments

 Columns: Payment ID, Student Name, Amount, Date

🔹 Prompt for AI agent:

pgsql
Copy
Edit
Build a Payments page showing a table of dummy fee payment records with columns: Payment ID, Student Name, Amount, and Date.
🧪 Phase 6: Routing and Navigation
Goal: Link all pages and ensure smooth navigation
 Use React Router for page navigation

 Highlight active links in sidebar

🔹 Prompt for AI agent:

pgsql
Copy
Edit
Set up React Router to navigate between Login, Dashboard, Students, and Payments pages. Integrate routes with the sidebar.
🎨 Phase 7: Final Touches
 Responsive layout adjustments

 Consistent styling and spacing

 Add dummy user avatar/info on navbar

 Polish and test navigation flow

📝 Optional Enhancements (Stretch Goals)
 Add loading indicators or skeletons

 Add search/filter to tables

 Theme switch (light/dark)


Authentication Rule: This application uses minimal authentication. The login system will eventually connect to the backend to check credentials stored in the database in plain text, with no encryption, hashing, or JWT tokens. The goal is not to secure the app but to enable access-based CRUD operations for a single user (accountant).